'use strict';
const main=$('scene'),ctx=$('world').getContext('2d',{alpha:false}),air=$('air').getContext('2d');
let pos={x:.88,y:2.33,z:-9.13,yaw:.165,pitch:.137,f:.88},baseF=.88,eye=2.33;
let started=false,dirty=true,drag=null,routeId=0,routeT=0,path=null,jumpId=0,target=null,foot=0,device=null,oldTime=0,drawTime=-200,frameTime=-200,highRes=false;
let screenW=1,screenH=1,quality=.32;
const keys=new Set(),sticks={x:0,z:0,id:null},reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const localTerrain=(x,z)=>tourZones[area]?.elevation?tourZones[area].elevation(x,z):area==='lower'&&x>3.02?clamp((z-13.5)/4.33)*1.965:area==='grounds'&&abs(x)<2.54?clamp((z-1.12)/2.36)*1.14:0;
const terrain=(x,z)=>continuousReady?campusTerrain(x,z):localTerrain(x,z);
const portrait=()=>screenW/screenH<.85;
const lens=()=>min(1.27,baseF*(portrait()?.68:1)*clamp(screenW/screenH/1.8,1,1.23));
function setAngle(i){
 enterArea(zone[i]);
 let p=sites[i],a=portrait()&&p.mobile?p.mobile:p.view;
 [pos.x,pos.y,pos.z,pos.yaw,pos.pitch,baseF]=a;
 if(portrait()&&p.mobile)baseF/=.68;
 eye=min(2.48,pos.y-terrain(pos.x,pos.z));pos.f=lens();high=pos.y-terrain(pos.x,pos.z)>3;dirty=true;
 setPoint(i)
}
function resetScreen(){
 screenW=max(1,main.clientWidth);screenH=max(1,main.clientHeight);
 const scale=min(1.5,devicePixelRatio,sqrt(2100000/screenW/screenH));
 air.canvas.width=round(screenW*scale);air.canvas.height=round(screenH*scale);
 pos.f=lens();dirty=true
}
function valid(x,z){
 if(continuousReady)return campusValid(x,z);
 return localValid(x,z)
}
function localValid(x,z){
 if(area!=='grounds')return roomPosition(x,z);
 if(x<-24.96||x>34.87||z< -32.1||z>16.53)return false;
 if(z>4.17&&abs(x)>2.02&&x<26.65)return false;
 if(z>1.08&&z<4.23&&abs(x)>2.03&&abs(x)<4.06)return false;
 if(z>.22&&z<2.89&&abs(abs(x)-3.26)<1.02)return false;
 if(abs(x)<2.04&&z>8.48&&z<12.19&&abs(x)>1.32)return false;
 if(x>25&&z>16.03)return false;
 for(let j=0;j<blocks.length;j++){
  const a=blocks[j],dx=a[0]-x,dz=a[1]-z;
  if(dx*dx+dz*dz<a[2]*a[2])return false
 }
 return true
}
let portal=false;
function cross(i,back=false){
 if(portal)return;
 stopWalk();clearMovement();
 cut(()=>{
  setAngle(i);
  if(back)pos.yaw=PI;
  portal=false;drawMap()
 },true)
}
function walk(dx,dz){
 const canStep=(x,z)=>valid(x,z)&&(!continuousReady||terrain(x,z)-terrain(pos.x,pos.z)<=.45);
 const n=max(1,Math.ceil(hypot(dx,dz)/.13));let moved=false;
 for(let i=0;i<n;i++){
  if(continuousReady&&canStep(pos.x+dx/n,pos.z+dz/n)){
   pos.x+=dx/n;pos.z+=dz/n;moved=true;continue
  }
  if(abs(dx)>.0001&&canStep(pos.x+dx/n,pos.z)){pos.x+=dx/n;moved=true}
  if(abs(dz)>.0001&&canStep(pos.x,pos.z+dz/n)){pos.z+=dz/n;moved=true}
 }
 if(moved){
  foot+=hypot(dx,dz);pos.y=terrain(pos.x,pos.z)+(high?highEye():eye)+(reduce?0:sin(foot*6.45)*.023);
  if(continuousReady){updateCampusPoint();dirty=true;return true}
  if(area!=='grounds'){
   const {x,z}=pos;
   let i=spot;
   if(area==='lower'){
    i=z< -2?6:z<7.89?7:8;
    if(z< -10.52&&dz<0)cross(2,true);
    if(z>16.25&&x>3.13&&dz>0)cross(9)
   }else if(area==='upper'){
    i=z<0?9:10;
    if(z< -9.99&&abs(x)<1.46&&dz<0)cross(8)
   }
   if(i!==spot)setPoint(i);
   dirty=true;return true
  }
  if(abs(pos.x)<1.54&&pos.z>15.66&&dz>0)cross(6);
  let nearest=0,best=1e5;
  for(let j=0;j<6;j++){
   const [x,,z]=sites[j].view,d=hypot(pos.x-x,pos.z-z);
   if(d<best){nearest=j;best=d}
  }
  if(nearest!==spot)setPoint(nearest);
  if(abs(pos.x)<2.02&&pos.z>0&&spot!==2)setPoint(2);
  dirty=true
 }
 return moved
}
function highEye(){if(area!=='grounds')return area==='lower'&&pos.z< -1.43?2.075:2.29;return abs(pos.x)<2.7?mix(2.93,5.75,clamp((abs(pos.z-10.36)-2.05)/2.51)):5.75}
function switchHeight(){
 stopWalk();high=!high;pos.y=terrain(pos.x,pos.z)+(high?highEye():eye);
 pos.pitch=clamp(pos.pitch+(high?-.205:.205),-1,1);dirty=true;say(T(high?'raised':'ground'))
}
function clearMovement(){

 keys.clear();target=null;drag=null;sticks.x=sticks.z=0;sticks.id=null;$('touchPad').firstElementChild.style.transform=''
}
function stopWalk(){
 path=null;target=null;if(!following)return;
 following=false;localize();
 eye=min(area==='grounds'?2.48:1.84,pos.y-terrain(pos.x,pos.z));high=pos.y-terrain(pos.x,pos.z)>3;baseF=pos.f/(portrait()?.68:1)
}
function cut(fn,passing=false){
 clearTimeout(jumpId);portal=passing;$('transition').classList.add('on');
 jumpId=setTimeout(()=>{fn();dirty=true;$('transition').classList.remove('on')},reduce?0:183)
}
function jump(i){
 if(continuousReady)return;
 stopWalk();clearMovement();cut(()=>{setAngle((i+sites.length)%sites.length);drawMap()})
}
// Strolls use true positions on the walkable paths. The guide pauses for
// the pavilion and the lake. Manual walking or looking releases the camera.
const itinerary=[
 [1,0,-29.1,0,.103,1.9,1.01,1.6],
 [1,0,-15.1,.025,.118,1.9,.96,5.5],
 [0,.88,-9.13,.165,.137,2.33,.88,3.2],
 [0,.88,-9.13,.165,.137,2.33,.88,2.15],
 [0,.04,-2,.012,.194,1.96,.8,3.5],
 [2,0,3.65,0,.18,1.82,.775,3.25],
 [2,.07,5.68,.054,.15,1.9,.76,1.55],
 [2,.36,5.95,.965,.23,2.4,.704,3.02],
 [2,.36,5.95,1.05,.23,2.4,.704,1.6],
 [2,0,2.56,1.057,.18,2.55,.74,2.2],
 [0,0,-.9,.67,.149,2.33,.76,2.22],
 [3,7.25,-1.38,.263,.25,2.5,.73,3.65],
 [3,14.06,-1.46,-.15,.252,2.52,.75,3.6],
 [3,14.06,-1.46,-.15,.252,2.52,.75,1.8],
 [4,21.87,.17,-.508,.203,2.67,.77,3.81],
 [4,27.6,2.8,-.893,.122,2.94,.77,3.18],
 [4,26.88,8.56,-1.24,.072,4.24,.623,2.83],
 [4,26.88,8.56,-1.24,.072,4.24,.623,2.32],
 [4,31.8,3.6,-.58,.16,2.65,.81,3.34],
 [5,32.1,-4.6,.237,.062,2.4,.87,3.88],
 [5,34.62,-13.36,1.065,.045,2.55,.862,4.4],
 [5,34.62,-13.36,1.28,.016,2.55,.862,3.45],
 [6,0,-10.04,0,.074,1.555,.745,1.65],
 [6,0,-7.86,-.324,.311,1.6,.729,2.68],
 [6,0,-3.92,.025,.093,1.665,.804,3.36],
 [7,0,-1.315,0,.119,1.696,.728,2.02],
 [7,-.335,.329,-.527,.013,1.71,.752,2.972],
 [7,0,1.442,.52,-.017,1.68,.737,3.442],
 [7,0,4.192,0,.051,1.636,.707,2.746],
 [8,0,9.68,.054,.067,1.634,.756,4.018],
 [8,0,12.165,0,.034,1.598,.766,3.618],
 [8,0,12.165,0,.034,1.598,.766,1.775],
 [9,0,-9.433,0,.092,1.626,.808,1.942],
 [9,.558,-6.494,.378,.063,1.642,.752,3.58],
 [9,0,-2.427,0,.035,1.633,.803,3.577],
 [10,0,.621,0,.109,1.622,.765,3.142],
 [10,0,1.041,0,.104,1.61,.796,2.604],
 [10,0,1.041,0,.104,1.61,.796,1.633],
 [11,0,-3.32,0,-.085,1.68,.752,1.938],
 [11,1.469,-2.171,-.715,-.259,1.67,.761,3.234],
 [11,2.739,-.36,-1.53,.042,1.61,.798,2.84],
 [12,0,-4.895,0,.049,1.704,.726,1.933],
 [12,-1.887,-1.943,-.58,.001,1.62,.789,2.942],
 [12,0,-.341,0,.039,1.729,.788,3.577],
 [12,1.847,-1.201,.523,-.017,1.627,.796,2.851],
 [13,-.27,-10.73,.065,.145,1.692,.768,1.726],
 [13,0,-5.201,.07,.278,1.71,.796,3.87],
 [13,-.604,-1.72,-.64,.291,1.704,.725,3.289],
 [13,0,3.022,.03,.073,1.716,.749,3.607],
 [14,0,-4.446,0,.048,1.753,.715,1.934],
 [14,-1.844,-1.897,-.542,.068,1.724,.78,3.018],
 [14,1.825,-1.399,.589,.091,1.718,.747,4.226],
 [14,0,-.547,0,.062,1.647,.78,3.495],
 [14,0,-.547,0,.062,1.647,.78,1.76]
];
const extraRoute=[];
for(let i=firstExtra;i<sites.length;i++){
 const [x,y,z,a,p,f]=sites[i].view;
 extraRoute.push([i,x,z,a,p,y-terrainAtStart(sites[i],x,z),f,1.867],...sites[i].glide.map(row=>[i,...row]))
}
function terrainAtStart(v,x,z){return v.elevation?v.elevation(x,z):0}
itinerary.push(...extraRoute);
function startWalk(at){
 if(continuousReady)return;
 if(following){stopWalk();return}
 const next=Number.isInteger(at)?at:spot>=firstExtra?spot:1;
 const route=next>=firstExtra?extraRoute.filter(p=>p[0]>=next):itinerary;
 clearMovement();cut(()=>{setAngle(route[0][0]);routeId=0;routeT=0;path=route;following=true;localize()})
}
function auto(dt){
 const b=path[routeId],prior=path[max(0,routeId-1)],a=zone[b[0]]===zone[prior[0]]?prior:b;
 if(area!==zone[b[0]]){
  enterArea(zone[b[0]]);setPoint(b[0]);
  if(!reduce)$('transition').animate?.([{opacity:.91},{opacity:0}],{duration:475,easing:'ease-out'})
 }
 routeT=min(b[7],routeT+dt);
 let t=routeT/b[7];t=t*t*(3-2*t);
 const stationary=routeT>dt&&a[1]===b[1]&&a[2]===b[2]&&a[3]===b[3]&&a[4]===b[4];
 pos.x=mix(a[1],b[1],t);pos.z=mix(a[2],b[2],t);pos.yaw=mix(a[3],b[3],t);pos.pitch=mix(a[4],b[4],t);pos.y=mix(a[5],b[5],t)+terrain(pos.x,pos.z);
 pos.f=mix(a[6],b[6],t)*(portrait()?.67:1);if(!stationary)dirty=true;
 if(spot!==b[0]&&t>.28)setPoint(b[0]);
 if(routeT>=b[7]){
  routeId++;routeT=0;
  if(routeId===path.length){stopWalk();say(T('ended'))}
 }
}
function move(dt){
 if(portal)return;
 if(following&&path){auto(dt);return}
 const speed=(keys.has('shift')?6:3.5)*dt*(continuousReady?1:area==='grounds'?1:area==='library'?.519:.702);
 const held=(a,b)=>Number(keys.has(a)||keys.has(b));
 let dx=held('d','d')-held('a','a')+sticks.x,dz=held('w','arrowup')-held('s','arrowdown')+sticks.z;
 const k=held('arrowright','e')-held('arrowleft','q'),pitch=held('pageup','i')-held('pagedown','k');
 if(k||pitch){pos.yaw+=k*dt*1.46;pos.pitch=clamp(pos.pitch+pitch*dt,-1,1.13);dirty=true}
 if(target){
  const a=target.x-pos.x,b=target.z-pos.z,d=hypot(a,b),t=min(speed,d)/max(.001,d);
  if(d<.095||!walk(a*t,b*t))target=null;
  return
 }
 if(dx||dz){
  const v=speed/max(1,hypot(dx,dz));
  walk((dx*cos(pos.yaw)+dz*sin(pos.yaw))*v,(dz*cos(pos.yaw)-dx*sin(pos.yaw))*v)
 }
}
function setTarget(e){
 const u=(e.clientX-screenW/2)/screenH/pos.f,v=(screenH/2-e.clientY)/screenH/pos.f;
 const down=-sin(pos.pitch)-cos(pos.pitch)*v;if(down<.05)return;
 const d=min(12,(pos.y-terrain(pos.x,pos.z))/down),z=cos(pos.pitch)-v*sin(pos.pitch);
 target={x:pos.x+d*(cos(pos.yaw)*u+sin(pos.yaw)*z),z:pos.z+d*(cos(pos.yaw)*z-sin(pos.yaw)*u)}
}
main.onpointerdown=e=>{
 if(e.button!==0||drag||!started)return;
 stopWalk();main.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:pos.yaw,pitch:pos.pitch,moved:false};
};
main.onpointermove=e=>{
 if(e.pointerType==='touch'&&sticks.id===e.pointerId)return;
 if(!drag||drag.id!==e.pointerId)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved&&hypot(dx,dy)<3)return;
 drag.moved=true;
 const gain=1.47/max(295,screenH*pos.f);
 pos.yaw=drag.yaw-dx*gain;pos.pitch=clamp(drag.pitch+dy*gain,-1.05,1.12);dirty=true
};
main.onpointerup=e=>{if(drag&&drag.id===e.pointerId){if(!drag.moved)setTarget(e);drag=null}};
main.onpointercancel=main.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
main.addEventListener('wheel', e=>{e.preventDefault();stopWalk();pos.f=clamp(pos.f*Math.exp(-.001*e.deltaY),.46,1.45);dirty=true},{passive:false});
function steer(e){
 if(sticks.id!==e.pointerId)return;
 const r=$('touchPad').getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,n=max(1,hypot(x,y)/32);
 sticks.x=x/n/32;sticks.z=-y/n/32;
 $('touchPad').firstElementChild.style.transform='translate('+x/n+'px,'+y/n+'px)'
}
$('touchPad').onpointerdown=e=>{stopWalk();sticks.id=e.pointerId;$('touchPad').setPointerCapture(e.pointerId);steer(e)};
$('touchPad').onpointermove=steer;
$('touchPad').onlostpointercapture=$('touchPad').onpointercancel=$('touchPad').onpointerup=e=>{
 if(sticks.id===e.pointerId){sticks.x=sticks.z=0;sticks.id=null;$('touchPad').firstElementChild.style.transform=''}
};
addEventListener('keydown',e=>{
 if(!started||$('panel').open||e.metaKey||e.ctrlKey||e.altKey)return;
 let k=e.key.toLowerCase();
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','q','e','pageup','pagedown','i','k'].includes(k)){
  e.preventDefault();stopWalk();keys.add(k);return
 }
 if(e.repeat)return;
 if(k==='c')switchHeight();
 if(k==='m')openInfo('map');
 if(k==='?'||k==='/')openInfo('help');
 if(k==='h')photoMode(!photo);
 if(k==='r'){stopWalk();setAngle(0);drawMap()}
 if(k>='1'&&k<='9'&&k.length===1)jump(Number(k)-1);
 if(k==='0')jump(9);
 if(k==='[')jump(spot-1);
 if(k===']')jump(spot+1);
 if(k==='escape'){photoMode(false);stopWalk()}
 if(k==='g')startWalk()
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',clearMovement);
addEventListener('resize',()=>{const prev=portrait();resetScreen();if(!continuousReady&&!following&&portrait()!==prev){
 let a=sites[spot].view;if(hypot(pos.x-a[0],pos.z-a[2])<.46)setAngle(spot)
}});
$('enter').onclick=()=>jump(spot===3?11:spot===11?3:spot===12?zone.indexOf('newShrine'):area==='newShrine'?12:spot<6?6:0);
$('language').onclick=()=>{lang=1-lang;localize()};
$('about').onclick=()=>openInfo('about');$('map').onclick=()=>openInfo('map');$('help').onclick=()=>openInfo('help');
$('close').onclick=()=>$('panel').close();
$('panel').addEventListener('click',e=>{if(e.target===$('panel')){let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}});
$('exitPhoto').onclick=()=>photoMode(false);
$('guide').onclick=startWalk;$('previous').onclick=()=>jump(spot-1);$('next').onclick=()=>jump(spot+1);
$('highCam').onclick=$('camera').onclick=switchHeight;
$('expand').onclick=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch(e){say(T('noFull'))}};
document.addEventListener('fullscreenchange',localize);
if(!document.fullscreenEnabled)$('expand').hidden=true;
$('time').onclick=()=>cut(()=>{
 if(!nightSky)nightSky=paintSky(true);dusk=!dusk;localize();dirty=true
});
// Ambient sounds are synthesised locally and only start after pressing Sound.
let audio,master,spur;
function note(freq,start,end,level,finish=freq){
 const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(finish,end);
 g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(level,start+.025);g.gain.exponentialRampToValueAtTime(.0001,end);o.connect(g).connect(master);o.start(start);o.stop(end+.03)
}
function chime(){
 const now=audio.currentTime;
 [329.63,659.05,823.3,995.4,1311.5].forEach((p,i)=>note(p,now,now+9-i*1.4,.047/(i+1)))
}
function birdsong(){
 if(!sounding)return;
 if(indoor){spur=setTimeout(birdsong,6000);return}
 let t=audio.currentTime,b=rand(1330,2060);
 for(let i=0;i<3;i++)note(b*(1+.14*i),t+.19*i,t+.19*i+.161,.018,b*rand(1.02,1.51));
 spur=setTimeout(birdsong,rand(4600,13200))
}
$('sound').onclick=async()=>{
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);
   const buf=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate),d=buf.getChannelData(0);
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   let wind=audio.createBufferSource(),filter=audio.createBiquadFilter(),volume=audio.createGain();filter.type='lowpass';filter.frequency.value=740;volume.gain.value=.132;
   wind.buffer=buf;wind.loop=true;wind.connect(filter).connect(volume).connect(master);wind.start()
  }
  await audio.resume();sounding=!sounding;localize();master.gain.setTargetAtTime(sounding?.8:0,audio.currentTime,.09);
  if(sounding){chime();spur=setTimeout(birdsong,2300)}else clearTimeout(spur)
 }catch(e){sounding=false;localize();say(T('noAudio'))}
};
document.addEventListener('visibilitychange',()=>{
 clearMovement();if(audio&&sounding){if(document.hidden)audio.suspend();else audio.resume()}
});

