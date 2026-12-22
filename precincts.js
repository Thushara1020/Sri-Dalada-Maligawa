'use strict';
// Each space uses the same world coordinates as its own small floor plan.
// The tunnel and both ground-floor halls connect continuously, as do the
// upper antechamber and the gallery looking into the shrine.
let area='grounds',indoor=false,groundsScene,prepared=false;
const zone=['grounds','grounds','grounds','grounds','grounds','grounds','lower','lower','lower','upper','upper','library','museum','audience','world'];
const ebony=0x42201b,redwood=0x803929,saffron=0xffbb54,honey=0xf4bf69,pearl=0xffedc9,bronze=0xb26b2c,peacock=0x194849,wine=0x9d2025,maroon=0x67181b,silver=0xe7e5dd;
const lacquer=(x,y,z,w,h,d,c=redwood,a=0)=>box(x,y,z,w,h,d,c,'wood',a);
function flower(g,x,y,r,col='#ffe6a7',bg='#8a271f',petals=8){
 g.save();g.translate(x,y);g.scale(r,r);
 for(let i=0;i<petals;i++){
  g.rotate(TAU/petals);g.fillStyle=col;
  g.beginPath();g.moveTo(0,-.03);g.bezierCurveTo(-.47,-.35,-.14,-.76,0,-1);g.bezierCurveTo(.14,-.76,.47,-.35,0,-.03);g.fill();
  dot(g,bg,0,-.49,.054,.23)
 }
 dot(g,bg,0,0,.26);dot(g,col,0,0,.19);dot(g,bg,0,0,.087);g.restore()
}
function deco(g,n,bg,accent,mid){
 g.fillStyle=bg;g.fillRect(0,0,n,n);const r=n/2;
 for(let i of [0,1])for(let j of [0,1])flower(g,n*i,n*j,.61*r,accent,mid,10);
 let j=0;for(let c of [accent,mid,accent,bg,accent,mid,accent,bg]){
  dot(g,c,r,r,r*[.987,.966,.91,.889,.739,.702,.63,.61][j++])
 }
 for(let i=0;i<24;i++){
  let x=r+r*.805*cos(i*TAU/24),y=r+r*.805*sin(i*TAU/24);
  dot(g,accent,x,y,n*.024);dot(g,mid,x,y,n*.013)
 }
 flower(g,r,r,.58*r,accent,mid,12);flower(g,r,r,.35*r,mid,accent,8);grain(g,n,13)
}
function mural(g,n){
 // Original side-profile figures and foliage in a Kandyan colour palette.
 g.scale(n/512,n/512);g.fillStyle='#ffd983';g.fillRect(0,0,512,512);
 const dark='#4b241d',verm='#aa351e',iv='#fff3d4',golden='#efb940',jade='#236051';
 for(let a of [12,474]){g.fillStyle=verm;g.fillRect(0,a,512,26);for(let i=0;i<16;i++)flower(g,16+32*i,a+13,12,iv,verm)}
 for(let i=0;i<5;i++){
  let x=8+i*121;
  for(let j=0;j<7;j++){
   let y=78+j*62;
   flower(g,x+(j%2)*42,y,14,'#eaac55','#ffde92')
  }
 }
 function shape(col,pts){poly(g,col,pts);g.strokeStyle=dark;g.lineWidth=2.7;g.stroke()}
 for(let i=0;i<2;i++){
  g.save();g.translate(i*256+6,0);const sash=i?jade:verm,skin='#c77741';
  shape(skin,[[94,344],[117,350],[107,423],[147,444],[141,450],[84,446],[80,431]]);
  shape(skin,[[125,351],[155,344],[160,420],[207,438],[202,445],[143,443],[132,427]]);
  shape(iv,[[79,252],[138,244],[184,392],[55,398]]);
  for(let j=0;j<7;j++)line(g,'#bc7b45',2,88+j*7,255,62+j*19,392);
  shape(sash,[[57,380],[182,377],[184,392],[55,398]]);
  shape(iv,[[87,158],[124,162],[157,198],[139,257],[80,257],[47,206],[57,175]]);
  shape(skin,[[92,133],[123,132],[124,169],[111,189],[88,163]]);
  shape(skin,[[83,99],[136,99],[138,123],[151,135],[138,137],[133,159],[114,161],[80,137]]);
  dot(g,dark,128,123,5,2.5);line(g,dark,2,121,117,135,116);
  dot(g,dark,83,111,15,30);dot(g,dark,68,125,17);
  dot(g,golden,99,139,6,10);dot(g,verm,99,139,3,5);
  shape(iv,[[58,107],[53,88],[88,55],[144,84],[147,106]]);
  shape(sash,[[56,87],[143,85],[147,99],[56,101]]);
  flower(g,104,89,11,golden,sash);shape(sash,[[70,153],[123,234],[105,251],[57,181]]);
  shape(sash,[[73,243],[145,242],[153,268],[72,268]]);
  for(let j=0;j<4;j++)flower(g,84+j*18,254,9,golden,sash);
  shape(skin,[[79,209],[109,215],[127,231],[172,188],[181,166],[189,156],[192,192],[144,251],[117,246],[85,238]]);
  shape(iv,[[55,184],[71,166],[96,170],[114,203],[81,231],[55,220]]);
  line(g,sash,6,81,223,111,199);line(g,golden,7,156,202,171,216);
  dot(g,verm,190,164,6,13);flower(g,193,147,16,'#d46a55','#fff3c4');
  g.restore()
 }
}
function palaceMaterials(){
 if(prepared)return;prepared=true;museumMaterials();
 material('lotus',256,.91,(g,n)=>deco(g,n,'#932d24','#ffdf89','#184c4e'));
 material('lac',256,.61,(g,n)=>deco(g,n,'#451818','#edb86d','#a82d24'));
 material('blueInlay',256,1.25,(g,n)=>deco(g,n,'#134d54','#f2cb83','#842b21'));
 material('sand',256,.78,(g,n)=>deco(g,n,'#b58b53','#fae2a4','#8c5734'));
 material('drape',256,.71,(g,n)=>{
  let g1=g.createLinearGradient(0,0,n,0);
  ['#69151d','#a82223','#e24637','#b11f26','#580c1a','#6d0e1d','#c7272c','#e4493d','#69151d'].forEach((c,i)=>g1.addColorStop(i/8,c));
  g.fillStyle=g1;g.fillRect(0,0,n,n);grain(g,n,18)
 });
 material('goldLeaf',256,.72,(g,n)=>{
  let m=g.createLinearGradient(0,0,n,n*.34);
  ['#d3822e','#ffeca0','#ffc647','#e39a33','#fff3c6','#f6c346','#ebaa32','#d3822e'].forEach((c,i)=>m.addColorStop(i/7,c));
  g.fillStyle=m;g.fillRect(0,0,n,n);grain(g,n,19)
 });
 material('procession',512,1,mural);
 material('tileHall',512,4,(g,n)=>{
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){
   let l=rand(185,234);g.fillStyle=grey(l-90);g.fillRect(i*74,j*74,74,74);g.fillStyle=grey(l);g.fillRect(i*74+1,j*74+1,73,73)
  }grain(g,n,18)
 });
 material('floorboards',512,4,(g,n)=>{
  g.fillStyle='#714436';g.fillRect(0,0,n,n);
  for(let i=0;i<16;i++)for(let j=-1;j<3;j++){
   const x=i*32,y=j*256+(i%2)*128,k=rand(160,233);
   g.fillStyle=grey(k);g.fillRect(x+1,y+1,31,254);
   for(let q=0;q<12;q++)line(g,'#44251724',rand(.8,2.4),x+q*2.6,y,x+q*2.6,y+rand(42,256))
  }grain(g,n,13)
 });
 material('cloth',256,1.4,(g,n)=>{
  g.fillStyle='#9b2023';g.fillRect(0,0,n,n);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)flower(g,i*64,j*64,(i+j)%2?12:26,'#cb5942','#7f1e25');
  grain(g,n,18)
 });
 material('book',256,.58,(g,n)=>{
  for(let j=0;j<n;j++){g.fillStyle=grey(rand(120,240));g.fillRect(0,j,n,1)}
  grain(g,n,17)
 });
 material('mandala',512,1,(g,n)=>deco(g,n,'#7c1c19','#ffd164','#973925'));
 material('incense',128,.5,(g,n)=>plaster(g,n,246));
 material('parchment',512,1,(g,n)=>{
  plaster(g,n,227);g.fillStyle='#603c25';
  for(let i=0;i<6;i++)for(let j=0;j<43;j++){
   if(j%11===0)continue;
   let x=13+j*11.35,y=70+i*77;
   g.beginPath();g.lineWidth=2.8;g.strokeStyle='#6d422a';
   g.ellipse(x,y,4.8,rand(10,21),0,0,TAU);g.stroke();line(g,'#664523',2.4,x+4,y-rand(8,22),x+4,y+rand(10,29))
  }
 });
 material('halo',512,1,(g,n)=>{
  const r=n/2;g.fillStyle='#8f2720';g.fillRect(0,0,n,n);
  let grad=g.createRadialGradient(r,r,0,r,r,r);grad.addColorStop(0,'#fff8bf');grad.addColorStop(.51,'#ffd355');grad.addColorStop(1,'#a83c19');dot(g,grad,r,r,r);
  for(let i=0;i<96;i++){
   let a=i*TAU/96,d=i%2?244:216;poly(g,'#ffd879',[[r+cos(a-.06)*88,r+sin(a-.06)*88],[r+cos(a)*d,r+sin(a)*d],[r+cos(a+.06)*88,r+sin(a+.06)*88]])
  }
  dot(g,'#ffefa1',r,r,134);dot(g,'#f2ae44',r,r,124)
 });
}
const gilt=(x,y,z,w,h,d,a=0)=>box(x,y,z,w,h,d,0xfff5ca,'goldLeaf',a);
function plaque(x,y,z,w,h,m,c=0xffffff,a=0){
 const u=cos(a)*w/2,v=sin(a)*w/2;
 polygon([[x-u,y+h,z-v],[x+u,y+h,z+v],[x+u,y,z+v],[x-u,y,z-v]],c,m,fullUV)
}
function disc(x,y,z,r,t,col=0xffffff){
 for(let j=0;j<44;j++){
  const a=TAU*j/44,b=TAU*(j+1)/44;
  polygon([[x,y,z],[x+cos(a)*r,y+sin(a)*r,z],[x+cos(b)*r,y+sin(b)*r,z]],col,t,[[.5,.5],[.5+.499*cos(a),.5-.499*sin(a)],[.5+.499*cos(b),.5-.499*sin(b)]])
 }
}
function rail(x,y,z,w,d,h=1){
 const n=max(3,round(max(w,d)/.23));
 lacquer(x,y,z,w+.12,.08,d+.12,ebony);lacquer(x,y+h,z,w+.14,.11,d+.14,redwood);
 for(let k=0;k<n+1;k++){
  let X=x+(k/n-.5)*w,Z=z+(k/n-.5)*d;
  drum(X,y,Z,.051,h,.051,redwood,5);
  drum(X,y+h*.42,Z,.073,.136,.083,honey,5);
 }
}
function colBase(x,z,h,wood=false,r=.46){
 const c=wood?(area==='audience'?0xb16a40:0x86462d):0xd4c6ad,m=wood?'wood':'lime';
 const B=(y,s,v,col=c,t=m)=>box(x,y,z,s*r,v,s*r,col,t);
 B(0,1.58,.18,wood?0x644131:0xa39483);B(.18,1.4,.15);B(.33,1.2,.34);B(.67,1.38,.09);
 drum(x,.76,z,r*.61,.23,r*.47,c,8,m);
 drum(x,.99,z,r*.47,h-2.41,r*.47,c,8,m);
 B(h-1.45,1.04,.42);B(h-1.03,1.2,.32);B(h-.72,1.42,.18);B(h-.54,1.66,.18);
 for(let y of [.27,.64,1.04,h-1.56,h-.98,h-.56])B(y,1.27,.063,wood?0xc07a41:0xb3a48d);
 for(let i of [-1,1]){
  for(let y of [.36,h-1.4]){
   const m1=wood?'lac':'sand';plaque(x,y,z+i*r*.608,r*.7,.31,m1,wood?0xb18155:0xbfb7ad);
   plaque(x+i*r*.606,y,z,r*.72,.32,m1,wood?0xc49563:0xfff5da,PI/2)
  }
  beam([x,h-1.03,z],[x+i*.95,h-.2,z],.17,.13,wood?0x804329:0x8f5241,4,'wood');
  beam([x,h-.77,z],[x,h-.17,z+i*.74],.12,.124,redwood,4,'wood')
 }
 lacquer(x,h-.4,z,1.11,.14,.89,redwood);lacquer(x,h-.27,z,1.52,.17,.79,ebony);
 lacquer(x,h-.12,z,1.89,.12,.62,redwood);
 blocks.push([x,z,r+.13])
}
function flame(x,y,z,r=.83){
 drum(x,y,z,.049*r,.11*r,.03*r,0xffbc55,6,'light');
 drum(x,y+.11*r,z,.031*r,.088*r,.002*r,0xffef9c,6,'light');
 lights.push([x,y+.08*r,z,.49*r])
}
function lampStand(x,z,h=1.58,base=0){
 const k=h/1.58;
 spindle(x,base,z,[[0,.29],[.06,.29],[.17,.16],[.23,.19],[.32,.082],[.66,.052],[.72,.096],[.79,.057],[1.16,.049],[1.25,.101],[1.32,.29],[1.37,.29],[1.4,.13],[1.49,.051],[1.61,.004]].map(([a,b])=>[a*k,b*k]),0xffde86,9,'brass');
 for(let i=0;i<4;i++)flame(x+.22*k*cos(i*PI/2),base+1.38*k,z+.22*k*sin(i*PI/2),k*.87)
}
function pendant(x,z,h,l=1.3,r=.238){
 const y=h-l;beam([x,h,z],[x,y+.13,z],.018,.022,bronze);
 drum(x,y+.24,z,r*1.32,.18,r*.22,0xd19a50,8,'brass');
 drum(x,y-.17,z,r*.64,.41,r,0xffdd91,8,'light');
 drum(x,y-.27,z,r*.29,.12,r*.82,honey,8,'brass');
 for(let j=0;j<8;j++){
  const a=j*PI/4-PI/8;beam([x+r*.67*cos(a),y-.17,z+r*.67*sin(a)],[x+r*cos(a),y+.24,z+r*sin(a)],.015,.018,bronze,4)
 }
 lights.push([x,y,z,r*3.8])
}
function carpet(x,z,w,d){
 plane(x,.022,z,w,d,0xffffff,'cloth');
 for(let s of [-1,1]){
  plane(x+s*(w/2-.16),.029,z,.19,d,0xffdd8f,'sand');
  for(let o of [.021,.285])plane(x+s*(w*.5-o),.033,z,.036,d,0xffc76c)
 }
}
function coffer(z,w,d,h,t='lotus'){
 plane(0,h+.037,z,w+.14,d+.13,0xf6d7ac,t);
 for(let i=-1;i<=1;i+=2)lacquer(i*(w/2-.17),h-.25,z,.37,.29,d,ebony);
 for(let i=0;i<=Math.round(d/1.7);i++){
  let zz=z+d*(i/Math.round(d/1.7)-.5);
  lacquer(0,h-.156,zz,w,.19,.18,0x643323);
  box(0,h-.17,zz,w,.018,.057,honey)
 }
 for(let i=-1;i<2;i++)lacquer(i*w*.243,h-.225,z,.18,.245,d,ebony)
}
function framedOpening(x,z,w,h,y=0,metal=false){
 let k=metal?0xdfdfcf:0xffe194;
 for(let s of [-1,1]){
  let u=x+s*(w/2+.213);
  lacquer(u,y,z,.45,h+.18,.48,ebony);
  box(u,y+.15,z-.245,.32,h-.15,.035,k,metal?'sand':'lac');
  for(let j of [-1,1])box(u+j*.196,y,z-.28,.045,h+.11,.059,k,metal?'incense':'brass');
  box(u,y,z,.61,.26,.68,k,'lime');
  box(u,y+h-.36,z,.55,.29,.57,k,'sand')
 }
 lacquer(x,y+h,z,w+1.41,.4,.69,ebony);
 box(x,y+h+.02,z-.382,w+1.32,.34,.09,k,metal?'sand':'lotus');
 for(let i of [0,.397])box(x,y+h+i,z-.36,w+1.58,.056,.24,k);
 box(x,y+h+.46,z,w+1.51,.123,.91,0x8c4226,'wood');
 disc(x,y+h+.255,z-.445,.294,'mandala')
}
function blossomTray(x,y,z,s=.66,pink=false){
 drum(x,y,z,s*.52,.08,s,silver,14);drum(x,y+.076,z,s,.041,s*.91,0xfff7de,14);
 for(let i=0;i<18;i++){
  const a=i*2.4,b=s*sqrt((i+.5)/19)*.83,u=x+cos(a)*b,v=z+sin(a)*b;
  const c=pink&&i%3===0?0xff89a4:0xfff9df;
  drum(u,y+.096,v,s*.146,.08,s*.21,c,6);drum(u,y+.171,v,s*.19,.064,s*.02,c,6)
 }
}
function grove(x,z,h=6){
 for(let i=0;i<3;i++)billboard(x+rand(-2,2),h*(.42+.28*i),z+rand(-1,1),h*rand(.92,1.38),h*rand(.81,1.29),'crown'+(i===2&&rnd()>.77?3:i),0xfffeed)
}
function gardenOutside(z,wide){
 group(0,0,z,84);plane(0,-.2,z,100,98,0x97b742,'lawn');
 for(let j=0;j<26;j++){const a=TAU*j/26;grove(wide*cos(a),z+wide*sin(a),rand(6,11))}
}
function drumPair(x,z,dir){
 group(x,1,z,2.7);
 let L=[x-.56,1.14,z+.42*dir],R=[x+.56,1.14,z-.42*dir];
 for(let sign of [-1,1]){
  beam([x+.56*sign,.03,z-.35],[x-.4*sign,1.21,z+.18],.08,.08,ebony,4);
  beam([x+.56*sign,.03,z+.32],[x-.36*sign,1.21,z+.14],.082,.075,teak,4);
 }
 beam(L,R,.36,.36,0xb35825,14,'wood');
 for(let a of [.01,.075,.47,.52,.94,.995])beam(lerp(L,R,a-.02),lerp(L,R,a+.02),.38,.38,honey,14);
 for(let i=0;i<16;i++){
  let P=(a,j)=>plus(lerp(L,R,a),[.229*dir*cos(j*PI/8),.386*sin(j*PI/8),.31*cos(j*PI/8)]);
  beam(P(.06,i),P(.94,i+1),.015,.015,ivory,4);
 }
 for(let sign of [-1,1]){
  const o=sign<0?L:R;
  beam(o,lerp(L,R,sign<0?-.04:1.04),.354,.356,0xffe5ac,16);
  const xx=x+dir*.57+sign*.292,zz=z-.54;
  drum(xx,.04,zz,.185,.53,.269,0x983826,10,'wood');
  drum(xx,.5,zz,.279,.083,.28,honey,12);
  drum(xx,.571,zz,.26,.037,.26,0xffeabf,14);
  for(let j=0;j<10;j++)beam([xx+.19*cos(j*PI/5),.07,zz+.19*sin(j*PI/5)],[xx+.27*cos(j*PI/5+.22),.54,zz+.27*sin(j*PI/5+.22)],.009,.009,pearl,4)
 }
 blocks.push([x,z,.95],[x+.5*dir,z-.47,.84])
}
function passage(){
 group(0,1.8,-6.75,8);
 plane(0,0,-6.53,2.78,9.23,0xc59d85,'tileHall');
 for(let s of [-1,1]){
  box(s*1.37,-.03,-6.56,.18,1.93,9.16,0xefcc91,'lime');
  for(let i=0;i<4;i++){
   let z=-9.91+i*2.25;
   if(s>0)plaque(s*1.264,.26,z,2.21,1.5,'procession',0xfff4d9,PI/2);
   else polygon([[-1.264,1.76,z-1.105],[-1.264,1.76,z+1.105],[-1.264,.26,z+1.105],[-1.264,.26,z-1.105]],0xfff4d9,'procession',fullUV)
  }
  for(let [y,h,c,t] of [[0,.225,redwood,'wood'],[.22,.044,0xfbca67,'brass'],[1.76,.15,ivory,'trim']])box(s*1.255,y,-6.58,.074,h,9.14,c,t);
  box(s*1.175,.135,-6.57,.155,.047,9.19,0xffb554,'light')
 }
 for(let j=0;j<24;j++){
  const P=(k,z,r=1.28)=>[cos(k*PI/24)*r,1.88+r*sin(k*PI/24),z];
  polygon([P(j,-11.11),P(j+1,-11.11),P(j+1,-1.98),P(j,-1.98)],0xffe5be,'lotus',[[j*.207,0],[(j+1)*.207,0],[(j+1)*.207,10.99],[j*.207,10.99]]);
  for(let i=0;i<5;i++){
   const z=-11.012+i*2.24;
   beam(P(j,z,1.244),P(j+1,z,1.244),.054,.054,0x8d421f,4);
   beam(P(j,z-.04,1.232),P(j+1,z-.04,1.232),.024,.024,0xf6c874,4)
  }
 }
 for(let i=0;i<5;i++)for(let s of [-1,1])box(s*1.217,.14,-11.012+i*2.24,.1,1.75,.075,redwood,'wood');
 for(let i=0;i<4;i++)pendant(0,-9.89+i*2.25,3.18,.399,.115);
 box(0,0,-11.23,3.17,3.52,.24,0x421d13,'wood');
 plaque(0,.29,-11.097,2.12,2.38,'blueInlay');
 for(let s of [-1,1])gilt(s*.61,.55,-11.014,.071,1.75,.081);
}
function oval(x,y,z,rx,ry,rz,col,mat='plain',n=12){
 let prev;
 for(let i=0;i<=7;i++){
  let a=PI*(i/7-.5),p=ring(x,y+ry*sin(a),z,max(.003,cos(a))*rx,n);
  for(let v of p)v[2]=z+(v[2]-z)*rz/rx;
  if(prev)loop(prev,p,col,mat,false);prev=p
 }
}
function seatedImage(x,y,z){
 // A seated, robed sculpture in the lower image house.
 const c=0xffc054,robe=0xff952a;
 disc(x,y+1.737,z+.69,1.004,'halo');
 oval(x,y+.24,z,.99,.255,.495,robe,'goldLeaf',20);
 for(let s of [-1,1]){
  oval(x+s*.49,y+.254,z-.136,.604,.21,.46,robe,'plain',16);
  oval(x+s*.202,y+.43,z-.298,.25,.111,.113,c)
 }
 spindle(x,y+.22,z,[[0,.54],[.264,.49],[.59,.394],[.906,.508],[1.061,.496],[1.166,.265],[1.274,.162]],robe,20);
 for(let j=0;j<5;j++)beam([x-.18,y+.674+.096*j,z-.364],[x+.396,y+1.012+.081*j,z-.258],.029,.019,0xe3751a,7);
 for(let s of [-1,1]){
  oval(x+s*.493,y+1.133,z,.193,.228,.224,robe);
  beam([x+s*.51,y+1.19,z],[x+s*.58,y+.63,z-.161],.175,.138,robe,10);
  oval(x+s*.56,y+.637,z-.172,.135,.157,.136,c);
  beam([x+s*.59,y+.602,z-.191],[x+s*.128,y+.538,z-.528],.123,.079,c,12);
  oval(x+s*.066,y+.537+s*.033,z-.542,.174,.07,.088,c)
 }
 drum(x,y+1.35,z,.157,.26,.166,c,16);
 oval(x,y+1.764,z,.293,.395,.269,0xffce68,'plain',20);
 for(let s of [-1,1]){
  oval(x+s*.278,y+1.688,z,.052,.169,.077,c);
  beam([x+.046*s,y+1.767,z-.266],[x+s*.154,y+1.779,z-.227],.011,.014,0x61301c,5);
  beam([x+.04*s,y+1.819,z-.263],[x+s*.177,y+1.839,z-.201],.014,.007,0x61301c,6)
 }
 beam([x,y+1.795,z-.265],[x,y+1.692,z-.291],.019,.037,c);
 beam([x-.049,y+1.627,z-.26],[x+.049,y+1.627,z-.26],.011,.011,0x9a4324);
 oval(x,y+1.851,z-.263,.014,.014,.014,0x992923);
 spindle(x,y+1.897,z,[[0,.281],[.085,.302],[.193,.25],[.251,.15],[.293,.101],[.355,.141],[.42,.101],[.451,.03]],0x343032,20);
 spindle(x,y+2.29,z,[[0,.087],[.09,.066],[.161,.036],[.24,.003]],c,8)
}
function lowerHalls(){
 passage();
 group(0,3,3,16);
 plane(0,0,3,21,10.02,0xf7dabc,'tileHall');
 for(let s of [-1,1]){
  box(s*5.9,0,-2.05,9.25,6.87,.18,0xffeed3,'lime');
  box(s*5.95,0,7.96,9.03,5.88,.36,0xf4dbb0,'lime');
  box(s*5.96,.03,7.75,8.99,.37,.24,0x957056,'stone');
  box(s*5.96,3.49,7.75,8.99,.24,.27,ebony,'wood');
  for(let x of [2.32,4.17,6.17,8.17,9.95])for(let z of [-.94,6.46])colBase(x*s,z,5.54,false,.436);
  for(let m of [2.72,5.58,8.42]){
   let x=s*m;
   plaque(x,.82,7.71,1.78,2.25,'blueInlay');
   for(let k of [-1,1])lacquer(x+.952*k,.62,7.686,.173,2.64,.24);
   lacquer(x,.625,7.62,2.12,.11,.38,ebony);
   lacquer(x,3.091,7.61,2.16,.151,.37,ebony);
   plaque(x,.76,-1.939,1.72,2.34,'procession',0xffe7c4,PI)
  }
  rail(s*10.17,.012,2.82,0,9.54,.83);
  for(let z of [-.9,6.47])lacquer(0,5.21,z,20.79,.373,.52,ebony);
  for(let x of [2,4,6,8,10])lacquer(s*x,4.17,7.064,.195,1.35,.212,redwood);
  for(let z of [.82,4.24])pendant(s*3.25,z,5.68,1.62,.27);
  lampStand(s*1.776,5.58,1.83)
 }
 coffer(3,21,10,5.7,'lotus');
 box(0,3.88,7.59,20.94,2.02,.569,0xb64327,'wood');
 box(0,3.71,7.27,21.1,.25,1.43,teak,'wood');
 box(0,3.65,6.55,21.1,.35,.1,0xffe488,'trim');
 rail(0,4.01,6.93,20.72,0,.65);
 framedOpening(0,7.81,2.91,3.16,0,true);
 framedOpening(0,-2.076,2.55,3.15);
 carpet(0,3.08,2.64,9.94);
 drumPair(-2.734,3.814,-1);drumPair(2.734,3.814,1);
 group(0,2,13.46,11.5);
 plane(0,0,14.02,11.83,12.24,0xffdfa8,'tileHall');
 carpet(0,12.55,2.69,9.28);
 for(let s of [-1,1]){
  box(s*5.872,0,13.95,.24,4.96,12.1,ivory,'lime');
  for(let z of [9.4,12.35,15.15,18.11]){
   colBase(s*2.55,z,4.44,false,.418);
   plaque(s*5.707,.64,z,2.34,2.82,'procession',pearl,s*PI/2);
   lacquer(s*5.62,.41,z,.25,.18,2.55);
   lacquer(s*5.62,3.49,z,.25,.18,2.55)
  }
  for(let z of [10.6,13.74])pendant(s*1.73,z,4.48,1.075,.21)
 }
 coffer(14,11.86,12.3,4.53,'blueInlay');
 box(0,0,19.95,11.78,4.77,.23,ivory,'lime');
 box(0,0,18.67,4.63,4.53,.32,maroon,'lac');
 framedOpening(0,16.42,3.76,3.81);
 for(let i=0;i<3;i++)box(0,.01+i*.141,17.32,4.14-i*.16,.145,3.01-i*.26,i%2?0xbc8751:0xf0cfa2,'lime');
 box(0,.437,17.55,2.94,.44,1.61,ebony,'wood');
 box(0,.53,17.52,2.99,.22,1.73,0xffdd89,'lotus');
 box(0,.837,17.55,3.05,.09,1.74,honey,'brass');
 seatedImage(0,.936,17.56);
 for(let s of [-1,1]){
  plaque(s*1.58,.98,18.44,.957,2.91,'lotus');
  lampStand(1.633*s,15.7,1.49);
  blossomTray(.707*s,.45,16.49,.48,true)
 }
 // The right-hand stairs lead to the antechamber.
 for(let i=0;i<12;i++)box(4.21,.01,13.78+i*.364,2.37,.163*(i+1),.382,0xd09b63,'wood');
 for(let x of [3.046,5.365]){
  beam([x,.93,13.545],[x,2.915,18.05],.086,.086,redwood,6,'wood');
  for(let i=0;i<12;i++)drum(x,.16*(i+1),13.78+i*.364,.039,.889,.043,ebony,6)
 }
 // Open leaves flank the landing so the staircase continues into the upper hall.
 const upperLeaves=group(4.16,3.2,19.12,3);upperLeaves.interactiveDoor='upper';
 for(const s of [-1,1])lacquer(4.16+s*1.04,1.88,19.12,.12,2.7,1.48,ebony);
 group(4.16,3.4,18.34,3);
 framedOpening(4.16,18.34,1.95,2.7,1.87,true);
 gardenOutside(2.94,19.28)
}

