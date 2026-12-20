
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount=document.querySelector('#game');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x73c7f5); scene.fog=new THREE.Fog(0x73c7f5,95,310);
const camera=new THREE.PerspectiveCamera(63,innerWidth/innerHeight,.1,650);
camera.position.set(0,7.2,13); camera.lookAt(0,1,-12);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.18; mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9f2ff,0x4b5a65,2.0));
const sun=new THREE.DirectionalLight(0xfff2d6,3.0); sun.position.set(-35,65,-45); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;scene.add(sun);
const mat=(color,rough=.7,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const roadMat=mat(0x252b32,.92), white=mat(0xf4f7f8,.6), concrete=mat(0x9ba8ae), glass= new THREE.MeshPhysicalMaterial({color:0x15384c,roughness:.16,metalness:.35,transparent:true,opacity:.82}), tire=mat(0x101317), black=mat(0x090d12,.4), chrome=mat(0xa9c4d0,.25,.85);
const road=new THREE.Mesh(new THREE.PlaneGeometry(25,650),roadMat);road.rotation.x=-Math.PI/2;road.position.set(0,-.12,-235);road.receiveShadow=true;scene.add(road);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(800,800),mat(0x5b9d77));ground.rotation.x=-Math.PI/2;ground.position.y=-.35;ground.position.z=-230;scene.add(ground);
// coastal water and promenade
const sea=new THREE.Mesh(new THREE.PlaneGeometry(180,650),new THREE.MeshStandardMaterial({color:0x1689bd,roughness:.25,metalness:.15}));sea.rotation.x=-Math.PI/2;sea.position.set(-105,-.29,-235);scene.add(sea);
const sidewalkMat=mat(0xc0c6c4); for(const x of [-13.4,13.4]){const curb=new THREE.Mesh(new THREE.BoxGeometry(1.5,.28,650),sidewalkMat);curb.position.set(x,.02,-235);curb.receiveShadow=true;scene.add(curb);}
// road lane dashes and side rails
for(let z=8;z>-620;z-=13){for(const x of [-4.15,4.15]){const dash=new THREE.Mesh(new THREE.BoxGeometry(.16,.035,6.2),white);dash.position.set(x,.01,z);scene.add(dash);}}
for(const x of [-12.3,12.3]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.3,1.05,650),mat(0x697983,.45,.55));rail.position.set(x,.55,-235);scene.add(rail);}
// skyline blocks
const buildings=[]; const palettes=[0x7895a7,0x9caeb9,0x536f86,0xc1cbd0,0x6d8796,0xb0b7bd];
function building(x,z,w,h,d){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(palettes[Math.floor(Math.random()*palettes.length)],.48,.18));body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;g.add(body);
 const rows=Math.max(3,Math.floor(h/3.1)), cols=Math.max(2,Math.floor(w/1.7)); const winmat=new THREE.MeshBasicMaterial({color:0x9fe4ff});
 for(let yy=1.7;yy<h-1;yy+=Math.max(2.3,h/rows)){for(let xx=-w/2+.7;xx<w/2-.4;xx+=Math.max(1.5,w/cols)){let win=new THREE.Mesh(new THREE.BoxGeometry(.55,.85,.035),winmat);win.position.set(xx,yy,d/2+.025);g.add(win);}}
 g.position.set(x,0,z);scene.add(g);buildings.push(g);}