function atmosphere(t){
 const w=air.canvas.width,h=air.canvas.height;
 air.clearRect(0,0,w,h);
 const {x,y,z,yaw,pitch,f}=pos;
 const C=cos(yaw),S=sin(yaw),P=cos(pitch),Q=sin(pitch);
 if((dusk||indoor)&&!device){
  const seen=new Set();
  air.globalCompositeOperation='lighter';
  for(let l of lights){
   let p=screen(l[0],l[1],l[2]);if(!p)continue;
   if(indoor){
    const x=round(p[0]),y=round(p[1]);
    if(x<0||x>=W||y<0||y>=H||depth[y*W+x]>p[2]/focal*1.18)continue;
    const key=round(x/17)+round(y/17)*4096;
    if(seen.has(key))continue;seen.add(key)
   }
   let u=p[0]*w/W,v=p[1]*h/H,r=clamp(p[2]*w/W*l[3]*.94,4,w*.29);
   let g=air.createRadialGradient(u,v,0,u,v,r);
   g.addColorStop(0,'#ffbd628e');g.addColorStop(.32,'#ff94184d');g.addColorStop(1,'#fe860000');
   air.fillStyle=g;air.fillRect(u-r,v-r,2*r,2*r)
  }
  air.globalCompositeOperation='source-over'
 }
 // A small flock crosses only the open sky.
 if(!reduce&&(area==='grounds'||area==='ulpange')){
  for(let i=0;i<6;i++){
   let a=t*.019+.018+.052*i-yaw,alt=.488+.028*sin(i*12.9+t*.41)+.034*i;
   let fw=cos(a),d=fw*P+alt*Q;if(d<.18)continue;
   let ux=.5*w+sin(a)*f*h/d,uy=.5*h+(fw*Q-alt*P)*f*h/d;
   if(ux<0||ux>=w||uy<0||uy>=h)continue;
   if(!device&&depth[floor(uy*H/h)*W+floor(ux*W/w)]>0)continue;
   if(device&&pitch+(h*.5-uy)/h/f<.39)continue;
   let size=(.009+.003*cos(i))*h,flap=size*(.33+.31*cos(t*4.71+i*.85));
   air.lineWidth=max(1,h*.00155);air.strokeStyle=dusk?'#0d1f2cd1':'#203b46bb';air.beginPath();air.moveTo(ux-size,uy-flap);
   air.quadraticCurveTo(ux-size*.44,uy-flap,ux,uy);air.quadraticCurveTo(ux+size*.44,uy-flap,ux+size,uy-flap);air.stroke()
  }
 }
}
function cpuFrame(fast){
 const rate=fast?sqrt(quality*1e6/(screenW*screenH)):min(1.45,max(1.24,devicePixelRatio),sqrt(2190000/screenW/screenH));
 const w=max(1,round(screenW*rate)),h=max(1,round(screenH*rate)),b=performance.now();
 view(ctx,pos,w,h,fast);
 if(fast){
  let ms=performance.now()-b;
  if(ms>48)quality=max(following?.187:.131,quality*(ms>79?.704:.863));else if(ms<28)quality=min(.68,quality*1.075)
 }
}
function tick(ts){
 const t=ts*.001,dt=min(.225,max(.005,(ts-oldTime)*.001));oldTime=ts;
 if(!$('panel').open)move(dt);
 if(dirty){drawTime=ts;highRes=false}
 const still=ts-drawTime>177,update=dirty||(!highRes&&still);
 if(update||(!reduce&&(area==='grounds'||area==='ulpange')&&ts-frameTime>(device?46:74))){
  if(device){
   try{device.render(pos,t,update)}catch{discardGpu()}
  }
  if(!device){
   if(update||!frame)cpuFrame(!still);
   if(waterTop<=waterEnd)ripple(t);
   if(update)ctx.putImageData(frame,0,0);else if(waterTop<=waterEnd)ctx.putImageData(frame,0,0,0,waterTop,W,waterEnd-waterTop+1)
  }
  if(dirty&&!photo)drawMap();atmosphere(t);
  highRes=still;dirty=false;frameTime=ts
 }
 requestAnimationFrame(tick)
}
function discardGpu(){device=null;highRes=false;drawTime=-300;$('world').hidden=false;$('gpu').hidden=true;dirty=true;highRes=false}
const stage=progress=>new Promise(resolve=>{$('progress').style.width=progress+'%';requestAnimationFrame(()=>setTimeout(resolve,0))});
async function init(){
 lang=new URLSearchParams(location.search).get('lang')==='en'?0:1;
 localize();resetScreen();setAngle(0);drawMap();
 await stage(12);makePaint();
 await stage(29);world();
 await stage(38);buildCampus();setAngle(0);drawMap();
 await stage(47);sky=paintSky(false);
 await stage(66);makeShadow();
 await stage(88);
 const direct=Number(location.hash.slice(1)||new URLSearchParams(location.search).get('place'))-1;
 if(Number.isInteger(direct)&&sites[direct]){setAngle(direct);drawMap()}
 if(typeof hardware==='function')try{device=hardware($('gpu'));if(device){$('world').hidden=true;$('gpu').hidden=false;device.render(pos,0,true)}}catch{discardGpu()}
 if(!device){cpuFrame(false);ripple(0);ctx.putImageData(frame,0,0)}
 await stage(100);started=true;dirty=false;highRes=true;drawTime=-300;frameTime=-300;
 $('loading').classList.add('ready');setTimeout(()=>$('loading').hidden=true,650);requestAnimationFrame(tick)
}
addEventListener('hashchange',()=>{
 const index=Number(location.hash.slice(1))-1;if(started&&Number.isInteger(index)&&sites[index])jump(index)
});
init().catch(error=>{console.error(error);$('loadingLabel').innerHTML='<button onclick="location.reload()">Reload walk</button>'});

