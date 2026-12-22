'use strict';
// One unit is roughly a metre. This is an artistic interpretation of the
// exterior. East (towards the entrance) is the positive z axis.
const white=0xfff8ea, ivory=0xfff2d5, clay=0xcc593a, burgundy=0x823525, teak=0x67392a, ink=0x302723, gold=0xffc452, stone=0xb8aea2, black=0x263136;
const flags=[0x1856ca,0xffcd27,0xf43924,0xfffcf7,0xff8724];let lights=[],blocks=[];
const templeMainDoor={id:'temple-main',x:0,z:17.6,base:1.17,width:3.32,height:4.08,thickness:.18,openAngle:PI*.51,duration:1.25,interactionDistance:5.8};
const point=(x,y,z)=>[x,y,z],plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mult=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
function plane(x,y,z,w,d,c,t='plain'){
 polygon([[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],c,t)
}
function loop(f,t,c,m='plain',lid=true){
 const n=f.length;
 for(let i=0;i<n;i++){let j=(i+1)%n;polygon([f[i],f[j],t[j],t[i]],c,m)}
 if(lid&&t.length>=3)polygon(t,c,m)
}
function rect(x,y,z,w,d,ang=0){
 const u=cos(ang),v=sin(ang);
 return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+(a*u-b*v)/2,y,z+(a*v+b*u)/2])
}
function box(x,y,z,w,h,d,c,t='plain',a=0){
 const b=rect(x,y,z,w,d,a),first=FACES.length;
 loop(b,b.map(p=>[p[0],p[1]+h,p[2]]),c,t);
 // Skip far faces on convex solids. Open undersides stay two-sided from below.
 if(h>0)for(let i=first;i<FACES.length;i++)FACES[i].solid=y>.2?1:2;
 if(y>.2){const base=polygon(b,c,t);if(base&&h>0)base.solid=-1}
}
function ring(x,y,z,r,n,rotation=-PI/2){
 let b=[];for(let i=0;i<n;i++)b.push([x+r*cos(rotation+TAU*(i-.5)/n),y,z+r*sin(rotation+TAU*(i-.5)/n)]);return b
}
function drum(x,y,z,r,h,s,c,n=8,t='plain',a=-PI/2){
 const first=FACES.length;
 loop(ring(x,y,z,r,n,a),ring(x,y+h,z,s,n,a),c,t);
 if(h>0)for(let i=first;i<FACES.length;i++)FACES[i].solid=2;
}
function spindle(x,y,z,data,c,n=8,t='plain'){
 for(let i=1;i<data.length;i++){let [hy,r]=data[i-1],[top,rt]=data[i];drum(x,y+hy,z,r,top-hy,rt,c,n,t)}
}
function beam(a,b,r,s,c,n=5,m='plain'){
 const xx=b[0]-a[0],yy=b[1]-a[1],zz=b[2]-a[2],l=hypot(xx,yy,zz),d=hypot(xx,zz);
 if(l<.001)return;
 let u=d>.0001?[zz/d,0,-xx/d]:[1,0,0],v=d>.0001?[-yy*xx/l/d,d/l,-yy*zz/l/d]:[0,0,1],p=[],q=[];
 for(let i=0;i<n;i++){
  const h=(i+.5)*TAU/n,dir=plus(mult(u,cos(h)),mult(v,sin(h)));
  p.push(plus(a,mult(dir,r)));q.push(plus(b,mult(dir,s)))
 }
 loop(p,q,c,m)
}
function spire(x,y,z,h){
 const profile=[[0,.155],[.065,.179],[.12,.119],[.18,.116],[.25,.075],[.36,.128],[.44,.138],[.51,.082],[.54,.092],[.57,.046],[.63,.057],[.71,.03],[.87,.013],[.91,.029],[1,.001]];
 spindle(x,y,z,profile.map(([a,b])=>[a*h,b*h]),gold,8,'brass')
}
function panel(p,q,h,c,tx='plain'){polygon([p,q,plus(q,[0,h,0]),plus(p,[0,h,0])],c,tx)}
function roof(x,y,z,w,d,h,color=clay,k=1,fin=0){
 const profiles=[[0,0,0],[.14,.13,.09],[.23,.18,.14],[.92,.44,.475],[1,.45,.5]];
 let b=rect(x,y,z,w,d),ridge=w-d*.94;
 const gild=color===gold,base=gild?0x8c5c23:0x5e3024,edge=gild?0xffdf68:0xb85131;
 polygon(b,base,'wood');loop(rect(x,y-.23*k,z,w,d),b,base,'wood',false);
 for(let i=1;i<profiles.length;i++){
  const [t,a,s]=profiles[i],next=rect(x,y+h*t,z,mix(w,ridge,a*2),max(.03,d*(1-s*2)));
  loop(b,next,i===2?shade(color,.89):color,gild?'brass':'tiles',false);
  for(let j=0;j<4;j++)beam(b[j],next[j],.117*k,.106*k,edge,5);
  b=next
 }
 box(x,y+h-.01,z,ridge+.66*k,.16*k,.29*k,edge);
 box(x,y+h+.12*k,z,ridge+.39*k,.064*k,.18*k,gild?gold:0x853521);
 for(let s of [-1,1]){
  box(x,y-.165*k,z+s*(d*.5+.01),w,.07*k,.07*k,gild?gold:0xe5ad72);
  let ax=x+s*(ridge/2+.1*k);
  beam([ax,y+h,z],[ax+s*.55*k,y+h+.37*k,z],.16*k,.033*k,edge);
  beam([ax+s*.435*k,y+h+.265*k,z],[ax+s*.48*k,y+h+.58*k,z],.081*k,.012*k,edge)
 }
 if(fin>0)for(let i=0;i<fin;i++)spire(x+(i-(fin-1)/2)*ridge/(fin+.05),y+h+.15*k,z,k*(gild?1.34:1.02))
}
function pillar(x,y,z,r,h,ang=0){
 box(x,y,z,r*1.36,.15,r*1.36,0xc4bdb1,'lime',ang);
 box(x,y+.15,z,r*1.12,.33,r*1.12,white,'lime',ang);
 box(x,y+.48,z,r*1.34,.12,r*1.34,ivory,'lime',ang);
 box(x,y+.6,z,r,h-.86,r,white,'lime',ang);
 box(x,y+h-.39,z,r*1.18,.09,r*1.18,ivory,'lime',ang);
 box(x,y+h-.26,z,r*1.46,.11,r*1.46,white,'lime',ang);
 box(x,y+h-.15,z,r*1.83,.15,r*1.83,teak,'wood',ang)
}
function banner(a,b,h,band=true){
 const n=band?6:5;
 for(let i=0;i<5;i++)panel(lerp(a,b,i/n),lerp(a,b,(i+1)/n),h,flags[i]);
 if(band)for(let i=0;i<5;i++)panel(plus(lerp(a,b,5/6),[0,i*h/5,0]),plus(b,[0,i*h/5,0]),h/5,flags[4-i])
}
function octagon(x,z){
 group(x,7,z,13);
 // Stepped stone foot, lime-washed octagonal bastion, open upper loggia.
 drum(x,-1.9,z,6.73,3.62,6.42,0xccc3b5,8,'stone');
 spindle(x,1.6,z,[[0,6.45],[.15,6.63],[.32,6.63],[.34,6.41],[.57,6.4],[.68,6.5],[.85,6.5],[.96,6.28]],white,8,'lime');
 drum(x,2.56,z,6.25,3.57,6.25,white,8,'lime');
 spindle(x,5.64,z,[[0,6.28],[.09,6.44],[.19,6.44],[.32,6.3],[.47,6.47],[.64,6.56],[.73,6.54],[.78,6.32]],white,8,'lime');
 drum(x,6.4,z,4.16,3.93,4.16,0xe1ccb4,8,'lime');
 drum(x,6.38,z,6.34,.65,6.34,white,8,'lime');
 drum(x,7.02,z,6.45,.108,6.45,0xf7eddb,8,'lime');
 drum(x,7.125,z,6.46,.055,6.46,0x944731,8,'wood');
 const pts=ring(x,6.43,z,6.05,8);
 for(let i=0;i<8;i++){
  const a=i*PI/4,dx=sin(a),dz=-cos(a),cx=cos(a),cz=sin(a);
  let P=(r,k,y)=>[x+r*dx+k*cx,y,z+r*dz+k*cz];
  let B=(r,k,base,w,h,d,c,t)=>box(...P(r,k,base),w,h,d,c,t,a);
  const p=pts[i];
  pillar(...p,.4,3.57,a-PI/8);
  B(5.59,0,9.78,4.77,.25,.32,teak,'wood');
  B(5.64,0,9.74,4.86,.07,.27,0xf6c26e);
  // Deep shuttered openings and cream sills.
  B(3.866,0,6.44,1.8,3.1,.11,0x352624,'wood');
  for(let side of [-1,1]){
   B(3.95,side*.94,6.45,.15,3.18,.18,burgundy,'wood');B(3.94,side*.4,6.5,.67,2.83,.09,0x7a392a,'wood');
   for(let j=0;j<3;j++)B(4.012,side*.4,6.72+j*.89,.48,.68,.07,teak,'wood')
  }
  B(3.95,0,9.39,2.36,.25,.23,teak,'trim');
  B(5.79,0,3.28,1.32,1.95,.11,0xe1d7c4,'lime');
  B(5.86,0,3.42,1.01,1.68,.16,0x3e302a,'wood');
  for(let side of [-1,1]) B(5.95,side*.55,3.4,.11,1.78,.15,white,'lime');
  B(5.92,0,3.28,1.52,.15,.37,ivory,'lime');
  B(5.94,0,5.1,1.55,.16,.42,white,'lime');
  for(let j=-2;j<=2;j++)B(5.96,j*.174,3.42,.046,1.68,.055,0xae7250);
  for(let s of [-1,1])B(5.79,s*2.23,2.54,.23,3.32,.2,ivory,'lime');
  // An individual fabric drop on each section of the balustrade.
  if(i===0||i===1||i===7||i===2||i===6){
   banner(P(6.00,-.91,6.32),P(6.00,.91,6.32),.84);
   for(let j=0;j<6;j++)panel(P(6.01,-.91+j*.303,6.26),P(6.01,-.61+j*.303,6.26),.06,0xf5c05d)
  }
 }
 drum(x,9.91,z,7.52,.23,7.55,0x632d21,8,'wood');
 polygon(ring(x,9.91,z,7.52,8),teak,'wood');
 drum(x,9.91,z,7.56,.1,7.56,0xf6ae58,8,'trim');
 let tiers=[[10.14,7.64],[10.31,7.45],[10.96,5.27],[11.1,5.24],[11.19,5.49],[11.42,5.34],[15.05,.39],[15.12,.37]];
 for(let j=1;j<tiers.length;j++){
  let [h,r]=tiers[j-1],[h2,r2]=tiers[j],base=ring(x,h,z,r,8),end=ring(x,h2,z,r2,8);
  for(let k=0;k<8;k++){
   const l=(k+1)%8,c=j===3||j===4?0x672b1b:j===5?0xa74c2e:clay;
   const L=r*.7654/3.7,L2=r2*.7654/3.7;
   polygon([base[k],base[l],end[l],end[k]],c,j===3?'wood':'tiles',[[-L/2,-h/2],[L/2,-h/2],[L2/2,-h2/2],[-L2/2,-h2/2]]);
   beam(base[k],end[k],.117,.103,0xeb8451,5)
  }
 }
 const trim=ring(x,9.91,z,7.46,8);
 for(let k=0;k<8;k++){
  const a=trim[k],b=trim[(k+1)%8];
  for(let j=0;j<21;j++)polygon([lerp(a,b,j/21),lerp(a,b,(j+1)/21),plus(lerp(a,b,(j+.5)/21),[0,-.16,0])],0x723729);
  const u=mult([a[0]-x,0,a[2]-z],1/7.46);
  let p=plus(a,[0,.28,0]);beam(p,plus(p,plus(mult(u,.44),[0,.32,0])),.13,.037,0xbf5630)
 }
 spire(x,15.05,z,1.81);
}
function gallery(x,y,z,w,d,high,alt=false){
 group(x,y+high/2,z,w/2+d/2+4);
 box(x,y,z,w,high,d,white,'lime');
 const base=z-d/2;
 let n=Math.floor(w/3.12);
 for(let i=0;i<n;i++){
  let xx=x+w*((i+.5)/n-.5);
  box(xx,y+.5,base,1.37,high-.97,.18,teak,'wood');
  box(xx,y+.57,base-.116,1.1,high-1.2,.09,ink);
  box(xx,y+.37,base-.07,1.63,.14,.42,ivory,'lime');
  for(let j=-1;j<=1;j++)box(xx+.28*j,y+.56,base-.184,.049,high-1.1,.066,0x98614a);
  box(xx,y+high-.59,base-.06,1.66,.15,.32,burgundy);
  if(z< -33){
   const rz=base+d;
   box(xx,y+.45,rz,1.62,high-.94,.12,teak,'wood');
   box(xx,y+.58,rz+.06,1.24,high-1.32,.15,ink);
   box(xx,y+.41,rz+.13,1.88,.17,.48,ivory,'lime');
   box(xx,y+high-.53,rz+.1,1.83,.21,.42,teak,'wood');
   for(let j=-2;j<=2;j++)box(xx+j*.22,y+.54,rz+.15,.069,high-1.19,.08,0xb38b61)
  }
  if(alt)for(let a of [-1,1])box(xx+a*.79,y+.56,base-.1,.34,high-1.13,.1,0x90402f,'wood')
 }
 roof(x,y+high-.05,z,w+2.38,d+2.9,d*.325+.42,alt?0xbf5436:0x9e4b36,.93)
}
function halls(){
 gallery(-17,3.6,24.5,22,8.2,3.74,true);
 gallery(-18,7.32,25,18.5,6.6,3.12);
 gallery(26.8,3.3,24.5,20.5,8.2,3.98,true);
 gallery(23,7.21,26,13.8,6.7,3.88,true);
 gallery(3,4.27,27.6,25,9,5);
 group(1.6,12,34,19);
 box(1.6,8.82,34,16.92,5.28,9.2,white,'lime');
 for(let i=-4;i<5;i++)box(1.6+i*1.63,10,29.37,1.23,3.54,.12,0x613421,'wood');
 roof(1.6,13.49,34,19.5,11.8,4.45,gold,1.1,5);
 group(0,4,21,10);
 box(0,1,22,13.46,7.44,7.4,white,'lime');
 // Keep a clear opening behind the two leaves, with the original dark frame.
 for(const s of [-1,1])box(s*1.88,1.12,18.2,.29,4.28,.32,0x382222,'wood');
 box(0,5.24,18.2,4.05,.16,.32,0x382222,'wood');
 for(let s of [-1,1]){
  const leafGroup=group(s*.848,3.23,18,3);
  leafGroup.interactiveDoor='temple-main';
  const firstLeafFace=FACES.length;
  box(s*.848,1.17,18,1.65,4.12,.19,0x944727,'wood');
  for(let row=0;row<3;row++){
   box(s*.848,1.39+row*1.28,17.89,1.29,1.09,.08,0xe79842,'trim');
   box(s*.848,1.455+row*1.28,17.83,1.14,.95,.08,0x6d2e21,'wood');
   for(let k=-1;k<2;k++)box(s*(.86+k*.36),1.9+row*1.28,17.77,.064,.084,.072,gold)
  }
  box(s*.08,1.17,17.83,.11,4.12,.12,0xe7ab59,'brass')
  // Swing each decorated leaf inward around its outer hinge.
  const hinge=s*1.673,angle=-s*PI/2,cs=cos(angle),sn=sin(angle);
  for(let i=firstLeafFace;i<FACES.length;i++){
   const face=FACES[i],nx=face.nx,nz=face.nz;
   face.nx=nx*cs-nz*sn;face.nz=nx*sn+nz*cs;
   for(const v of face.vt){const x=v.x-hinge,z=v.z-18;v.x=hinge+x*cs-z*sn;v.z=18+x*sn+z*cs}
  }
 }
 group(0,4,18,10);
 box(0,5.92,17.74,5.14,.53,.48,0xffdd98,'trim');
 for(let k of [-1,1]){
  for(let m=0;m<3;m++)pillar(k*(2.04+1.78*m),1.19,17.83,.46,5.84);
  box(k*1.8,1.24,17.96,.18,4.9,.22,gold,'trim')
 }
 box(0,5.35,17.99,3.78,.52,.3,0xffca69,'trim');
 box(0,6.3,17.99,12.55,.81,.67,teak,'wood');
 roof(0,7.18,20.75,13.86,8.6,2.52,clay,.82,3);
 roof(0,9.33,22,11.5,6,2.56,0xbf5430,.77,3)
}

