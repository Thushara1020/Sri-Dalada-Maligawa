'use strict';
// Walking spaces around the temple. Each visit has its own local limits,
// model, point of entry, floor plan and path through the exhibits.
const slateRoof=0x7d6254,ashlar=0x99948a;
function heritagePaint(){
 if(byName.giltTile)return;
 material('giltTile',512,1.91,(g,n)=>{
  const grad=g.createLinearGradient(0,0,n,0);
  ['#cf7b19','#ffa929','#fff597','#f5ac28','#cf7b19'].forEach((c,i)=>grad.addColorStop(i/4,c));
  g.fillStyle=grad;g.fillRect(0,0,n,n);
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
   g.fillStyle=rnd()<.52?'#fff67929':'#be571420';g.fillRect(32*i,32*j,32,32)
  }
  for(let i=0;i<n;i+=32){
   line(g,'#773b1670',1.7,i,0,i,n);line(g,'#ffffb2cb',1.5,i+2,0,i+2,n);
   line(g,'#8a4c147d',2,0,i,n,i);line(g,'#fff0b3c9',2,0,i+2,n,i+2)
  }
 });
 material('eleSkin',256,.685,(g,n)=>{
  plaster(g,n,221);
  for(let j=0;j<1170;j++){
   const u=rnd()*256,v=rnd()*256;
   g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u+rand(-5,4),v+7,u+rand(-6,6),v+rand(8,18));
   g.strokeStyle='#211e221e';g.lineWidth=.77;g.stroke()
  }
 });
 material('eleDapple',256,.567,(g,n)=>{
  plaster(g,n,229);
  for(let j=0;j<1690;j++)dot(g,'#653e3c85',rnd()*n,rnd()*n,rand(.5,3.2))
 });
 material('checker',256,2.92,(g,n)=>{
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   g.fillStyle=(i+j)%2?'#fcfaf3':'#36333a';g.fillRect(i*64,j*64,64,64);
   g.strokeStyle='#a89c8b';g.lineWidth=.7;g.strokeRect(i*64,j*64,64,64)
  }
  for(let j=0;j<3500;j++)dot(g,'#90868121',rnd()*n,rnd()*n,.93)
 });
 material('copper',256,.73,(g,n)=>{
  let gradient=g.createLinearGradient(0,0,n,0);
  ['#a74821','#ffba73','#c65b33','#ffd3a7','#a74821'].forEach((c,i)=>gradient.addColorStop(i/4,c));
  g.fillStyle=gradient;g.fillRect(0,0,n,n);
  for(let j=0;j<3900;j++)dot(g,'#753d262c',rnd()*n,rnd()*n,rand(.1,2))
 });
 material('queenTiles',256,.72,(g,n)=>deco(g,n,'#0f405e','#a2d5e0','#134b72'));
 material('nameRaja',512,1,(g,n)=>{
  g.fillStyle='#263931';g.fillRect(0,0,n,n);
  g.save();g.scale(1,3.5);g.strokeStyle='#c99b59';g.lineWidth=3;g.strokeRect(7,7,498,132);
  g.fillStyle='#ffdd97';g.font='bold 90px serif';g.textAlign='center';g.fillText('R A J A',256,104);g.restore()
 })
}
function scenery(radius=24,y=0){
 group(0,y,0,80);plane(0,y-.17,0,108,108,0x91af5b,'lawn');
 for(let i=0;i<33;i++){
  let a=i*TAU/33,r=radius+rand(-1,4),h=rand(5,12);
  for(let m=0;m<2;m++)billboard((r+.361*m)*cos(a),y+h*(.34+.373*m),(r+.361*m)*sin(a),1.26*h,h*1.12,'crown'+choose([0,1,1,2,3]))
 }
}
function edgeGarden(x,z,w){
 for(let i=0;i<w;i++){
  let d=rand(.52,1.01);
  billboard(x+i*.53,d*.38,z+rand(-.3,.3),d*1.55,d,i%4===0?'flowers':'plant',0xffffff,42)
 }
}
function verandaDoor(x,y,z,w,h,c=teak){
 box(x,y,z,w,h,.183,c,'wood');
 for(let s of [-1,1]){
  lacquer(x+s*w*.518,y,z-.08,.166,h+.21,.199,ebony);
  for(let j=0;j<3;j++){
   box(x+s*.25*w,y+h*(j/3+.03),z-.114,w*.407,h*.287,.09,shade(c,.8),'wood');
   box(x+s*.25*w,y+h*(j/3+.056),z-.159,w*.352,h*.235,.05,shade(c,1.11),'wood')
  }
  oval(x+s*.075*w,y+h*.5,z-.22,.054,.064,.06,gold,'brass',6)
 }
 lacquer(x,y+h,z-.065,w+.44,.176,.31,ebony);
 box(x,y,z-.121,.036,h,.092,honey,'brass')
}
function canopyView(){
 scenery(38,-10);
 for(let s of [-1,1]){
  tree(19*s,-9,7,21,17,s>0?3:1,false);palm(16*s,-9,-.7,15.4,1.14);
  tree(s*13,-7,-19,16,13,0,false);tree(25*s,-8,23,19,13,2,false)
 }
 for(let j=-2;j<=2;j++)tree(j*9,-7,30,rand(15,18),15,choose([0,1,2,3]),false);
 group(0,1,2,41);
 for(let s of [-1,1]){
  roof(s*14.8,-1.84,12,12.4,9.72,3.21,slateRoof,.74);
  roof(s*11,-1.81,-1.28,10.9,7.59,2.61,0x9a4127,.63);
  roof(s*10,1.28,24,21.5,9.66,3,0xa84929,.77);
  box(s*10,-7,24,20,8.2,8,white,'lime')
 }
 box(0,-8,8.57,15.48,8.62,9.44,white,'lime');
 for(let i=-5;i<=5;i++){
  verandaDoor(i*1.32,-1.7,3.79,1.07,2.18);
  pillar(i*1.32+.62,-2.36,3.13,.356,2.976)
 }
 roof(0,-3.31,8.16,20.2,13.95,2.68,0xb2482e,.71);
 const canopyCore=group(0,2,3,30);canopyCore.canopyCore=true;
 // Gilded roof with a broad upswept skirt and closely spaced battens.
 const z=8.56,levels=[[.827,19.5,12.75],[1.047,16.76,10.02],[1.316,15.63,8.87],[4.557,7.17,.42],[4.73,6.91,.19]];
 box(0,.393,z,19.35,.435,12.54,0x794021,'wood');
 for(let i=0;i<3;i++)box(0,.516+i*.112,z,19.55+i*.083,.096,12.755+.093*i,i===1?bronze:0xffd577,'brass');
 let prev=rect(0,levels[0][0],z,levels[0][1],levels[0][2]);
 for(let i=1;i<levels.length;i++){
  const [y,w,d]=levels[i],p=rect(0,y,z,w,d);
  loop(prev,p,0xfff5d9,'giltTile',false);
  for(let k=0;k<4;k++){
   const end=(k+1)%4;
   beam(prev[k],p[k],.122,.104,0xffeb83,10,'goldLeaf');
   for(let j=1;j<=(k%2?9:15);j++){
    const u=j/(k%2?10:16);
    beam(lerp(prev[k],prev[end],u),lerp(p[k],p[end],u),.023,.028,0xffdc6d,5,'brass')
   }
  }
  prev=p
 }
 for(let s of [-1,1])for(let t of [-1,1]){
  beam([s*9.65,.89,z+t*6.32],[s*10.122,1.263,z+t*6.77],.153,.076,gold,8,'brass');
  spire(s*10.12,1.256,z+t*6.77,.44)
 }
 gilt(0,4.695,z,7.42,.195,.397);
 for(let i=-2;i<=2;i++)spire(i*1.542,4.891,z,i===0?1.17:.918);
 box(0,-.32,-8,20,.318,10.6,0xeda873,'floorboards');
 rail(0,0,-2.85,19.86,0,.761);rail(0,0,-13.21,20,0,.95);
 for(let s of [-1,1]){
  rail(s*9.86,0,-8.186,0,10.569,.935);
  for(let x of [4.41,8.77]){
   drum(x*s,0,-2.89,.132,.902,.127,teak);
   spire(s*x,.889,-2.89,.385)
  }
 }
 group(0,0,-18.25,20);
 box(0,-7,-18.25,28,8.8,8.8,ivory,'lime');roof(0,1.77,-18.25,30,11.322,3.49,clay);
 for(let i=-5;i<=5;i++)verandaDoor(i*2.514,-.122,-13.76,1.445,1.76)
}
// Compact sweep with smoothly blended radii, used for tusks, trunk and metal handles.
function contour(points,col,mat='plain',n=12){
 let old=null;
 for(let j=0;j<points.length;j++){
  let p=points[j],a=points[max(0,j-1)],b=points[min(points.length-1,j+1)];
  const A=b[0]-a[0],B=b[1]-a[1],C=b[2]-a[2],l=hypot(A,B,C),s=hypot(B,C)||1;
  const u=[s/l,-A*B/s/l,-A*C/s/l],v=[0,C/s,-B/s],cur=[];
  for(let k=0;k<n;k++){
   const t=TAU*k/n;
   cur.push(p.slice(0,3).map((x,m)=>x+p[3]*(u[m]*cos(t)+v[m]*sin(t))))
  }
  if(old)loop(old,cur,col,mat,false);
  else polygon(cur,col,mat);
  old=cur
 }
 polygon(old,col,mat)
}
function rajaModel(){
 const skin=0x797473,fold=0x655e5c,spotted=0xb88675;
 const el=(x,y,z,a,b,c,h=skin,n=18)=>oval(x,y,z,a,b,c,h,'eleSkin',n);
 // Shoulders, heavy rib cage and sloping rump of an Asian tusker.
 el(0,2.094,.729,.956,1.083,1.499,skin,26);
 el(0,2.19,-.188,.925,1.054,.908,skin,24);
 el(0,2.032,1.568,.922,.984,.831,skin,24);
 for(let s of [-1,1]){
  for(let j=0;j<2;j++){
   const x=s*(j?.484:.546),z=(j?1.611:-.286)+s*(j?.079:-.085);
   el(x,1.496,z,.359,.754,.428);
   contour([[x,1.936,z,.317],[x+s*.023,1.392,z,.374],[x+s*.05,1.13,z+.075,.293],[x+.048*s,.805,z+.02,.252],[x+.041*s,.483,z-.024,.255],[x+.03*s,.35,z-.058,.308],[x+.03*s,.286,z-.064,.293]],skin,'eleSkin',16);
   for(let a of [-.877,-.309,.295,.901])el(x+.03*s+.254*sin(a),.332,z-.07-.259*cos(a),.071,.061,.065,0xb4a596,8)
  }
 }
 contour([[0,2.452,2.26,.074],[.07,1.942,2.458,.058],[.08,1.133,2.51,.044],[.157,.765,2.53,.023]],fold,'eleSkin',8);
 el(.18,.729,2.52,.076,.21,.065,0x373535,8);
 el(0,2.42,-.979,.719,.843,.666,skin,24);
 for(let s of [-1,1]){
  el(s*.249,2.856,-1.084,.389,.46,.487,skin);
  const ear=[[.505,3.009,-1.145],[.833,3.021,-1.034],[1.084,2.822,-.86],[1.165,2.55,-.882],[1.119,2.307,-.864],[1.056,2.094,-.782],[.9,1.799,-.738],[.766,1.647,-.898],[.65,1.793,-1.047],[.521,2.221,-1.236]];
  const center=[s*.764,2.396,-1.14],rim=ear.map(([x,y,z])=>[s*x,y,z]);
  for(let i=0;i<rim.length;i++){
   const a=rim[i],b=rim[(i+1)%rim.length],u=lerp(center,a,.88),v=lerp(center,b,.88);
   polygon([a,b,v,u],i>2?0xad7966:fold,'eleDapple');polygon([u,v,center],i%2?skin:0x716a69,'eleSkin');
   beam(a,b,.034,.033,i>3?spotted:fold,6,'eleSkin')
  }
  el(s*.373,2.15,-1.309,.257,.4,.313,skin);
  el(s*.461,2.548,-1.488,.148,.112,.085,0x967367);
  el(s*.474,2.55,-1.557,.067,.048,.043,0x231918,14);
  el(s*.479,2.566,-1.595,.015,.017,.011,0xfff2cb,7);
  beam([s*.339,2.626,-1.569],[s*.61,2.601,-1.436],.038,.061,fold,7,'eleSkin');
  const tusk=[[.379,2.1,-1.436,.127],[.397,1.942,-1.694,.119],[.427,1.749,-1.992,.108],[.469,1.585,-2.268,.097],[.519,1.478,-2.56,.084],[.529,1.447,-2.803,.073],[.506,1.476,-3.031,.057],[.434,1.569,-3.22,.038],[.338,1.735,-3.36,.004]];
  contour(tusk.map(([x,y,z,r])=>[s*x,y,z,r]),0xfff0c8,'incense',16);
  const pts=[[s*.1,3.142,-.542],[s*.632,2.924,-.599],[s*.918,2.433,-.582],[s*.927,2.144,-.59],[s*.844,1.987,-.632]];
  for(let i=1;i<pts.length;i++)beam(pts[i-1],pts[i],.026,.027,0xc49358,7,'brass');
  spindle(.897*s,1.759,-.635,[[0,.153],[.05,.154],[.092,.114],[.194,.081],[.242,.015]],honey,12,'brass');
  drum(s*.897,1.722,-.635,.031,.082,.033,bronze,8)
 }
 const trunk=[[0,2.832,-1.429,.304],[0,2.549,-1.606,.302],[0,2.284,-1.726,.287],[0,2.03,-1.856,.249],[0,1.746,-1.985,.219],[-.013,1.433,-2.136,.188],[-.049,1.124,-2.214,.158],[-.087,.854,-2.267,.136],[-.131,.651,-2.36,.123],[-.198,.593,-2.491,.104],[-.245,.623,-2.677,.081],[-.281,.754,-2.752,.066]];
 contour(trunk,0x817875,'eleSkin',22);
 for(let j=1;j<8;j++)for(let i=0;i<3;i++){
  const a=lerp(trunk[j].slice(0,3),trunk[j+1].slice(0,3),i/3),r=mix(trunk[j][3],trunk[j+1][3],i/3);
  for(let b of [-1,1])beam([a[0],a[1],a[2]-r],[a[0]+b*r*.55,a[1]+.018,a[2]-r*.848],.009,.006,fold,5)
 }
 for(let j=0;j<90;j++){
  const i=1+floor(rand(0,6)),p=trunk[i],q=trunk[i+1],t=rnd(),r=mix(p[3],q[3],t),a=rand(-.9,.9),d=rand(.006,.024);
  drum(mix(p[0],q[0],t)+sin(a)*r,mix(p[1],q[1],t),mix(p[2],q[2],t)-cos(a)*r,d,d*1.84,d*.8,spotted,5)
 }
}


