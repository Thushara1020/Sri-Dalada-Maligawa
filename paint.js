'use strict';
// Original procedural materials. Each surface receives a small mip pyramid.
const PI=Math.PI, TAU=2*PI, {sin,cos,sqrt,atan2,abs,min,max,floor,round,hypot,pow}=Math;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+t*(b-a);
let seed=14485;
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296), rand=(a,b)=>a+rnd()*(b-a),choose=a=>a[floor(rnd()*a.length)];
const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})};
const tex=[], byName={}, billboards=[];
function material(name,size,metres,paint,leaf=false,unlit=false){
 const t={id:tex.length,name,size,scale:1/metres,leaf,unlit,mip:[]};tex.push(t);byName[name]=t;
 let g=cv(size);paint(g,size);
 for(let n=size;n>=1;n>>=1){
  const pixels=g.getImageData(0,0,n,n).data;
  t.mip.push({n,shift:Math.log2(n),m:n-1,c:new Uint32Array(pixels.buffer)});
  if(n===1)break;
  const b=cv(n>>1);b.drawImage(g.canvas,0,0,n>>1,n>>1);g=b;
 }
 return t
}
function poly(g,color,pts){
 g.fillStyle=color;g.beginPath();for(const p of pts)g.lineTo(p[0],p[1]);g.closePath();g.fill()
}
function line(g,color,w,x,y,x1,y1){g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.lineWidth=w;g.strokeStyle=color;g.stroke()}
function dot(g,color,x,y,a,b=a,r=0){g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fillStyle=color;g.fill()}
function grain(g,n,variance){
 const p=g.getImageData(0,0,n,n),d=p.data;
 for(let k=0;k<d.length;k+=4){const a=(rnd()-.5)*variance;d[k]+=a;d[k+1]+=a;d[k+2]+=a}
 g.putImageData(p,0,0)
}
const grey=x=>'rgb('+x+','+x+','+x+')';
function plaster(g,n,b=233){
 g.fillStyle=grey(b);g.fillRect(0,0,n,n);
 for(let i=0;i<1750;i++)dot(g,rnd()<.55?'#fff2':'#44280b05',rnd()*n,rnd()*n,rand(.8,14),rand(1,7),rnd()*6);
 grain(g,n,15)
}
function bricks(g,n,cols,rows,type){
 g.fillStyle=type==='tile'?'#513933':type==='stone'?'#82766c':'#a59889';g.fillRect(0,0,n,n);
 let w=n/cols,h=n/rows;
 for(let r=0;r<rows;r++)for(let c=-1;c<cols;c++){
  const x=(c+(r%2)*.5)*w,y=r*h,k=rand(175,245);
  let b=type==='stone'?rand(117,243):type==='tile'?rand(168,255):k;
  g.fillStyle='rgb('+b+','+(b*rand(.91,1))+','+(b*rand(.84,1))+')';
  g.fillRect(x+1.2,y+1.1,w-1.4,h-1.3);
  g.fillStyle='#fff6';g.fillRect(x+1.5,y+1.1,w-2,1.7);g.fillRect(x+1.4,y+1.2,1.9,h-2);
  g.fillStyle='#2207003b';g.fillRect(x+1,y+h-2,w-2,2);g.fillRect(x+w-2,y+2,1,h-3);
  for(let t=0;t<10;t++)dot(g,'#130d080a',x+rand(0,w),y+rnd()*h,rand(1,6),rand(1,2));
 }
 grain(g,n,type==='stone'?46:23)
}
function foliage(g,n,variant){
 // Tufts built out of overlapping sprays, with cool understory and a sunlit rim.
 const palettes=[
 ['#163f39','#1f5346','#286749','#397b4c','#5b9147','#93b653','#c8d975'],
 ['#223b30','#294d38','#3b6342','#567f3d','#739943','#adc756','#d1dc76'],
 ['#163834','#264e41','#37634a','#59824b','#86a749','#acc955','#dfdf83'],
 ['#253832','#3d4a36','#665043','#bb534d','#e36254','#fc8974','#ffb683'],
 ['#1f3837','#514446','#813756','#b94c73','#e8658b','#ff96ad','#ffe0ca']
 ];
 const pal=palettes[variant],small=variant>=3?0.85:1;
 const clusters=[];
 for(let i=0;i<122;i++){
  const a=rnd()*TAU,b=sqrt(rnd()),x=.49+.39*b*cos(a),y=.53+.365*b*sin(a);
  clusters.push([x,y,clamp(.68-x*.45-y*.35+rand(-.23,.26),.02,.9)])
 }
 clusters.sort((a,b)=>b[1]-a[1]);
 for(let [x,y,light] of clusters){
  let f=rand(.045,.117),cx=x*n,cy=y*n;
  if(variant>=3&&y<.65)light+=rand(.08,.49);
  dot(g,pal[clamp(floor(5*light),0,4)],cx,cy,n*f*.76,n*f*.61);
  for(let m=0;m<54;m++){
   const a=rnd()*TAU,b=sqrt(rnd()),lx=f*b*cos(a),ly=f*.81*b*sin(a),k=rand(.009,.027)*n*small;
   const val=clamp(floor(light*5+rand(-.6,1.2)-(ly+lx*.35)*19),0,6);
   dot(g,pal[val],cx+lx*n,cy+ly*n,k,k*rand(.32,.8),a+rand(-1,1))
  }
 }
}
function fern(g,n,flowers){
 for(let i=0;i<95;i++){
  let x=n*rand(.16,.84),h=n*rand(.15,.8),s=rand(-.25,.25)*n;
  let c=choose(['#0e332e','#184530','#33633b','#65913e','#a2b640','#497338']);
  g.fillStyle=c;g.beginPath();g.moveTo(x,n);g.quadraticCurveTo(x+s*.24,n-h*.91,x+s,n-h);g.quadraticCurveTo(x+s*.32+rand(-30,33),n-h*.73,x+rand(7,24),n);g.fill();
  if(rnd()<.36&&flowers){
   let fx=x+s,fy=n-h,pink=choose(['#e44972','#ef6576','#ff9a9b','#fff4da','#ffbea4']);
   for(let j=0;j<5;j++){let a=j*TAU/5;dot(g,pink,fx+7*cos(a),fy+7*sin(a),7,5,a)}
   dot(g,'#ffc33c',fx,fy,3)
  }
 }
}
function makePaint(){
 material('plain',1,1,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,1,1)});
 material('lime',256,2.3,plaster);
 material('tiles',512,4,(g,n)=>bricks(g,n,14,18,'tile'));
 material('paving',512,3.6,(g,n)=>bricks(g,n,7,12,'paving'));
 material('stone',256,3.6,(g,n)=>bricks(g,n,5,9,'stone'));
 material('wood',128,1,(g,n)=>{plaster(g,n,206);for(let i=0;i<380;i++)line(g,'#36201b20',rnd()*3,i%128,rnd()*n,i%128+1,rnd()*n)});
 material('lawn',256,3,(g,n)=>{plaster(g,n,199);for(let i=0;i<6500;i++){let x=rnd()*n,y=rnd()*n;line(g,rnd()<.42?'#36583130':'#ffffd861',rnd()*2,x,y,x+rand(-2,3),y+rand(1,6))}});
 material('brass',128,.46,(g,n)=>{
  let gradient=g.createLinearGradient(0,0,n,0);
  ['#c69969','#ffef9e','#fffdde','#efcd73','#b27c41','#fbe49b','#c69969'].forEach((c,i)=>gradient.addColorStop(i/6,c));g.fillStyle=gradient;g.fillRect(0,0,n,n);grain(g,n,8)
 });
 for(let j=0;j<5;j++)material('crown'+j,512,1,(g,n)=>foliage(g,n,j),true,true);
 material('plant',256,1,(g,n)=>fern(g,n,false),true,true);
 material('flowers',256,1,(g,n)=>fern(g,n,true),true,true);
 material('palm',512,1,(g,n)=>{
  for(let i=0;i<54;i++){const x=3+i*9,d=(1-x/540),h=(.03+.42*d**.55)*512;
   for(let s of [-1,1]){
    let y=256+s*h*rand(.65,1.05),c=choose(['#355932','#2e673c','#508140','#739348','#91b24e','#bbcd59']);
    poly(g,c,[[x,256],[x+rand(5,16),255],[x+d*105+15,y*.67+85],[x+rand(87,148)*d+9,y],[x+74*d,y*.56+115]])
   }
  }
  line(g,'#899443',7,0,256,510,256)
 },true,true);
 material('trim',128,.48,(g,n)=>{
  g.fillStyle='#6f3120';g.fillRect(0,0,n,n);
  for(let i=0;i<4;i++){
   let x=16+32*i;
   for(let k of [0,32,64,96]){
    poly(g,'#e3ab59',[[x-15,k+1],[x+15,k+1],[x,k+28]]);dot(g,'#753d2b',x,k+10,5)
   }
  }
 });
 material('light',1,1,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,1,1)},false,true);
 material('water',1,1,()=>{},false,true);
}
// A wrapped panorama of the hill country. The short wavelength ridges get
// their own layers so that the distant skyline stays sharp at any heading.
const noiseGrid=new Float32Array(256*256);
for(let i=0;i<noiseGrid.length;i++)noiseGrid[i]=rnd();
function noise(x,y){
 let i=floor(x),j=floor(y),a=x-i,b=y-j;
 a=a*a*(3-2*a);b=b*b*(3-2*b);
 let l=(j&255)*256,h=((j+1)&255)*256,I=i&255,J=(i+1)&255;
 return mix(mix(noiseGrid[l+I],noiseGrid[l+J],a),mix(noiseGrid[h+I],noiseGrid[h+J],a),b)
}
const skyW=4096,skyH=1024;
function paintSky(evening){
 let g=cv(skyW,skyH),grad=g.createLinearGradient(0,0,0,884);
 const hues=evening?['#0a133a','#233b68','#735673','#e58472','#ffbd72']:['#337bb2','#419acc','#74bfe1','#b5deeb','#ffe7ba'];
 hues.forEach((c,i)=>grad.addColorStop([0,.42,.72,.9,1][i],c));g.fillStyle=grad;g.fillRect(0,0,skyW,skyH);
 let p=g.getImageData(0,0,skyW,skyH),d=p.data;
 for(let x=0;x<skyW;x+=2){
  const light=pow(.5+.5*cos(x*TAU/skyW+.94),8);
  for(let y=220;y<880;y+=2){
   let a=x/128,b=y/78;
   let density=0,amp=1;
   for(let j=0;j<6;j++){density+=amp*(x<320?mix(noise(a+32*(1<<j),b),noise(a,b),x/320):noise(a,b));a*=2;b=b*2+8;amp*=.5}
   let fill=clamp((density-1.06+clamp((y-530)/310,-.5,1)*.18)*4.3);
   let illum=clamp((density-.95)*1.6), sun=light*clamp((y-320)/438);
   let idx=(y*skyW+x)*4;
   let cr=evening?181:240,cg=evening?101:245,cb=evening?105:249;
   let k=clamp((y-630)/159)*.18;
   let red=mix(d[idx],cr+33*illum,fill*(.86-k))+sun*53;
   let green=mix(d[idx+1],cg+15*illum,fill*(.86-k))+sun*23;
   let blue=mix(d[idx+2],cb-6*illum,fill*(.86-k))-sun*7;
   for(let l of [idx,idx+4,idx+skyW*4,idx+skyW*4+4]){d[l]=red;d[l+1]=green;d[l+2]=blue}
  }
 }
 g.putImageData(p,0,0);
 for(let l=0;l<5;l++){
  let alt=evening?['#8c7081','#705571','#4d4768','#303857','#192b45']:['#99bbbf','#72a8ad','#579397','#407f82','#276863'];
  g.fillStyle=alt[l];g.beginPath();const points=[];
  for(let x=0;x<=skyW;x++){
   const a=x*TAU/skyW;
   let edge=651+39*l+sin(a*4+l*3)*29+cos(a*7+l*4)*34+cos(a*12+l*2)*16;
   for(let k=0;k<6;k++)edge+= (mix(noise((x+4096)*(1<<k)/64,l+5),noise(x*(1<<k)/64,l+5),clamp(x/300))-.5)*36/(1<<k);
   const y=edge+(noise(x*.36,l)-.5)*6;points.push(y);g.lineTo(x,y);
  }
  g.lineTo(skyW,1024);g.lineTo(0,1024);g.closePath();g.fill();
  for(let x=0;x<skyW;x+=1){
   let y=points[x],w=1.7+l*.72;
   for(let k=0;k<9;k++){let a=y+rand(0,142);dot(g,rnd()>.4?'#0e393a13':'#ece39114',x,a,w*rnd(),rand(1,w*1.7))}
   if(l===3&&noise(x/57,14)>.54&&rnd()>.78){let t=y+rand(8,50);g.fillStyle=evening?'#ffcc7b':'#e6dcbf99';g.fillRect(x,t,rand(1,4),2)}
  }
 }
 if(evening)for(let i=0;i<700;i++)dot(g,'#fffae3aa',rnd()*skyW,rnd()*570,rnd()*1.15);
 let sx=skyW*(1-.94/TAU),sy=evening?749:608;
 let sun=g.createRadialGradient(sx,sy,8,sx,sy,300);sun.addColorStop(0,'#fff8ddef');sun.addColorStop(.1,'#ffe7ad99');sun.addColorStop(.54,'#ffdd8632');sun.addColorStop(1,'#ffe79900');g.fillStyle=sun;g.fillRect(sx-305,sy-305,610,610);
 dot(g,'#fffce8',sx,sy,evening?17:13);
 return new Uint32Array(g.getImageData(0,0,skyW,skyH).data.buffer)
}
