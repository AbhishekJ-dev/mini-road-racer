import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
(() => {
"use strict";
const host=document.getElementById('gameHost');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x829fb5);scene.fog=new THREE.Fog(0x829fb5,145,430);
const camera=new THREE.PerspectiveCamera(62,1,.1,500);camera.position.set(0,6,13);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;host.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe8f6ff,0x344b36,2.35));
const fillLight=new THREE.DirectionalLight(0x9bcfff,1.05);fillLight.position.set(22,14,-25);scene.add(fillLight);
const sun=new THREE.DirectionalLight(0xffe3bd,3.1);sun.position.set(-25,35,15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-28;sun.shadow.camera.right=28;sun.shadow.camera.top=35;sun.shadow.camera.bottom=-35;sun.shadow.bias=-0.00025;scene.add(sun);
const mat=(color,roughness=.7,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const roadMat=mat(0x252c34,.92),lineMat=mat(0xf5f5ed),grassMat=mat(0x3f7045),white=mat(0xe9f1f5),black=mat(0x101820),glass=new THREE.MeshPhysicalMaterial({color:0x102c40,metalness:.35,roughness:.12,clearcoat:1,clearcoatRoughness:.08}),red=mat(0xd91e27,.22,.72);
const asphaltCanvas=document.createElement('canvas');asphaltCanvas.width=256;asphaltCanvas.height=256;const actx=asphaltCanvas.getContext('2d');actx.fillStyle='#252c34';actx.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const v=75+Math.random()*65;actx.fillStyle=`rgba(${v},${v},${v},${Math.random()*.22})`;actx.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1+Math.random()*2);}const asphaltTexture=new THREE.CanvasTexture(asphaltCanvas);asphaltTexture.wrapS=asphaltTexture.wrapT=THREE.RepeatWrapping;asphaltTexture.repeat.set(2,24);asphaltTexture.colorSpace=THREE.SRGBColorSpace;roadMat.map=asphaltTexture;roadMat.needsUpdate=true;
const road=new THREE.Mesh(new THREE.PlaneGeometry(15,260),roadMat);road.rotation.x=-Math.PI/2;road.position.set(0,-.08,-95);road.receiveShadow=true;scene.add(road);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(500,500),grassMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.18;ground.position.z=-100;scene.add(ground);
const laneMarks=[];for(let z=-220;z<25;z+=9){for(let x of [-2.5,2.5]){let m=new THREE.Mesh(new THREE.BoxGeometry(.13,.025,4.2),lineMat);m.position.set(x,.01,z);scene.add(m);laneMarks.push(m);}}
for(let x of [-7.25,7.25]){let rail=new THREE.Mesh(new THREE.BoxGeometry(.18,.55,260),mat(0x9caeb8,.35,.7));rail.position.set(x,.45,-95);scene.add(rail);}
// Detailed highway shoulders, rumble strips and reflective edge studs.
const shoulderMat=mat(0x68747a,.88), rumbleMat=mat(0xd9dce0,.7), amberMat=mat(0xffc34d,.35,.25);
for (const side of [-1,1]) {
 const shoulder=new THREE.Mesh(new THREE.PlaneGeometry(2.1,260),shoulderMat); shoulder.rotation.x=-Math.PI/2; shoulder.position.set(side*8.55,-.055,-95); scene.add(shoulder);
 for(let z=-220;z<20;z+=5){const stud=new THREE.Mesh(new THREE.BoxGeometry(.18,.045,.38),amberMat);stud.position.set(side*7.12,.035,z);scene.add(stud);}
 for(let z=-220;z<20;z+=3){const rumble=new THREE.Mesh(new THREE.BoxGeometry(.22,.035,1.25),rumbleMat);rumble.position.set(side*6.92,.012,z);scene.add(rumble);}
}
function makeCar(color=0xe52b32,player=false,modelLevel=1){
 const g=new THREE.Group();
 const paint=new THREE.MeshPhysicalMaterial({color,roughness:.2,metalness:.68,clearcoat:1,clearcoatRoughness:.08});
 const dark=new THREE.MeshStandardMaterial({color:0x080e15,roughness:.42,metalness:.25});
 const trim=new THREE.MeshStandardMaterial({color:0x8799a8,roughness:.24,metalness:.9});
 // Low, sculpted sports-car body with separate hood, bumpers and side skirts.
 const bodyLength= modelLevel>=4?4.35:modelLevel>=2?4.15:4.0;
 const bodyWidth= modelLevel>=3?2.12:2.02;
 const body=new THREE.Mesh(new THREE.BoxGeometry(bodyWidth,.52,bodyLength),paint);body.position.y=.72;body.castShadow=true;g.add(body);g.userData.collisionBody=body;
 // Sculpted lower front splitter, side intakes and rear diffuser add a performance-car silhouette.
 const splitter=new THREE.Mesh(new THREE.BoxGeometry(bodyWidth+.16,.09,.34),dark);splitter.position.set(0,.43,-bodyLength/2-.04);g.add(splitter);
 for(const side of [-1,1]){const intake=new THREE.Mesh(new THREE.BoxGeometry(.22,.17,.48),dark);intake.position.set(side*.78,.67,-1.78);g.add(intake);const arch=new THREE.Mesh(new THREE.TorusGeometry(.43,.055,8,24,Math.PI),dark);arch.rotation.z=Math.PI;arch.rotation.y=Math.PI/2;arch.position.set(side*1.02,.43,-1.28);g.add(arch);}
 const grille=new THREE.Mesh(new THREE.BoxGeometry(.72,.18,.045),dark);grille.position.set(0,.62,-bodyLength/2-.055);g.add(grille);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(1.88,.16,1.18),paint);hood.position.set(0,.99,-1.25);g.add(hood);
 const nose=new THREE.Mesh(new THREE.BoxGeometry(1.82,.2,.24),dark);nose.position.set(0,.57,-2.02);g.add(nose);
 const lowerLip=new THREE.Mesh(new THREE.BoxGeometry(2.02,.10,.30),dark);lowerLip.position.set(0,.43,-1.94);g.add(lowerLip);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(modelLevel>=3?1.42:1.48,modelLevel>=4?.58:.66,modelLevel>=4?1.62:1.78),glass);cabin.position.set(0,1.22,.12);cabin.castShadow=true;g.add(cabin);
 const windshield=new THREE.Mesh(new THREE.BoxGeometry(1.34,.48,.055),glass);windshield.position.set(0,1.31,-.79);windshield.rotation.x=-.34;g.add(windshield);
 const rearGlass=new THREE.Mesh(new THREE.BoxGeometry(1.30,.42,.05),glass);rearGlass.position.set(0,1.31,1.02);rearGlass.rotation.x=.38;g.add(rearGlass);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(1.38,.10,1.42),paint);roof.position.set(0,1.58,.12);g.add(roof);
 // Side skirts and mirrors give the silhouette a modern GT profile.
 for(const x of [-1,1]){const skirt=new THREE.Mesh(new THREE.BoxGeometry(.12,.18,2.65),dark);skirt.position.set(x,.48,.05);g.add(skirt);const mirror=new THREE.Mesh(new THREE.BoxGeometry(.22,.12,.32),paint);mirror.position.set(x*1.02,1.15,-.62);g.add(mirror);}
 for(let x of [-1.02,1.02])for(let z of [-1.28,1.28]){let w=new THREE.Mesh(new THREE.CylinderGeometry(.37,.37,.22,24),dark);w.rotation.z=Math.PI/2;w.position.set(x,.42,z);w.castShadow=true;g.add(w);let hub=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.235,12),trim);hub.rotation.z=Math.PI/2;hub.position.set(x,.42,z);g.add(hub);}
 const frontGlow=new THREE.Mesh(new THREE.BoxGeometry(1.42,.09,.045),new THREE.MeshStandardMaterial({color:0xe9f8ff,emissive:0xbbeaff,emissiveIntensity:2.1}));frontGlow.position.set(0,.82,-2.035);g.add(frontGlow);
 const rearGlow=new THREE.Mesh(new THREE.BoxGeometry(1.55,.11,.05),new THREE.MeshStandardMaterial({color:0xff1838,emissive:0xff092b,emissiveIntensity:1.7}));rearGlow.position.set(0,.82,2.035);g.add(rearGlow);
 for(let x of [-.68,.68]){let lamp=new THREE.Mesh(new THREE.BoxGeometry(.4,.13,.06),new THREE.MeshStandardMaterial({color:0xff3049,emissive:0xff0920,emissiveIntensity:1.2}));lamp.position.set(x,.82,2.04);g.add(lamp);}
 if(player){
   if(modelLevel>=2){const sill=new THREE.Mesh(new THREE.BoxGeometry(2.22,.12,2.45),paint);sill.position.set(0,.48,.05);g.add(sill);}
   if(modelLevel>=3){const wing=new THREE.Mesh(new THREE.BoxGeometry(2.35,.11,.32),dark);wing.position.set(0,1.56,1.72);g.add(wing);for(const x of [-.72,.72]){const support=new THREE.Mesh(new THREE.BoxGeometry(.07,.28,.08),trim);support.position.set(x,1.43,1.68);g.add(support);}}
   if(modelLevel>=4){const roofScoop=new THREE.Mesh(new THREE.BoxGeometry(.42,.13,.72),dark);roofScoop.position.set(0,1.7,.05);g.add(roofScoop);for(const x of [-.62,.62]){const vent=new THREE.Mesh(new THREE.BoxGeometry(.22,.035,.7),trim);vent.position.set(x,.99,-1.2);g.add(vent);}}
   if(modelLevel>=5){const halo=new THREE.Mesh(new THREE.BoxGeometry(1.8,.035,.045),new THREE.MeshStandardMaterial({color:0x62f4ff,emissive:0x16cfff,emissiveIntensity:1.6}));halo.position.set(0,1.68,.12);g.add(halo);}
 }
 return g;
}
let player=makeCar(0xd8202c,true,1);player.position.set(0,0,5);scene.add(player);
const playerPaints=[0xd8202c,0x087fe5,0xff8a16,0x7c35d8,0x10a88b,0xe6e9ef];
function upgradePlayerCar(){const x=player.position.x;const z=player.position.z;const oldRotation=player.rotation.z;scene.remove(player);player=makeCar(playerPaints[(level-1)%playerPaints.length],true,Math.min(level,5));player.position.set(x,0,z);player.rotation.z=oldRotation;scene.add(player); }
const traffic=[], scenery=[];const trafficColors=[0xf0b52b,0x247fc5,0xe9ecef,0x252c39,0x3b9c75,0xb35cc9];
function spawnTraffic(){if(traffic.length>=7)return;const lanes=[-4.5,0,4.5];const available=lanes.filter(lane=>!traffic.some(o=>Math.abs(o.mesh.position.x-lane)<.4&&o.mesh.position.z < -65));if(!available.length)return;const lane=available[Math.floor(Math.random()*available.length)];let car=makeCar(trafficColors[Math.floor(Math.random()*trafficColors.length)]);car.scale.setScalar(.88);car.position.set(lane,0,-125-Math.random()*45);scene.add(car);traffic.push({mesh:car,speed:20+Math.random()*10});}
function makeTree(x,z){let group=new THREE.Group();let trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,1.7,7),mat(0x65452e));trunk.position.y=.85;group.add(trunk);let crown=new THREE.Mesh(new THREE.ConeGeometry(1.05,2.8,8),mat([0x285d3e,0x39784a,0x507d3e][Math.floor(Math.random()*3)]));crown.position.y=2.55;group.add(crown);group.position.set(x,0,z);scene.add(group);scenery.push(group);}
function makeBuilding(x,z){let h=5+Math.random()*15;let b=new THREE.Mesh(new THREE.BoxGeometry(4,h,4),mat([0x758a9b,0x8c9ca6,0x596c80][Math.floor(Math.random()*3)],.55,.2));b.position.set(x,h/2,z);scene.add(b);scenery.push(b);}
// Dense modern city skyline: varied towers, glass facades, rooftop details and warm windows.
const cityPalette=[0x2878a8,0x7b5bb5,0x247e78,0xc17a42,0x3e668d,0x9a587b,0x4e8792,0x8b9a48];
function makeCityTower(x,z,w,h,d){
 const g=new THREE.Group();
 const shell=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(cityPalette[Math.floor(Math.random()*cityPalette.length)],.32,.48));shell.position.y=h/2; shell.castShadow=true;g.add(shell);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.18,.22,d+.18),mat(0x263746,.4,.65));roof.position.y=h+.11;g.add(roof);
 const glassMat=new THREE.MeshStandardMaterial({color:0xb8eaff,roughness:.18,metalness:.35,emissive:0x3b8fb5,emissiveIntensity:.55});
 // Repeated narrow window bands on the road-facing facade.
 for(let y=1.2;y<h-0.5;y+=2.1){const strip=new THREE.Mesh(new THREE.BoxGeometry(w*.82,.72,.035),glassMat);strip.position.set(0,y,d/2+.025);g.add(strip);}
 const sideStrip=new THREE.Mesh(new THREE.BoxGeometry(.035,h*.78,d*.72),glassMat);sideStrip.position.set(w/2+.025,h/2,0);g.add(sideStrip);
 if(h>20){const mast=new THREE.Mesh(new THREE.BoxGeometry(.16,2,.16),mat(0x263746,.35,.6));mast.position.y=h+1;g.add(mast);}
 g.position.set(x,0,z);scene.add(g);scenery.push(g);
}
function makeBridge(z){
 const g=new THREE.Group();
 const concrete=mat(0x9aa8b4,.68,.22),steel=mat([0x1d91b5,0x3d9c72,0xc17a35,0x8055b8][Math.floor(Math.random()*4)],.3,.72),deck=mat(0x3f5365,.72,.25);
 const slab=new THREE.Mesh(new THREE.BoxGeometry(31,.85,5.2),deck);slab.position.set(0,10.2,0);slab.castShadow=true;g.add(slab);
 const top=new THREE.Mesh(new THREE.BoxGeometry(31,.18,5.25),concrete);top.position.set(0,10.72,0);g.add(top);
 for(const side of [-1,1]){
   const barrier=new THREE.Mesh(new THREE.BoxGeometry(31,.85,.22),concrete);barrier.position.set(0,11.18,side*2.48);g.add(barrier);
   for(let x=-14;x<=14;x+=2.8){const post=new THREE.Mesh(new THREE.BoxGeometry(.13,.72,.13),steel);post.position.set(x,11.65,side*2.48);g.add(post);}
   const beam=new THREE.Mesh(new THREE.BoxGeometry(31,.12,.12),steel);beam.position.set(0,12,side*2.48);g.add(beam);
   const pier=new THREE.Mesh(new THREE.BoxGeometry(.8,10,1),concrete);pier.position.set(side*10,5,0);pier.castShadow=true;g.add(pier);
 }
 for(let x=-12;x<=12;x+=4){const cross=new THREE.Mesh(new THREE.BoxGeometry(.18,.24,5),steel);cross.position.set(x,9.72,0);g.add(cross);}
 // Amber bridge lighting gives the overpass a modern urban-nightlife detail.
 const glow=new THREE.MeshStandardMaterial({color:0x9ff7ff,emissive:0x28cfff,emissiveIntensity:2.0});
 for(let x=-12;x<=12;x+=6){const lamp=new THREE.Mesh(new THREE.BoxGeometry(.16,.08,.16),glow);lamp.position.set(x,11.1,0);g.add(lamp);}
 g.position.set(0,0,z);scene.add(g);scenery.push(g);
}
// City blocks on both sides, with trees retained along the verge.
for(let z=-245;z<28;z+=13){
 makeTree(-10.5-Math.random()*3,z);makeTree(10.5+Math.random()*3,z-6);
 if(z%26===-11 || Math.random()<.7){
   makeCityTower(-19-Math.random()*7,z-5,4+Math.random()*3,13+Math.random()*28,4+Math.random()*3);
   makeCityTower(19+Math.random()*7,z-13,4+Math.random()*4,16+Math.random()*35,4+Math.random()*3);
 }
 if(Math.random()<.34){makeBuilding(-15,z-8);makeBuilding(15,z-2);}
}
// A sequence of overhead urban flyovers, spaced along the highway.
for(let z=-210;z<5;z+=72)makeBridge(z);
// Colorful avenue lighting, illuminated signs and landscaped city details.
const lampMat=new THREE.MeshStandardMaterial({color:0xfff0c7,emissive:0xffc65b,emissiveIntensity:2.1});
for(let z=-230;z<15;z+=28){for(const side of [-1,1]){const pole=new THREE.Group();const stem=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,6,8),mat(0x536777,.4,.7));stem.position.y=3;pole.add(stem);const arm=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,1.2),mat(0x536777,.4,.7));arm.position.set(0,5.8,side*.45);pole.add(arm);const lamp=new THREE.Mesh(new THREE.BoxGeometry(.42,.16,.55),lampMat);lamp.position.set(0,5.7,side*.95);pole.add(lamp);pole.position.set(side*9.7,0,z);scene.add(pole);scenery.push(pole);}}