function reliquary(x,y,z,k=1){
 const p=[[0,.524],[.028,.555],[.079,.553],[.116,.497],[.138,.515],[.161,.496],[.19,.458],[.22,.489],[.239,.49],[.274,.438],[.34,.425],[.436,.41],[.51,.375],[.6,.3],[.663,.184],[.686,.115],[.716,.146],[.75,.149],[.79,.102],[.83,.123],[.86,.113],[.886,.135],[.922,.095],[.944,.112],[.982,.087],[1.01,.101],[1.032,.083],[1.066,.086],[1.106,.064],[1.136,.077],[1.168,.049],[1.199,.064],[1.226,.036],[1.286,.047],[1.345,.017]];
 spindle(x,y,z,p.map(([a,b])=>[a*k,b*k]),0xfff4c9,k>1?24:14,'goldLeaf');
 for(let [height,r] of [[.071,.554],[.166,.5],[.239,.491],[.782,.139],[.922,.118]])drum(x,y+height*k,z,(r+.004)*k,.014*k,r*k,bronze,16);
 for(let j=0;j<16;j++){
  let a=j*PI/8,pt=(r,h)=>[x+cos(a)*k*r,y+k*h,z+sin(a)*k*r];
  const b=[[.438,.293],[.433,.391],[.387,.524],[.301,.609],[.18,.676]];
  for(let j=1;j<b.length;j++)beam(pt(...b[j-1]),pt(...b[j]),.009*k,.008*k,0xffeca0,4);
  drum(...pt(.433,.344),.019*k,.041*k,.016*k,j%2?0xaa2d1e:0x36504a,5)
 }
 drum(x,y+k*1.338,z,.034*k,.045*k,.015*k,0xfffed4,8,'light')
}
function upperRooms(){
 group(0,2,-4.8,11);
 plane(0,0,-5.401,9.6,10.86,0xe29861,'floorboards');
 carpet(0,-5.384,3.61,10.79);coffer(-5.36,9.74,10.81,4.58,'lotus');
 box(0,0,-10.77,9.83,4.74,.2,pearl,'lime');
 framedOpening(0,-10.51,2.78,3.1);
 box(0,.03,-10.508,2.86,3.08,.18,0x622716,'wood');
 for(let s of [-1,1]){
  lacquer(s*3.336,.02,-10.544,2.96,4.58,.21);plaque(s*3.29,.52,-10.373,1.96,2.91,'procession',0xf2d495,PI);
  box(s*4.88,0,-5.36,.27,4.81,10.9,0xffd589,'lime');
  lacquer(s*4.68,0,-5.34,.2,.741,10.64);
  for(let j=0;j<4;j++){
   let z=-9.12+2.54*j;
   colBase(s*2.948,z,4.44,true,.41);
   plaque(s*4.698,.89,z,2.16,2.77,j%2?'procession':'mandala',0xffe5bf,s*PI/2);
   for(let h of [.742,3.7])lacquer(s*4.65,h,z,.23,.145,2.39,ebony);
   for(let side of [-1,1])gilt(s*4.64,.89,z+side*1.099,.13,2.78,.095);
   pendant(s*1.842,z,4.56,1.211,.164)
  }
  box(s*3.513,0,.01,3.08,4.69,.34,maroon,'wood');
  plaque(s*3.503,.277,-.189,2.555,3.83,'blueInlay',0xffda94);
  lampStand(s*1.94,-2.065,1.766);
  lampStand(s*1.94,-6.778,1.374)
 }
 framedOpening(0,.032,3.94,3.67);
 box(0,4.21,.05,9.81,.62,.46,redwood,'lac');
 group(0,2.5,3.44,9.4);
 plane(0,.0,3.29,9.71,6.76,0xc57748,'floorboards');carpet(0,2.85,4.01,5.73);
 coffer(3.34,9.8,6.93,4.78,'lac');
 box(0,0,6.75,10.19,4.99,.17,wine,'wood');
 for(let k=0;k<54;k++){
  let x=(k-26.5)*.184;
  box(x,.064,6.44+.038*cos(k*PI),.193,4.71,.22,0xffd8cd,'drape')
 }
 for(let side of [-1,1]){
  box(side*4.804,0,3.426,.21,4.91,6.94,0xffd4c4,'drape');
  for(let z of [1.46,4.942])colBase(side*3.67,z,4.71,true,.4);
  pendant(side*2.74,3.37,4.78,1.71,.25);
  pendant(side*1.827,5.386,4.7,1.025,.172);
  lampStand(2.288*side,3.421,1.83);
  for(let j=0;j<5;j++){
   let x=side*(2.232+.129*j);
   beam([x,.11,3.97],[x+side*.27,1.85,4.04],.165,.104,j%2?0xa62029:0xcd2a27,8);
   beam([x+side*.27,1.85,4.04],[x*.77,4.49,4.06],.114,.202,j%2?0xa62226:0xd43c2e,9);
   beam([x+side*.23,1.65,3.947],[x+side*.275,1.829,3.93],.149,.162,gold,8,'brass')
  }
 }
 // Isolated silver plinth, centre reliquary, two flanking caskets and jasmine.
 lacquer(0,.026,5.13,5.48,.34,2.49,0x55211e);
 box(0,.363,5.13,5.52,.12,2.51,0xffedaf,'brass');
 lacquer(0,.48,5.23,4.899,.387,1.99,0x5a241e);
 box(0,.581,5.15,4.93,.22,2.045,0xffe3b4,'lac');
 box(0,.862,5.184,5.08,.113,2.218,0xffe4ab,'brass');
 box(0,.978,5.18,1.96,.43,1.82,0xc14c2c,'lotus');gilt(0,1.405,5.18,2.059,.12,1.89);
 reliquary(0,1.526,5.155,1.493);
 for(let s of [-1,1])reliquary(s*1.611,.976,5.093,.956);
 for(let x of [-1.738,1.738])spindle(x,.039,3.238,[[0,.17],[.15,.14],[.24,.069],[.72,.069],[.821,.16]],silver,8);
 box(0,.821,3.24,3.915,.11,.874,silver);
 for(let i=-2;i<=2;i++)blossomTray(.731*i,.944,3.212,.33,false);
 for(let s of [-1,1]){
  beam([s*1.731,4.76,4.01],[s*1.73,4.145,4.01],.018,.018,honey,5);
  for(let j=0;j<6;j++){
   let a=j/6,b=(j+1)/6;
   let P=t=>[s*(1.73-1.73*t),4.36-.43*sin(t*PI),4.02];
   beam(P(a),P(b),.031,.031,honey,5)
  }
 }
 for(let j=-12;j<=12;j++){
  const x=j*.176;drum(x,4.055-.31*sin(PI*abs(x)/2.12),4.05,.062,.44,.015,0xe5ad40,6,'brass')
 }
}
function manuscripts(x,y,z,w=.96,angle=0){
 const D=w*.358,C=cos(angle),S=sin(angle);
 box(x,y,z,w,.059,D,teak,'wood',angle);
 box(x,y+.06,z,w*.982,.151,D*.946,0xffda96,'book',angle);
 box(x,y+.212,z,w,.038,D,redwood,'wood',angle);
 box(x,y+.249,z,w*.905,.019,D*.769,0xffd38d,'lac',angle);
 for(let t of [-1,1])box(x+C*t*w*.285,y-.002,z+S*t*w*.285,.048,.279,D+.027,t>0?0xd2a14c:0x982626,'plain',angle)
}
function shelf(x,z,a,w=2.68,h=3.08){
 const u=cos(a),v=sin(a),B=(l,y,d,R,H,D,col=teak)=>lacquer(x+u*l-v*d,y,z+v*l+u*d,R,H,D,col,a);
 B(0,.138,.17,w,h,.146,ebony);
 for(let l of [-w/2,0,w/2])B(l,.086,0,.105,h+.144,.57);
 for(let j=0;j<6;j++){
  const y=.215+j*(h-.113)/5;
  B(0,y,0,w+.146,.085,.601,redwood);
  if(j<5)for(let s of [-1,1]){
   let u1=x+s*w*.251*u,v1=z+s*w*.251*v;
   manuscripts(u1,y+.087,v1,rand(.891,1.11),a);
   if(rnd()>.42)manuscripts(u1,y+.343,v1,rand(.712,.93),a)
  }
 }
 B(0,h+.194,0,w+.24,.137,.692,redwood);
 box(x+v*.352,h+.182,z-u*.352,w+.241,.135,.048,honey,'trim',a)
}
function library(){
 group(0,2,0,8);
 const p=ring(0,0,0,4.943,8);
 polygon(p,0xc3905c,'floorboards');
 polygon(ring(0,4.48,0,5.012,8),0xffd8a8,'lotus');
 for(let i=0;i<8;i++){
  const a=i*PI/4,X=sin(a),Z=cos(a);
  function B(l,d,y,w,h,r,col=teak,t='wood'){box(l*Z-d*X,y,l*X+d*Z,w,h,r,col,t,a)}
  B(0,4.535,0,3.891,.663,.198,0xffeccb,'lime');
  B(0,4.535,3.399,3.88,1.136,.198,0xffe3b3,'lime');
  B(0,4.33,4.006,3.82,.28,.32,redwood);
  B(0,4.351,.644,3.855,.136,.462);
  for(let s of [-1,1])B(s*1.625,4.535,.621,.63,2.817,.228,0xffebc3,'lime');
  if(![0,3,5].includes(i)){
   B(0,4.52,.682,3.12,2.82,.11,0xb58153);
   shelf(-4.077*X,4.077*Z,a,2.858,3.42)
  }else{
   B(0,4.45,3.346,3.039,.18,.31);
   for(let k=-4;k<=4;k++)B(k*.301,4.48,.77,.063,2.66,.091);
   for(let s of [-1,1])B(s*1.39,4.39,.759,.163,2.607,.36);
  }
  const v=p[i];colBase(v[0]*.919,v[2]*.919,4.21,true,.277);
  beam([v[0],4.277,v[2]],[0,4.21,0],.087,.132,ebony,5)
 }
 const r=ring(0,.027,0,2.53,8);
 polygon(r,0xffddbe,'cloth');drum(0,.032,0,1.292,.13,1.291,ebony,8,'wood');
 drum(0,.161,0,.985,.685,.98,redwood,8,'wood');
 drum(0,.727,0,1.048,.114,1.048,0xffe3ac,8,'lac');
 drum(0,.838,0,1.402,.124,1.416,teak,8,'wood');
 drum(0,.966,0,1.33,.043,1.33,honey,8,'brass');
 for(let s of [-1,1])manuscripts(s*.615,1.011,.307,.997,.09*s);
 for(let i=0;i<4;i++){
  const z=-.188-i*.221;
  polygon([[-.78,1.028,z+.1],[.78,1.028,z+.1],[.78,1.028,z-.1],[-.78,1.028,z-.1]],0xffdf9f,'parchment',fullUV);
  for(let s of [-1,1])drum(s*.488,1.029,z,.027,.01,.027,teak,6)
 }
 pendant(0,0,4.373,1.435,.287);
 gardenOutside(0,12.77)
}