function arch(x,y,z,r,h,d,w,c=white){
 for(let i=0;i<18;i++){
  let a=i*PI/18,b=a+PI/18;
  function arc(a,r,e){return [x+r*cos(a),y+h+r*sin(a),z+e]}
  for(let s of [-d/2,d/2])polygon([arc(a,r,s),arc(a,r+w,s),arc(b,r+w,s),arc(b,r,s)],c,'lime');
  polygon([arc(a,r,-d/2),arc(b,r,-d/2),arc(b,r,d/2),arc(a,r,d/2)],shade(c,.83),'lime')
 }
 for(let side of [-1,1])box(x+side*(r+w/2),y,z,w,h,d,c,'lime')
}
function entrance(){
 group(0,3.8,10,13);
 box(0,-2.5,10.08,5.95,3.53,14.49,0xaba398,'stone');
 box(0,1,10.11,5.92,.14,14.6,0xddb692,'paving');
 for(let i=0;i<7;i++){
  box(0,-.075,1.33+i*.34,5.68,.075+(i+1)*1.14/7,.41,0xc9bcb1,'lime');
  box(0,.114+i*1.14/7,1.167+i*.34,5.72,.05,.07,0xe3d7c8)
 }
 // Crescent of stone and the approach.
 for(let i=0;i<30;i++){
  let p=(k,r)=>[r*cos(k*PI/30),.017,1.16-r*.63*sin(k*PI/30)];
  for(let [r,s,c] of [[0,1.18,0xb4ada4],[1.18,1.26,0x877e75],[1.26,1.79,0xc0b5a3],[1.79,1.86,0x92847b],[1.86,2.1,0xbdb09b]])
   polygon([p(i,r),p(i,s),p(i+1,s),p(i+1,r)],c,'lime')
 }
 for(let side of [-1,1]){
  let x=side*2.68;
  box(x,1.07,10.46,.52,.9,14.17,white,'lime');
  box(x,1.91,10.46,.62,.12,14.17,ivory,'lime');
  box(x,1.12,10.46,.63,.14,14.17,white,'lime');
  for(let z of [3.7,7.65,13.5,16.67]){
   box(x,1.15,z,.78,1.16,.78,white,'lime');box(x,2.23,z,.94,.16,.94,ivory,'lime');
   drum(x,2.38,z,.36,.28,.13,white,4,'lime',0)
  }
  for(let j=0;j<7;j++)box(x,.05,1.4+j*.34,.48,.9+.16*j,.35,0xd3c8ae,'lime');
  beam([x,.93,1.2],[x,2.1,3.56],.26,.26,0xe9d9c2,6);
  // A pair of low carved elephant reliefs guard the foot of the stairs.
  let u=3.27*side;
  box(u,.02,1.85,1.16,.4,2.23,0x948b7f,'stone');
  for(let j of [-1,1])for(let k of [-1,1])drum(u+.3*j,.41,1.77+.46*k,.2,.74,.18,stone,6,'lime');
  spindle(u,.87,1.83,[[0,.4],[.24,.66],[.68,.68],[.95,.43],[1,.16]],stone,8,'lime');
  spindle(u,1,1.18,[[0,.21],[.42,.51],[.74,.43],[.91,.23],[.94,.05]],0xa89d90,8,'lime');
  beam([u,1.48,.91],[u,1.12,.69],.196,.154,stone,8);
  beam([u,1.12,.69],[u,.79,.61],.154,.099,stone,8);beam([u,.79,.61],[u,.65,.59],.099,.095,stone,8);
  for(let k=-1;k<=1;k++)beam([u-.108,1.16+k*.066,.563+k*.036],[u+.108,1.16+k*.066,.563+k*.036],.012,.012,0x867e74,5);
  beam([u,.65,.59],[u+.13*side,.65,.39],.106,.08,stone);
  for(let j of [-1,1]){
   beam([u+j*.35,1.67,1.21],[u+j*.48,1.09,1.36],.26,.12,0x8d857a,7);
   beam([u+j*.176,1.28,.95],[u+j*.24,1.02,.41],.073,.01,ivory,6);
   beam([u+j*.26,1.52,.862],[u+j*.275,1.49,.824],.044,.043,0x433d36,6)
  }
 }
 // A full walk-through arch with stepped mouldings.
 const z=10.36,y=1.14,h=2.52,r=1.72,wide=3.28;
 for(let side of [-1,1]){
  box(side*(r+wide)/2,y,z,wide-r,h+r+.39,2.78,white,'lime');
  box(side*2.83,y,z-1.36,.65,4.48,.26,white,'lime');
  box(side*2.87,y,z-1.46,.9,.48,.44,0xddd0b6,'lime');
  box(side*2.84,y+4.21,z-1.45,.83,.18,.48,ivory,'lime');
  for(let t of [-1,1])box(side*2.66,y+h-.09,z+t*1.4,1.92,.21,.35,white,'lime')
 }
 const P=(i,t)=>[r*cos(i*PI/22),y+h+r*sin(i*PI/22),z+t];
 for(let i=0;i<22;i++){
  let a=P(i,-1.39),b=P(i+1,-1.39);
  for(let s of [-1,1]){
   let c=P(i,1.39*s),d=P(i+1,1.39*s);
   polygon([c,d,[d[0],y+h+r+.42,d[2]],[c[0],y+h+r+.42,c[2]]],white,'lime')
  }
  polygon([a,b,P(i+1,1.39),P(i,1.39)],ivory,'lime')
 }
 arch(0,y,z-1.414,r,h,.21,.12,0xd5c5ac);
 arch(0,y,z-1.459,r+.125,h,.25,.14,white);
 arch(0,y,z-1.395,r+.28,h,.135,.055,0xdac9ab);
 for(let i=0;i<3;i++)box(0,y+h+r+.21+i*.17,z,6.79+i*.25,.175,3.01+i*.28,i===1?ivory:white,'lime');
 roof(0,6.13,z,8.27,4.71,1.68,0xb1482c,.82,3);
}
function wall(x1,z1,x2,z2,y,h,crest='wave'){
 const L=hypot(x2-x1,z2-z1),u=(x2-x1)/L,v=(z2-z1)/L,a=atan2(v,u),cx=(x1+x2)/2,cz=(z1+z2)/2;
 group(cx,y+h*.5,cz,L*.5+2);
 box(cx,y,cz,L,h,.39,white,'lime',a);
 box(cx,y+.04,cz,L,.2,.53,0xe6dcca,'lime',a);
 box(cx,y+h-.062,cz,L,.102,.47,white,'lime',a);
 const n=round(L/(crest==='cloud'?1.86:1.12)),w=L/n;
 const arr=crest==='cloud'?[[0,.11],[.1,.1],[.1,.32],[.24,.32],[.24,.5],[.35,.61],[.5,.67],[.65,.61],[.76,.5],[.76,.32],[.9,.32],[.9,.1],[1,.1]]:[[0,.06],[.25,.22],[.33,.38],[.5,.57],[.67,.38],[.75,.22],[1,.06]];
 for(let i=0;i<n;i++){
  const X=x1+u*w*i,Z=z1+v*w*i;
  function loc(t,k,b){return [X+u*w*t-b*v,y+h+k,Z+w*t*v+b*u]}
  for(let j=1;j<arr.length;j++){
   let [t0,k0]=arr[j-1],[t1,k1]=arr[j];
   if(t0!==t1)for(let e of [-.171,.171])polygon([loc(t0,.016,e),loc(t1,.016,e),loc(t1,k1,e),loc(t0,k0,e)],white,'lime');
   polygon([loc(t0,k0,-.171),loc(t1,k1,-.171),loc(t1,k1,.171),loc(t0,k0,.171)],ivory,'lime')
  }
  for(let e of [-.18,.18]){
   if(crest==='cloud'){
    for(let q of [.28,.5,.72])polygon([loc(q-.045,.081,e),loc(q+.045,.081,e),loc(q+.045,q===.5?.43:.26,e),loc(q-.045,q===.5?.43:.26,e)],0x625446)
   }else{
    polygon([loc(.326,.073,e),loc(.674,.073,e),loc(.5,.355,e)],0x635a52);
    polygon([loc(.356,.08,e*1.01),loc(.5,.32,e*1.01),loc(.5,.147,e*1.01)],0x312e2f);
   }
  }
 }
}
function lamp(x,y,z,size=1,brass=false){
 group(x,y+1.5*size,z,3.22*size,87);
 const c=brass?0xa67140:black,b=brass?0xe9b25c:0x5e5949;
 const base=[[0,.235],[.11,.23],[.16,.146],[.44,.13],[.56,.094],[.62,.11],[.72,.075],[2.28,.052],[2.34,.102],[2.41,.089],[2.54,.177],[2.58,.207]];
 spindle(x,y,z,base.map(([h,w])=>[h*size,w*size]),c,6);
 const P=(h,r)=>ring(x,y+h*size,z,r*size,4,0);
 loop(P(2.58,.198),P(3.09,.291),0xffe2a1,'light');lights.push([x,y+2.84*size,z,size]);
 let p=P(2.57,.21),q=P(3.1,.303);
 for(let i=0;i<4;i++)beam(p[i],q[i],size*.027,size*.027,c,4);
 spindle(x,y,z,[[3.09,.35],[3.15,.37],[3.21,.245],[3.35,.106],[3.43,.064]].map(([h,w])=>[h*size,w*size]),c,4);
 drum(x,y+3.43*size,z,.066*size,.18*size,.012*size,b,6);
 if(y<1)blocks.push([x,z,.42*size])
}
function flagpole(x,z,h,angle=0,start=0){
 group(x,start+h*.5,z,h*.65+1,93);
 const p=(d,b,v=0)=>[x+cos(angle)*d-sin(angle)*v,start+b,z+sin(angle)*d+cos(angle)*v];
 drum(x,start,z,.074,h,.038,0xb4925b,6);spire(x,start+h-.02,z,.28);
 let len=min(h*.39,2.32),high=len*.63;
 for(let i=0;i<12;i++){
  const a=i/12,b=(i+1)/12;
  const u=t=>p(t*len,h-.18-high-.14*t+.088*sin(t*5),sin(t*8)*t*.28);
  let pp=u(a),qq=u(b);
  if(i<10)panel(pp,qq,high,shade(flags[i>>1],i%2===0?.95:1));
  else for(let j=0;j<5;j++)panel(plus(pp,[0,j*high/5,0]),plus(qq,[0,j*high/5,0]),high/5,flags[4-j])
 }
 if(start<.2){
  drum(x,start,z,.215,.24,.19,white,8,'lime');drum(x,start+.24,z,.19,.12,.11,0xc3a96a);blocks.push([x,z,.28])
 }
}
function grounds(){
 group(0,0,0,130);
 plane(-22,-.026,-27,116,64,0xb7c26a,'lawn');
 box(-6,-2.84,1.35,66,2.79,7.43,0x8d7665,'stone');
 box(31,-2.73,-3.3,10,2.68,62.3,0x8d7665,'stone');
 for(let edge of [-1,1]){
  box(edge*17.18,-2.7,29.6,28.4,6.19,25,0xb4a99b,'stone');
  box(edge*3.43,1.15,17.82,1.53,2.38,2.65,white,'lime')
 }
 box(0,-2.7,21.96,7,3.84,10,0xc0a887,'paving');
 box(-35,-2.71,9.2,8,2.68,16.2,0x766757,'stone');
 plane(0,.001,-20.48,7.55,43.86,0xdf9d72,'paving');
 for(let u of [-1,1])plane(u*3.9,.012,-20,.26,44,0xffe1bd,'paving');
 plane(0,0,1.53,62.6,7.16,0xe0a07b,'paving');
 plane(31,.009,-9.8,9.84,66,0xe6b38d,'paving');
 plane(-25,.01,-16,5.5,45.5,0xe6b38d,'paving');
 plane(1,.013,-24.97,61,3.33,0xe1a576,'paving');
 for(let k of [-1,1])plane(0,.014,1.53+k*3.18,62,.18,0xffdec3,'paving');
 for(let x of [-20.8,-5.6,5.62,24.7]){
  box(x,0,-12.91,.25,.17,20.06,0xffe4bd,'lime')
 }
 for(let [x,w] of [[-13.17,15.43],[15.14,19.25]])for(let z of [-2.86,-23])box(x,0,z,w,.17,.25,0xffe4bd,'lime');
 plane(-1.5,waterLevel,11.1,58,12.28,white,'water');
 plane(84,waterLevel,-6,96,121,white,'water');
 for(let side of [-1,1]){
  wall(side*3.74,4.79,side*26,4.79,0,.57);
  wall(side*3.74,16.91,side*28.2,16.91,3.47,1.02,'cloud');
  for(let j=0;j<4;j++)lamp(side*(4.37+6.33*j),.54,4.8,.9);
  for(let zz of [3.74,7.73,13.52,16.72])lamp(side*2.68,2.6,zz,.69,true);
  for(let j=0;j<4;j++)flagpole(side*4.41,-9.36-j*5.66,5.88,side<0?-.18:2.97);
  for(let j=0;j<3;j++)lamp(side*4.36,0,-12.02-5.66*j,1.07);
  flagpole(side*3.79,13.37,5.48,side<0?3.08:.13,2)
 }
 wall(26.03,4.79,26.03,17.2,.0,.61);
 wall(35.57,-35,35.57,20.4,0,.64,'cloud');
 for(let j=0;j<8;j++)lamp(35.47,.58,16.5-j*6.7,1.13);
 for(let k of [5.43,12.16,16.4])lamp(26.15,.59,k,.81);
 for(let x of [-20,-12,-4.5,4.5,12,20])lamp(x,0,-26.7,1);
}

