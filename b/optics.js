import * as T from './three.js';
export function build(container,reduced){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(29,1,.05,100);
 camera.position.set(0,0,10);
 const all=new T.Group();
 scene.add(all);
 // Studio strips reflected in the machined parts and glass.
 const panel=document.createElement('canvas');
 panel.width=1024;panel.height=512;
 const ctx=panel.getContext('2d');
 ctx.fillStyle='#142333';ctx.fillRect(0,0,1024,512);
 for(const [x,y,w,h,c] of [[0,54,1024,85,'#9ac6f0'],[0,350,1024,20,'#8b9aaf'],[20,60,240,120,'#fff'],[430,120,52,207,'#deefff'],[710,30,86,213,'#fff'],[800,300,120,70,'#6798cd'],[210,287,16,120,'#fff']]){
 ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const env=new T.CanvasTexture(panel);
 env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;
 scene.environment=env;
 const lamp=new T.DirectionalLight(0xe1f3ff,3.5);
 lamp.position.set(3,5,6);scene.add(lamp,new T.HemisphereLight(0xdaebff,0x7691ac,1.4));
 const metal=(color,roughness=.28,metalness=.8)=>new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:1.65});
 const steel=metal(0xa6b5c4),rim=metal(0xeffaff,.13),black=metal(0x151d25,.31,.53),board=metal(0x253a41,.5,.25);
 const glass=new T.MeshPhysicalMaterial({color:0x84bdff,metalness:.45,roughness:.06,clearcoat:1,transparent:true,opacity:.68,envMapIntensity:2});
 const groups=Array.from({length:5},()=>{const g=new T.Group();all.add(g);return g});
 function mesh(g,geo,m,x,y,z){
 const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o}
 const box=(g,m,w,h,d,x,y,z)=>mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);
 function disc(g,m,r,h,z,x=0,y=0,n=72){
 const o=mesh(g,new T.CylinderGeometry(r,r,h,n),m,x,y,z);o.rotation.x=Math.PI/2;return o}
 const ring=(g,m,r,t,z)=>mesh(g,new T.TorusGeometry(r,t,12,96),m,0,0,z);
 const [sink,pcb,primary,cage,lens]=groups;
 for(let i=-10;i<=10;i++){
 const h=Math.sqrt(1.05-(i*.096)**2)*1.76;
 box(sink,steel,.046,h,.91,i*.096,0,-1.19);
 box(sink,black,.048,.02,.92,i*.096,h*.5,-1.19);
 }
 disc(sink,steel,1,.16,-.67);
 disc(sink,black,.83,.12,-1.72);
 ring(sink,rim,.8,.034,-1.81);
 for(let i=0;i<9;i++){
 const a=i*2*Math.PI/9;
 const blade=box(sink,black,.48,.175,.08,.48*Math.cos(a),.48*Math.sin(a),-1.81);
 blade.rotation.set(.34,0,a+.3);
 }
 disc(sink,steel,.235,.19,-1.82);
 disc(pcb,board,.93,.08,-.53);
 for(let i=-5;i<=5;i++){
 const y=i%2?.082:-.082,x=i*.128;
 box(pcb,rim,.143,.137,.025,x,y,-.475);
 box(pcb,new T.MeshBasicMaterial({color:0xffcf57}),.114,.102,.028,x,y,-.46);
 }
 for(let i=0;i<6;i++){
 const x=(i-2.5)*.25;
 box(primary,glass,.245,.39,.22,x,0,-.28);
 mesh(primary,new T.SphereGeometry(.122,24,18),glass,x,0,-.17).scale.y=1.5;
 }
 for(const sign of [-1,1]){
 for(let i=0;i<6;i++)box(pcb,steel,.082,.06,.04,(i-2.5)*.17,sign*.32,-.47);
 for(const side of [-1,1]){
 const x=sign*.74,y=side*.62;
 box(sink,steel,.47,.35,.12,x*1.2,y*1.22,-.675);
 disc(sink,black,.09,.13,-.675,x*1.3,y*1.28);
 disc(pcb,rim,.068,.06,-.46,x*.79,y*.79,6);
 disc(pcb,black,.028,.065,-.456,x*.79,y*.79,6);
 box(cage,black,.13,.135,1.13,x,y,.45);
 disc(cage,rim,.058,.115,1.035,x,y,6);
 }
 }
 ring(cage,black,.93,.09,-.09);
 box(cage,steel,1.5,.37,.035,0,-.22,.055);
 ring(lens,black,.955,.084,1.04);
 for(let i=0;i<5;i++)ring(lens,i===4?rim:steel,.965,.035,1.035+i*.052);
 disc(lens,black,.907,.05,1.115);
 disc(lens,metal(0x2671aa,.14),.68,.042,1.17);
 ring(lens,rim,.76,.02,1.18);
 mesh(lens,new T.SphereGeometry(.917,80,48,0,Math.PI*2,0,Math.PI/2),glass,0,0,1.19).rotation.x=Math.PI/2;
 lens.children.at(-1).scale.y=.57;
 let selected=0,spread=0,angle=-1.1,frame=0,drag=0,start,previous=0;
 function draw(now){
 frame=0;
 const dt=previous ? Math.min(50,now-previous) : 16;
 previous=now;
 const delta=Number(selected>0)-spread;
 spread+=reduced.matches?delta:delta*(1-Math.exp(-dt/125));
 const dest=-1.1+.09*spread+drag;
 angle+=reduced.matches?dest-angle:(dest-angle)*(1-Math.exp(-dt/70));
 all.rotation.set(.19,angle,-.09);
 const portrait=container.clientHeight>container.clientWidth;
 const tilt=portrait ? Math.min(.94,Math.atan(container.clientHeight/container.clientWidth)-.12)*spread : 0;
 all.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),tilt));
 const width=container.clientWidth,height=container.clientHeight||1;
 camera.aspect=width/height;
 camera.position.z=Math.max(7.3+spread*(1.6+7.2*tilt),(8.4+spread*(9-4.9*tilt))/camera.aspect);
 camera.updateProjectionMatrix();
 groups.forEach((g,i)=>{
  g.position.z=[-2.45,-1.18,.04,1.05,2.22][i]*spread;
  const active=[-1,4,1,0][selected]===i;
  g.scale.setScalar(active?1+.15*spread:1);
 });

 renderer.render(scene,camera);
 if(Math.abs(delta)>.001||Math.abs(dest-angle)>.001)request();
 else previous=0;
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 const canvas=renderer.domElement;
 canvas.setAttribute('aria-label','Модель MATRIX BI-LED. Потяните в сторону для вращения.');
 canvas.onpointerdown=e=>{start=[e.clientX,drag];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(start){drag=start[1]+(e.clientX-start[0])*.011;request()}};
 canvas.onlostpointercapture=()=>start=null;
 let w=0,h=0;
 function resize(){
  const width=container.clientWidth,height=container.clientHeight;
  if(!width||!height||(w===width&&h===height))return;
  w=width;h=height;
  const ratio=Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.5:2,Math.sqrt(1450000/(w*h)));
  renderer.setDrawingBufferSize(w,h,ratio);
  request();
 }
 new ResizeObserver(resize).observe(container);
 container.replaceChildren(canvas);
 resize();
 return {choose(i){selected=i;drag=0;request()}};
}
