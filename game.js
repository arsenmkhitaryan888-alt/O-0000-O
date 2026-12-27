import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const root = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9eb7c2);
scene.fog = new THREE.Fog(0x9eb7c2, 170, 950);
const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, .1, 1800);
camera.position.set(0,7,-13);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdcecff,0x69705a,2.0));
const sun = new THREE.DirectionalLight(0xffe6c1,2.5);
sun.position.set(-90,140,80); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);

const mat=(color,rough=.85,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const grass=mat(0x77815e), roadMat=mat(0x34383a), lineMat=mat(0xd8d2bb), concrete=mat(0x8e918c);
const mountainMats=[mat(0x777e70),mat(0x858b7c),mat(0x687666),mat(0x999486)];
const world = new THREE.Group(); scene.add(world);

// Gently rolling Armenian plateau with distant mountain ridges.
const groundGeo=new THREE.PlaneGeometry(1800,1800,100,100);
groundGeo.rotateX(-Math.PI/2);
const pos=groundGeo.attributes.position;
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i), z=pos.getZ(i);
 pos.setY(i, Math.sin(x*.012)*1.8 + Math.cos(z*.009)*1.4 + Math.sin((x+z)*.021)*.7);
}
groundGeo.computeVertexNormals();
const ground=new THREE.Mesh(groundGeo,grass); ground.receiveShadow=true; world.add(ground);

function box(parent,w,h,d,material,x,y,z,cast=true){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m;
}
function road(x,z,length,width,rotation=0){
 const g=new THREE.Group();g.position.set(x,.12,z);g.rotation.y=rotation;
 const slab=new THREE.Mesh(new THREE.BoxGeometry(width,.18,length),roadMat);slab.receiveShadow=true;g.add(slab);
 // shoulder strips
 for(const s of [-1,1]) box(g,.42,.04,length,concrete,s*(width/2+.24),.11,0,false);
 // broken centre line
 for(let p=-length/2+8;p<length/2-3;p+=13) box(g,.13,.025,5,lineMat,0,.22,p,false);
 world.add(g);return g;
}
road(0,0,440,13,0); road(0,-125,260,11,0); road(0,145,250,11,0);
road(-90,0,210,10,Math.PI/2); road(92,0,210,10,Math.PI/2);
road(0,250,210,9,0); road(0,-260,210,9,0);

// Roadside poles, lamps and scattered rocks.
for(let z=-205;z<220;z+=34){
 for(const x of [-9,9]){
  const pole=box(world,.13,5,.13,mat(0x555b58),x,2.6,z,false);
  box(world,1.1,.12,.12,mat(0x555b58),x+(x<0?.45:-.45),5,z,false);
 }
}
for(let i=0;i<260;i++){
 const x=(Math.random()-.5)*760,z=(Math.random()-.5)*760;
 if(Math.abs(x)<20 || (Math.abs(z)<18 && Math.abs(x)<120)) continue;
 const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.3+Math.random()*1.1,0),mat([0x777969,0x8c8979,0x656e61][i%3]));
 rock.position.set(x,.1,z);rock.scale.y=.35;rock.rotation.set(Math.random(),Math.random(),Math.random());world.add(rock);
}

// Distant ridgelines.
for(let r=0;r<3;r++){
 const ridge=new THREE.Group();
 for(let i=0;i<28;i++){
  const h=32+Math.random()*75;
  const peak=new THREE.Mesh(new THREE.ConeGeometry(24+Math.random()*24,h,5),mountainMats[(i+r)%mountainMats.length]);
  peak.position.set((i-14)*43, h/2-5, 390+r*95+Math.random()*35);
  peak.rotation.y=Math.random()*1.5;ridge.add(peak);
 }
 world.add(ridge);
}