const captions=['OLA LEAVES','THE OCTAGON','RITUAL VESSELS','INDIA','SRI LANKA','JAPAN'];
function museumMaterials(){
 for(let i of [0,1])material('display'+i,256,1,(g,n)=>{
  let glow=g.createRadialGradient(128,62,3,128,92,206);
  glow.addColorStop(0,i?'#548984':'#a95b45');glow.addColorStop(1,i?'#0a282f':'#411319');
  g.fillStyle=glow;g.fillRect(0,0,n,n);
  for(let m of [6,9]){g.strokeStyle='#ddb060';g.lineWidth=.91;g.strokeRect(m,m,n-m*2,n-m*2)}
  for(let x of [15,241])for(let y of [15,241])flower(g,x,y,9,'#ecc078',i?'#1f5454':'#7f4631')
 });
 captions.forEach((name,i)=>material('label'+i,256,1,(g,n)=>{
  g.fillStyle=i>=3?'#10383b':'#451d19';g.fillRect(0,0,n,n);
  g.save();g.scale(1,5);g.strokeStyle='#e5b565';g.lineWidth=1.2;g.strokeRect(3,2.5,n-6,46);
  g.font='bold 23px sans-serif';g.fillStyle='#ffedc0';g.textAlign='center';g.fillText(name,128,34,226);g.restore();
 }))
}
function modelOctagon(x,y,z){
 drum(x,y,z,.91,.14,.91,ivory,8,'lime');
 drum(x,y+.14,z,.837,.29,.82,white,8,'lime');
 drum(x,y+.43,z,.881,.069,.881,pearl);
 drum(x,y+.498,z,.708,.63,.708,ivory);
 for(let j=0;j<8;j++){
  let a=j*PI/4,u=sin(a),v=cos(a);
  box(x+u*.662,y+.47,z+v*.662,.345,.547,.049,teak,'wood',-a);
  drum(x+.797*sin(a+.3927),y+.46,z+.797*cos(a+.3927),.037,.662,.032,white,6)
 }
 for(let i=0;i<48;i++){
  let a=TAU*i/48;drum(x+.812*sin(a),y+.49,z+.812*cos(a),.018,.188,.016,white,5)
 }
 drum(x,y+.687,z,.88,.044,.887,redwood);
 drum(x,y+1.103,z,1.066,.103,1.066,teak);
 spindle(x,y+1.2,z,[[0,1.082],[.071,.812],[.412,.13]],clay,8,'tiles');
 spire(x,y+1.59,z,.34)
}
function article(i,x,y,z){
 if(i===0){
  for(let j=0;j<3;j++)manuscripts(x,y+.18*j,z+.17,1.44,j*.075-.081);
  for(let j=0;j<3;j++)plaque(x,y+.781+j*.188,z+.29,1.68,.17,'parchment');
  for(let s of [-1,1])lacquer(x+s*.621,y,z+.325,.041,1.427,.035);
  for(let j=0;j<3;j++)polygon([[x-.68,y+.02,z-.22*j-.11],[x+.68,y+.02,z-.22*j-.11],[x+.68,y+.02,z-.22*j-.309],[x-.68,y+.02,z-.22*j-.309]],pearl,'parchment',fullUV)
 }else if(i===1)modelOctagon(x,y,z);
 else if(i===2){
  spindle(x,y,z+.183,[[0,.335],[.113,.359],[.178,.257],[.277,.321],[.45,.47],[.53,.448],[.655,.241],[.885,.19],[.965,.275],[1.07,.082],[1.18,.016]],silver,24,'incense');
  for(let s of [-1,1]){
   lampStand(x+.599*s,z-.059,1.27,y);
   spindle(x+s*.283,y,z-.487,[[0,.145],[.034,.164],[.082,.039],[.32,.095],[.387,.216],[.461,.215]],0xffe58a,12,'goldLeaf')
  }
 }else if(i===3){
  // A sandstone dome, railing, torana and triple umbrella.
  spindle(x,y,z,[[0,.841],[.144,.84],[.17,.76],[.353,.745],[.397,.743],[.583,.705],[.742,.628],[.89,.53],[1.013,.38],[1.074,.206]],0xe8a46a,24,'lime');
  box(x,y+1.068,z,.392,.153,.392,0xfabc76,'stone');
  drum(x,y+1.209,z,.032,.55,.025,bronze);
  for(let j=0;j<3;j++)drum(x,y+1.34+j*.157,z,.21-j*.04,.071,.14-j*.031,0xffc06a,16);
  for(let s of [-1,1])box(x+s*.247,y,z-.692,.085,.81,.084,0xffdd98,'stone');
  for(let j=0;j<3;j++)box(x,y+.62+j*.117,z-.72,.96,.062,.141,0xe0a970,'lime');
  for(let j=0;j<22;j++){
   let a=(j+1)*TAU/24;
   if(abs(a-PI)<.475)continue;
   drum(x+sin(a)*.854,y,z+cos(a)*.854,.033,.279,.035,0xffdd98,5)
  }
 }else if(i===4){
  spindle(x,y,z,[[0,.979],[.07,.98],[.089,.907],[.158,.907],[.194,.871],[.264,.863],[.296,.802],[.37,.83],[.522,.79],[.674,.705],[.813,.571],[.941,.392],[1.004,.228]],white,28,'incense');
  box(x,y+1,z,.397,.209,.397,white);
  spindle(x,y+1.202,z,[[0,.135],[.182,.126],[.225,.159],[.692,.024]],pearl,18,'incense');
  for(let j=0;j<9;j++)drum(x,y+1.417+j*.055,z,.172-.0153*j,.032,.168-.0153*j,white,16);
  spire(x,y+1.847,z,.251);
  for(let s of [-1,1])for(let k of [-1,1])spire(x+.706*s,y,z+.702*k,.394)
 }else{
  box(x,y,z,1.42,.113,1.42,0x9e8f83,'stone');
  for(let j=0;j<5;j++){
   const h=y+.126+j*.341,r=1.69-j*.157;
   box(x,h,z,r*.62,.263,r*.62,ivory);
   for(let s of [-1,1])for(let k of [-1,1])box(x+s*r*.317,h,z+k*r*.317,.064,.282,.064,wine);
   for(let u of [-.19,-.096,0,.096,.19])box(x+u*r,h,z-r*.313,.038,.23,.048,wine);
   loop(rect(x,h+.212,z,r,r),rect(x,h+.306,z,r*.704,r*.704),0x23515b);
   loop(rect(x,h+.306,z,r*.704,r*.704),rect(x,h+.428,z,r*.32,r*.32),0x314555);
   box(x,h+.175,z,r,.046,r,0xb3351c)
  }
  spire(x,y+1.889,z,.492)
 }
}
function museumGallery(international){
 const c=international?peacock:maroon,railcol=international?0xb58c58:0x653622;
 group(0,2.5,0,19);
 plane(0,0,0,16.68,15.8,international?0xffedd9:0xdb9355,international?'tileHall':'floorboards');
 coffer(0,16.89,16.05,5.46,international?'blueInlay':'sand');
 if(!international)carpet(0,-1.28,2.84,12.76);
 for(let side of [-1,1]){
  box(0,0,side*7.85,16.71,5.69,.23,c,'lime');
  box(0,.15,side*7.65,16.64,.98,.21,railcol,'wood');
  box(0,4.46,side*7.67,16.73,.54,.19,0xfdd19b,international?'blueInlay':'lac');
  box(8.263*side,0,0,.22,5.51,15.61,international?0xeae5ca:0xf2d39b,'lime');
  lacquer(side*8.032,0,0,.27,.91,15.66,railcol);
  for(let z of [-5.68,-1.92,1.93,5.69]){
   colBase(side*6.744,z,5.39,!international,.418);
   plaque(side*8.077,1.179,z,2.464,2.89,international?'mandala':'procession',ivory,side*PI/2);
   for(let y of [1.06,4.07])gilt(side*8.027,y,z,.182,.117,2.627);
   pendant(side*5.72,z,5.39,1.179,.222)
  }
  for(let z of [-6.25,-2.64,.56,4.02]){
   pendant(side*2.343,z,5.29,1.235,.288)
  }
  for(let x of [-4.72,0,4.72]){
   let zz=side*7.522;
   for(let s of [-1,1])gilt(x+s*1.974,.986,zz,.144,2.991,.187);
   for(let y of [1.035,3.915])gilt(x,y,zz,4.085,.108,.18);
   plaque(x,1.145,zz,3.87,2.778,international?'blueInlay':'procession',0xfada91,side<0?PI:0)
  }
 }
 framedOpening(0,-7.2,2.756,3.418);
 lacquer(0,.037,-7.34,2.866,3.37,.265,redwood);
 for(let x of [-.234,.234])drum(x,1.492,-7.196,.092,.17,.091,honey,8,'brass');
 for(let j=0;j<3;j++){
  const x=(j-1)*4.077,z=j===1?3.956:2.326,w=j===1?2.76:2.55,i=j+3*Number(international);
  group(x,2,z,4.41);
  box(x,0,z,w+.075,.136,2.435,ebony,'wood');
  box(x,.135,z,w-.155,.858,2.194,c,'wood');
  gilt(x,.902,z,w+.003,.046,2.347);
  box(x,.945,z,w+.071,.117,2.417,international?0xe3dac6:0xc08048,'lime');
  box(x,1.056,z,w-.139,.051,2.222,international?0x2e5252:0x732327);
  for(let s of [-1,1])for(let k of [-1,1])gilt(x+s*(w/2-.079),1.07,z+k*1.074,.045,2.646,.045);
  box(x,3.709,z,w,.119,2.33,railcol,'wood');
  box(x,3.697,z,w-.151,.014,2.104,0xffe1a5,'light');
  box(x,.337,z-1.13,1.876,.391,.097,bronze);
  plaque(x,.344,z-1.184,1.828,.378,'label'+i);
  box(x,1.071,z+1.091,w-.146,2.627,.061,c,'wood');
  plaque(x,1.097,z+1.054,w-.202,2.58,'display'+Number(international));
  article(i,x,1.109,z);
  blocks.push([x,z,1.652])
 }
}
function audienceHall(){
 gardenOutside(0,21.47);
 group(0,3,0,30);
 box(0,-.284,0,14.3,.266,26.46,stone,'stone');
 plane(0,0,0,14.25,26.46,0xe8c29b,'tileHall');
 for(let s of [-1,1]){
  const mat='wood';
  polygon([[0,8.482,-13.798],[s*7.575,4.889,-13.798],[s*7.575,4.889,13.798],[0,8.482,13.798]],0x974e34,mat);
  for(let j=0;j<8;j++)lacquer(s*(j+.333)*.94,8.19-.445*j,0,.254,.218,27.36,redwood);
  lacquer(s*6.621,4.647,0,.49,.399,26.556,ebony);
  lacquer(s*2.644,4.66,0,.499,.598,26.59,redwood);
  for(let z of [-12.76,12.76]){
   polygon([[-6.64,4.801,z],[0,8.296,z],[6.64,4.801,z]],0xffe9c5,'lac');
   lacquer(0,4.707,z,13.777,.383,.318,teak)
  }
 }
 for(let i=0;i<12;i++){
  const z=-12.21+2.22*i;
  group(0,3.7,z,9.61);
  for(let s of [-1,1]){
   for(let r of [2.646,6.578])colBase(s*r,z,4.718,true,.477);
   beam([0,8.216,z],[s*7.43,4.748,z],.163,.163,teak,4,'wood');
   for(let x of [1.36,2.665,4.5])beam([x*s,4.92,z],[x*s,8.253-.478*x,z],.098,.128,redwood,4,'wood');
   beam([s*2.717,4.947,z],[0,7.782,z],.103,.096,ebony,4,'wood');
  }
  lacquer(0,4.656,z,13.66,.288,.473,0x773d22);
  lacquer(0,4.938,z,13.66,.171,.333,ebony);
  lacquer(0,4.947,z,.303,3.4,.26,teak);
  if(i%3===1)pendant(0,z,5.06,1.05,.193)
 }
 group(0,1,9,7);
 for(let i=0;i<3;i++)box(0,.158*i,10.284,4.47-.329*i,.167,4.24-.37*i,i===2?redwood:teak,'wood');
 for(let s of [-1,1]){
  lampStand(s*1.555,8.119,1.612);
  rail(s*1.816,.476,10.6,0,3.061,.707);
 }
 rail(0,.475,12.13,3.609,0,.707);
}