function wallPanel(x,y,z,w,h,tx,a=0,col=white){
 const u=cos(a),v=sin(a);
 plaque(x,y,z,w,h,tx,col,a);
 for(let s of [-1,1])box(x+u*s*(w*.5+.038),y-.04,z+v*s*(w*.5+.038),.092,h+.08,.102,0xffe09a,'brass',a);
 for(let h1 of [y-.062,y+h+.013])box(x,h1,z,w+.225,.075,.114,0xffe09a,'brass',a)
}
function museumWalls(w,d,h,t,c){
 for(let s of [-1,1]){
  box(0,0,d*s,w*2+.21,h+.15,.26,c,'lime');
  box(s*w,0,0,.26,h+.15,d*2,c,'lime');
  for(let [y,dy,m] of [[0,.71,teak],[.7,.091,honey],[h-.611,.32,redwood],[h-.292,.09,honey]]){
   box(0,y,(d-.15)*s,w*2,dy,.236,m,'wood');box(s*(w-.15),y,0,.226,dy,d*2,m,'wood')
  }
 }
 coffer(0,w*2+.32,d*2+.32,h,t);
 verandaDoor(0,0,-d+.362,2.2,3.38,redwood)
}
function rajaHall(){
 group(0,2.5,0,15);
 plane(0,0,0,16,16.6,0xffdfae,'tileHall');museumWalls(8,8.3,5.89,'sand',0x255555);
 for(let s of [-1,1]){
  for(let z of [-6.45,-2.16,2.13,6.42]){
   pillar(7.409*s,0,z,.457,5.75);
   pendant(s*4.92,z,5.856,1.16,.185)
  }
  for(let z of [-4.31,0,4.29])wallPanel(s*7.761,1.18,z,2.879,2.987,'procession',s*PI/2);
  for(let x of [-5.63,-2.819,2.819,5.63])wallPanel(x,1.06,s*7.99,2.17,3.492,'blueInlay',s<0?PI:0);
  box(s*3.55,0,.1,.065,.018,14.8,bronze);
  for(let z of [-2.968,1.2,4.24])pendant(s*1.91,z,5.82,1.02,.313)
 }
 wallPanel(0,2.456,7.965,2.9,.837,'nameRaja');
 box(0,.013,-.388,4.061,.124,7.084,ebony,'wood');
 gilt(0,.136,-.388,4.045,.036,7.068);
 box(0,.172,-.388,3.993,.1,7.012,0xad9075,'lime');
 plane(0,.274,-.36,3.98,6.936,0x937962,'incense');
 group(0,2,0,6);
 rajaModel();
 for(let s of [-1,1]){
  const pt=i=>[s*2.231,.832,-4.19+i*1.929];
  for(let j=0;j<=4;j++){
   const [x,,z]=pt(j);
   spindle(x,0,z,[[0,.174],[.06,.176],[.133,.06],[.773,.038],[.841,.071],[.943,.012]],honey,10,'brass');
   if(j===4)continue;
   for(let k=0;k<8;k++){
    const end=t=>plus(pt(j+t),[0,-.173*sin(PI*t),0]);
    beam(end(k/8),end((k+1)/8),.029,.029,wine,7)
   }
  }
  for(let z of [-4.19,3.527])beam([0,.824,z],[s*2.227,.824,z],.036,.036,honey,9,'brass')
 }
 box(0,.607,-4.181,1.281,.397,.073,ebony);
 plaque(0,.625,-4.227,1.197,.362,'nameRaja')
}
function pot(x,y,z,k=1,finish='copper',closed=true){
 const c=finish==='lime'?0xbf623c:finish==='brass'?0xffda7e:0xffecd9;
 const shape=[[0,.289],[.068,.397],[.294,.494],[.445,.485],[.577,.398],[.629,.421],[.665,.417]];
 spindle(x,y,z,shape.map(([h,r])=>[h*k,r*k]),c,18,finish);
 drum(x,y+.654*k,z,.384*k,.014*k,.382*k,0x522e20,18);
 if(closed){
  drum(x,y+.67*k,z,.442*k,.121*k,.168*k,c,18,finish);
  drum(x,y+.783*k,z,.064*k,.064*k,.084*k,teak)
 }
 for(let s of [-1,1]){
  let u=x+s*k*.429;
  beam([u,y+k*.427,z],[u+s*k*.182,y+k*.589,z],.037*k,.035*k,0x8f4f2e,7);
  beam([u+s*k*.182,y+k*.589,z],[u,y+k*.558,z],.035*k,.034*k,bronze,7)
 }
}
function timberTable(x,z,w,d,h){
 lacquer(x,h-.153,z,w,.153,d,0x965334);
 lacquer(x,h-.312,z,w-.146,.166,d-.118,redwood);
 for(let s of [-1,1])for(let k of [-1,1]){
  let u=x+s*(w*.5-.168),v=z+k*(d*.5-.172);
  box(u,.014,v,.17,h-.29,.17,teak,'wood');
  box(u,.218,v,.242,.201,.251,redwood,'wood')
 }
}
function templeKitchen(){
 group(0,3,0,15);
 museumWalls(7.37,6.72,4.889,'floorboards',0xffe2b6);
 plane(0,.004,0,14.78,13.55,0xc8805a,'tileHall');
 for(let side of [-1,1]){
  for(let z of [-5.61,-2.029,1.704,5.34]){
   colBase(6.842*side,z,4.788,true,.311);
   pendant(side*3.542,z,4.769,1.383,.198)
  }
  for(let z of [-3.87,-.118,3.543]){
   const x=7.155*side;
   plaque(x,1.562,z,2.22,1.815,'floorboards',0x733826,side*PI/2);
   for(let j=-4;j<5;j++)box(x-side*.059,1.458,z+j*.229,.102,1.894,.059,0xdf9757,'wood');
   for(let h of [1.43,3.344])box(x-side*.127,h,z,.261,.128,2.48,teak,'wood')
  }
 }
 // Long wood-fired hearth with copper cauldrons and a dark smoke hood.
 box(0,0,5.676,8.767,.775,1.834,0x976c56,'stone');
 box(0,.736,5.608,8.986,.104,1.992,0x503e34,'stone');
 box(0,.803,6.361,8.527,2.12,.11,0x694437,'stone');
 box(0,2.869,5.716,9.15,.212,2.294,ebony,'wood');
 loop(rect(0,3.072,5.715,9.084,2.224),rect(0,4.87,5.993,6.69,1.13),0x523327,'wood');
 for(let j=-2;j<=2;j++){
  const x=j*1.68;
  box(x,.102,4.728,.892,.492,.168,0x281815);
  for(let offset of [-.254,0,.254]){
   beam([x+offset,.228,4.813],[x+offset*1.4,.114,4.037],.098,.093,teak,8,'wood');
   flame(x+offset,.239,4.621,1.428)
  }
  drum(x,.843,5.348,.57,.125,.551,ink,15);
  pot(x,.976,5.339,j===0?1.41:1.158,j%2?'lime':'copper',true);
  for(let k of [-1,1])beam([x+.33*k,1.71,6.168],[x+.271*k,2.708,6.11],.033,.036,0xb9763b,7,'wood')
 }
 timberTable(0,.126,5.36,1.81,.921);
 for(let u of [-1,1]){
  pot(u*1.923,.922,.306,.922,u>0?'brass':'copper');
  drum(u*1.238,.923,.277,.347,.202,.447,0xc89741,14,'brass');
  oval(u*1.238,1.124,.277,.408,.116,.419,u===1?0x94ac38:0xf58515,'incense');
 }
 drum(0,.921,.21,.595,.082,.612,honey,24,'brass');
 drum(0,.997,.21,.58,.16,.531,0xde9138,24,'brass');
 oval(0,1.158,.21,.513,.27,.49,0xfff6d7,'incense',20);
 for(let j=-5;j<=5;j++){
  const x=.427*j;
  drum(x,.922,-.458,.144,.081,.187,0xeeae51,12,'brass');
  drum(x,1.0,-.458,.164,.028,.157,[0xffc24a,0xdb6225,0x74a238,0xf9efe1,0x9a4b22][(j+5)%5],12,'incense')
 }
 for(let side of [-1,1]){
  for(let i=0;i<3;i++){
   const z=2.49-i*2.171;
   timberTable(side*5.756,z,1.14,2.145,.915);
   pot(side*5.756,.918,z+.48,.847,'lime');
   pot(side*5.756,.918,z-.49,.756,'brass')
  }
 }
 // A carrying pole with two suspended baskets.
 const x=-4.14,z=-4.87;
 lacquer(x,2.059,z,4.363,.094,.12,0xa05933);
 for(let s of [-1,1]){
  const u=x+s*1.499;
  lacquer(u,0,z+.35,.11,2.128,.13,teak);lacquer(u,1.983,z+.109,.155,.076,.646);
  drum(u,.461,z,.48,.197,.57,honey,16,'sand');
  pot(u,.654,z,.765,'brass');
  for(let k=0;k<4;k++)beam([u+.484*cos(k*PI/2),.56,z+.484*sin(k*PI/2)],[u,2.103,z],.021,.019,bronze,5)
 }
 timberTable(4.25,-4.87,3.37,1.158,.89);
 for(let j=-1;j<=1;j++)pot(4.25+j*1.032,.894,-4.856,.827,'copper');
 for(let x of [-1.72,1.72])pendant(x,.063,4.869,1.284,.24)
}
// Scale sculptural details about their bases while keeping the original modelling helpers.
function shrineFigure(x,y,z,k){
 const i0=FACES.length;
 seatedImage(0,0,0);
 for(let i=i0;i<FACES.length;i++){
  for(const v of FACES[i].vt){v.x=v.x*k+x;v.y=v.y*k+y;v.z=v.z*k+z}
  FACES[i].density/=k
 }
}
function newShrine(){
 group(0,4,0,21);
 museumWalls(9.378,11.928,8.94,'lotus',0xffeed8);
 plane(0,0,0,18.78,23.89,0xfff8ec,'checker');
 for(let s of [-1,1]){
  for(let j=0;j<6;j++){
   const z=-10.211+4.031*j,x=s*4.716;
   pillar(x,0,z,.828,8.673);
   gilt(x,6.68,z,.981,.561,.98);box(x,7.386,z,1.17,.61,1.136,ivory,'lotus');
   for(let h of [.612,.824,6.619,7.295,7.969])gilt(x,h,z,1.06,.087,1.083);
   for(let i of [-1,1]){
    beam([x,7.524,z],[x+i*1.36,8.54,z],.244,.224,honey,6,'brass');
    beam([x,7.66,z],[x,8.5,z+i*1.1],.194,.182,gold,6,'brass')
   }
   blocks.push([x,z,.894]);
   wallPanel(s*9.155,1.527,z,3.218,3.969,j%2?'mandala':'procession',s*PI/2);
   for(let x1 of [3.234,6.937])pendant(x1*s,z,8.735,x1<4?2.699:3.732,.294)
  }
  lacquer(s*4.713,8.465,0,1.38,.465,23.889,teak);
  box(s*4.716,8.39,0,1.111,.094,23.867,honey,'brass');
  box(s*6.612,.058,7.799,3.354,4.931,2.422,0xfff4de,'lime');
  wallPanel(s*6.654,1.115,6.56,2.945,3.391,'procession');
  lampStand(s*2.873,3.215,2.927);
  blocks.push([s*2.873,3.215,.74])
 }
 box(0,0,9.213,10.574,8.948,.473,0x861f27,'drape');
 for(let j=0;j<3;j++)box(0,.171*j,6.865,8.853-.236*j,.183,4.186-.239*j,j%2?honey:ivory,j%2?'brass':'incense');
 box(0,.509,7.106,5.304,.528,3.412,0xfbc268,'lac');gilt(0,1.037,7.106,5.514,.096,3.58);
 shrineFigure(0,1.152,7.111,2.388);
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const x=s*(2.855+j*.605);
   drum(x,.522,6.471,.358,.275,.343,0xefad51,10,'brass');
   shrineFigure(x,.813,6.47,.323)
  }
  for(let j=0;j<2;j++)reliquary(s*(3.101+j*.767),.538,5.642,.564)
 }
 for(let j=0;j<4;j++)box(0,6.873+j*.157,7.032,6.403-j*.552,.166,4.449-j*.418,j%2?honey:maroon,j%2?'brass':'lotus');
 for(let i=-12;i<=12;i++)drum(i*.25,6.59,4.871,.011,.31,.058,0xffd276,6,'brass');
 timberTable(0,3.919,4.724,.921,.845);
 for(let i=-2;i<=2;i++)blossomTray(i*.876,.852,3.892,.408,i%2===0)
}