// Buildings and villages.
function house(x,z,scale=1,color=0xb9a68d){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);
 box(g,9,4.2,8,mat(color),0,2.1,0);
 const roof=new THREE.Mesh(new THREE.ConeGeometry(7.2,2.8,4),mat(0x754f3e));roof.position.set(0,5.3,0);roof.rotation.y=Math.PI/4;g.add(roof);
 for(const wx of [-2.7,2.7]){box(g,1.25,1.35,.12,mat(0x344c55,.3),wx,2.6,4.06,false);box(g,1.3,.12,.15,mat(0xe4d8c3),wx,2.6,4.15,false)}
 world.add(g);
}
for(let i=0;i<36;i++){
 const x=(Math.random()-.5)*240,z=(Math.random()-.5)*330;
 if(Math.abs(x)<23) continue;
 house(x,z,.65+Math.random()*.7,[0xb9a68d,0xc3b7a1,0x9e9a83,0xd1c4ad][i%4]);
}

// Church landmark with Armenian-style conical dome and cross.
function church(x,z,scale=1){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);
 const stone=mat(0xb9aa8e), dark=mat(0x786a57), gold=mat(0x9b8659,.45,.35);
 box(g,13,10,17,stone,0,5,0);
 const dome=new THREE.Mesh(new THREE.CylinderGeometry(3.2,4.4,2.2,12),dark);dome.position.y=11;g.add(dome);
 const cone=new THREE.Mesh(new THREE.ConeGeometry(3.1,5.8,12),stone);cone.position.y=14.7;g.add(cone);
 box(g,.22,2.6,.22,gold,0,19,0,false);box(g,1.3,.2,.22,gold,0,19.5,0,false);
 box(g,2.3,4,.2,dark,0,2,8.6,false);
 world.add(g);
}
church(-34,-80,.8); church(44,280,1.1);

// A simple airport terminal landmark, intentionally a blockout rather than an exact replica.
function airport(){
 const g=new THREE.Group();g.position.set(0,0,-330);
 box(g,70,12,24,mat(0xb6b9b5),0,6,0);
 box(g,72,2,26,mat(0x59666a,.35,.2),0,12,0);
 for(let x=-29;x<=29;x+=8)box(g,6,7,.2,mat(0x5c7781,.25,.15),x,5.8,12.2,false);
 box(g,26,2,8,mat(0x9da6a5),0,14,-1);
 // apron
 const apron=new THREE.Mesh(new THREE.BoxGeometry(130,.1,80),concrete);apron.position.set(0,.1,55);g.add(apron);
 world.add(g);
}
airport();

function sign(text,x,z,rot=0){
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;
 box(g,.18,4,.18,mat(0x555b5d),0,2,0,false);
 box(g,7,1.7,.18,mat(0x315e50),0,4.5,0,false);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
 const c=canvas.getContext('2d');c.fillStyle='#315e50';c.fillRect(0,0,512,128);
 c.fillStyle='#fff';c.font='bold 46px Arial';c.textAlign='center';c.fillText(text,256,80);
 const tex=new THREE.CanvasTexture(canvas);
 const face=new THREE.Mesh(new THREE.PlaneGeometry(6.7,1.65),new THREE.MeshBasicMaterial({map:tex}));
 face.position.set(0,4.5,.105);g.add(face);world.add(g);
}
sign('YEREVAN',0,-40); sign('ZVARTNOTS AIRPORT',0,-235); sign('SEVAN',0,215); sign('TALIN',-95,30,Math.PI/2);
sign('PARAKAR',95,30,-Math.PI/2); sign('ARMENIA',0,340);