const clock=new THREE.Clock();let active=false,paused=false,gameOver=false,level=1,score=0,distance=0,progress=0,speed=0,playerX=0,spawn=1.8,best=0,bestLevel=1,soundOn=true,audio=null,engineOsc=null,engineGain=null,gear=0,lastSpeed=0;
const KEY='miniRoadRacer3DSave';let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}best=Number(saved.best)||0;bestLevel=Math.max(1,Number(saved.bestLevel)||1);
const $=id=>document.getElementById(id);function persist(){localStorage.setItem(KEY,JSON.stringify({best,bestLevel}));$('best').textContent=best;$('bestLevel').textContent=bestLevel;$('menuBest').textContent=best;$('menuLevel').textContent=bestLevel;}
persist();
function soundInit(){if(!soundOn)return;const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;if(!audio){audio=new AudioCtx();engineOsc=audio.createOscillator();engineGain=audio.createGain();engineOsc.type='sawtooth';engineGain.gain.value=.012;const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=850;engineOsc.connect(filter).connect(engineGain).connect(audio.destination);engineOsc.start();}if(audio.state==='suspended')audio.resume();}
function gearShift(){if(!soundOn||!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.type='square';o.frequency.setValueAtTime(520,audio.currentTime);o.frequency.exponentialRampToValueAtTime(210,audio.currentTime+.16);g.gain.setValueAtTime(.055,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.19);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.2);}
function updateGearSound(){const next=speed<12?0:speed<22?1:speed<32?2:speed<41?3:4;if(next>gear&&active&&!paused)gearShift();gear=next;}
function tone(freq=440,duration=.12,type='sine',volume=.08){if(!soundOn)return;soundInit();let o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+duration);}
function updateSound(){if(engineOsc&&audio){const rpm=72+speed*5.1;engineOsc.frequency.setTargetAtTime(rpm,audio.currentTime,.055);engineGain.gain.setTargetAtTime((active&&!paused&&soundOn)?(.012+speed/47*.035):0,audio.currentTime,.08);updateGearSound();}}
function toast(t){let el=$('toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1700);}
function show(id){$(id).classList.remove('hidden')}function hide(id){$(id).classList.add('hidden')}
function start(){soundInit();level=1;upgradePlayerCar();score=0;distance=0;progress=0;speed=0;playerX=0;gear=0;spawn=1.8;traffic.forEach(o=>scene.remove(o.mesh));traffic.length=0;active=true;paused=false;gameOver=false;hide('startOverlay');hide('endOverlay');hide('pauseOverlay');$('pauseBtn').disabled=false;$('pauseBtn').textContent='Ⅱ PAUSE';toast('LEVEL 1 — GO!');tone(660,.16);updateHud();}
function finish(crash=true){if(!active)return;active=false;gameOver=true;best=Math.max(best,score);persist();$('endTitle').textContent=crash?'CRASHED!':'RACE COMPLETE';$('endText').textContent=`Score: ${score.toLocaleString()} · Level reached: ${level}. Your highest level is saved.`;show('endOverlay');$('pauseBtn').disabled=true;tone(crash?115:780,.45,'triangle',.12);updateSound();}
function updateHud(){$('score').textContent=score.toLocaleString();$('level').textContent=level;$('speed').textContent=Math.round(speed*3.6);$('progressFill').style.width=(progress*100)+'%';}
function move(dt){if(!active||paused)return;let accelerating=keys.has('accelerate'),braking=keys.has('brake');const maxSpeed=47+Math.min(level-1,8)*1.6;speed=THREE.MathUtils.damp(speed,braking?8:accelerating?maxSpeed:Math.min(31,maxSpeed),2.0,dt);let steer=(keys.has('right')?1:0)-(keys.has('left')?1:0);playerX+=steer*dt*(4.5+speed*.075);playerX=THREE.MathUtils.clamp(playerX,-8.0,8.0);player.position.x=THREE.MathUtils.damp(player.position.x,playerX,.14,dt);player.rotation.z=THREE.MathUtils.damp(player.rotation.z,-steer*.12,7,dt);let travel=speed*dt;distance+=travel;score+=Math.floor(travel*.7);progress=(distance%900)/900;
 laneMarks.forEach(m=>{m.position.z+=travel;if(m.position.z>16)m.position.z-=245;});
 scenery.forEach(o=>{o.position.z+=travel*.82;if(o.position.z>22)o.position.z-=250;});
 spawn-=dt;if(spawn<=0){spawnTraffic();spawn=Math.max(1.05,2.25-(level-1)*.08)+Math.random()*.55;}
 for(let i=traffic.length-1;i>=0;i--){let o=traffic[i];o.mesh.position.z+=travel-o.speed*dt*.35;
 // Test overlap of the visible car BODY meshes only. This avoids early crashes
 // caused by guessed centre-distance thresholds or decorative mirrors/spoilers.
 player.updateMatrixWorld(true);o.mesh.updateMatrixWorld(true);
 const playerBodyBox=new THREE.Box3().setFromObject(player.userData.collisionBody);
 const trafficBodyBox=new THREE.Box3().setFromObject(o.mesh.userData.collisionBody);
 if(playerBodyBox.intersectsBox(trafficBodyBox)){finish(true);return;}
 if(o.mesh.position.z>18){scene.remove(o.mesh);traffic.splice(i,1);score+=50;}}
 if(Math.abs(player.position.x)+1.01>7.5){finish(true);return;}
 if(distance>=900){level++;distance=0;progress=0;score+=500;speed=Math.min(speed,34);if(level>bestLevel){bestLevel=level;persist();}upgradePlayerCar();toast('LEVEL '+level+' · '+['SPORT','GT','SUPERCAR','HYPERCAR','FUTURE RACER'][(Math.min(level,5)-1)]+' UNLOCKED!');tone(880,.3,'triangle',.1);}
 camera.position.x=THREE.MathUtils.damp(camera.position.x,player.position.x*.30,2.6,dt);camera.position.y=6.8;camera.position.z=15.2;camera.lookAt(player.position.x*.18,1.05,-18);
 updateHud();updateSound();}
const keys=new Set();function bind(id,key){let b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();keys.add(key);b.setPointerCapture?.(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys.delete(key)));}
document.querySelectorAll('[data-control]').forEach(b=>{let k=b.dataset.control;b.addEventListener('pointerdown',e=>{e.preventDefault();keys.add(k);b.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys.delete(k)));});
const keyMap={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'accelerate',w:'accelerate',ArrowDown:'brake',s:'brake'};addEventListener('keydown',e=>{const k=keyMap[e.key]||keyMap[e.key.toLowerCase()];if(k){keys.add(k);e.preventDefault();}});addEventListener('keyup',e=>{const k=keyMap[e.key]||keyMap[e.key.toLowerCase()];if(k)keys.delete(k);});addEventListener('blur',()=>keys.clear());document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!paused){paused=true;show('pauseOverlay');$('pauseBtn').disabled=true;updateSound();}});
$('startBtn').onclick=start;$('againBtn').onclick=start;$('pauseBtn').onclick=()=>{if(!active)return;paused=true;show('pauseOverlay');$('pauseBtn').disabled=true;updateSound();};$('resumeBtn').onclick=()=>{paused=false;hide('pauseOverlay');$('pauseBtn').disabled=false;updateSound();};$('restartBtn').onclick=start;
function toMenu(){best=Math.max(best,score);persist();active=false;paused=false;keys.clear();hide('pauseOverlay');hide('endOverlay');show('startOverlay');$('pauseBtn').disabled=true;updateSound();persist();}
$('menuBtn').onclick=toMenu;$('endMenuBtn').onclick=toMenu;$('exitBtn').onclick=()=>{if(active&&!confirm('Exit this race and return to the menu?'))return;toMenu();};$('instructionsBtn').onclick=()=>alert('Desktop: Arrow keys or WASD. Mobile: use the on-screen steering, brake and accelerate controls. Avoid traffic. Complete 900 metres per level. Your best score and highest level are saved on this device.');
$('soundBtn').onclick=()=>{soundOn=!soundOn;$('soundBtn').textContent=soundOn?'🔊 SOUND ON':'🔇 SOUND OFF';if(soundOn)soundInit();updateSound();if(soundOn)tone(520,.1);};
function resize(){let w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(host);resize();
function loop(){requestAnimationFrame(loop);let dt=Math.min(clock.getDelta(),1/40);move(dt);renderer.render(scene,camera);}loop();
})();