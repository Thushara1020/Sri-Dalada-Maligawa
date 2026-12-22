'use strict';
// A shared, illustrative campus: each original model keeps its local floor plan.
// Offsets apply once to geometry, collision data and viewpoints. Movement never
// swaps scenes or resets the camera when a visitor crosses a building boundary.
let continuousReady=false;
const campusCollision=new Map(),campusSurfaces=new Map();
const campusCellSize=4,campusRadius=.16;
const campusRegions=[],campusRoads=[];
const campusBounds={left:-310,right:50,near:-45,far:400};
const canopyAccess={x:-32,z:31.92,floor:3.3,base:1.14,start:10.25,end:17.8,landingEnd:20,halfWidth:1.2};
const canopyDoorSpec={id:'canopy',x:-18.7,z:canopyAccess.z,base:3.31,width:2.16,height:3.1,thickness:.14,rotation:PI/2,swingAway:true,openAngle:PI*.47,duration:1.35,interactionDistance:3.8};
function canopyStairFootprint(x,z){return -x>=10.02&&-x<=canopyAccess.landingEnd&&abs(z-canopyAccess.z)<=canopyAccess.halfWidth}
function canopyFootprint(x,z){return canopyStairFootprint(x,z)||x>=-29.5&&x<=-18.5&&abs(z-canopyAccess.z)<=10.5}
const libraryAccess={x:21,z:31.92,floor:3.3,base:1.14,start:10.25,end:15.29,landingEnd:16.95,halfWidth:1.2};
const libraryDoorSpec={id:'library',x:16.14,z:libraryAccess.z,base:3.32,width:1.96,height:2.97,thickness:.14,rotation:-PI/2,swingDirection:-1,swingAway:true,openAngle:PI*.47,duration:1.2,interactionDistance:3.8};
const upperDoorSpec={id:'upper',x:4.16,z:47.36,base:3.115,width:1.78,height:2.56,thickness:.14,swingDirection:-1,swingAway:true,openAngle:PI*.47,duration:1.2,interactionDistance:3.6};
function libraryStairFootprint(x,z){return x>=10.02&&x<=libraryAccess.landingEnd&&abs(z-libraryAccess.z)<=libraryAccess.halfWidth}
function libraryFootprint(x,z){
 const dx=abs(x-libraryAccess.x),dz=abs(z-libraryAccess.z);
 return libraryStairFootprint(x,z)||max(dx,dz,(dx+dz)*.7071)<=4.7
}
function campusLocal(r,x,z){
 const dx=x-r.x,dz=z-r.z,c=cos(r.rotation||0),s=sin(r.rotation||0);
 return {x:dx*c+dz*s,z:-dx*s+dz*c}
}
function campusWorld(r,x,z){
 const c=cos(r.rotation||0),s=sin(r.rotation||0);
 return {x:r.x+x*c-z*s,z:r.z+x*s+z*c}
}
function inRect(x,z,r,pad=0){pad+=1e-7;return x>=r[0]-pad&&x<=r[2]+pad&&z>=r[1]-pad&&z<=r[3]+pad}
function lowerFootprint(x,z){
 return z>=17.94&&z<27.12&&abs(x)<1.52||z>=27.12&&z<37.35&&abs(x)<10.7||z>=37.35&&z<=49.3&&abs(x)<6
}
function upperFootprint(x,z){
 return z>=47.3&&z<50.2&&x>=2.98&&x<=5.34||z>=50.2&&z<=67.55&&x>=-.8&&x<=9.12
}
function regionAt(x,z){
 if(canopyFootprint(x,z))return campusRegions.find(r=>r.key==='canopy');
 if(libraryFootprint(x,z))return campusRegions.find(r=>r.key==='library');
 if(upperFootprint(x,z))return campusRegions.find(r=>r.key==='upper');
 if(lowerFootprint(x,z))return campusRegions.find(r=>r.key==='lower');
 return campusRegions.find(r=>!['lower','upper','library','canopy'].includes(r.key)&&abs(x-r.x)<=38&&abs(z-r.z)<=38)
}
function inLocalRegion(r,x,z){
 const oldArea=area,oldBlocks=blocks;
 area=r.key;blocks=r.blocks;
 const point=campusLocal(r,x,z),result=localValid(point.x,point.z);
 area=oldArea;blocks=oldBlocks;return result
}
// Broad-phase buckets contain the actual model walls and ground surfaces.
// The road rectangles are visual guides, never a movement whitelist.
function campusBucket(x,z){return floor(x/campusCellSize)+','+floor(z/campusCellSize)}
function campusContains(vertices,x,z){
 let inside=false,a=vertices[vertices.length-1];
 for(const b of vertices){
  if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)inside=!inside;
  a=b
 }
 return inside
}
function indexCampusGeometry(){
 campusCollision.clear();campusSurfaces.clear();
 const insert=(map,item,l,n,r,f)=>{
  for(let x=floor(l/campusCellSize);x<=floor(r/campusCellSize);x++)
   for(let z=floor(n/campusCellSize);z<=floor(f/campusCellSize);z++){
    const key=x+','+z;if(!map.has(key))map.set(key,[]);map.get(key).push(item)
   }
 };
 for(const group of groups){
  if(group.leaves||group.interactiveDoor)continue;
  for(let j=group.from;j<group.to;j++){
   const face=FACES[j],vertices=face.vt;
   const xs=vertices.map(p=>p.x),zs=vertices.map(p=>p.z),ys=vertices.map(p=>p.y);
   const l=min(...xs),r=max(...xs),n=min(...zs),f=max(...zs),bottom=min(...ys),top=max(...ys);
   if(abs(face.ny)>.9){
    if(top<2.5&&top-bottom<.05)insert(campusSurfaces,{vertices,y:top,water:face.mat.name==='water'},l,n,r,f);
    continue
   }
   if(abs(face.ny)>.55||top<.45||bottom>4.5||face.mat.leaf||face.mat.name==='light')continue;
   // Project each edge; sloping and carved faces retain their actual outline.
   for(let k=0;k<vertices.length;k++){
    const a=vertices[k],b=vertices[(k+1)%vertices.length],dx=b.x-a.x,dz=b.z-a.z,length=dx*dx+dz*dz;
    if(length<.000001)continue;
    insert(campusCollision,{a,b,dx,dz,length,bottom,top},min(a.x,b.x)-campusRadius,min(a.z,b.z)-campusRadius,max(a.x,b.x)+campusRadius,max(a.z,b.z)+campusRadius)
   }
  }
 }
}
function campusGround(x,z){
 let land=-Infinity,water=false;
 for(const surface of campusSurfaces.get(campusBucket(x,z))||[]){
  if(!campusContains(surface.vertices,x,z))continue;
  if(surface.water)water=true;else land=max(land,surface.y)
 }
 return {land,water}
}
function campusTerrain(x,z){
 const r=regionAt(x,z),ground=campusGround(x,z);
 let height=r?.y||0;
 if(r?.key==='canopy'&&canopyStairFootprint(x,z))height=canopyAccess.base+(canopyAccess.floor-canopyAccess.base)*clamp((-x-canopyAccess.start)/(canopyAccess.end-canopyAccess.start));
 if(r?.key==='library'&&libraryStairFootprint(x,z))height=libraryAccess.base+(libraryAccess.floor-libraryAccess.base)*clamp((x-libraryAccess.start)/(libraryAccess.end-libraryAccess.start));
 const bridge=r?.key==='grounds'&&abs(x)<2.54&&z>=1.12&&z<17.96;
 const stairs=r?.key==='lower'&&x>=3.37&&x<=5.013&&z>=42.6&&z<47.3;
 if(r&&(bridge||stairs||inLocalRegion(r,x,z))){
  const oldArea=area,point=campusLocal(r,x,z);area=r.key;height+=localTerrain(point.x,point.z);area=oldArea
 }
 // Floors, bridges and low platforms remain solid even outside old room bounds.
 if(Number.isFinite(ground.land)&&ground.land<=height+.4)height=max(height,ground.land);
 return height
}
function campusValid(x,z){
 if(!inRect(x,z,[campusBounds.left,campusBounds.near,campusBounds.right,campusBounds.far]))return false;
 const ground=campusGround(x,z);
 if(ground.water&&ground.land<-.1)return false;
 const feet=campusTerrain(x,z);
 for(const wall of campusCollision.get(campusBucket(x,z))||[]){
  if(wall.top<feet+.45||wall.bottom>feet+1.65)continue;
  const t=clamp(((x-wall.a.x)*wall.dx+(z-wall.a.z)*wall.dz)/wall.length);
  if(hypot(x-wall.a.x-t*wall.dx,z-wall.a.z-t*wall.dz)<campusRadius)return false
 }
 return true
}
// Subtract an entrance-sized box from vertical walls. The split preserves UVs,
// normals and materials, so exterior walls retain a visible doorway.
function clipCampusFace(vertices,axis,value,positive){
 const result=[];let a=vertices[vertices.length-1];
 for(const b of vertices){
  const da=(a[axis]-value)*(positive?1:-1),db=(b[axis]-value)*(positive?1:-1);
  if((da>=0)!==(db>=0)){
   const t=da/(da-db),v={...a};for(const k of ['x','y','z','u','v'])v[k]=mix(a[k],b[k],t);result.push(v)
  }
  if(db>=0)result.push(b);a=b
 }
 return result
}
function doorwayPieces(f,door,bottom=-.1,top=3.2,allFaces=false){
 if(!door||!allFaces&&abs(f.ny)>.7)return [f];
 let inside=f.vt,parts=[];
 for(const [axis,value,positive] of [['x',door[0],true],['x',door[2],false],['z',door[1],true],['z',door[3],false],['y',bottom,true],['y',top,false]]){
  if(inside.length<3)break;
  const outside=clipCampusFace(inside,axis,value,!positive);
  if(outside.length>=3)parts.push({...f,vt:outside});
  inside=clipCampusFace(inside,axis,value,positive)
 }
 return parts
}
function buildCampus(){
 if(continuousReady)return;
 const mergedFaces=[],mergedGroups=[],mergedLights=[],keys=[...new Set(zone)];
 const rows=Math.ceil(keys.length/4);
 for(let row=0;row<rows;row++)campusRoads.push([-294,row*90-37,12,row*90-33]);
 // The spine bends around the canopy building instead of crossing its footprint.
 campusRoads.push([-47,-37,-43,17],[-53,13,-43,17],[-53,13,-49,49],[-53,45,-43,49],[-47,45,-43,(rows-1)*90-33]);
 for(let index=0;index<keys.length;index++){
  const key=keys[index];enterArea(key);
  if(key==='canopy'){
   // Ground the elevated roof with a complete shrine and a shaded colonnade.
   const building=group(0,-1,8.56,16);building.canopyBuilding=true;
   box(0,-3.42,8.56,18.7,.6,11.9,0xa99579,'stone');
   box(0,-2.88,8.56,18.9,.12,12.05,0xe4d0ad,'trim');
   box(0,-2.76,8.56,16.2,3.2,8.7,0xffeed7,'lime');
   for(const side of [-1,1]){
    const z=8.56+side*5.32;
    box(0,.12,z,17.7,.27,.36,ebony,'wood');
    box(0,.08,z,17.75,.07,.4,honey,'brass');
    for(const x of [-8.4,-4.2,0,4.2,8.4]){
     box(x,-2.76,z,.62,.24,.62,0xe0c7a0,'stone');
     drum(x,-2.52,z,.16,2.42,.15,redwood,8,'wood');
     box(x,-.1,z,.5,.25,.5,0xe0c7a0,'sand');
     for(const y of [-2.49,-.16])box(x,y,z,.39,.07,.39,gold,'brass');
    }
    const wallZ=8.56+side*4.38;
    box(0,-2.65,wallZ,16.1,.21,.1,0xa9693f,'wood');
    box(0,-.05,wallZ,16.1,.13,.1,0xa9693f,'wood');
    for(const x of [-5.4,-2.7,2.7,5.4]){
     box(x,-1.97,wallZ,1.2,1.52,.12,ebony,'wood');
     for(const edge of [-1,1]){
      box(x+edge*.67,-2.04,wallZ,.11,1.68,.2,redwood,'wood');
      box(x,-1.2+edge*.78,wallZ,1.4,.1,.2,honey,'brass');
     }
     for(let j=-2;j<=2;j++)box(x+j*.2,-1.93,wallZ+side*.09,.04,1.35,.04,honey,'brass');
    }
   }
   verandaDoor(0,-2.76,4.1,1.65,2.65,teak);
   for(const side of [-1,1]){
    box(side*8.22,-2.76,8.56,.22,3.15,9.5,0xe6d0ae,'lime');
    box(side*8.35,-2.5,8.56,.16,.16,9.9,0xb89462,'stone');
   }
   const frame=group(0,2,-13.3,4);frame.canopyEntranceFrame=true;
   framedOpening(0,-13.3,2.32,3.25,0,true);
  }
  if(key==='library'){
   const entranceFrame=group(0,2,-4.535,5);entranceFrame.libraryEntranceFrame=true;
   framedOpening(0,-4.535,2.1,3.05,0,true);
   const eaves=ring(0,4.62,0,5.4,8),crown=ring(0,6.15,0,1.2,8);
   loop(eaves,crown,clay,'tiles');
   for(let j=0;j<8;j++)beam(eaves[j],crown[j],.075,.06,0xc16a3d,5,'wood');
   spire(0,6.15,0,.85)
  }
  const first=zone.indexOf(key),view=sites[first].view;
  const r={key,x:key==='canopy'?canopyAccess.x:key==='library'?libraryAccess.x:key==='lower'?0:key==='upper'?4.16:key==='museum'?-20:-(index%4)*90,y:key==='canopy'?canopyAccess.floor:key==='library'?libraryAccess.floor:key==='lower'?1.14:key==='upper'?3.105:0,z:key==='canopy'?canopyAccess.z:key==='library'?libraryAccess.z:key==='lower'?29.1:key==='upper'?60.8:floor(index/4)*90,rotation:key==='canopy'?PI/2:key==='library'?-PI/2:0,blocks:blocks.map(b=>b.slice()),entryX:key==='grounds'?0:view[0],entryZ:view[2]};
  campusRegions.push(r);
  // Find the first safe point on the approach, then extend the path to it.
  let entry=r.entryZ;
  for(let z=-34;z<=r.entryZ;z+=.1){const p=campusWorld(r,r.entryX,z);if(inLocalRegion(r,p.x,p.z)){entry=z+.25;break}}
  r.door=key==='canopy'?null:key==='grounds'?null:key==='library'?[-1.05,-5.4,1.05,-3]:key==='lower'?[-1.22,-11.5,1.22,-10.4]:key==='upper'?[-1.05,-11.2,1.05,-10.2]:[r.entryX-1.05,-36,r.entryX+1.05,min(r.entryZ,entry+.75)];
  if(!['lower','upper','library','canopy'].includes(key))campusRoads.push([r.x+r.entryX-1,r.z-36,r.x+r.entryX+1,r.z+entry]);
  for(const g of groups){
   if(key==='canopy'&&!g.canopyCore&&!g.canopyEntranceFrame&&!g.canopyBuilding)continue;
   if((key==='lower'||key==='library'||key==='canopy')&&g.leaves)continue;
   const worldCenter=campusWorld(r,g.x,g.z);
   if(g.vegetation){
    const tree=campusWorld(r,g.vegetation.x,g.vegetation.z);
    if(inRect(tree.x,tree.z,[-48,20.5,-9.8,43.3],g.vegetation.r))continue;
   }
   if(g.leaves&&inRect(worldCenter.x,worldCenter.z,[9.8,26.8,26.1,37.0],g.leaves.w))continue;
   if(g.leaves&&inRect(worldCenter.x,worldCenter.z,[-48,20.5,-9.8,43.3],g.leaves.w))continue;
   if(key==='grounds'&&g.leaves&&inRect(g.x,g.z,[-10.7,18,10.7,49.5],g.leaves.w))continue;
   if(key==='grounds'&&g.leaves&&inRect(g.x,g.z,[-.8,47.3,9.12,67.55],g.leaves.w))continue;
   if(g.leaves&&inRect(g.x+r.x,g.z+r.z,[-.8,47.3,9.12,67.55],g.leaves.w))continue;
   if(key!=='grounds'&&(abs(g.x)>38||abs(g.z)>38))continue;
   if(g.leaves&&campusRoads.some(p=>inRect(g.x+r.x,g.z+r.z,p,3)))continue;
   const start=mergedFaces.length;let leaves=null;
   for(let j=g.from;j<g.to;j++){
    const f=FACES[j],xs=f.vt.map(v=>v.x),zs=f.vt.map(v=>v.z);
    // Local scenery planes are replaced by the shared ground below.
    if(key!=='grounds'&&(max(...xs)-min(...xs)>65||max(...zs)-min(...zs)>65))continue;
    let shell=[f];
    if(!g.leaves){
     if(key==='grounds')shell=doorwayPieces(f,[-10.7,18.28,10.7,49.5],1.13,6.99,true).flatMap(part=>doorwayPieces(part,[-.8,49.5,9.12,67.55],3.09,8.2,true)).flatMap(part=>doorwayPieces(part,[9.8,26.8,26.1,37.0],1.13,11.0,true));
     if(key==='lower'&&(abs(f.ny)>.7||min(...zs)>19.4))shell=doorwayPieces(f,[3.0,18.2,5.33,20.5],1.88,7.1,true)
     if(key==='grounds')shell=shell.flatMap(part=>doorwayPieces(part,[-29.6,21.4,-9.8,42.4],1.13,11,true));
     if(key==='canopy'&&!g.canopyEntranceFrame&&!g.canopyBuilding)shell=shell.flatMap(part=>doorwayPieces(part,[-1.24,-24,1.24,-11.6],-9,6,true));
     if(key==='lower')shell=shell.flatMap(part=>doorwayPieces(part,[-10.7,1.62,-9.8,4.02],-.05,2.7,true));
     if(key==='lower')shell=shell.flatMap(part=>doorwayPieces(part,[9.8,1.62,10.7,4.02],-.05,2.7,true))
    }
    const opening=key==='library'&&!g.libraryEntranceFrame?[-1.23,-5.4,1.23,-3]:r.door;
    // Clear shelf boards as well as wall faces from the library opening;
    // keep its floor and the carved entrance frame intact.
    const clearShelfBoards=key==='library'&&!g.libraryEntranceFrame;
    for(const part of shell.flatMap(face=>doorwayPieces(face,g.leaves?null:opening,
      clearShelfBoards ? .015 : -.1,clearShelfBoards ? 3.24 : 3.2,clearShelfBoards))){
     const c=cos(r.rotation),s=sin(r.rotation);
     const vt=part.vt.map(v=>{const p=campusWorld(r,v.x,v.z);return {...v,x:p.x,y:v.y+r.y,z:p.z}});
     mergedFaces.push({...part,vt,nx:part.nx*c-part.nz*s,nz:part.nx*s+part.nz*c});if(g.leaves)leaves={...g.leaves,vt}
    }
   }
   if(mergedFaces.length>start)mergedGroups.push({...g,x:worldCenter.x,y:g.y+r.y,z:worldCenter.z,from:start,to:mergedFaces.length,leaves})
  }
  mergedLights.push(...lights.map(([x,y,z,s])=>{const p=campusWorld(r,x,z);return [p.x,y+r.y,p.z,s]}));
 }
 FACES=mergedFaces;groups=mergedGroups;lights=mergedLights;blocks=[];
 group(-130,-.25,175,360,650);plane(-130,-.25,175,360,450,0x789957,'lawn');
 // A level landing joins the existing right-hand staircase to the upper doorway.
 group(4.16,4.6,48.85,4.5);
 plane(4.16,3.105,48.85,2.32,3.3,0xe29861,'floorboards');
 for(const s of [-1,1])box(4.16+s*1.21,3.105,48.85,.14,3.15,3.3,0xffeed3,'lime');
 plane(4.16,6.255,48.85,2.54,3.3,0xf6d7ac,'lotus');
 group(libraryAccess.x,1.6,libraryAccess.z,8);
 box(libraryAccess.x,-.12,libraryAccess.z,9.6,3.4,9.6,0xc3b19a,'stone');
 // The pictured Hevisi side railing opens onto a real staircase to stop 12.
 group(13,2.7,libraryAccess.z,6);
 const rise=(libraryAccess.floor-libraryAccess.base)/12,tread=(libraryAccess.end-libraryAccess.start)/12;
 for(let i=0;i<12;i++){
  const x=libraryAccess.start+(i+.5)*tread;
  box(x,libraryAccess.base,libraryAccess.z,tread+.012,(i+1)*rise,2.2,0xc79b70,'wood');
  box(x,libraryAccess.base+(i+1)*rise+.004,libraryAccess.z,tread+.025,.025,2.22,0xe9d2a9,'trim')
 }
 box((libraryAccess.end+16.82)/2,libraryAccess.floor-.15,libraryAccess.z,16.82-libraryAccess.end,.15,2.24,0xc79b70,'wood');
 for(const s of [-1,1]){
  const z=libraryAccess.z+s*1.16;
  beam([libraryAccess.start,libraryAccess.base+.93,z],[libraryAccess.end,libraryAccess.floor+.93,z],.075,.075,redwood,6,'wood');
  beam([libraryAccess.end,libraryAccess.floor+.93,z],[16.5,libraryAccess.floor+.93,z],.075,.075,redwood,6,'wood');
  for(let i=0;i<=12;i++){
   const x=libraryAccess.start+i*tread,y=libraryAccess.base+i*rise;
   box(x,y,z,.075,.91,.075,redwood,'wood')
  }
 }
 const libraryLeaves=group(16.86,4.8,libraryAccess.z,2);libraryLeaves.interactiveDoor='library';
 for(const s of [-1,1])box(16.86,libraryAccess.floor,libraryAccess.z+s*1.14,.92,2.9,.12,ebony,'wood');
 if(!byName.librarySign)material('librarySign',512,1,(g,n)=>{
  g.fillStyle='#193e39';g.fillRect(0,0,n,n);g.strokeStyle='#efd39a';g.lineWidth=9;g.strokeRect(12,12,n-24,n-24);
  g.fillStyle='#fff0bf';g.textAlign='center';g.textBaseline='middle';g.font='bold 52px sans-serif';g.translate(n/2,n/2);g.scale(1,4.6);g.fillText('12 · LIBRARY',0,0)
 });
 group(16.03,6.65,libraryAccess.z,2);
 box(16.05,6.42,libraryAccess.z,.12,.54,2.38,teak,'wood');
 polygon([[15.98,6.88,33.09],[15.98,6.88,30.75],[15.98,6.46,30.75],[15.98,6.46,33.09]],0xffffff,'librarySign',fullUV);
 // The raised viewing terrace has a continuous retaining base down to ground.
 group(-24,1.4,canopyAccess.z,16);
 box(-24,-.12,canopyAccess.z,10.7,3.12,20.8,0xb5a18a,'stone');
 box(-24,2.88,canopyAccess.z,10.85,.13,20.95,0xe3cfae,'trim');
 // West Hevisi stairs lead directly to the elevated Golden Canopy terrace.
 group(-15,3.1,canopyAccess.z,8);
 const canopyRise=(canopyAccess.floor-canopyAccess.base)/14,canopyTread=(canopyAccess.end-canopyAccess.start)/14;
 for(let i=0;i<14;i++){
  const x=-canopyAccess.start-(i+.5)*canopyTread,y=canopyAccess.base+(i+1)*canopyRise;
  box(x,canopyAccess.base,canopyAccess.z,canopyTread+.015,(i+1)*canopyRise,2.2,0xc3aa88,'stone');
  box(x,y,canopyAccess.z,canopyTread+.025,.028,2.24,0xf2d9ae,'trim');
 }
 box(-(canopyAccess.end+canopyAccess.landingEnd)/2,canopyAccess.floor-.16,canopyAccess.z,canopyAccess.landingEnd-canopyAccess.end,.16,2.24,0xba8e60,'wood');
 for(const side of [-1,1]){
  const z=canopyAccess.z+side*1.16;
  beam([-canopyAccess.start,canopyAccess.base+1,z],[-canopyAccess.end,canopyAccess.floor+1,z],.095,.095,redwood,6,'wood');
  beam([-canopyAccess.end,canopyAccess.floor+1,z],[-18.5,canopyAccess.floor+1,z],.095,.095,redwood,6,'wood');
  for(let i=0;i<=14;i++){
   const x=-canopyAccess.start-i*canopyTread,y=canopyAccess.base+i*canopyRise;
   box(x,y,z,.085,.96,.085,redwood,'wood');
   box(x,y+.76,z,.105,.085,.105,gold,'brass');
  }
 }
 if(!byName.canopySign)material('canopySign',512,1,(g,n)=>{
  g.fillStyle='#193e39';g.fillRect(0,0,n,n);g.strokeStyle='#efd39a';g.lineWidth=9;g.strokeRect(12,12,n-24,n-24);
  g.fillStyle='#fff0bf';g.textAlign='center';g.textBaseline='middle';g.font='bold 40px sans-serif';g.translate(n/2,n/2);g.scale(1,4.6);g.fillText('16 · GOLDEN CANOPY',0,0)
 });
 group(-18.25,6.8,canopyAccess.z,3);
 box(-18.25,6.55,canopyAccess.z,.12,.46,2.7,teak,'wood');
 polygon([[-18.17,6.98,30.62],[-18.17,6.98,33.22],[-18.17,6.58,33.22],[-18.17,6.58,30.62]],0xffffff,'canopySign',fullUV);
 for(const [l,n,r,f] of campusRoads){
  group((l+r)/2,0,(n+f)/2,hypot(r-l,f-n)/2+2,650);
  plane((l+r)/2,.015,(n+f)/2,r-l,f-n,0xd6bb8e,'paving')
 }
 // Viewpoints and models use precisely the same world offsets.
 for(const [i,site] of sites.entries()){
  const r=campusRegions.find(r=>r.key===zone[i]);
  site.localView=site.view.slice();
  for(const name of ['view','mobile'])if(site[name]){
   const a=site[name],p=campusWorld(r,a[0],a[2]);site[name]=[p.x,a[1]+r.y,p.z,a[3]-r.rotation,a[4],a[5]]
  }
 }
 for(const row of itinerary){const r=campusRegions.find(r=>r.key===zone[row[0]]),p=campusWorld(r,row[1],row[2]);row[1]=p.x;row[2]=p.z;row[3]-=r.rotation}
 indexCampusGeometry();
 area='grounds';indoor=false;continuousReady=true;
 for(const id of ['enter','previous','next','guide'])$(id).hidden=true;
}
function updateCampusPoint(){
 const r=regionAt(pos.x,pos.z);area=r?.key||'campus';indoor=false;
 if(r?.key==='lower'){setPoint(pos.z-r.z< -2?6:pos.z-r.z<7.89?7:8);return}
 if(r?.key==='upper'){setPoint(pos.z-r.z<0?9:10);return}
 let nearest=spot,best=Infinity;
 for(let i=0;i<sites.length;i++){
  if(r&&zone[i]!==r.key)continue;
  const s=sites[i].view,d=hypot(s[0]-pos.x,s[2]-pos.z);
  if(d<best){best=d;nearest=i}
 }
 if(nearest!==spot)setPoint(nearest)
}
function drawCampusMap(big=false){
 const canvas=$(big?'bigMap':'mini');
 if(big){canvas.width=740;canvas.height=910}
 const g=canvas.getContext('2d'),w=g.canvas.width,h=g.canvas.height;
 const scale=big?min(w/370,h/455):w/110;
 const X=x=>big?(x+315)*scale+(w-370*scale)/2:w/2+(x-pos.x)*scale;
 const Z=z=>big?(405-z)*scale+(h-455*scale)/2:h/2-(z-pos.z)*scale;
 g.fillStyle='#38594a';g.fillRect(0,0,w,h);
 for(const [l,n,r,f] of campusRoads){g.fillStyle='#cfb78d';g.fillRect(X(l),Z(f),(r-l)*scale,(f-n)*scale)}
 for(const r of campusRegions){
  g.fillStyle='#a07a52';g.fillRect(X(r.x-18),Z(r.z+20),36*scale,40*scale)
 }
 const markers=[];
 g.textAlign='center';g.textBaseline='middle';g.font='bold '+(big?20:10)+'px sans-serif';
 for(let i=0;i<sites.length;i++){
  const s=sites[i].view,originX=X(s[0]),originZ=Z(s[2]);let x=originX,z=originZ;
  if(big){
   for(let ring=0;ring<5;ring++){
    let found=false;
    for(let j=0;j<(ring?8:1);j++){
     const a=j*TAU/8,cx=originX+ring*34*cos(a),cz=originZ+ring*34*sin(a);
     if(cx<16||cx>w-16||cz<16||cz>h-16||markers.some(p=>hypot(p.x-cx,p.z-cz)<33))continue;
     x=cx;z=cz;found=true;break
    }
    if(found)break
   }
   if(hypot(x-originX,z-originZ)>1)line(g,'#ffebbd99',1.5,originX,originZ,x,z)
  }
  markers.push({x,z});
  g.fillStyle=i===spot?'#ffdf8f':'#153539';g.beginPath();g.arc(x,z,big?15:7,0,TAU);g.fill();
  g.fillStyle=i===spot?'#153539':'#fff8dc';g.fillText(String(i+1),x,z)
 }
 g.save();g.translate(X(pos.x),Z(pos.z));g.rotate(pos.yaw);
 poly(g,'#fff6ce',[[0,-11],[7,7],[0,3],[-7,7]]);g.restore()
 if(big)g.canvas.onclick=e=>{
  const rect=g.canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*w/rect.width,z=(e.clientY-rect.top)*h/rect.height;
  let nearest=-1,best=28;
  for(let i=0;i<markers.length;i++){const p=markers[i],d=hypot(p.x-x,p.z-z);if(d<best){best=d;nearest=i}}
  if(nearest>=0){$('panel').close();openInfo('about',nearest)}
 }
}