// Vehicle library. Bodies are procedural placeholder meshes, ready to be replaced by licensed detailed assets.
const vehicles=[
 ['Mercedes-Benz W211',0x171b20,'sedan'],['Mercedes-Benz W210',0x9aa2a5,'sedan'],['Mercedes-Benz W212',0x242a31,'sedan'],
 ['Mercedes-Benz W221',0x171a1d,'luxury'],['Mercedes-Benz W222',0x22272b,'luxury'],['Mercedes-Benz G-Wagon',0x252b2a,'suv'],
 ['BMW E60',0x26343d,'sedan'],['BMW X5',0x303a40,'suv'],['BMW X6',0x1d242a,'suv'],
 ['Toyota Camry',0x8b969d,'sedan'],['Toyota Land Cruiser 300',0x303b3c,'suv'],
 ['Lada 2107',0xd2d0c4,'classic'],['Lada Niva',0x67734f,'suv']
];
let vehicleIndex=0, car, wheels=[], carSpeed=0, steer=0, cameraMode=0;
const carRoot=new THREE.Group();world.add(carRoot);
function buildCar(index){
 while(carRoot.children.length)carRoot.remove(carRoot.children[0]);
 wheels=[];
 const [name,color,type]=vehicles[index], bodyMat=mat(color,.34,.45), glass=mat(0x263e49,.2,.2), rubber=mat(0x101214), chrome=mat(0xaab2b5,.25,.8), lamp=mat(0xf4e8c7,.2), red=mat(0x9b2420,.25);
 const suv=type==='suv'||type==='luxury', length=suv?5.0:4.7, width=suv?2.05:1.86;
 box(carRoot,width,.65,length,bodyMat,0,.85,0);
 box(carRoot,width*.92,.66,length*.53,bodyMat,0,1.48,-.12);
 const cabin=box(carRoot,width*.86,.76,length*.48,glass,0,1.84,-.12,false);
 box(carRoot,width*.9,.12,length*.15,bodyMat,0,2.23,-.83);
 // front/rear fascia and lamps
 box(carRoot,width*.92,.28,.12,chrome,0,.9,length/2+.02);
 for(const x of [-.64,.64]){
  box(carRoot,.34,.19,.08,lamp,x,1.05,length/2+.085,false);
  box(carRoot,.35,.18,.08,red,x,1.05,-length/2-.085,false);
 }
 // grille
 box(carRoot,.55,.3,.07,chrome,0,1.0,length/2+.09,false);
 for(const x of [-width/2-.04,width/2+.04])for(const z of [-length*.32,length*.32]){
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.24,24),rubber);tire.rotation.z=Math.PI/2;tire.position.set(x,.48,z);tire.castShadow=true;carRoot.add(tire);wheels.push(tire);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.25,16),chrome);hub.rotation.z=Math.PI/2;hub.position.copy(tire.position);carRoot.add(hub);
 }
 // Mirrors
 for(const x of [-1,1])box(carRoot,.22,.16,.3,bodyMat,x*width*.53,1.65,.45);
 // plate
 const plate=box(carRoot,.72,.19,.035,mat(0xf1f0e9,.5),0,.87,length/2+.14,false);
 plate.name='frontPlate';
 carRoot.position.set(0,0,0);
 document.querySelector('#vehicleName').textContent=name;
 document.querySelector('#plateDisplay').querySelector('strong').textContent=plateText;
}
let plateText='37 AB 123';
buildCar(0);

// NPC traffic cars.
const npcs=[];
function npcCar(x,z,color){
 const g=new THREE.Group();g.position.set(x,0,z);
 const m=mat(color,.45,.3), glass=mat(0x263b43,.25,.15), tire=mat(0x101214);
 box(g,1.8,.65,4.3,m,0,.85,0);box(g,1.6,.7,2.1,glass,0,1.45,-.1,false);
 for(const xw of [-.95,.95])for(const zw of [-1.35,1.35]){
  const w=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.2,16),tire);w.rotation.z=Math.PI/2;w.position.set(xw,.4,zw);g.add(w);
 }
 world.add(g);npcs.push({g,z,speed:5+Math.random()*5,origin:z});
}
for(let i=0;i<13;i++)npcCar((i%2? -3.2:3.2),-190+i*30,[0x777c80,0xb7b5a8,0x242b31,0x9a3026,0x536d78][i%5]);

const keys={};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;keys[e.key]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;keys[e.key]=false;});
document.querySelectorAll('[data-key]').forEach(b=>{
 const k=b.dataset.key;
 b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;});
 ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false));
});