function enterArea(key){
 if(continuousReady){area=key;indoor=false;return}
 if(area===key)return;
 if(area==='grounds')groundsScene={FACES,groups,lights,blocks,shadow};
 area=key;indoor=area!=='grounds'&&area!=='audience'&&!tourZones[key]?.openAir;
 if(key==='grounds'){
  ({FACES,groups,lights,blocks,shadow}=groundsScene)
 }else{
  FACES=[];groups=[];lights=[];blocks=[];
  const lastSeed=seed;
  seed=814883;palaceMaterials();seed=80211;
  if(tourZones[key]){
   heritagePaint();seed=29785+zone.indexOf(key)*623;
   tourZones[key].build();
   if(!indoor){
    if(shadow===groundsScene.shadow)shadow=new Float32Array(sm*sm);
    makeShadow()
   }
  }else if(key==='lower'){
   lowerHalls();
   for(const s of [-1,1])blocks.push([s*1.776,5.58,.444],[s*1.633,15.7,.406])
  }else if(key==='upper'){
   upperRooms();
   for(const s of [-1,1])blocks.push([s*1.94,-2.065,.469],[s*1.94,-6.778,.41])
  }else if(key==='library')library();
  else if(key==='audience'){
   audienceHall();shadow=new Float32Array(sm*sm);makeShadow();
   for(const s of [-1,1])blocks.push([s*1.555,8.119,.441])
  }else museumGallery(key==='world');
  seed=lastSeed
 }
 if(device){
  try{
   device.release();device=hardware($('gpu'));if(!device)discardGpu()
  }catch{discardGpu()}
 }
 dirty=true
}
function roomPosition(x,z){
 if(tourZones[area])return visitValid(tourZones[area],x,z);
 const X=abs(x);
 if(area==='lower'){
  if(z< -10.82||z>18.92)return false;
  if(z< -1.51&&X>.947)return false;
  if(z<7.3&&X>9.718)return false;
  if(z>7.29&&z<8.48&&X>1.125)return false;
  if(z>=8.48&&X>5.427)return false;
  if(z>15.28&&X<2.59)return false;
  if(z>13.26&&x>2.623&&(x<3.37||x>5.013||z>16.88))return false;
 }else if(area==='upper'){
  if(z< -10.21||z>2.422||X>4.255)return false;
  if(abs(z)<.687&&X>1.56)return false
 }else if(area==='library'){
  if(hypot(x,z)<1.687||max(X,abs(z),(X+abs(z))*.7071)>3.467)return false
 }else if(area==='audience'){
  if(X>6.66||abs(z)>12.86||z>7.84&&X<2.54)return false
 }else if(X>7.516||z< -6.669||z>7||blocks.some(b=>b[2]>1&&abs(x-b[0])<b[2]&&abs(z-b[1])<1.511))return false;
 return !blocks.some(b=>hypot(x-b[0],z-b[1])<b[2])
}