for(let z=-22;z>-590;z-=27){for(const side of [-1,1]){let x=side*(23+Math.random()*26);building(x,z,8+Math.random()*12,18+Math.random()*70,9+Math.random()*9);}}
function palm(x,z){
 const g=new THREE.Group();
 const trunkMat=mat(0x765034,.92), leafMats=[mat(0x176b3d,.82),mat(0x23834a,.8),mat(0x399653,.82)];
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.42,5.8,12),trunkMat);trunk.position.y=2.9;trunk.castShadow=true;g.add(trunk);
 // curved fronds built from tapered segments, not cone-shaped foliage
 for(let i=0;i<11;i++){
   const a=i*Math.PI*2/11, len=3.2+(i%3)*.35;
   const points=[];
   for(let j=0;j<=7;j++){const t=j/7;points.push(new THREE.Vector3(Math.cos(a)*len*t,5.55-.95*t*t,Math.sin(a)*len*t));}
   const curve=new THREE.CatmullRomCurve3(points);
   const stem=new THREE.Mesh(new THREE.TubeGeometry(curve,12,.045,5,false),mat(0x8f9b45));
   g.add(stem);
   for(let j=1;j<=7;j++){
     const t=j/8, p=curve.getPoint(t);
     for(const side of [-1,1]){
       const leaf=new THREE.Mesh(new THREE.ConeGeometry(.12,.95,5),leafMats[(i+j)%3]);
       leaf.position.set(p.x+Math.cos(a+side*.75)*.32,p.y-.08,p.z+Math.sin(a+side*.75)*.32);
       leaf.rotation.z=-.8;leaf.rotation.y=a+side*.65;leaf.scale.set(1,.85,1);g.add(leaf);
     }
   }
 }
 const crown=new THREE.Mesh(new THREE.SphereGeometry(.42,12,10),leafMats[1]);crown.position.y=5.55;g.add(crown);
 g.position.set(x,0,z);scene.add(g);return g;
}
const palms=[];for(let z=5;z>-600;z-=22){palms.push(palm(-15.5,z));palms.push(palm(15.5,z-9));}
// overhead highway gantry + green signs
function sign(x,z,width,text){const board=new THREE.Mesh(new THREE.BoxGeometry(width,2.1,.22),mat(0x08733d,.65));board.position.set(x,9,z);scene.add(board);const frame=new THREE.Mesh(new THREE.BoxGeometry(width+.18,2.28,.18),mat(0xd5e3d7,.4,.3));frame.position.set(x,9,z-.13);scene.add(frame);scene.add(board);const canvas=document.createElement('canvas');canvas.width=512;canvas.height=160;const ctx=canvas.getContext('2d');ctx.fillStyle='#08733d';ctx.fillRect(0,0,512,160);ctx.strokeStyle='white';ctx.lineWidth=8;ctx.strokeRect(5,5,502,150);ctx.fillStyle='white';ctx.font='bold 43px Arial';ctx.textAlign='center';ctx.fillText(text,256,70);ctx.font='bold 32px Arial';ctx.fillText('↑   ↑   ↑',256,125);const tex=new THREE.CanvasTexture(canvas);const face=new THREE.Mesh(new THREE.PlaneGeometry(width-.2,1.9),new THREE.MeshBasicMaterial({map:tex}));face.position.set(x,9,z+.13);scene.add(face);}
const gantry=new THREE.Group();const beam=new THREE.Mesh(new THREE.BoxGeometry(26,.45,.5),chrome);beam.position.set(0,9.7,-85);gantry.add(beam);for(let x of [-11.5,11.5]){let p=new THREE.Mesh(new THREE.BoxGeometry(.5,9.7,.5),chrome);p.position.set(x,4.85,-85);gantry.add(p);}scene.add(gantry);sign(-5,-85,5,'SPEED 120');sign(5,-85,7,'DOWNTOWN RACE');
// player car detailed geometry
function makeCar(color=0x101820,accent=0xffc400,style='sports'){
 const g=new THREE.Group();
 const dims={starter:[2.65,.72,5.0,1.95,.78,2.15],sports:[2.72,.62,5.25,1.92,.62,2.05],muscle:[2.9,.82,5.65,2.05,.72,1.85],luxury:[2.62,.76,5.35,2.02,.82,2.35],race:[2.78,.58,5.45,1.88,.58,1.95],suv:[2.9,1.05,5.1,2.25,1.05,2.35],super:[2.8,.58,5.35,1.9,.58,1.95],hyper:[2.95,.5,5.65,1.9,.52,1.85],electric:[2.72,.7,5.1,2.05,.72,2.1]};
 const d=dims[style]||dims.sports,[w,bh,len,cw,ch,cl]=d;
 const body=new THREE.Mesh(new THREE.BoxGeometry(w,bh,len),mat(color,.24,.62));body.position.y=.82;body.castShadow=true;g.add(body);g.userData.body=body;
 const hood=new THREE.Mesh(new THREE.BoxGeometry(w*.92,.2,style==='muscle'?2.05:1.65),mat(color,.22,.62));hood.position.set(0,.82+bh*.48,-len*.30);g.add(hood);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(cw,ch,cl),glass);cabin.position.set(0,1.18+bh*.42,style==='luxury'?.0:.12);cabin.castShadow=true;g.add(cabin);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(cw*.96,.13,cl*.72),mat(color,.2,.58));roof.position.set(0,1.18+bh*.42+ch*.49,.12);g.add(roof);
 // Category-specific bodywork: hood scoop, SUV roof rails, race wing, hypercar aero and EV nose.
 if(style==='muscle'){const scoop=new THREE.Mesh(new THREE.BoxGeometry(.72,.18,1.15),black);scoop.position.set(0,1.38,-1.45);g.add(scoop);}
 if(style==='suv'){for(const x of [-.88,.88]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.09,.12,2.1),chrome);rail.position.set(x,2.05,.05);g.add(rail);}const bumper=new THREE.Mesh(new THREE.BoxGeometry(w*1.04,.28,.22),chrome);bumper.position.set(0,.55,-len/2);g.add(bumper);}
 if(['race','hyper','super'].includes(style)){const wing=new THREE.Mesh(new THREE.BoxGeometry(w*1.12,.12,.42),black);wing.position.set(0,1.55,len*.40);g.add(wing);for(const x of [-w*.34,w*.34]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.09,.42,.1),chrome);leg.position.set(x,1.34,len*.40);g.add(leg);}}
 if(style==='electric'){const nose=new THREE.Mesh(new THREE.BoxGeometry(w*.75,.22,.18),chrome);nose.position.set(0,.85,-len*.51);g.add(nose);}
 if(style==='luxury'){const trim=new THREE.Mesh(new THREE.BoxGeometry(w*.68,.12,.08),chrome);trim.position.set(0,.9,-len*.51);g.add(trim);}
 for(let x of [-w*.26,w*.26]){let stripe=new THREE.Mesh(new THREE.BoxGeometry(.22,.035,len*.88),mat(accent,.3,.35));stripe.position.set(x,1.24,-.05);if(style!=='luxury'&&style!=='suv')g.add(stripe);}
 const wheelX=w*.51,wheelZ=len*.31;g.userData.wheels=[];
 for(let x of [-wheelX,wheelX])for(let z of [-wheelZ,wheelZ]){let wheel=new THREE.Mesh(new THREE.CylinderGeometry(style==='suv'?.55:.46,style==='suv'?.55:.46,.28,24),tire);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.53,z);wheel.castShadow=true;g.add(wheel);g.userData.wheels.push(wheel);let hub=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.3,16),chrome);hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);g.add(hub);}
 const headlights=[],brakes=[],turnSignals=[];for(let x of [-w*.32,w*.32]){let rear=new THREE.Mesh(new THREE.BoxGeometry(.42,.18,.07),new THREE.MeshStandardMaterial({color:0xff2020,emissive:0x9b0000,emissiveIntensity:.7}));rear.position.set(x,.98,len/2+.025);g.add(rear);brakes.push(rear);let head=new THREE.Mesh(new THREE.BoxGeometry(.48,.16,.08),new THREE.MeshStandardMaterial({color:0xe8f7ff,emissive:0xcceeff,emissiveIntensity:1.5}));head.position.set(x,1.08,-len/2-.025);g.add(head);headlights.push(head);const signal=new THREE.Mesh(new THREE.BoxGeometry(.16,.12,.07),new THREE.MeshStandardMaterial({color:0xffa000,emissive:0xff7800,emissiveIntensity:0}));signal.position.set(x,1.02,-len/2-.07);g.add(signal);turnSignals.push(signal);}
 const spoiler=new THREE.Mesh(new THREE.BoxGeometry(w*1.02,.1,.3),black);spoiler.position.set(0,style==='suv'?1.95:1.5,len*.43);if(['race','hyper','super'].includes(style))g.add(spoiler);
 g.userData.lights={headlights,brakes,turnSignals};g.userData.style=style;return g;
}
const player=makeCar();player.position.set(0,0,4);scene.add(player);
function trafficCar(color,type='sedan'){const g=new THREE.Group();const spec={hatch:[2.2,.72,3.6,1.65,.65,1.65],sedan:[2.35,.85,4.3,1.75,.7,1.9],suv:[2.65,1.12,4.6,2.0,.9,2.0],truck:[2.8,1.25,5.8,2.35,1.1,2.2],bus:[2.9,1.5,7.0,2.55,1.3,4.8],sport:[2.45,.58,4.5,1.8,.55,1.7]};const d=spec[type]||spec.sedan;const [w,h,l,cw,ch,cl]=d;const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),mat(color,.35,.35));b.position.y=.55+h/2;g.add(b);const c=new THREE.Mesh(new THREE.BoxGeometry(cw,ch,cl),glass);c.position.set(0,.55+h+ch/2-.08,type==='truck'?.45:0);g.add(c);if(type==='truck'||type==='bus'){const cargo=new THREE.Mesh(new THREE.BoxGeometry(w*.96,type==='bus'?1.7:1.45,type==='bus'?4.6:3.3),mat(type==='bus'?0xd8e5ed:color,.55,.15));cargo.position.set(0,.55+h+(.1),type==='bus'?-.5:-.8);g.add(cargo);}const wheelZ=l*.32;for(let x of [-w*.48,w*.48])for(let z of [-wheelZ,wheelZ]){let w=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.22,14),tire);w.rotation.z=Math.PI/2;w.position.set(x,.48,z);g.add(w);}for(let x of [-.8,.8]){let l=new THREE.Mesh(new THREE.BoxGeometry(.35,.2,.06),mat(0xff2727));l.position.set(x,.88,2.18);g.add(l);}
 const amberMat=new THREE.MeshStandardMaterial({color:0xff8a00,emissive:0xff6a00,emissiveIntensity:0});
 const leftLamp=new THREE.Mesh(new THREE.BoxGeometry(.16,.13,.07),amberMat.clone());leftLamp.position.set(-1.08,.9,2.2);g.add(leftLamp);
 const rightLamp=new THREE.Mesh(new THREE.BoxGeometry(.16,.13,.07),amberMat.clone());rightLamp.position.set(1.08,.9,2.2);g.add(rightLamp);
 g.userData.indicators={left:leftLamp.material,right:rightLamp.material};
 g.userData.ai={lane:0,targetLane:0,changeAt:performance.now()+3500+Math.random()*5000,changing:false,blink:0};
 return g;
}
const traffic=[];const colors=[0xe33b32,0xf2b42a,0x1c8cc8,0xe9ecef,0x303c4b,0x1e9b69],trafficTypes=['hatch','sedan','suv','truck','bus','sport'];
for(let i=0;i<9;i++){let car=trafficCar(colors[i%colors.length],trafficTypes[i%trafficTypes.length]);car.position.set([-8,-4,4,8][i%4],0,-45-i*49);scene.add(car);traffic.push(car);}
let running=false,paused=false,crashed=false,velocity=34,steer=0,distance=0,score=0,nitro=100,boost=false,last=performance.now(),sensitivity=13,weather='day',soundOn=true,lastLevel=1,currentLevel=1,runStartLevel=1;
let best=Number(localStorage.getItem('mrr_best')||0);document.querySelector('#best').textContent=best;
const el=id=>document.getElementById(id);
function updateHud(){el('speed').textContent=Math.round(velocity*(boost?1.55:1)*2.1);el('distance').textContent=Math.floor(distance)+' m';el('score').textContent=score;el('level').textContent=currentLevel;el('nitroBar').style.width=nitro+'%';}
function setWeather(v){weather=v;const cfg=v==='night'?[0x071426,0x101d36,0x182a4b,.45]:v==='sunset'?[0xff9b68,0x5a3146,0x253a4d,1.1]:[0x73c7f5,0x4b5a65,0x1689bd,2];scene.background.setHex(cfg[0]);scene.fog.color.setHex(cfg[0]);scene.fog.near=v==='night'?55:95;scene.fog.far=310;sun.intensity=cfg[3];sun.color.setHex(v==='sunset'?0xffb17a:0xfff2d6);sea.material.color.setHex(cfg[2]);}