function modal(title,eyebrow,html){
 document.querySelector('#modalTitle').textContent=title;
 document.querySelector('#modalEyebrow').textContent=eyebrow;
 document.querySelector('#modalBody').innerHTML=html;
 document.querySelector('#modal').classList.remove('hidden');
}
document.querySelector('#closeModal').onclick=()=>document.querySelector('#modal').classList.add('hidden');
document.querySelector('#garageBtn').onclick=()=>{
 const cards=vehicles.map((v,i)=>`<button class="option ${i===vehicleIndex?'active':''}" data-vehicle="${i}"><strong>${v[0]}</strong><small>SELECT VEHICLE · PROTOTYPE MODEL</small></button>`).join('');
 modal('Vehicle garage','13 VEHICLES IN THE FIRST BUILD',`<div class="option-grid">${cards}</div>`);
 document.querySelectorAll('[data-vehicle]').forEach(b=>b.onclick=()=>{vehicleIndex=Number(b.dataset.vehicle);buildCar(vehicleIndex);document.querySelector('#modal').classList.add('hidden');});
};
document.querySelector('#plateBtn').onclick=()=>{
 modal('Personalise your plate','ARMENIAN-STYLE REGISTRATION',`<label class="field">REGISTRATION (EXAMPLE: 37 AB 123)</label><input id="plateInput" maxlength="9" value="${plateText}" /><div class="muted" style="margin-top:8px">Prototype format: two digits, two letters, three digits. You can try your own combination.</div><button class="primary" id="savePlate">SAVE PLATE</button>`);
 document.querySelector('#savePlate').onclick=()=>{
  const v=document.querySelector('#plateInput').value.toUpperCase().replace(/[^A-Z0-9 ]/g,'').trim();
  if(v.length>=5){plateText=v;document.querySelector('#plateDisplay').querySelector('strong').textContent=plateText;document.querySelector('#modal').classList.add('hidden');}
 };
};
const destinations=['Yerevan / Hraparak','Hyusisayin Poghota','Zvartnots Airport','Sevan','Arteni','Talin','Karakert','Tatul','Aragatsavan','Merdzavan','Geghanist','Parakar','Tairov'];
document.querySelector('#mapBtn').onclick=()=>{
 modal('Armenia destinations','WORLD MAP · DESTINATION LIST',`<div class="dest-list">${destinations.map((d,i)=>`<button class="dest" data-dest="${i}">${d}</button>`).join('')}</div><p class="muted" style="margin-top:14px">The named villages and city districts are planned destinations. This first build is a compact fictionalised blockout, not yet a geographically accurate full-Armenia map.</p>`);
 document.querySelectorAll('[data-dest]').forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.dest);
  const p=[ [0,0],[-60,-30],[0,-330],[0,215],[-140,260],[-95,30],[130,220],[-200,170],[180,250],[-190,-170],[200,-140],[95,30],[200,70] ][i];
  carRoot.position.set(p[0],0,p[1]);carRoot.rotation.y=0;carSpeed=0;
  document.querySelector('#location').textContent=destinations[i];document.querySelector('#modal').classList.add('hidden');
 });
};
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='c')cameraMode=(cameraMode+1)%3;});


// Multiplayer client: connect to the companion WebSocket relay when served by server.js.
const remotePlayers = new Map();
let localPlayerId = null;
let netTimer = 0;
const socketProtocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
let socket = null;
try {
 socket = new WebSocket(`${socketProtocol}//${location.host}`);
 socket.addEventListener('message', event => {
  let msg; try { msg = JSON.parse(event.data); } catch { return; }
  if (msg.type === 'welcome') {
   localPlayerId = msg.id;
   (msg.players || []).forEach(p => { if (p.id !== localPlayerId) addRemotePlayer(p); });
  }
  if (msg.type === 'player-update' && msg.player && msg.player.id !== localPlayerId) addRemotePlayer(msg.player);
  if (msg.type === 'player-left') {
   const item = remotePlayers.get(msg.id);
   if (item) { world.remove(item.group); remotePlayers.delete(msg.id); }
  }
 });
} catch (e) { console.warn('Multiplayer connection unavailable in this session.'); }

