'use strict';
// The accelerated path shares the geometry, UVs, light field and materials
// with the CPU renderer. A missing context never prevents a visit.
const vertexSource=`
precision highp float;
attribute vec3 position,normal,colour;
attribute vec2 uv;
attribute float offset;
uniform vec3 eye;
uniform vec4 axis;
uniform vec2 lens;
uniform float mirror;
uniform mediump int mode;
varying vec2 coord;
varying vec3 worldPos,base;
varying vec3 normalDir;
varying float distanceZ;
void main(){
 coord=uv;
 base=colour;
 if(mode==4){
  gl_Position=vec4(position.xy,1.,1.);
  return;
 }
 vec3 p=position+vec3(axis.x,0.,-axis.y)*offset;
 if(mode==5){
  p+=vec3(axis.x,0.,-axis.y)*uv.x*colour.x+vec3(-axis.y*axis.w,axis.z,-axis.x*axis.w)*uv.y*colour.x;
 }
 worldPos=p;
 vec3 virtualEye=eye;
 if(mirror<0.){
  p.y=-1.56-p.y;
  virtualEye.y=-1.56-eye.y;
 }
 vec3 diff=p-eye;
 vec3 n=normal;
 normalDir=dot(virtualEye-worldPos,n)>=0.?n:-n;
 float f=dot(diff.xz,axis.yx);
 float d=f*axis.z+diff.y*axis.w;
 distanceZ=d;
 vec2 ss=vec2(diff.x*axis.x-diff.z*axis.y,diff.y*axis.z-f*axis.w);
 gl_Position=vec4(ss*lens,1.00112*d-.1901,d);
}`;
const fragmentSource=`
precision highp float;
uniform sampler2D paint,depthAtlas,reflection;
uniform float mirror,evening,clock,insideRoom;
uniform mediump int mode;
uniform vec4 axis;
uniform vec2 lens,res;
varying vec2 coord;
varying vec3 worldPos,base,normalDir;
varying float distanceZ;
float vis(vec2 p,float high){
 vec2 c=texture2D(depthAtlas,p).rg;
 return step(dot(c,vec2(65.28,.255))-20.,high);
}
float lighting(float ndl) {
 vec2 p=(worldPos.xz+worldPos.y*vec2(.89,.62))*18.+vec2(1024.,866.);
 if(p.x<1.||p.y<1.||p.x>2046.||p.y>2046.||ndl<.02)return 1.;
 float high=worldPos.y+.036+.014/(ndl+.04);
 vec2 k=(floor(p)+.5)/2048.,s=fract(p);
 return mix(mix(vis(k,high),vis(k+vec2(1./2048.,0.),high),s.x),
 mix(vis(k+vec2(0.,1./2048.),high),vis(k+vec2(1./2048.),high),s.x),s.y);
}
void main(){
 if(mode==4){
  vec2 q=(2.*coord-1.)/lens;
  float f=axis.z-q.y*axis.w,h=(axis.w+axis.z*q.y)*mirror;
  float yaw=atan(q.x,f)+atan(axis.y,axis.x);
  vec2 uv=vec2(yaw/6.283185307,clamp((870.-atan(h,length(vec2(f,q.x)))*605.)/1024.,.001,.999));
  gl_FragColor=texture2D(paint,uv);return;
 }
 if(mode==5){
  float r=length(coord);
  float alpha=pow(max(0.,1.-r),2.)*.64;
  gl_FragColor=vec4(1.,.57,.16,alpha);return;
 }
 if(mode==3){
  vec2 p=gl_FragCoord.xy/res;
  float y=(1.-p.y)*880.;
  float a=sin(y*.64+clock*1.8),b=sin(y*1.63-clock*2.3),w=sin(p.x*52.+clock*2.+y*4.4);
  vec2 ofs=(vec2(.0029,.0012)*vec2(a*.7+b*.62+w,b+.34*w));
  vec3 c=texture2D(reflection,p+ofs).rgb;
  vec3 tint=mix(vec3(.145,.524,.534),vec3(.197,.292,.375),evening);
  float sparkle=max(0.,(a*.42+b*.45)-.46)*.236*max(0.,w)+max(0.,b*.65+a*.35+w*.22-1.03)*1.67;
  gl_FragColor=vec4(mix(tint,c,.42+a*.044+w*.04)+sparkle,1.);return;
 }
 vec4 surface=texture2D(paint,coord);
 if(mode==1&&surface.a<.405)discard;
 float fog=clamp((distanceZ-13.)*.006,0.,.84);
 float direct=clamp(dot(normalDir,vec3(-.89,1.,-.62))*.675,0.,1.);
 vec3 env=vec3(.61,.649,.714)+vec3(.077,.078,.088)*normalDir.y;
 vec3 sun=vec3(.535,.446,.32)*direct+vec3(.063,.043,.018);
 env*=mix(vec3(1.),vec3(.59,.58,.74),evening);
 sun*=mix(vec3(1.),vec3(.94,.53,.34),evening);
 vec3 light;
 if(mode==1)light=mix(vec3(.99,.985,.98),vec3(.53,.49,.62),evening);
 else if(mode==2){light=vec3(1.09);fog*=.6;}
 else if(insideRoom>.5){
  env=vec3(.79,.754,.698)+vec3(.07,.095,.11)*normalDir.y;
  sun=vec3(.415,.395,.324)*direct+vec3(.04,.04,.03);
  light=env*mix(vec3(1.),vec3(.78,.712,.65),evening)+sun;
  fog*=.25;
 }
 else light=env+sun*lighting(direct);
 vec3 mist=mix(vec3(.678,.827,.851),vec3(.67,.514,.592),evening);
 gl_FragColor=vec4(mix(surface.rgb*base*light,mist,fog),1.);
}`;
function hardware(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:false,depth:true,powerPreference:'high-performance',failIfMajorPerformanceCaveat:true});
 if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096||gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT).precision<20)return null;
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]){
  let shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const u={};for(let id of ['eye','axis','lens','res','paint','reflection','depthAtlas','mirror','evening','clock','insideRoom','mode'])u[id]=gl.getUniformLocation(program,id);
 gl.uniform1f(u.insideRoom,+indoor);gl.activeTexture(gl.TEXTURE0);
 const textures=[];
 const texture=(w,h,data,filter=gl.LINEAR,mip=false,repeat=true)=>{
  let t=gl.createTexture();textures.push(t);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:filter);
  if(!repeat)for(let v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
  if(mip)gl.generateMipmap(gl.TEXTURE_2D);
  return t
 };
 gl.uniform1i(u.paint,0);gl.uniform1i(u.depthAtlas,1);gl.uniform1i(u.reflection,2);
 const list=tex.map(()=>[]),glows=[],backdrop=[];
 const triangles=(out,vt,normal,col,off)=>{
  for(let i=2;i<vt.length;i++)for(let k of [0,i-1,i]){
   const v=vt[k];
   out.push(v.x,v.y,v.z,normal[0],normal[1],normal[2],col[0],col[1],col[2],v.u,v.v,off?(k===0||k===3?-off:off):0)
  }
 };
 for(let g of groups)for(let j=g.from;j<g.to;j++){
  let f=FACES[j],col=[(f.c>>16)/255,((f.c>>8)&255)/255,(f.c&255)/255];
  let vt=g.leaves?f.vt.map(v=>({x:g.x,y:v.y,z:g.z,u:v.u,v:v.v})):f.vt;
  triangles(list[f.mat.id],vt,[f.nx,f.ny,f.nz],col,g.leaves?.w||0)
 }
 const quad=[[-1,-1],[1,-1],[1,1],[-1,1]];
 triangles(backdrop,quad.map(([x,y])=>({x,y,z:0,u:(x+1)/2,v:(y+1)/2})),[0,0,0],[1,1,1],0);
 for(let [x,y,z,s] of lights)triangles(glows,quad.map(([u,v])=>({x,y,z,u,v})),[0,1,0],[s,0,0],0);
 const batches=[],geometry=[];
 function add(a,mode,image){
  let job={start:geometry.length/12,count:a.length/12,mode,image};
  for(let j=0;j<a.length;j++)geometry.push(a[j]);return job
 }
 const skies=[texture(skyW,skyH,new Uint8Array(sky.buffer))],bg=add(backdrop,4,skies[0]);
 let water;
 for(let t of tex){
  if(!list[t.id].length)continue;
  const img=texture(t.size,t.size,new Uint8Array(t.mip[0].c.buffer),gl.LINEAR,true);
  if(t.name==='water')water=add(list[t.id],3,img);else batches.push(add(list[t.id],t.leaf?1:t.name==='light'?2:0,img))
 }
 const glow=add(glows,5,skies[0]);
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geometry),gl.STATIC_DRAW);
 let offset=0;
 for(let [name,size] of [['position',3],['normal',3],['colour',3],['uv',2],['offset',1]]){
  let a=gl.getAttribLocation(program,name);
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,48,offset);offset+=size*4
 }
 gl.activeTexture(gl.TEXTURE1);
 if(indoor)texture(1,1,new Uint8Array(4));else{
 const atlas=new Uint8Array(sm*sm*4);
 for(let i=0;i<shadow.length;i++){
  let v=clamp(round((shadow[i]+20)*1000),0,65535);atlas[i*4]=v>>8;atlas[i*4+1]=v&255;atlas[i*4+3]=255
 }
 texture(sm,sm,atlas,gl.NEAREST);
 }
 gl.activeTexture(gl.TEXTURE2);
 const rt=texture(2,2,null,gl.LINEAR,false,false),fb=gl.createFramebuffer(),rb=gl.createRenderbuffer();
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rt,0);
 gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
 gl.activeTexture(gl.TEXTURE0);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.68,.82,.89,1);
 let width=0,height=0,rw=0,rh=0;
 function batch(b){
  gl.uniform1i(u.mode,b.mode);gl.bindTexture(gl.TEXTURE_2D,b.image);gl.drawArrays(gl.TRIANGLES,b.start,b.count)
 }
 const pass=(mirrored)=>{
  gl.bindFramebuffer(gl.FRAMEBUFFER,mirrored?fb:null);gl.viewport(0,0,mirrored?rw:width,mirrored?rh:height);
  gl.uniform1f(u.mirror,mirrored?-1:1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  batch(bg);
  for(let b of batches)batch(b);
  if(!mirrored){
   if(water)batch(water);
   if(dusk||indoor){
    gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);batch(glow);gl.disable(gl.BLEND);gl.depthMask(true)
   }
  }
 };
 canvas.onwebglcontextlost=()=>discardGpu();
 let first=true;
 return {release(){
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(null);
  gl.deleteProgram(program);gl.deleteBuffer(vb);gl.deleteFramebuffer(fb);gl.deleteRenderbuffer(rb);
  for(let tex of textures)gl.deleteTexture(tex)
 },render(p,t,update){
  if(gl.isContextLost())throw Error('Lost context');
  let factor=min(1.65,devicePixelRatio,sqrt(2420000/screenW/screenH)),w=round(screenW*factor),h=round(screenH*factor);
  if(w!==width||h!==height){
   canvas.width=width=w;canvas.height=height=h;
   rw=max(1,w>>1);rh=max(1,h>>1);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
   gl.bindTexture(gl.TEXTURE_2D,rt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,rw,rh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,rw,rh);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Reflection target unavailable');
   update=true
  }
  if(dusk&&!skies[1])skies.push(texture(skyW,skyH,new Uint8Array(nightSky.buffer)));
  bg.image=skies[+dusk];
  gl.uniform3f(u.eye,p.x,p.y,p.z);gl.uniform4f(u.axis,cos(p.yaw),sin(p.yaw),cos(p.pitch),sin(p.pitch));
  gl.uniform2f(u.lens,2*p.f*h/w,2*p.f);gl.uniform2f(u.res,w,h);
  gl.uniform1f(u.evening,+dusk);gl.uniform1f(u.clock,t%15000);
  if(update&&water){
   gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,skies[0]);gl.activeTexture(gl.TEXTURE0);
   pass(true);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,rt);gl.activeTexture(gl.TEXTURE0)
  }
  pass(false);
  if(first){first=false;if(gl.getError()!==gl.NO_ERROR)throw Error('Using compatibility mode')}
 }}
}