// Procedural Web Audio engine and effects: no missing/placeholder audio files.
let audioCtx=null, masterGain=null, engineOsc=null, engineGain=null, engineFilter=null, audioReady=false;
function initAudio(){
 if(audioReady)return;
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 audioCtx=new AC();masterGain=audioCtx.createGain();masterGain.gain.value=el('sound').checked ? .75 : 0;masterGain.connect(audioCtx.destination);
 engineOsc=audioCtx.createOscillator();engineOsc.type='sawtooth';
 engineFilter=audioCtx.createBiquadFilter();engineFilter.type='lowpass';engineFilter.frequency.value=420;
 engineGain=audioCtx.createGain();engineGain.gain.value=.0001;
 engineOsc.connect(engineFilter);engineFilter.connect(engineGain);engineGain.connect(masterGain);engineOsc.start();
 audioReady=true;
}
function tone(freq=440,duration=.12,type='sine',volume=.12){
 if(!audioReady||!soundOn)return;
 const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(freq,audioCtx.currentTime);
 g.gain.setValueAtTime(volume,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);
 o.connect(g);g.connect(masterGain);o.start();o.stop(audioCtx.currentTime+duration);
}
function updateAudio(){
 if(!audioReady)return;
 if(audioCtx.state==='suspended')audioCtx.resume();
 const rpm=velocity*(boost?1.55:1);
 const carSound=window.activeCarProfile?.sound||{kind:'compact',base:48,mult:2.15};
 const wave={muscle:'triangle',luxury:'sine',electric:'sine',race:'sawtooth',hyper:'sawtooth',sport:'square',suv:'triangle',compact:'triangle'}[carSound.kind]||'sawtooth';engineOsc.type=wave;
 engineOsc.frequency.setTargetAtTime(carSound.base+rpm*carSound.mult,audioCtx.currentTime,.08);
 engineFilter.frequency.setTargetAtTime((carSound.kind==='electric'?900:carSound.kind==='muscle'?300:500)+rpm*(carSound.kind==='electric'?3:carSound.kind==='muscle'?5:9),audioCtx.currentTime,.1);
 engineGain.gain.setTargetAtTime(running&&!paused ? .13 : .0001,audioCtx.currentTime,.12);
 masterGain.gain.setTargetAtTime(soundOn ? (Number(el('volume')?.value||75)/100)*.9 : 0,audioCtx.currentTime,.05);
}
function playCrash(){tone(78,.45,'sawtooth',.25);tone(155,.22,'square',.12);}
function playNitro(){tone(115,.18,'sawtooth',.08);tone(230,.28,'sawtooth',.06);}
function playLevel(){tone(523,.16,'sine',.13);setTimeout(()=>tone(659,.18,'sine',.13),130);setTimeout(()=>tone(784,.28,'sine',.13),270);}
let hornNodes=[];function stopHorn(){for(const n of hornNodes){try{n.gain.gain.setTargetAtTime(.0001,audioCtx.currentTime,.025);n.osc.stop(audioCtx.currentTime+.12)}catch{}}hornNodes=[];}function playHorn(){if(!audioReady||!soundOn||hornNodes.length)return;const profile=window.activeCarProfile||{horn:[392,494]};const freqs=Array.isArray(profile.horn)?profile.horn:[profile.horn||390];for(const f of freqs){const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type=profile.sound?.kind==='muscle'?'triangle':'square';osc.frequency.value=f;gain.gain.value=.0001;gain.gain.setTargetAtTime(.13,audioCtx.currentTime,.012);osc.connect(gain);gain.connect(masterGain);osc.start();hornNodes.push({osc,gain});}}
function updateCity(level){const themes=[{name:'DOWNTOWN',sky:0x73c7f5,fog:0x73c7f5,ground:0x5b9d77,road:0x252b32,water:0x1689bd},{name:'COASTAL',sky:0x8bd9ec,fog:0x8bd9ec,ground:0x69ad72,road:0x343b42,water:0x087fbd},{name:'HIGHLANDS',sky:0x9eb6ce,fog:0x9eb6ce,ground:0x657d55,road:0x292d32,water:0x477c9a},{name:'NEON CITY',sky:0x171d45,fog:0x25234e,ground:0x202b38,road:0x171b25,water:0x303d75},{name:'FUTURE DISTRICT',sky:0x263d65,fog:0x263d65,ground:0x3e6b76,road:0x202c3b,water:0x267eae}];const t=themes[Math.floor((Math.max(1,level)-1)/5)%themes.length];scene.background.setHex(t.sky);scene.fog.color.setHex(t.fog);ground.material.color.setHex(t.ground);roadMat.color.setHex(t.road);sea.material.color.setHex(t.water);if(el('cityName'))el('cityName').textContent=t.name;}

