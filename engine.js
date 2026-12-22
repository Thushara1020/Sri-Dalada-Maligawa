'use strict';
// Perspective rasterizer with a z-buffer, shadow depth atlas, alpha cutouts
// and a reflected second pass for the moat. No GPU extensions are required.
let FACES=[], groups=[];
let active=null;
const waterLevel=-.78, sm=2048, smScale=18, lightX=.89,lightZ=.62;
let shadow=new Float32Array(sm*sm);
function vertex(p,u,v){return {x:p[0],y:p[1],z:p[2],u,v,X:0,Y:0,Z:0,dx:0,dy:0,dz:0,U:0,V:0,clip:0}}
function group(x,y,z,r,range=185){active={x,y,z,r,range,from:FACES.length,to:FACES.length,leaves:null};groups.push(active);return active}
function colour(c){return typeof c==='string'?parseInt(c.replace('#',''),16):c}
function shade(c,k){c=colour(c);return (min(255,round((c>>16)*k))<<16)+(min(255,round(((c>>8)&255)*k))<<8)+min(255,round((c&255)*k))}
function polygon(points,c,t='plain',uv=null){
 const mat=byName[t],a=points[0],b=points[1],d=points[2];
 const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
 let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,h=hypot(nx,ny,nz);
 if(h<.0000001)return;
 nx/=h;ny/=h;nz/=h;
 const q=abs(ny)>.69?1:abs(nx)>abs(nz)?0:2;
 let tx=mat.scale,vt=points.map((p,i)=>vertex(p,uv?uv[i][0]:(q===0?p[2]:p[0])*tx,uv?uv[i][1]:(q===1?p[2]:-p[1])*tx));
 const density=uv?hypot(vt[1].u-vt[0].u,vt[1].v-vt[0].v)/max(.001,hypot(ux,uy,uz)):tx;
 const face={vt,nx,ny,nz,solid:0,mat,c:colour(c),density:density*mat.size};
 FACES.push(face);active.to=FACES.length;return face
}
const fullUV=[[.001,.001],[.999,.001],[.999,.999],[.001,.999]];
function billboard(x,y,z,w,h,material,c=0xffffff,range=130){
 const g=group(x,y,z,max(w,h)*.72,range);
 const f=polygon([[x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z]],c,material,fullUV);
 g.leaves={vt:f.vt,w:w/2}
}
function faceLeaves(g,cs,sn){
 const w=g.leaves.w,vt=g.leaves.vt;
 for(let i=0;i<4;i++){let l=i===0||i===3?-w:w;vt[i].x=g.x+l*cs;vt[i].z=g.z-l*sn}
}
function makeShadow(){
 shadow.fill(-50);
 for(const g of groups){
  if(g.leaves)faceLeaves(g,.57,.82);
  for(let k=g.from;k<g.to;k++){
   let {mat,vt}=FACES[k];
   if(mat.name==='water'||mat.name==='light')continue;
   for(let p of vt){p.X=(p.x+p.y*lightX)*smScale+sm/2;p.Y=(p.z+p.y*lightZ)*smScale+sm/2-158}
   for(let i=2;i<vt.length;i++)cast(vt[0],vt[i-1],vt[i],mat)
  }
 }
}
function cast(a,b,c,t){
 const x1=b.X-a.X,y1=b.Y-a.Y,x2=c.X-a.X,y2=c.Y-a.Y,det=x1*y2-x2*y1;
 if(abs(det)<.02)return;
 const x0=max(0,Math.ceil(min(a.X,b.X,c.X))),x3=min(sm-1,floor(max(a.X,b.X,c.X))),y0=max(0,Math.ceil(min(a.Y,b.Y,c.Y))),y3=min(sm-1,floor(max(a.Y,b.Y,c.Y)));
 if(x3<x0||y3<y0)return;
 let m=t.mip[0],du=y2/det,dv=-y1/det;
 for(let y=y0;y<=y3;y++){
  let u=((x0-a.X)*y2-(y-a.Y)*x2)/det,v=((y-a.Y)*x1-(x0-a.X)*y1)/det,j=y*sm+x0;
  for(let x=x0;x<=x3;x++,u+=du,v+=dv,j++){
   if(u<-.002||v<-.002||u+v>1.002)continue;
   const l=1-u-v,h=l*a.y+u*b.y+v*c.y;if(h<=shadow[j])continue;
   if(t.leaf&&m.c[((l*a.u+u*b.u+v*c.u)*m.n&m.m)+(((l*a.v+u*b.v+v*c.v)*m.n&m.m)<<m.shift)]>>>24<106)continue;
   shadow[j]=h
  }
 }
}
let W,H,halfW,halfH,focal,depth,frame,rgb,mask,ref,sky,nightSky;
let camX,camY,camZ,cy,sy,cp,sp,mirroring=false,low=false,dusk=false;
let hu,hv,hw,vu,vv,vw,hs,vs,turn,tilt,waterTop,waterEnd;
let minX,maxX;
const edge0={X:0,Y:0,Z:0,U:0,V:0,clip:0},edge1={...edge0},clipOut=new Array(10);
const nr=.095;
function allocate(g,w,h){
 if(w===W&&h===H)return;
 W=w;H=h;halfW=w*.5;halfH=h*.5;g.canvas.width=W;g.canvas.height=H;
 depth=new Float32Array(W*H);mask=new Uint8Array(W*H);ref=new Uint32Array(W*H);
 frame=g.createImageData(W,H);rgb=new Uint32Array(frame.data.buffer);minX=new Int32Array(H);maxX=new Int32Array(H)
}
function horizon(){
 const map=dusk?nightSky:sky,sk=skyW/TAU;
 for(let y=mirroring?waterTop:0;y<=(mirroring?waterEnd:H-1);y++){
  let py=(halfH-y)/focal,vz=cp-sp*py,vy=(sp+cp*py)*(mirroring?-1:1);
  let beg=mirroring?minX[y]:0,stop=mirroring?maxX[y]+1:W;
  if(stop<=beg)continue;
  let x=beg,px=(x-halfW)/focal,s=(turn+atan2(px,vz))*sk,t=clamp(870-atan2(vy,sqrt(px*px+vz*vz))*605,0,1022);
  while(x<stop){
   let e=min(x+12,stop),rx=(e-halfW)/focal,u=(turn+atan2(rx,vz))*sk,v=clamp(870-atan2(vy,sqrt(rx*rx+vz*vz))*605,0,1022);
   let ds=(u-s)/(e-x),dt=(v-t)/(e-x);
   for(;x<e;x++,s+=ds,t+=dt){let i=y*W+x;if(!mirroring||mask[i])rgb[i]=map[(floor(s)&4095)+((t|0)<<12)]}
   s=u;t=v
  }
 }
}
function project(p){
 const x=p.x-camX,y=(mirroring?waterLevel*2-p.y:p.y)-camY,z=p.z-camZ;
 const f=x*sy+z*cy;
 p.dx=x*cy-z*sy;p.dy=f*sp-y*cp;p.dz=f*cp+y*sp;
 if(p.dz<nr){p.clip=16;return}
 let prec=1/p.dz;
 p.X=halfW+p.dx*focal*prec;p.Y=halfH+p.dy*focal*prec;p.Z=prec;
 p.U=p.u*prec;p.V=p.v*prec;
 p.clip=(p.X<0?1:p.X>=W?2:0)|(p.Y<(mirroring?waterTop:0)?4:p.Y>(mirroring?waterEnd+1:H)?8:0)
}
function clipped(vt){
 let idx=0,m=0,a=vt[vt.length-1];
 for(let b of vt){
  if((a.dz>=nr)!==(b.dz>=nr)){
   let t=(nr-a.dz)/(b.dz-a.dz),p=idx++===0?edge0:edge1;
   p.X=halfW+mix(a.dx,b.dx,t)*focal/nr;p.Y=halfH+mix(a.dy,b.dy,t)*focal/nr;
   p.Z=1/nr;p.U=mix(a.u,b.u,t)/nr;p.V=mix(a.v,b.v,t)/nr;clipOut[m++]=p
  }
  if(b.dz>=nr)clipOut[m++]=b;
  a=b
 }
 return m
}
let bR,bG,bB,lR,lG,lB,fr,fg,fb,mat,texRatio,emissive,wet,leaf,testShadow,bias;
function drawWorld(){
 let mx=halfW/focal,my=halfH/focal,hypx=sqrt(1+mx*mx),hypy=sqrt(1+my*my);
 for(let i=0;i<groups.length;i++){
  const g=groups[i],x=g.x-camX,y=(mirroring?waterLevel*2-g.y:g.y)-camY,z=g.z-camZ,s=g.r;
  const zz=x*sy+z*cy,forward=zz*cp+y*sp;
  if(forward < -s||forward>g.range||abs(cy*x-sy*z)>forward*mx+s*hypx||abs(y*cp-zz*sp)>forward*my+s*hypy)continue;
  if(g.leaves)faceLeaves(g,cy,sy);
  for(let j=g.from;j<g.to;j++){
   const f=FACES[j],a=f.vt,c=f.c;
   const t=a[0],dy=(mirroring?2*waterLevel-camY:camY)-t.y;
   const facing=f.nx*(camX-t.x)+f.ny*dy+f.nz*(camZ-t.z)>0?1:-1;
   if(f.solid===facing||(f.solid===2&&facing===1&&dy>=0))continue;
   mat=f.mat;wet=mat.name==='water';
   if(mirroring&&wet)continue;
   let all=31,any=0;
   for(let k=0;k<a.length;k++){const p=a[k];project(p);all&=p.clip;any|=p.clip}
   if(all)continue;
   const len=any&16?clipped(a):a.length,list=any&16?clipOut:a;
   if(len<3)continue;
   const dotLight=(-lightX*f.nx+f.ny-lightZ*f.nz)*facing*.675;
   const top=f.ny*facing,sh=clamp(dotLight),dist=clamp((t.dz+forward)*.5-13,0,180);
   let fog=clamp(dist*.006,0,.84);leaf=mat.leaf;emissive=mat.name==='light';
   let br=.61+.077*top,bg=.649+.078*top,bb=.714+.088*top;
   let lr=.535*sh+.063,lg=.446*sh+.043,lb=.32*sh+.018;
   if(leaf){br=.99;bg=.985;bb=.98;lr=lg=lb=0}
   if(dusk){br*=.59;bg*=.58;bb*=.74;lr*=.94;lg*=.53;lb*=.34;if(leaf){br=.53;bg=.49;bb=.62}}
   if(indoor&&!leaf){
    br=.79+.07*top;bg=.754+.095*top;bb=.698+.11*top;
    lr=.415*sh+.04;lg=.395*sh+.04;lb=.324*sh+.03;
    if(dusk){br*=.78;bg*=.712;bb*=.65}
    fog*=.25
   }
   if(emissive){br=bg=bb=1.09;lr=lg=lb=0;fog*=.6}
   testShadow=!indoor&&!mat.unlit&&sh>0.02&&dist<56;bias=.036+.014/(sh+.04);
   fr=(dusk?171:173)*fog;fg=(dusk?131:211)*fog;fb=(dusk?151:217)*fog;
   const k=(1-fog)/255,red=(c>>16)*k,green=((c>>8)&255)*k,blue=(c&255)*k;
   bR=red*br;bG=green*bg;bB=blue*bb;lR=red*lr;lG=green*lg;lB=blue*lb;texRatio=f.density/focal;
   for(let k=2;k<len;k++)scan(list[0],list[k-1],list[k])
  }
 }
}
function scan(a,b,c){
 let tmp;
 if(a.Y>b.Y){tmp=a;a=b;b=tmp}if(a.Y>c.Y){tmp=a;a=c;c=tmp}if(b.Y>c.Y){tmp=b;b=c;c=tmp}
 let y0=max(0,mirroring?waterTop:0,Math.ceil(a.Y)),y1=min(H,mirroring?waterEnd+1:H,Math.ceil(c.Y));
 if(y1<=y0)return;
 const x1=b.X-a.X,x2=c.X-a.X,dy1=b.Y-a.Y,dy2=c.Y-a.Y,det=x1*dy2-x2*dy1;
 if(abs(det)<.034)return;
 const r1=dy2/det,r2=-dy1/det;
 const dz=(b.Z-a.Z)*r1+(c.Z-a.Z)*r2;
 const du=(b.U-a.U)*r1+(c.U-a.U)*r2;
 const dv=(b.V-a.V)*r1+(c.V-a.V)*r2;
 const dzY=((c.Z-a.Z)*x1-(b.Z-a.Z)*x2)/det;
 const duY=((c.U-a.U)*x1-(b.U-a.U)*x2)/det;
 const dvY=((c.V-a.V)*x1-(b.V-a.V)*x2)/det;
 const mid=dy1>0?x1/dy1:0,last=dy2>dy1?(x2-x1)/(dy2-dy1):0;
 const slope=x2/dy2,lim=mat.mip.length-1;
 let mip=mat.mip[0];
 for(let y=y0;y<y1;y++){
  const yo=y-a.Y,l=a.X+yo*slope,r=y<b.Y?a.X+yo*mid:b.X+(y-b.Y)*last;
  let start=max(mirroring?minX[y]:0,Math.ceil(min(l,r))),end=min(mirroring?maxX[y]+1:W,Math.ceil(max(l,r)));
  if(end<=start)continue;
  const xo=start-a.X,py=(halfH-y)/focal;
  let Z=a.Z+dz*xo+dzY*yo,U=a.U+du*xo+duY*yo,V=a.V+dv*xo+dvY*yo;
  const Yf=sp+cp*py,h0=hu+hv*py,v0=vu+vv*py;
  let idx=y*W+start;
  if(lim>0)mip=mat.mip[clamp(floor(Math.log2(texRatio/max(.00001,Z+dz*(end-start)*.5))+(leaf?.05:.24)),0,lim)];
  const pix=mip.c,n=mip.n,m=mip.m,shift=mip.shift;
  for(let x=start;x<end;x++,idx++,Z+=dz,U+=du,V+=dv){
   if(depth[idx]>=Z||(mirroring&&!mask[idx]))continue;
   if(wet){
    mask[idx]=1;depth[idx]=Z;
    if(x<minX[y])minX[y]=x;if(x>maxX[y])maxX[y]=x;
    if(y<waterTop)waterTop=y;if(y>waterEnd)waterEnd=y;
    continue
   }
   const z=1/Z,tc=pix[((U*z*n)&m)+(((V*z*n)&m)<<shift)];
   if(leaf&&(tc>>>24)<103)continue;
   let sun=1;
   if(testShadow){
    const s=hs+(h0+hw*x)*z,t=vs+(v0+vw*x)*z,j=(s|0)+(t|0)*sm;
    const ht=(camY+Yf*z)*(mirroring?-1:1)+(mirroring?waterLevel*2:0)+bias;
    if(s>0&&s<sm-1&&t>0&&t<sm-1){
     if(low||mirroring)sun=+(shadow[j]<=ht);
     else{
      const xx=s-(s|0),yy=t-(t|0);
      sun=((1-xx)*(shadow[j]<=ht)+xx*(shadow[j+1]<=ht))*(1-yy)+((1-xx)*(shadow[j+sm]<=ht)+xx*(shadow[j+sm+1]<=ht))*yy
     }
    }
   }
   const R=fr+(tc&255)*(bR+lR*sun),G=fg+((tc>>8)&255)*(bG+lG*sun),B=fb+((tc>>16)&255)*(bB+lB*sun);
   rgb[idx]=0xff000000|(min(255,B)<<16)|(min(255,G)<<8)|min(255,R);
   depth[idx]=Z;if(!mirroring)mask[idx]=0
  }
 }
}
function lighting(){
 const flip=mirroring?-1:1;
 const y=mirroring?waterLevel*2-camY:camY;
 hs=(camX+lightX*y)*smScale+sm/2;vs=(camZ+lightZ*y)*smScale+sm/2-158;
 hw=smScale*cy/focal;vw=-smScale*sy/focal;
 hu=smScale*(sy*cp+lightX*sp*flip)-hw*halfW;vu=smScale*(cy*cp+lightZ*sp*flip)-vw*halfW;
 hv=smScale*(-sy*sp+lightX*cp*flip);vv=smScale*(-cy*sp+lightZ*cp*flip)
}
function view(g,pos,w,h,fast){
 allocate(g,w,h);low=fast;camX=pos.x;camY=pos.y;camZ=pos.z;
 turn=pos.yaw;tilt=pos.pitch;focal=pos.f*h;
 cy=cos(turn);sy=sin(turn);cp=cos(tilt);sp=sin(tilt);
 mirroring=false;depth.fill(0);mask.fill(0);minX.fill(W);maxX.fill(-1);waterTop=H;waterEnd=-1;
 lighting();
 if(indoor&&area!=='lower'&&area!=='library')rgb.fill(0xff232633);
 else horizon();
 drawWorld();
 if(waterTop>waterEnd)return;
 mirroring=true;lighting();
 for(let y=waterTop;y<=waterEnd;y++)
  for(let x=minX[y],i=y*W+x;x<=maxX[y];x++,i++)if(mask[i])depth[i]=0;
 horizon();drawWorld();
 ref.set(rgb.subarray(waterTop*W,(waterEnd+1)*W),waterTop*W)
}
function ripple(time){
 const r=dusk?51:37,g=dusk?75:134,b=dusk?96:137;
 for(let y=waterTop;y<=waterEnd;y++){
  if(maxX[y]<0)continue;
  let amp=1.12+4.5*clamp((y-waterTop)/H*2.8),w1=sin(y*.64+time*1.8),w2=sin(y*1.63-time*2.3);
  let shine=max(0,(w1*.42+w2*.45)-.46)*60,wave=amp*(w1*.7+w2*.62),phase=(time*2+y*4.4);
  for(let x=minX[y],i=y*W+x;x<=maxX[y];x++,i++){
   if(!mask[i])continue;
   let dx=sin(x*.042+phase),j=i+round(wave+amp*dx);
   let tc=mask[j]?ref[j]:ref[i],intensity=.42+w1*.044+dx*.04;
   let q=shine*max(0,dx)+max(0,w2*.65+w1*.35+dx*.22-1.03)*425;
   let R=r*(1-intensity)+q+intensity*(tc&255),G=g*(1-intensity)+q+intensity*((tc>>8)&255),B=b*(1-intensity)+q+intensity*((tc>>16)&255);
   rgb[i]=0xff000000|(min(255,B)<<16)|(min(255,G)<<8)|min(255,R)
  }
 }
}
function screen(x,y,z){
 x-=camX;y-=camY;z-=camZ;
 const t=sy*x+cy*z,d=cp*t+sp*y;
 if(d<.12)return null;
 const u=halfW+(x*cy-z*sy)*focal/d,v=halfH+(t*sp-y*cp)*focal/d;
 if(u<0||u>=W||v<0||v>=H)return null;
 if(depth[(u|0)+(v|0)*W]>1/(d-.22))return null;
 return [u,v,focal/d]
}