function tree(x,y,z,h,width,tone=0,obstacle=true){
 const k=h/10;
 const trunk=group(x,y+h*.49,z,h,103);trunk.vegetation={x,z,r:width*.65};
 let base=[x,y-.1,z],m=[x+rand(-.48,.48),y+h*.4,z+rand(-.52,.52)];
 beam(base,m,.51*k,.29*k,0x614637,8,'wood');
 const top=[m[0]-.49*k,y+h*.78,m[2]+.48*k];
 beam(m,top,.33*k,.15*k,0x50382a,6,'wood');
 for(let i=0;i<6;i++){
  let a=i*TAU/6;
  beam([x+cos(a)*1.2*k,y-.07,z+sin(a)*1.2*k],lerp(base,m,.25),.16*k,.32*k,0x503b29,5,'wood')
 }
 let leaf=[];
 for(let i=0;i<10;i++){
  let a=i*2.387,s=rand(.23,.49)*width;
  let low=lerp(m,top,i*.063),b=[x+s*cos(a)*.65,y+h*rand(.55,.69),z+s*sin(a)*.65],c=[x+s*cos(a),y+h*rand(.66,.88),z+s*sin(a)];
  beam(low,b,.2*k,.105*k,0x503828,6,'wood');beam(b,c,.107*k,.052*k,0x513a2a,5,'wood');
  leaf.push([c[0],c[1],c[2],width*rand(.43,.68),h*rand(.33,.53),'crown'+(tone>2&&rnd()<.51?2:tone),shade(white,rand(.69,1))])
 }
 for(let i=0;i<6;i++)leaf.push([x+rand(-.33,.33)*width,y+h*rand(.83,.99),z+rand(-.24,.24)*width,width*rand(.42,.69),h*rand(.29,.46),'crown'+tone,0xffffff]);
 for(let l of leaf){billboard(...l);active.vegetation=trunk.vegetation;}
 if(obstacle)blocks.push([x,z,.68*k+.16])
}
function palm(x,y,z,h,k=1){
 group(x,y+h*.5,z,h*.65+6);
 let t=rand(0,TAU),sx=cos(t)*.17*h,sz=sin(t)*.17*h;
 const at=f=>[x+sx*(1-(f-1)**2),y+f*h,z+sz*(1-(f-1)**2)];
 for(let i=0;i<9;i++)beam(at(i/9),at((i+1)/9),k*(.26-i*.014),k*(.236-i*.014),i%2===0?0x80664e:0x907663,7,'wood');
 const root=at(1);
 for(let i=0;i<17;i++){
  let a=i*2.4,len=rand(3.52,5.35)*k,s=i<10?rand(-2.93,-.25):rand(-.21,2.04);
  let pt=(f,w)=>[root[0]+cos(a)*len*f+w*sin(a),root[1]+(s*f+5.5*(1-f)*f)*k,root[2]+sin(a)*len*f-w*cos(a)];
  for(let j=0;j<4;j++){
   let p=j/4,q=(j+1)/4,l=1.07*k;
   polygon([pt(p,-l),pt(q,-l),pt(q,l),pt(p,l)],i<10?0xacc0a2:0xfdfbd5,'palm',[[p,.002],[q-.001,.002],[q-.001,.999],[p,.999]])
  }
 }
 for(let i=0;i<5;i++)drum(root[0]+rand(-.27,.27),root[1]-.32,root[2]+rand(-.27,.27),.165,.33,.09,0x877638,5);
 if(y===0)blocks.push([x,z,.56])
}
function hedge(x,z,u,v,n,h=.81,flower=4){
 for(let i=0;i<n;i++){
  let t=i/(n-1),k=h*rand(.68,1.25);
  billboard(mix(x,u,t)+rand(-.17,.17),k*.36,mix(z,v,t)+rand(-.17,.17),2*k,1.4*k,'crown'+(rnd()>.48?flower:choose([0,1,2])),0xffffff,65);
 }
}
function garden(){
 // Woodland surrounding the temple precinct and the distant lake shore.
 for(let i=0;i<165;i++){
  let a=rnd()*TAU,r=rand(48,75);
  let x=cos(a)*r,z=sin(a)*r;
  if(x>32&&z<28)continue;
  let h=rand(7,19);
  for(let j=0;j<3;j++)billboard(x+rand(-5,5),h*rand(.31,.81),z+rand(-4,4),rand(10,19),h*1.41,'crown'+choose([0,1,2]),shade(white,rand(.71,1)))
 }
 for(let i=0;i<40;i++){
  let x=rand(70,93),z=rand(-64,55);
  billboard(x,rand(3,7),z,rand(12,25),rand(11,20),'crown'+choose([0,1,2]));
  if(i%4===0)gallery(x,-1.13,z,10,5,rand(4.13,6.83),true)
 }
 for(let i=0;i<4;i++){
  gallery(-35,0,i*14-27,10,7,3.9,i%2===0);
  gallery(i*16-18,0,-39,15,7,4.6)
 }
 const positions=[[-21,-3.7,13,12,1],[-14,-12,11,10,3],[-18,-21,8,9,1],[-7.61,-4.67,10.8,10.9,0],[-7.4,-17.24,12,8.4,1],[21,-5.4,14.25,13.32,2],[14.1,-19,11,9,3],[23,-20.3,13,13,0],[9,-14,8,8,1],[-27,-27,11,8,0],[-26.25,-7.2,15,14,3],[-28,2,13,11,1],[27,20,13,10,0],[32,19,12,10,3],[21,-31,12,14,2],[-8.75,-31,13,13,3],[6.9,-31,11,8.5,1]];
 for(let [x,z,h,w,k] of positions)tree(x,0,z,h,w,k);
 tree(-25,3.6,17.93,12,10,3,false);tree(-10,3.51,31.8,13.7,10,2,false);
 for(let [x,y,z,h,k] of [[-24,3.54,18.28,13,1.07],[-14,3.5,18.29,11,1],[-10,3.5,32,12,.92],[24,3.4,19,12.4,1.04],[30,3.4,27,13,.86],[31,0,-29,12,1.18],[34,0,15.5,12,1.09],[27,0,-10,10,.9],[-18,0,-5.2,10.2,.86],[23,0,-17,12.6,1],[7.3,0,-20.8,10,.86],[44,0,29,14,1],[39,0,28,12,1]])palm(x,y,z,h,k);
 for(let s of [-1,1]){
  let a=s>0?24:20.2;
  hedge(s*6,-3.65,s*a,-3.65,23,.77,4);hedge(s*6.35,-4.7,s*6.35,-22,21,.78,3);hedge(s*6,-22.18,s*a,-22.18,16,.87,4);
  for(let i=0;i<75;i++){
   let x=s*(rand(6,19)),z=rand(-22.7,-3.14);
   let h=rand(.19,.56);billboard(x,h*.48,z,h*1.8,h,rnd()>.57?'plant':'flowers',0xffffff,27)
  }
 }
 hedge(25.12,-21.8,25.12,-3,22,1.1,3);
 hedge(29.8,17.3,34.6,17.3,13,1.05,4);
 for(let i=0;i<112;i++){
  let x=rand(-30,30),z=rand(-2.14,-1.82),h=rand(.22,.46);
  if(abs(x)>4.8&&abs(x)<25.4)billboard(x,h*.43,z,1.4*h,h,rnd()>.34?'flowers':'plant',0xffffff,28)
 }
}
function lakeGarden(){
 // A low retaining wall, island trees, and layered planting at the waterline.
 group(80,0,-6,78);
 box(101,-2.5,-5,73,2.78,142,0x8f8c7b,'stone');
 plane(100,.31,-5,69,140,0x84ae62,'lawn');
 box(49,-2.4,43,29,2.65,34,0x887e64,'stone');
 for(let i=0;i<60;i++){
  let z=-57+i*1.95;
  billboard(rand(65.2,67),rand(1.17,2.46),z,rand(3,6.5),rand(2.2,5),'crown'+choose([0,0,1,2,3]))
 }
 for(let j=0;j<7;j++)palm(rand(66.8,69.7),.22,rand(-32,25),rand(7,12.5),.83);
 for(let j=0;j<5;j++)tree(68,.26,15-j*10,rand(8,10),rand(5,8),j===0?3:0,false);
 group(55.5,2,-3.8,16);
 drum(55.5,-1.38,-3.8,5.39,1.57,5.31,0x929082,14,'stone');
 drum(55.5,.19,-3.8,5.35,.16,5.35,0xe0d8b8,14,'lime');
 drum(55.5,.35,-3.8,5.32,.15,5.12,0x80a44b,14,'lawn');
 tree(55.3,.45,-3.95,6.91,7.38,1,false);
 palm(53.89,.43,-1.32,8.82,.78);palm(57.65,.43,-3.8,9.75,.85);
 for(let i=0;i<24;i++){
  const t=i*TAU/24,x=55.5+4.23*cos(t),z=-3.8+4.23*sin(t);
  billboard(x,.88,z,2.3,rand(1,2.29),'crown'+choose([1,2,0,0,0,3,4]))
 }
}
function world(){
 seed=9234;grounds();halls();octagon(13.37,16.15);entrance();garden();lakeGarden();
}