function start(){if(running){el('overlay').style.display='none';paused=false;updateAudio();el('pauseBtn').textContent='Ⅱ Pause';return;}initAudio();if(audioCtx&&audioCtx.state==='suspended')audioCtx.resume();el('overlay').style.display='none';running=true;paused=false;crashed=false;distance=0;score=0;velocity=34;nitro=100;const profile=currentAccount();runStartLevel=(profile?.completed||0)+1;currentLevel=runStartLevel;lastLevel=runStartLevel;updateCity(currentLevel);player.position.x=0;traffic.forEach((c,i)=>c.position.set([-8,-4,4,8][i%4],0,-50-i*48));last=performance.now();updateHud();}
function endGame(){playCrash();running=false;crashed=true;best=Math.max(best,score);localStorage.setItem('mrr_best',best);el('best').textContent=best;el('overlay').style.display='grid';el('overlay').querySelector('.eyebrow').textContent='RACE FINISHED';el('overlay').querySelector('h1').innerHTML='CRASHED <span>OUT</span>';el('overlay').querySelector('p').textContent=`Distance ${Math.floor(distance)} m · Score ${score}. Best score ${best}. Ready for another run?`;el('startBtn').textContent='RACE AGAIN';}
function pause(){if(!running)return;paused=!paused;updateAudio();el('pauseBtn').textContent=paused?'▶ Resume':'Ⅱ Pause';}
el('startBtn').addEventListener('click',start);el('pauseBtn').addEventListener('click',pause);el('settingsBtn').addEventListener('click',()=>{if(running&&!paused)pause();el('overlay').style.display='grid';el('settings').style.display='block';el('startBtn').textContent='RESUME GAME';});
el('backToGameBtn').addEventListener('click',()=>{if(running){el('overlay').style.display='none';paused=false;updateAudio();el('pauseBtn').textContent='Ⅱ Pause';}else{el('overlay').style.display='none';}});el('openSettings').addEventListener('click',()=>el('settings').style.display=el('settings').style.display==='block'?'none':'block');
el('quality').addEventListener('change',e=>{let q=e.target.value;renderer.setPixelRatio(Math.min(devicePixelRatio,q==='Low'?1:q==='Medium'?1.4:2));sun.castShadow=q!=='Low';renderer.shadowMap.enabled=q!=='Low';});
el('weather').addEventListener('change',e=>setWeather(e.target.value));el('sensitivity').addEventListener('change',e=>sensitivity=e.target.value==='high'?18:e.target.value==='low'?8:13);el('sound').addEventListener('change',e=>{soundOn=e.target.checked;if(audioReady)masterGain.gain.setTargetAtTime(soundOn ? (Number(el('volume')?.value||75)/100)*.9 : 0,audioCtx.currentTime,.05);});
let highBeamUntil=0,playerIndicator=null;const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();if(e.key.toLowerCase()==='p')pause();if(e.key.toLowerCase()==='f'){highBeamUntil=performance.now()+420;}if(e.key.toLowerCase()==='q')playerIndicator='left';if(e.key.toLowerCase()==='e')playerIndicator='right';if(e.key.toLowerCase()==='h'&&running&&!paused)playHorn();if(e.code==='Space')boost=true;});addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.key.toLowerCase()==='h')stopHorn();if(['q','e'].includes(e.key.toLowerCase()))playerIndicator=null;if(e.code==='Space')boost=false;});
function bindHold(id,key){const b=el(id);b.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true;b.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys[key]=false));}
bindHold('leftBtn','arrowleft');bindHold('rightBtn','arrowright');bindHold('nitroBtn','nitro');bindHold('accelBtn','arrowup');bindHold('brakeBtn','arrowdown');const flashButton=el('highBeamBtn');if(flashButton)flashButton.addEventListener('pointerdown',e=>{e.preventDefault();highBeamUntil=performance.now()+420;});
const hornButton=el('hornBtn');if(hornButton){hornButton.addEventListener('pointerdown',e=>{e.preventDefault();if(running&&!paused)playHorn();});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>hornButton.addEventListener(ev,stopHorn));}
['leftIndicatorBtn','rightIndicatorBtn'].forEach((id,i)=>{const b=el(id);if(b)b.addEventListener('click',()=>{playerIndicator=playerIndicator===(i===0?'left':'right')?null:(i===0?'left':'right');});});
function crashCheck(){for(const c of traffic){if(Math.abs(c.position.z-player.position.z)<4.1&&Math.abs(c.position.x-player.position.x)<2.35){endGame();return true;}}return false;}
function animate(now){requestAnimationFrame(animate);let dt=Math.min((now-last)/1000,.04);last=now;if(running&&!paused&&!crashed){const playerLights=player.userData.lights;if(playerLights){const flash=now<highBeamUntil;playerLights.headlights.forEach(l=>l.material.emissiveIntensity=flash?3.5:1.5);playerLights.turnSignals.forEach((l,i)=>l.material.emissiveIntensity=playerIndicator===(i===0?'left':'right')&&Math.floor(now/360)%2===0?2.8:0);}
 const accel=keys.w||keys.arrowup,brake=keys.s||keys.arrowdown;currentLevel=runStartLevel+Math.floor(distance/900);
 const levelMax=Math.min(125,(window.activeCarProfile?.top||120)/1.85+(currentLevel-1)*2.8); // real maximum speed rises each level
 velocity=THREE.MathUtils.clamp(velocity+(accel?29:brake?-52:-4)*dt,18,levelMax);boost=(keys[' ']||keys.nitro)&&nitro>0;if(boost){nitro=Math.max(0,nitro-28*dt)}else nitro=Math.min(100,nitro+5*dt);
 const dir=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0);steer=THREE.MathUtils.damp(steer,dir,sensitivity,dt);player.position.x=THREE.MathUtils.clamp(player.position.x+steer*10*dt,-9.5,9.5);player.rotation.z=THREE.MathUtils.damp(player.rotation.z,-steer*.12,8,dt);player.rotation.y=THREE.MathUtils.damp(player.rotation.y,-steer*.09,8,dt);
 const worldSpeed=velocity*(boost?1.55:1);const move=worldSpeed*dt;distance+=move*.8;score=Math.floor(distance*.7);
 const reachedLevel=runStartLevel+Math.floor(distance/900);
 if(reachedLevel>lastLevel){const completed=lastLevel;lastLevel=reachedLevel;currentLevel=reachedLevel;playLevel();updateCity(currentLevel);completePlayerLevel(completed);if(completed%10!==0){el('message').textContent='LEVEL '+completed+' · SPEED INCREASED';el('message').style.opacity='1';setTimeout(()=>el('message').style.opacity='0',1300);}}
 for(const c of traffic){
   c.position.z+=move;
   const ai=c.userData.ai, lamps=c.userData.indicators;
   // High-beam courtesy response: only a same-direction vehicle ahead may yield into a verified clear adjacent lane.
   if(now<highBeamUntil&&c.position.z<player.position.z&&c.position.z>player.position.z-34&&!ai.yielding){const lanes=[-8,-4,4,8].filter(v=>Math.abs(v-c.position.x)>3.5);const safeLane=lanes.find(v=>traffic.every(o=>o===c||Math.abs(o.position.z-c.position.z)>17||Math.abs(o.position.x-v)>2.8));if(safeLane!==undefined){ai.targetLane=safeLane;ai.changing=true;ai.yielding=true;ai.blink=0;ai.changeAt=now+5000;}}
   // Random lane-change decisions with a visible indicator lead-in.
   if(now>ai.changeAt&&!ai.changing){
     const choices=[-8,-4,4,8].filter(v=>v!==c.position.x);
     const candidate=choices[Math.floor(Math.random()*choices.length)];
     const safe=traffic.every(other=>other===c||Math.abs(other.position.z-c.position.z)>13||Math.abs(other.position.x-candidate)>3.1);
     if(safe&&Math.abs(candidate-c.position.x)<=4.2){ai.targetLane=candidate;ai.changing=true;ai.blink=0;}
     ai.changeAt=now+4200+Math.random()*5200;
   }
   if(ai.changing){
     ai.blink+=dt;
     const blinkOn=Math.floor(ai.blink*3.2)%2===0;
     const dir=ai.targetLane<c.position.x?'left':'right';
     lamps.left.emissiveIntensity=dir==='left'&&blinkOn?2.8:0;
     lamps.right.emissiveIntensity=dir==='right'&&blinkOn?2.8:0;
     c.position.x=THREE.MathUtils.damp(c.position.x,ai.targetLane,1.25,dt);
     if(Math.abs(c.position.x-ai.targetLane)<.18){c.position.x=ai.targetLane;ai.changing=false;lamps.left.emissiveIntensity=0;lamps.right.emissiveIntensity=0;}
   }else{lamps.left.emissiveIntensity=0;lamps.right.emissiveIntensity=0;}
   if(c.position.z>12){
     c.position.z=-420-Math.random()*180;c.position.x=[-8,-4,4,8][Math.floor(Math.random()*4)];
     ai.lane=c.position.x;ai.targetLane=c.position.x;ai.changing=false;ai.yielding=false;ai.changeAt=now+3000+Math.random()*5000;
   }
 }for(const p of palms){p.position.z+=move;if(p.position.z>18)p.position.z-=620;}for(const b of buildings){b.position.z+=move;if(b.position.z>30)b.position.z-=620;}if(crashCheck()){}updateHud();updateAudio();}
 camera.position.x=THREE.MathUtils.damp(camera.position.x,player.position.x*.38,3.5,dt);camera.position.y=THREE.MathUtils.damp(camera.position.y,7.1,3,dt);camera.lookAt(player.position.x*.22,1.1,-13);
 renderer.render(scene,camera);}