function courtyard(seedOrder=0){
 scenery(26);
 group(0,0,0,33);
 plane(0,0,0,37,40,0xffddb1,'paving');
 plane(0,.018,-9.27,4.16,21.44,0xffebc4,'tileHall');
 for(let s of [-1,1]){
  plane(s*13,.017,-5,8.9,28,0xa2b753,'lawn');
  for(let j=0;j<2;j++)plane(s*(2.094+.105*j),.023,-9.27,.08,21.44,0xa97754)
 }
 for(let s of [-1,1]){
  wall(s*17,-19,s*17,18,0,1.18);
  tree(13.6*s,0,-4.75+seedOrder,14,13,s<0?1:3,false);
  tree(12*s,0,-15.7,12,10,0,false);
  palm(15*s,0,8.32,13,.877);
  for(let z of [-11.2,-3.444])lamp(s*7.16,0,z,.907);
  edgeGarden(s<0?-15.8:8.7,-3.59,14);
  for(let i=0;i<8;i++)billboard((8.687+rnd()*.22)*s,.453,-5.98+i*2.81,1.51,1.072,'flowers')
 }
 wall(-17,-18.17,17,-18.17,.01,1.28,'cloud');
 wall(-17,17.443,17,17.443,.01,1.59,'cloud');
 group(0,3,0,38)
}
function stair(x,z,width,depth,h,count,edges=true){
 const k=h/count,t=depth/count;
 for(let i=0;i<count;i++){
  box(x,-.014,z+(i+.5)*t,width,k*(i+1)+.014,t+.012,0xbab0a1,'lime');
  box(x,(i+.81)*k,z+t*i,width+.061,k*.212,.066,0xf4ded2,'lime')
 }
 if(edges)for(let s of [-1,1]){
  const u=x+s*(width*.5+.122);
  for(let j=0;j<count;j++)box(u,0,z+(j+.5)*t,.289,(j+1)*k+.362,t+.014,ivory,'lime');
  beam([u,.437,z-.07],[u,h+.427,z+depth+.04],.247,.221,0xe5ddcc,4,'lime');
  pillar(u,0,z,.39,1.088);spire(u,1.088,z,.506);
  blocks.push([u,z,.44])
 }
}
function oldPalace(){
 courtyard(-2.286);
 box(0,-.163,9.164,29.33,1.089,13.484,0xb8ab98,'stone');
 plane(0,.939,9.165,29.46,13.484,0xf4d6a5,'tileHall');
 stair(0,-.177,4.506,2.605,.943,7);
 for(let s of [-1,1]){
  box(s*8.164,.944,6.638,12.648,4.736,.43,white,'lime');
  box(s*14.364,.934,11,.367,4.69,9.122,ivory,'lime');
  box(s*8.015,.936,6.378,12.354,.363,.27,0x897565,'stone');
  box(s*8.156,4.081,6.378,12.602,.334,.246,0xbf8e57,'trim');
  for(let x of [4.58,7.838,11.24]){
   let u=x*s;
   verandaDoor(u,1.61,6.159,1.82,2.15,0x674333);
   for(let i=-4;i<=4;i++)lacquer(u+.192*i,1.627,5.954,.069,2.11,.094,ebony);
   box(u,1.483,6.043,2.317,.136,.738,teak,'wood')
  }
  for(let j=0;j<5;j++){
   let u=(2.742+j*2.79)*s;
   pillar(u,.927,3.115,.477,3.612);
   blocks.push([u,3.115,.539])
  }
  for(let j=0;j<4;j++)pendant(s*(2.997+3.281*j),5.111,4.72,1.021,.164);
  for(let z of [7.8,11.5,14.5])pendant(s*3.791,z,5.398,1.128,.192)
 }
 box(0,4.535,6.64,6.03,1.234,.44,white,'lime');
 framedOpening(0,6.481,3.474,3.029,.94);
 box(0,.925,15.409,29.24,4.673,.385,ivory,'lime');
 box(0,4.429,3.17,29.75,.268,.68,teak,'wood');
 plane(0,5.446,10.933,29.6,9.032,0xd78a56,'floorboards');
 roof(0,4.732,9.038,31.37,15.361,4.312,slateRoof,.94);
 roof(0,8.126,9.624,20.772,6.109,1.907,0x745743,.72,3);
 for(let s of [-1,1]){
  wallPanel(4.35*s,1.859,15.152,4.166,2.932,'procession');
  box(7.269*s,.938,10.912,.212,4.611,8.862,0xc07146,'wood');
  for(let z of [8.94,12.42])wallPanel(s*7.061,1.533,z,2.486,2.991,'lac',s*PI/2);
  box(3.027*s,.94,10.825,2.275,.788,2.373,0x653921,'wood');
  box(3.027*s,1.727,10.825,2.411,.082,2.48,honey,'brass');
  for(let u of [-1,1])for(let v of [-1,1])gilt(3.027*s+u*1.127,1.809,10.825+v*1.118,.049,2.435,.049);
  box(3.027*s,4.23,10.825,2.4,.108,2.418,teak,'wood')
 }
 // Interpretive displays of carved wood and earthenware.
 for(let s of [-1,1]){
  let x=-3.033+s*.479;
  spindle(x,1.807,10.675,[[0,.279],[.12,.286],[.179,.198],[.308,.242],[.48,.16],[1.526,.131],[1.654,.232],[1.91,.208]],teak,8,'wood');
  box(x,3.712,10.675,.607,.157,.596,0xe9b674,'lac');
  for(let j=0;j<4;j++)box(x,2.35+.278*j,10.675,.284,.062,.294,honey,'brass')
 }
 for(let j=0;j<3;j++){
  let x=3.04+(j-1)*.721,z=j===1?11.201:10.236,k=j===1?1.396:.837;
  spindle(x,1.809,z,[[0,.216],[.2,.298],[.61,.408],[.802,.39],[1.001,.146],[1.29,.118],[1.32,.182],[1.366,.183]].map(([a,b])=>[a*k,b*k]),j===0?0x804831:0xc07247,18,'lime');
  drum(x,1.809+.65*k,z,.413*k,.105*k,.407*k,0xf1ce8d,18,'sand')
 }
 wallPanel(0,1.421,15.121,3.476,3.637,'mandala');
 for(let x of [-1,1])lampStand(x*1.739,13.423,1.71,.936)
}
function lakesideBath(){
 group(0,0,4,95);
 plane(0,-.78,7,145,112,white,'water');
 box(0,-1.81,-13.5,56,1.81,13.021,0xab9e87,'stone');
 plane(0,.01,-13.5,55.983,13.011,0xffd89a,'paving');
 box(13.921,-1.864,8.435,8.373,1.864,33.221,0xa89b84,'stone');
 plane(13.921,.01,8.437,8.373,33.201,0xffddb1,'paving');
 box(0,-1.813,40,122,2.238,12.51,0x939582,'stone');
 box(-37,-2,6,11.091,2.461,68,0x868269,'stone');
 for(let i=0;i<54;i++){
  let x=i*1.618-48.13;grove(x,36.35,rand(4.43,10.16))
 }
 for(let j=0;j<18;j++){
  grove(-34,-22+j*3.67,rand(6,12));grove(22,-22+j*3.67,rand(6,14));grove(j*3.6-30,-21,10)
 }
 for(let x of [-21,-14,19,28])palm(x,.34,35.91,12,.921);
 for(let x of [-18.48,18.917])tree(x,0,-12.37,13.45,11.727,0,false);
 group(0,3.897,6,19);
 // The waterside facade and the original elongated, eight-sided pool.
 box(0,-1.981,6.846,16.106,2.028,9.79,0x8a8070,'stone');
 box(0,.039,6.848,16.317,.204,9.917,ivory,'lime');
 box(9.057,-1.037,6.837,2.488,1.271,3.289,0xc1b4a2,'stone');
 plane(9.072,.251,6.833,2.52,3.293,ivory,'tileHall');
 plane(0,.249,6.84,16.221,9.816,0xffe7ce,'tileHall');
 const pool=ring(0,.267,6.913,5.064,8).map(p=>[p[0],p[1],6.913+(p[2]-6.913)*.475]);
 polygon(pool,0x388686,'incense');
 for(let i=0;i<8;i++)beam(pool[i],pool[(i+1)%8],.196,.196,0xc7b69d,4,'lime');
 for(let s of [-1,1]){
  const z=6.846+4.423*s;
  for(let i=-3;i<=3;i++){
   let x=2.077*i;
   arch(x,.212,z,.924,1.869,.432,.189,ivory);
   pillar(x-1.038,.24,z,.253,2.043);
   box(x,2.732,z,2.137,.991,.415,white,'lime');
   box(x,3.612,z,2.103,2.796,.358,0xfff4e2,'lime');
   box(x,4.016,z+.214*s,1.239,1.861,.179,teak,'wood');
   box(x,4.127,z+.321*s,1.104,1.633,.137,0x3a5659,'wood');
   for(let j=-2;j<=2;j++)box(x+j*.183,4.141,z+.416*s,.039,1.585,.04,0xd3c3a8);
   box(x,3.978,z+.323*s,1.526,.134,.52,ivory,'lime')
  }
  for(let j=-2;j<=2;j++){
   let v=6.846+j*1.74;
   box(7.387*s,3.426,v,.371,2.839,1.749,ivory,'lime');
   box(7.608*s,4.178,v,.122,1.646,1.043,teak,'wood');
   for(let i=-2;i<=2;i++)box(7.718*s,4.255,v+i*.17,.044,1.488,.039,0xcbaf8e);
   pillar(s*7.397,.219,v-.879,.358,3.231)
  }
  pillar(s*7.371,.233,11.209,.459,3.26);
  for(let j=-2;j<=2;j++)pillar(j*3.09,3.762,z+.915*s,.288,2.581);
  rail(0,3.753,z+.942*s,15.654,0,.701)
 }
 box(0,3.411,6.846,16.487,.354,11.084,0xf8ead2,'lime');
 roof(0,6.486,6.846,17.536,12.324,3.02,0x994635,.81);
 roof(0,9.123,6.846,9.407,4.056,1.08,slateRoof,.426);
 for(let x of [-5.28,5.28])pendant(x,6.846,3.412,.752,.226);
 wall(-24,-7.178,9.844,-7.178,0,.504);
 wall(9.93,-7.038,9.93,4.83,0,.5);wall(9.93,8.822,9.93,23.748,0,.5);
 for(let x of [-14.33,-9.829,3.723,14.987])lamp(x,0,-7.718,.787);
 for(let z of [1.725,11.741,17.882])lamp(10.621,0,z,.851);
}