function addRemotePlayer(data) {
 let item = remotePlayers.get(data.id);
 if (!item) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9,.75,4.6),mat(0x9b2828,.38,.35));
  body.position.y=.9; body.castShadow=true; group.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.65,.72,2.1),mat(0x293f49,.22,.2));
  cabin.position.set(0,1.58,-.1); group.add(cabin);
  world.add(group);
  item = {group,target:{x:data.x||0,z:data.z||0,rotation:data.rotation||0}};
  remotePlayers.set(data.id,item);
 }
 item.target = {x:Number(data.x)||0,z:Number(data.z)||0,rotation:Number(data.rotation)||0};
}

const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 const forward=keys.w||keys.W||keys.ArrowUp;
 const reverse=keys.s||keys.S||keys.ArrowDown;
 const left=keys.a||keys.A||keys.ArrowLeft;
 const right=keys.d||keys.D||keys.ArrowRight;
 if(forward)carSpeed=Math.min(carSpeed+24*dt,42);
 else if(reverse)carSpeed=Math.max(carSpeed-38*dt,-10);
 else carSpeed*=Math.pow(.985,dt*60);
 if(keys[' ']||keys.Space)carSpeed*=Math.pow(.91,dt*60);
 const steerInput=(left?1:0)-(right?1:0);
 steer=THREE.MathUtils.damp(steer,steerInput,7,dt);
 carRoot.rotation.y+=steer*dt*(.5+Math.abs(carSpeed)*.035)*(carSpeed>=0?1:-1);
 carRoot.position.x+=Math.sin(carRoot.rotation.y)*carSpeed*dt;
 carRoot.position.z+=Math.cos(carRoot.rotation.y)*carSpeed*dt;
 wheels.forEach(w=>w.rotation.x+=carSpeed*dt*1.6);
 // keep car grounded on the rolling terrain
 carRoot.position.y=0;
 const back=new THREE.Vector3(Math.sin(carRoot.rotation.y),0,Math.cos(carRoot.rotation.y));
 let desired;
 if(cameraMode===0) desired=carRoot.position.clone().add(new THREE.Vector3(-back.x*11,5.4,-back.z*11));
 else if(cameraMode===1) desired=carRoot.position.clone().add(new THREE.Vector3(0,15,0));
 else desired=carRoot.position.clone().add(new THREE.Vector3(back.x*8,3,back.z*8));
 camera.position.lerp(desired,1-Math.pow(.001,dt));
 camera.lookAt(carRoot.position.x,1.3,carRoot.position.z);
 // NPC traffic loop along the main road
 for(const n of npcs){n.g.position.z+=n.speed*dt;if(n.g.position.z>235)n.g.position.z=-235;}

 // Send local transform at 10 Hz; the server relays it to other connected clients.
 netTimer += dt;
 if (socket && socket.readyState === WebSocket.OPEN && netTimer >= .1) {
  netTimer = 0;
  socket.send(JSON.stringify({type:'state',state:{
   x:carRoot.position.x,y:carRoot.position.y,z:carRoot.position.z,
   rotation:carRoot.rotation.y,vehicle:vehicles[vehicleIndex][0],plate:plateText
  }}));
 }
 for (const item of remotePlayers.values()) {
  item.group.position.x = THREE.MathUtils.damp(item.group.position.x,item.target.x,8,dt);
  item.group.position.z = THREE.MathUtils.damp(item.group.position.z,item.target.z,8,dt);
  item.group.rotation.y = THREE.MathUtils.damp(item.group.rotation.y,item.target.rotation,8,dt);
 }

 const kmh=Math.round(Math.abs(carSpeed)*3.6);
 document.querySelector('#speed').innerHTML=String(kmh).padStart(3,'0')+' <small>KM/H</small>';
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
setTimeout(()=>document.querySelector('#loading').classList.add('hide'),900);