requestAnimationFrame(animate);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
setWeather('day');updateHud();


// Player account, progression rewards and garage (browser demo mode).
const ACCOUNT_KEY='mrr3d_demo_accounts_v1', SESSION_KEY='mrr3d_demo_session_v1';
const CARS=[
 {id:'starter',name:'Street Racer',level:1,price:0,icon:'🚙',style:'starter',top:120,accel:70,handling:75,colour:0x20b9d8,sound:{kind:'compact',base:55,mult:2.1},horn:[392,494]},
 {id:'m4style',name:'Track Sports Coupe',level:10,price:5000,icon:'🏎️',style:'sports',top:180,accel:82,handling:84,colour:0x1b65d8,sound:{kind:'sport',base:72,mult:2.8},horn:[440,554]},
 {id:'rosso',name:'Muscle V8',level:20,price:10000,icon:'🚘',style:'muscle',top:215,accel:94,handling:78,colour:0xc92331,sound:{kind:'muscle',base:42,mult:2.0},horn:[165,220]},
 {id:'bull',name:'Executive Luxury',level:30,price:15000,icon:'🚗',style:'luxury',top:225,accel:96,handling:80,colour:0xe2b52b,sound:{kind:'luxury',base:48,mult:1.65},horn:[350,440]},
 {id:'nine11',name:'Apex Racing GT',level:40,price:20000,icon:'🏁',style:'race',top:205,accel:88,handling:96,colour:0xe8e8e8,sound:{kind:'race',base:95,mult:3.2},horn:[520,660]},
 {id:'amg',name:'Trail SUV',level:50,price:25000,icon:'🚙',style:'suv',top:210,accel:91,handling:89,colour:0x252b35,sound:{kind:'suv',base:38,mult:1.8},horn:[260,330]},
 {id:'hyper',name:'Vortex Hypercar',level:60,price:30000,icon:'🏎️',style:'hyper',top:245,accel:98,handling:95,colour:0x8a42e8,sound:{kind:'hyper',base:88,mult:3.4},horn:[470,590]},
 {id:'electric',name:'Nova Electric',level:70,price:35000,icon:'⚡',style:'electric',top:235,accel:99,handling:92,colour:0x20d6c5,sound:{kind:'electric',base:110,mult:1.2},horn:[420,630]}
];
let activeAccount=null, pendingRewardCar=null, selectedGarageIndex=0, demoRegisterMode=false;
const byId=id=>document.getElementById(id);
function getAccounts(){try{return JSON.parse(localStorage.getItem(ACCOUNT_KEY)||'{}')}catch{return {}}}
function saveAccounts(a){localStorage.setItem(ACCOUNT_KEY,JSON.stringify(a))}
async function hashPassword(value){const bytes=new TextEncoder().encode(value);const digest=await crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function freshProfile(name,username){return {name,username,completed:0,coins:1500,score:0,distance:0,best:0,owned:['starter'],selected:'starter',seenUnlocks:[]}}
function currentAccount(){return activeAccount?getAccounts()[activeAccount]:null}
function updateAccount(patch){if(!activeAccount)return;const all=getAccounts();all[activeAccount]={...all[activeAccount],...patch};saveAccounts(all);renderPlayerChip()}
function renderPlayerChip(){const p=currentAccount();if(p)byId('playerChip').textContent=`${p.name} · ${p.coins.toLocaleString()} COINS`}
function setAuthMode(register){demoRegisterMode=register;byId('nameWrap').classList.toggle('hidden',!register);byId('confirmWrap').classList.toggle('hidden',!register);byId('showLogin').classList.toggle('active',!register);byId('showRegister').classList.toggle('active',register);byId('authSubmit').textContent=register?'CREATE ACCOUNT':'LOGIN & CONTINUE';byId('authError').textContent=''}
byId('showLogin').addEventListener('click',()=>setAuthMode(false));byId('showRegister').addEventListener('click',()=>setAuthMode(true));
byId('authForm').addEventListener('submit',async e=>{
 e.preventDefault();const username=byId('username').value.trim().toLowerCase(),password=byId('password').value;
 const all=getAccounts();let profile;
 if(demoRegisterMode){
  const name=byId('fullName').value.trim();
  if(!name){byId('authError').textContent='Enter your full name.';return}
  if(password.length<8){byId('authError').textContent='Use at least 8 characters for the password.';return}
  if(password!==byId('confirmPassword').value){byId('authError').textContent='Passwords do not match.';return}
  if(all[username]){byId('authError').textContent='That username is already registered.';return}
  profile={...freshProfile(name,username),passwordHash:await hashPassword(password)};all[username]=profile;saveAccounts(all);
 }else{
  if(!all[username]||all[username].passwordHash!==await hashPassword(password)){byId('authError').textContent='Incorrect username or password.';return}
  profile=all[username];
 }
 activeAccount=username;localStorage.setItem(SESSION_KEY,username);applyCarProfile(profile.selected||'starter');byId('authScreen').classList.add('hidden');byId('overlay').style.display='grid';renderPlayerChip();
});
function signOut(){activeAccount=null;localStorage.removeItem(SESSION_KEY);running=false;paused=false;byId('authScreen').classList.remove('hidden');byId('overlay').style.display='none';setAuthMode(false)}
function garageOpen(){if(!currentAccount())return;renderGarage();byId('garageModal').classList.remove('hidden')}
function renderGarage(){
 const p=currentAccount();if(!p)return;byId('garageBalance').textContent=`BALANCE: ${p.coins.toLocaleString()} COINS`;
 byId('garageList').innerHTML=CARS.map(c=>{const owned=p.owned.includes(c.id),eligible=p.completed>=c.level;const selected=p.selected===c.id;
 let action=owned?`<button class="primary" data-select="${c.id}">${selected?'SELECTED':'SELECT CAR'}</button>`:eligible?`<button class="primary" data-buy="${c.id}">BUY · ${c.price.toLocaleString()} COINS</button>`:`<button class="secondary" disabled>UNLOCK AT LEVEL ${c.level}</button>`;
 return `<article class="car-tile ${owned?'owned':eligible?'':'locked'}"><div class="car-icon">${c.icon}</div><h3>${c.name}</h3><p>Top speed ${c.top} km/h · Acceleration ${c.accel} · Handling ${c.handling}</p><small>${owned?'OWNED':eligible?'AVAILABLE':'LOCKED'}</small>${action}<button class="secondary" data-preview="${c.id}">PREVIEW ENGINE</button></article>`}).join('');
 byId('garageList').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>purchaseCar(b.dataset.buy));
 byId('garageList').querySelectorAll('[data-select]').forEach(b=>b.onclick=()=>selectCar(b.dataset.select));
 byId('garageList').querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>previewCar(b.dataset.preview));
}
function purchaseCar(id){const p=currentAccount(),c=CARS.find(x=>x.id===id);if(!p||!c||p.completed<c.level)return;if(p.coins<c.price){alert('INSUFFICIENT BALANCE — Complete more races to earn coins.');return}
 updateAccount({coins:p.coins-c.price,owned:[...new Set([...p.owned,id])]});selectCar(id);renderGarage()}