function festivalCloth(x,y,z,w,h,c,style='lac'){
 box(x,y,z,w,h,.108,c,'wood');
 for(let side of [-1,1])box(x+side*(w/2-.067),y,z-.079,.112,h,.036,0xffd583,'brass');
 for(let r of [.075,h-.312])box(x,y+r,z-.092,w-.135,.219,.05,0xffdf91,style);
 disc(x,y+h*.547,z-.067,w*.326,style)
}
function stoneChaitya(x,z,k){
 const p=[[0,2.219],[.248,2.249],[.339,2.051],[.464,2.042],[.52,1.897],[.641,1.941],[.803,1.811],[.928,1.88],[1.339,1.79],[1.771,1.636],[2.14,1.382],[2.42,1.067],[2.682,.612],[2.736,.418]];
 spindle(x,.025,z,p.map(([a,b])=>[k*a,k*b]),white,28,'lime');
 box(x,2.738*k,z,.892*k,.493*k,.892*k,ivory,'lime');
 drum(x,3.192*k,z,.292*k,.391*k,.318*k,white,16);
 for(let i=0;i<10;i++)drum(x,(3.564+i*.116)*k,z,(.369-i*.026)*k,.123*k,(.293-.025*i)*k,white,16);
 spire(x,4.719*k,z,.644*k)
}
function nathaShrine(){
 courtyard(5.023);
 group(0,5,7,21);
 for(let i=0;i<4;i++){
  box(0,i*.209,8.73,9.173-i*.226,.217,8.788-.244*i,i%2?0xb9ad98:0x8f897e,'stone');
  box(0,i*.206,3.511,5.984-i*.169,.218,3.145-.093*i,i%2?0xc1b9a8:0x9d9788,'stone')
 }
 box(0,.809,8.717,7.899,4.407,7.849,0xb5ada1,'stone');
 for(let s of [-1,1]){
  for(let j=-2;j<=2;j++){
   const x=j*1.523;
   box(x,.819,8.717+s*3.891,.491,4.095,.392,ashlar,'stone');
   box(s*3.921,.819,8.717+x,.389,4.185,.495,ashlar,'stone');
   for(let y of [1.22,4.213]){
    box(s*4.017,y,8.717+x,.494,.298,.758,0xc1bdab,'lime');
    box(x,y,8.717+s*4.017,.758,.298,.494,0xc1bdab,'lime')
   }
  }
  box(s*2.422,.824,3.709,.637,3.121,3.992,ashlar,'stone');
  for(let z of [1.964,3.472,4.847])pillar(s*2.265,.824,z,.42,3.148);
  lampStand(s*1.77,2.373,1.566,.808)
 }
 for(let [i,w] of [8.29,8.68,8.976,8.611].entries()){
  box(0,4.611+i*.214,8.718,w,.237,w,i%2?0x817767:0xbcb29e,'stone')
 }
 for(let j=0;j<3;j++){
  let w=7.73-j*1.52,y=5.454+j*1.108;
  loop(rect(0,y,8.717,w,w),rect(0,y+.845,8.717,w-1.098,w-1.098),0xab9e8b,'stone');
  box(0,y+.836,8.717,w-.696,.286,w-.696,0x857f76,'stone');
  for(let s of [-1,1])for(let i=-2;i<=2;i++){
   const x=(w-1.24)*.223*i;
   box(x,y+.047,8.717+s*(w/2-.348),.566,.782,.64,0xaba28f,'stone');
   box(s*(w/2-.348),y+.047,8.717+x,.633,.782,.554,0xaba28f,'stone')
  }
 }
 drum(0,8.779,8.717,2.326,.296,2.122,ashlar,8,'stone');
 spindle(0,9.045,8.717,[[0,2.198],[.24,2.12],[.776,1.688],[1.059,.993],[1.304,.31]],0x968671,12,'stone');
 spire(0,10.339,8.717,.885);
 box(0,3.978,3.404,6.155,.441,4.48,0x797469,'stone');
 roof(0,4.54,3.446,6.615,5.201,1.294,0x73594c,.596);
 framedOpening(0,2.506,2.451,2.536,.824,true);
 verandaDoor(0,.839,3.025,2.04,2.646,0x623229);
 festivalCloth(0,.856,2.751,1.971,2.441,0xe3c063,'sand');
 stair(0,.069,3.142,2.021,.84,6);
 stoneChaitya(-6.918,4.81,1.042);stoneChaitya(6.75,6.278,.77);
 for(let s of [-1,1]){
  lamp(s*2.569,.011,-.587,.879,true);
  tree(11.628*s,0,9.18,15.48,13,s>0?1:3,false)
 }
}
function blueDevale(){
 courtyard(1.73);
 box(0,0,6.274,9.028,1.584,16.526,0xaca397,'stone');
 plane(0,1.605,6.257,9.036,16.527,ivory,'tileHall');
 stair(0,-5.432,4.064,3.451,1.606,10);
 box(0,1.579,12.316,8.264,6.776,5.46,ivory,'lime');
 roof(0,8.096,12.194,10.087,7.557,2.581,0x904b38,.772,3);
 roof(0,10.096,12.119,6.362,4.363,1.388,slateRoof,.547,1);
 box(0,5.723,12.193,8.891,.519,6.116,0x354853,'wood');
 for(let s of [-1,1]){
  for(let j=0;j<6;j++){
   let z=-1.366+j*2.156,x=s*3.224;
   colBase(x,z,5.91,true,.473);
   for(let y of [2.355,4.463])box(x,y,z,.554,.285,.551,0xffe6b0,'queenTiles');
   if(j<5)pendant(2.49*s,z+.975,5.678,1.029,.168)
  }
  lacquer(s*3.21,5.522,4.048,.51,.557,13.971,teak);
  rail(s*4.14,1.616,4.253,0,12.177,.713);
  festivalCloth(s*3.147,2.015,-1.742,1.112,3.111,0x1b4270,'queenTiles');
  lampStand(s*1.59,7.811,1.8,1.625);blocks.push([s*1.59,7.811,.473]);
  for(let x of [1.06,2.422])box(s*x,6.392,9.474,.779,1.276,.253,0x343636,'wood')
 }
 verandaDoor(0,1.608,9.349,2.831,3.13,0x592a26);
 framedOpening(0,9.114,3.086,3.316,1.604);
 festivalCloth(0,1.657,9.044,2.854,3.099,0x163679,'queenTiles');
 // Long wooden dig-ge under a ridged tiled roof.
 for(let s of [-1,1]){
  const a=[0,7.793,-2.835],b=[s*4.925,5.882,-2.835];
  polygon([a,b,[s*4.925,5.882,10.009],[0,7.793,10.009]],0xb14d2d,'tiles');
  beam(a,b,.176,.178,teak,6,'wood');
  for(let j=0;j<5;j++)lacquer((j+.335)*s,7.476-j*.381,3.606,.165,.152,12.84,teak)
 }
 polygon([[-4.938,5.849,-2.831],[4.938,5.849,-2.831],[0,7.79,-2.831]],white,'queenTiles');
 disc(0,6.558,-2.874,.583,'mandala',0xffeb99);
 lacquer(0,5.61,-2.813,9.91,.341,.313,redwood);
 roof(0,5.977,-1.302,10.196,4.552,1.723,slateRoof,.713,3);
 box(0,1.631,3.442,2.101,.012,10.545,0x244778);
 for(let s of [-1,1]){
  lamp(s*2.683,0,-5.233,1.113,true);
  tree(s*9.601,0,9,14.627,10.28,s>0?0:1,false)
 }
}
function katharagamaGate(){
 courtyard(6.3);
 for(let s of [-1,1]){
  box(s*9.632,0,2.211,12.164,4.146,5.818,0xead4b0,'lime');
  roof(s*9.632,4.257,2.198,13.217,6.92,1.833,slateRoof,.746);
  for(let j=0;j<3;j++){
   let x=s*(5.691+j*3.897);
   verandaDoor(x,.329,-.774,2.118,2.59,0x71432d);
   box(x,3.002,-.875,2.65,.52,.287,ivory,'trim')
  }
  box(s*3.019,0,1.131,2.611,5.199,3.611,ivory,'lime');
  box(s*3.028,.017,-.752,2.711,.73,.411,0x76402f,'stone');
  for(let x of [2.3,3.978]){
   drum(s*x,.73,-.978,.216,3.693,.214,0xc84428,16,'wood');
   for(let y of [.739,.957,3.877,4.19])drum(s*x,y,-.978,.305,.184,.304,0xffda87,12,'brass')
  }
  wallPanel(s*3.13,1.213,-.731,1.062,2.661,'lac');
  // Scroll ends of the makara arch.
  for(let i=0;i<10;i++){
   const a=i*.414,r=.532-i*.038;
   oval(s*(2.592+cos(a)*r),3.366+sin(a)*r,-1.218,.133,.113,.128,0xffbd57,'brass',8)
  }
 }
 arch(0,.02,-.392,1.711,2.636,.831,.469,0xedc373);
 for(let j=0;j<25;j++){
  const a=PI*j/24,b=PI*(j+1)/24;
  let point=(a,r)=>[r*cos(a),2.636+r*sin(a),-1.013];
  for(let r of [1.779,2.093,2.207])beam(point(a,r),point(b,r),.073,.07,gold,6,'brass');
  let u=point(a,1.931);
  disc(...u,.155,j%2?'mandala':'blueInlay');
  if(j%2===0)beam(point(a,2.164),point(a,2.488),.109,.016,0xdd6a2d,6)
 }
 for(let k=-20;k<20;k++){
  let x=k*.086,y=sqrt(max(0,1.708**2-x*x))+2.634;
  box(x+.044,y,.974,.094,5.253-y,3.548,white,'lime')
 }
 disc(0,4.83,-1.181,.432,'mandala');
 for(let y of [5.038,5.373])box(0,y,1.017,9.317,.301,4.029,y>5.1?teak:0xe1a85a,'wood');
 for(let s of [-1,1]){
  for(let j=-3;j<=3;j++)pillar(j*1.033,5.67,1+s*1.786,.224,2.428);
  rail(0,5.672,1+s*1.728,6.641,0,.763)
 }
 roof(0,8.12,1,8.685,5.426,2.313,0x9e482e,.759,3);
 box(0,0,12.717,8.303,4.449,6.033,0xf3daae,'lime');
 verandaDoor(0,.02,9.533,3.05,3.194);framedOpening(0,9.314,3.361,3.305);
 festivalCloth(0,.034,9.107,2.761,3.1,0x922329,'mandala');
 roof(0,4.503,12.633,9.412,7.466,2.259,clay,.735,3);
 for(let s of [-1,1])for(let z of [4.534,7.984]){
  lamp(s*2.824,0,z,.893,true)
 }
}
function pattiniCourtyard(){
 courtyard(-2.85);
 group(0,4,5,23);
 box(0,.021,7.663,10.094,1.123,12.198,0x948679,'stone');
 box(0,1.139,7.65,10.387,.131,12.274,ivory,'lime');
 stair(0,-.94,3.394,2.464,1.279,8);
 box(0,1.269,9.517,8.363,3.774,7.431,white,'lime');
 roof(0,5.076,8.021,12.367,11.571,3.432,0x7a5240,.78,3);
 roof(0,4.835,3.074,11.793,5.08,1.87,0xb34d2d,.642);
 for(let s of [-1,1]){
  for(let x of [2.152,4.24]){
   pillar(x*s,1.273,2.122,.364,3.354);blocks.push([x*s,2.122,.48]);
   box(x*s,3.917,2.103,.531,.36,.498,0xffe8b3,'sand')
  }
  festivalCloth(s*3.168,1.829,1.947,1.144,2.419,0xe9bf39,'lotus');
  for(let x of [2.254,3.488])box(x*s,2.324,5.72,1.015,1.554,.178,0x603726,'wood');
  lampStand(1.735*s,3.941,1.78,1.26);blocks.push([1.735*s,3.941,.472]);
  rail(s*4.65,1.266,3.822,0,4.012,.679)
 }
 verandaDoor(0,1.27,5.513,2.534,2.834,redwood);
 framedOpening(0,5.416,2.771,2.978,1.271);
 festivalCloth(0,1.308,5.191,2.317,2.786,0xe2ac29,'sand');
 lacquer(0,4.511,1.909,11.047,.292,.572,ebony);
 pendant(0,2.649,4.736,.957,.211);
 const x=-7.211,z=.556;
 drum(x,0,z,2.421,.753,2.441,white,12,'lime');
 drum(x,.739,z,2.589,.175,2.583,ivory,12,'lime');
 drum(x,.914,z,2.394,.138,2.426,0xa45a36,12,'stone');
 for(let j=0;j<12;j++){
  const pt=i=>[x+2.42*cos(i*PI/6),1.581,z+2.42*sin(i*PI/6)];
  beam(pt(j),pt(j+1),.045,.045,honey,6,'brass');
  for(let i=0;i<3;i++){
   const p=lerp(pt(j),pt(j+1),i/3);
   drum(p[0],.908,p[2],.023,.739,.025,honey,6,'brass')
  }
 }
 tree(x,1.044,z,14.3,16.672,1,false);
 for(let s of [-1,1])lamp(s*2.235,0,-1.66,.84,true);
 for(let i=0;i<5;i++)billboard(5.96+i*.42,.464,1.821,1.228,.968,'flowers')
}