function selectCar(id){const p=currentAccount();if(!p||!p.owned.includes(id))return;updateAccount({selected:id});applyCarProfile(id);renderGarage()}
function previewCar(id){const c=CARS.find(x=>x.id===id);if(!c)return;initAudio();if(audioCtx?.state==='suspended')audioCtx.resume();tone(c.sound.base*5,.35,'sawtooth',.1);setTimeout(()=>tone(c.sound.base*7,.3,'sawtooth',.09),250)}
function applyCarProfile(id){const c=CARS.find(x=>x.id===id);if(!c)return;window.activeCarProfile=c;if(typeof player!=='undefined'){player.clear();const model=makeCar(c.colour,0xffc400,c.style||'sports');while(model.children.length)player.add(model.children[0]);player.userData.carColour=c.colour;player.userData.style=c.style;} }
byId('garageBtn').addEventListener('click',garageOpen);byId('closeGarage').addEventListener('click',()=>byId('garageModal').classList.add('hidden'));
byId('rewardContinue').addEventListener('click',()=>{byId('levelModal').classList.add('hidden');paused=false;running=true});
byId('rewardBuy').addEventListener('click',()=>{if(pendingRewardCar)purchaseCar(pendingRewardCar);byId('levelModal').classList.add('hidden');paused=false;running=true});
function completePlayerLevel(level){
 const p=currentAccount();if(!p)return;const reward=250+level*25;const nextCoins=p.coins+reward;
 updateAccount({completed:Math.max(p.completed,level),coins:nextCoins,score:Math.max(p.score,score),distance:p.distance+900,best:Math.max(p.best,velocity)});
 // Only milestone levels interrupt gameplay with a car offer.
 if(level%10!==0)return;
 const c=CARS.find(x=>x.level===level);pendingRewardCar=c?c.id:null;
 byId('levelTitle').textContent=`LEVEL ${level} COMPLETED`;
 byId('playerGreeting').textContent=`Congratulations, ${p.name}!`;
 byId('levelDetails').textContent=`You reached milestone ${level}. Score: ${score.toLocaleString()} · Race distance: ${Math.floor(distance)} m · Speed: ${Math.round(velocity*2.1)} km/h`;
 byId('coinBalance').textContent=`+${reward} coins earned · Balance: ${nextCoins.toLocaleString()} coins`;
 byId('carUnlockBox').classList.toggle('hidden',!c);
 byId('rewardBuy').classList.toggle('hidden',!c);byId('rewardContinue').textContent='CONTINUE WITHOUT BUYING';
 if(c){byId('rewardCarArt').textContent=c.icon;byId('rewardCarName').textContent=c.name;byId('rewardCarInfo').textContent=`Available at Level ${c.level} · ${c.price.toLocaleString()} coins · ${c.top} km/h advertised top speed`;byId('rewardBuy').textContent=`PURCHASE · ${c.price.toLocaleString()} COINS`;byId('rewardBuy').disabled=nextCoins<c.price;}
 byId('levelModal').classList.remove('hidden');paused=true;running=false;playLevel();
}
window.addEventListener('beforeunload',()=>{const p=currentAccount();if(p)updateAccount({score:Math.max(p.score,score),best:Math.max(p.best,velocity)})});
const remembered=localStorage.getItem(SESSION_KEY), accountsAtLoad=getAccounts();
if(remembered&&accountsAtLoad[remembered]){activeAccount=remembered;byId('authScreen').classList.add('hidden');byId('overlay').style.display='grid';renderPlayerChip();applyCarProfile(accountsAtLoad[remembered].selected||'starter');runStartLevel=(accountsAtLoad[remembered].completed||0)+1;currentLevel=runStartLevel;updateCity(currentLevel)}
else{byId('overlay').style.display='none';byId('authScreen').classList.remove('hidden')}