// Floor rectangles are [left, near, right, far]. Height changes follow the steps.
// Paths are for this interpretation only. The visitor can interrupt the camera at any point.
const visits=[
 {key:'canopy',build:canopyView,openAir:true,name:['Golden Canopy','රන් වියන'],
  source:'golden-canopy',view:[-5.734,2.363,-10.94,.264,.018,.956],mobile:[-6.246,2.439,-12.38,.283,.018,.458],
  story:['From this elevated viewpoint, look for the gold-plated canopy over the chamber housing the Sacred Tooth Relic. Move along the railing to see the gold roof rise above the surrounding tiles.','මේ උස් දසුනෙන් වැඩහිඳින මාලිගාවට ඉහළින් ඇති රන් ආලේපිත වියන බලන්න. අත්වැට දිගේ ඇවිදින විට අවට උළු වහල අතරින් රන් වියන ඉහළට නැඟී පෙනෙන හැටි දැකගන්න පුළුවන්.'],
  way:[[-9.41,-12.83,9.41,-3.248]],marks:[[-9.66,2.223,9.66,14.81,'#efbd4c']],span:34,
  glide:[[-1.446,-7.219,.092,.033,2.28,.882,3.321],[5.989,-6.937,-.368,.022,2.278,.947,4.077]]},
 {key:'raja',build:rajaHall,name:['Raja Tusker Museum','රාජා ඇතාගේ කෞතුකාගාරය'],
  view:[4.42,1.78,-5.906,-.739,.016,.861],mobile:[4.719,1.764,-6.631,-.68,.022,.534],source:'museum-of-raja-tusker',
  story:['Raja carried the sacred casket in the Kandy Esala Perahera for nearly half a century. Walk around this model to see his curved tusks and the bells at his shoulders. The museum also records his life and service.','අඩ සියවසකට ආසන්න කාලයක් මහනුවර ඇසළ පෙරහැරේ දළදා කරඬුව වැඩම කළේ රාජා හස්තියායි. අනුරුව වටා ඇවිද දළ යුගලයත් උරහිස් දෙපස ඇති සීනුත් බලන්න. රාජාගේ ජීවිතය හා සේවය පිළිබඳ තොරතුරුත් කෞතුකාගාරයේ සුරැකෙනවා.'],
  way:[[-6.88,-7.395,6.88,7.594]],exclude:[[-2.633,-4.591,2.633,3.927]],span:18,
  glide:[[.238,-6.78,-.025,.037,1.805,.884,3.139],[-4.412,-5.726,.762,.015,1.718,.834,3.584],[-5.719,-1.153,1.444,.014,1.707,.823,3.923]]},
 {key:'kitchen',build:templeKitchen,name:['Temple kitchen','මුළුතැන්ගෙය'],
  source:'දළදා-සමිඳුට-මුළුතැන්-ගෙය',view:[1.474,1.922,-5.054,-.21,-.045,.788],
  story:['Each day the temple kitchen prepares food and refreshments for the Sacred Tooth Relic. Behind the table are cooking pots and a hearth. Turn left to find the carrying pole and suspended baskets used to take the offerings to the shrine.','දළදා වහන්සේ වෙනුවෙන් දිනපතා බුද්ධ පූජාව හා ගිලන්පස පිළියෙල කරන්නේ මේ මුළුතැන්ගෙයි. මේසයට පිටුපසින් ළිප් පෙළ බලන්න. වම් පැත්තට හැරුණාම පූජාව රැගෙන යන මුළුතැන් කතේ ආකෘතියක් පෙනෙනවා.'],
  way:[[-4.696,-5.889,4.696,3.644]],exclude:[[-3.083,-1.154,3.083,1.486],[-5,-5.849,-1.758,-3.837],[2.178,-5.953,4.73,-3.921]],span:15,
  marks:[[-4.28,4.534,4.28,6.639,'#ac553f']],
  glide:[[.242,-2.69,-.094,-.247,1.931,.726,2.771],[-3.688,-2.24,.598,-.08,1.823,.735,3.511],[-3.653,1.927,.794,-.064,1.717,.765,3.503],[-2.173,2.591,.235,-.08,1.705,.809,2.678]]},
 {key:'royal',build:oldPalace,openAir:true,name:['Old Royal Palace','පැරණි රජ මාලිගාව'],
  source:'https://archaeology.gov.lk/index.php/updates/news/historic-kandyan-kings-palace-reopens',
  view:[-3.661,1.866,-13.279,.214,.157,.784],
  story:['This was the residence of the Kandyan kings. Today the restored palace houses the Archaeology Museum. Walk up the steps, pass through the central entrance and explore a selection of illustrative carvings and pottery.','උඩරට රජවරුන්ගේ වාසස්ථානය වූ මේ ගොඩනැගිල්ලේ අද පුරාවිද්‍යා කෞතුකාගාරය පිහිටා තිබෙනවා. පඩිපෙළ නැඟ මැද දොරටුවෙන් ඇතුළු වෙලා ලී කැටයම් හා මැටි බඳුන්වල ආකෘති බලන්න.'],
  way:[[-9.05,-16.661,9.05,-.62],[-1.916,-.83,1.916,5.828],[-13.401,2.862,13.401,5.514],[-1.351,5.487,1.351,7.546],[-6.509,7.349,6.509,14.513]],
  exclude:[[-4.58,9.289,-1.472,12.408],[1.472,9.289,4.58,12.408],[-2.081,13.066,-1.393,13.831],[1.393,13.066,2.081,13.831]],
  elevation:(x,z)=>.944*clamp((z+.18)/2.612),span:32,
  glide:[[-.062,-6.14,.024,.159,1.829,.797,3.126],[0,3.95,0,.034,1.714,.764,4.609],[0,8.557,-.483,.015,1.642,.746,3.073],[.014,9.267,.951,.004,1.648,.776,3.366]]},
 {key:'ulpange',build:lakesideBath,openAir:true,name:['Ulpange','උල්පැන්ගෙය'],
  source:'https://vrkandy.gov.lk/locations/122-queen-s-bathing-pavilion-ulpange',
  view:[-7.968,1.946,-13.823,.371,.094,.888],mobile:[-7.444,1.94,-16.487,.308,.092,.49],
  story:['Ulpange was the bathing pavilion of the royal women of Kandy. From the lakeside path, follow the right bank to the side entrance and look down at the long, eight-sided stone pool.','බිසෝ උල්පත ලෙසත් හැඳින්වෙන උල්පැන්ගෙය රාජකීය බිසෝවරුන් ස්නානය කළ මණ්ඩපයයි. මෙහි දකුණු පස ඉවුර දිගේ ගිහින් පැති පිවිසුමෙන් ඇතුළු වුණාම දිගටි අටපට්ටම් ගල් පොකුණ දැකගන්න පුළුවන්.'],
  way:[[-15.738,-18.419,15.913,-7.902],[10.467,-9.02,15.913,18.417],[7.992,5.677,10.783,8.008],[6.022,6.425,8.184,7.287],[-6.782,3.244,6.796,10.425]],
  exclude:[[-5.241,4.262,5.241,9.562],[-5.638,6.471,-4.985,7.213],[4.985,6.471,5.638,7.213]],
  marks:[[-8.264,1.851,8.264,11.77,'#deb27d'],[-5.122,4.552,5.122,9.257,'#428791']],span:34,
  elevation:(x,z)=>z>4.928?.247*clamp((10.181-x)/.496):0,
  glide:[[.279,-11.002,-.028,.116,2.181,.856,3.659],[11.594,-10.143,-.644,.106,2.233,.876,4.035],[12.433,1.069,-1.123,.141,2.141,.771,4.48],[12.02,6.9,-1.567,.029,1.739,.701,2.69],[6.223,6.917,-1.574,-.169,1.854,.711,3.76]]},
 {key:'newShrine',build:newShrine,name:['Aluth Maligawa','අලුත් මාලිගාව'],view:[-.511,1.78,-6.819,.029,.157,.822],source:'new-shrine-room',
  story:['The new shrine stands behind the sacred chamber. The large Thai-style Buddha image is surrounded by smaller images, and paintings tell the story of the Tooth Relic. Choose Museum to visit the Sri Dalada Museum on the upper floors.','වැඩහිඳින මාලිගාවට පිටුපසින් අලුත් මාලිගාව පිහිටා තිබෙනවා. සියම් ශෛලියේ විශාල බුද්ධ ප්‍රතිමාවත්, දළදා ඉතිහාසය දැක්වෙන සිතුවමුත් මෙහි දැකගන්න පුළුවන්. ඉහළ මහල්වල පිහිටි ශ්‍රී දළදා කෞතුකාගාරයට යන්න “කෞතුකාගාරය” තෝරන්න.'],
  way:[[-8.618,-10.813,8.618,4.246]],exclude:[[-2.742,3.07,2.742,4.566]],marks:[[-4.356,4.884,4.356,9.141,'#b87c45']],span:24,
  glide:[[1.611,-3.511,-.144,.206,1.79,.767,3.36],[.303,.647,-.044,.299,1.688,.707,3.97]]},
 {key:'natha',build:nathaShrine,openAir:true,name:['Natha Devalaya','නාථ දේවාලය'],
  source:'https://vrkandy.gov.lk/locations/88-natha-devalaya',view:[-3.67,1.758,-11.427,.205,.202,.816],
  story:['Look at the stone courses and stepped roof of the Natha Devalaya, one of Kandy’s oldest shrines. The stone building follows the gedige tradition. Notice the difference between its roof and the surrounding tiled eaves.','මහනුවර පැරණිතම සිද්ධස්ථාන අතරින් එකක් වන නාථ දේවාලයේ ගල් බැමි දෙස බලන්න. ගෙඩිගේ සම්ප්‍රදායට ඉදි කළ එහි පියවරෙන් පියවර උස් වන ගල් වහල හා අවට උළු වහල අතර වෙනස හඳුනාගන්න පුළුවන්.'],
  way:[[-9.716,-16.334,9.716,-.464],[-1.214,-.744,1.214,1.685],[-9.734,-1.896,-3.526,1.6],[3.526,-1.896,9.734,2.21]],
  elevation:(x,z)=>abs(x)<1.6?.838*clamp((z-.069)/2.021):0,
  marks:[[-4.487,4.31,4.487,13.09],[-2.894,1.886,2.894,5.43]],span:29,
  glide:[[2.919,-8.141,-.187,.265,1.844,.794,4.04],[.122,-4.462,-.037,.229,1.762,.733,3.079]]},
 {key:'vishnu',build:blueDevale,openAir:true,name:['Vishnu Devalaya','විෂ්ණු දේවාලය'],
  source:'https://vrkandy.gov.lk/locations/89-vishnu-devalaya',view:[.323,1.764,-14.97,-.014,.199,.852],
  story:['Climb the steps to the Vishnu Devalaya and follow the line of timber pillars. This long ritual hall is called the dig-ge. It leads toward the multi-storey shrine at the far end.','විෂ්ණු දේවාලයේ පියගැටපෙළ නැඟ ලී කණු පේළි අතරින් ඉදිරියට යන්න. මේ දිගු ශාලාව දිග්ගෙය ලෙස හැඳින්වෙනවා. එහි කෙළවර මහල් කිහිපයකින් යුතු ප්‍රධාන දේවාල ගොඩනැගිල්ල පෙනෙනවා.'],
  way:[[-9.099,-16.878,9.099,-5.865],[-1.711,-6.444,1.711,8.503],[-3.761,-1.036,3.761,8.506]],
  elevation:(x,z)=>1.609*clamp((z+5.432)/3.451),span:27,
  glide:[[-.26,-6.523,.065,.322,1.841,.747,3.621],[0,-1.053,0,.065,1.656,.724,3.144],[0,4.981,0,.084,1.717,.738,3.624]]},
 {key:'kataragama',build:katharagamaGate,openAir:true,name:['Kataragama Devalaya','කතරගම දේවාලය'],
  source:'https://www.lankapradeepa.com/2021/05/kandy-kataragama-devalaya.html',view:[1.834,1.783,-13.657,-.128,.239,.855],
  story:['The entrance of Kandy’s Kataragama Devalaya opens onto Kotugodella Street. Look for the decorated makara arch and the small timber pavilion above it, then walk under the gateway.','මහනුවර කතරගම දේවාලයේ පිවිසුම කොටුගොඩැල්ල වීදියට මුහුණලා පිහිටා තිබෙනවා. මකර තොරණෙන් සැරසුණු ආරුක්කුවත් ඊට ඉහළින් ඇති ලී කණු සහිත කුඩා මණ්ඩපයත් බලලා වාහල්කඩ යටින් යන්න.'],
  way:[[-9.801,-16.721,9.801,-1.746],[-1.251,-2.227,1.251,8.546],[-3.075,3.421,3.075,8.545]],
  marks:[[-6.501,-.598,-1.743,2.583],[1.743,-.598,6.501,2.583],[-4.136,9.239,4.136,15.439]],span:27,
  glide:[[0,-5.47,0,.334,1.728,.774,3.947],[0,1.295,0,.151,1.694,.728,3.523],[0,5.537,0,.117,1.657,.718,2.791]]},
 {key:'pattini',build:pattiniCourtyard,openAir:true,name:['Pattini Devalaya','පත්තිනි දේවාලය'],
  source:'https://www.lankapradeepa.com/2022/12/kandy-pattini-devalaya.html',view:[2.543,1.736,-11.792,-.268,.171,.842],
  story:['The Pattini Devalaya is dedicated to the goddess Pattini. Walk past the Bodhi tree and look up from the stone platform to the broad eaves of the Kandyan roof. This is the fourth of the four devalayas in this walk.','පත්තිනි දෙවියන් වෙනුවෙන් කැප කළ මේ දේවාලය ඉදි කර ඇත්තේ ගල් වේදිකාවක් මතයි. බෝධිය පසු කර ගොස් උඩරට සම්ප්‍රදායේ වහලේ පුළුල් පියස්ස දෙස බලන්න. මේ සංචාරයේ සතර මහා දේවාලවල අවසන් නැවතුම මෙයයි.'],
  way:[[-9.696,-16.781,9.696,-1.284],[-1.341,-1.543,1.341,4.544],[-4.092,1.873,4.092,4.458]],
  exclude:[[-9.761,-2.362,-4.409,3.322]],marks:[[-5.143,4.62,5.143,13.664],[-9.716,-1.911,-4.704,3.062,'#608056']],span:28,
  elevation:(x,z)=>1.28*clamp((z+.94)/2.463),
  glide:[[-2.688,-7.133,-.171,.287,1.803,.774,3.641],[0,-4.148,0,.218,1.753,.71,3.292],[0,2.217,0,.07,1.712,.712,3.713],[0,2.217,0,.07,1.712,.712,1.788]]}
];
const tourZones=Object.fromEntries(visits.map(v=>[v.key,v]));
zone.push(...visits.map(v=>v.key));
function visitValid(v,x,z){
 const within=([l,n,r,f])=>x>=l&&x<=r&&z>=n&&z<=f;
 return v.way.some(within)&&!v.exclude?.some(within)&&!blocks.some(b=>hypot(b[0]-x,b[1]-z)<b[2])
}
function visitPlan(v,fill){
 const patch=([l,a,r,b,c],fallback)=>fill(l,a,r-l,b-a,c||fallback);
 if(v.key==='ulpange')fill(-60,-60,120,120,'#3a8086');
 for(let p of v.way)patch(p,'#d1b183');
 for(let p of v.exclude||[])patch(p,'#804738');
 for(let p of v.marks||[])patch(p,'#a45636')
}

