(() => {
  "use strict";
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const $ = id => document.getElementById(id);
  const W = canvas.width, H = canvas.height;
  const state = {
    running:false, paused:false, over:false, level:1, score:0, best:0, highestLevel:1, records:{totalRaces:0, history:[]},
    distance:0, passed:0, progress:0, speed:0, targetSpeed:150,
    playerX:0, steer:0, traffic:[], spawnTimer:0, roadOffset:0,
    lastTime:0, levelDistance:2600, finishFlash:0
  };
  const keys = new Set();
  const lanes = [-0.62, 0, 0.62];
  const colors = ["#ff6b5f","#ffd166","#8d83ff","#53d6b5","#f28ac2","#e8edf4"];
  const SAVE_KEY = "miniRoadRacerSaveV2";
  function loadRecords(){
    try {
      const saved=JSON.parse(localStorage.getItem(SAVE_KEY)||"{}");
      state.best=Math.max(0,Number(saved.best)||0);
      state.highestLevel=Math.max(1,Number(saved.highestLevel)||1);
      state.records={totalRaces:Math.max(0,Number(saved.totalRaces)||0),history:Array.isArray(saved.history)?saved.history.slice(0,8):[]};
    } catch(_){ state.records={totalRaces:0,history:[]}; }
  }
  function saveRecords(){
    try { localStorage.setItem(SAVE_KEY,JSON.stringify({best:state.best,highestLevel:state.highestLevel,totalRaces:state.records.totalRaces,history:state.records.history})); } catch(_) {}
  }
  function updateHighestLevel(){
    if(state.level>state.highestLevel){state.highestLevel=state.level;saveRecords();}
  }
  function renderRecords(){
    $("best").textContent=state.best;$("highestLevel").textContent=state.highestLevel;
    $("totalRaces").textContent=state.records.totalRaces;$("recordLevel").textContent=state.highestLevel;$("recordBest").textContent=state.best;
    $("savedSummary").textContent=`Saved on this device · ${state.records.totalRaces} race(s) recorded · Highest level ${state.highestLevel}`;
    const list=$("raceHistory");list.innerHTML="";
    if(!state.records.history.length){const li=document.createElement("li");li.textContent="No races recorded yet.";list.appendChild(li);}
    else state.records.history.forEach(r=>{const li=document.createElement("li");li.textContent=`${r.result} · Level ${r.level} · Score ${r.score}`;list.appendChild(li);});
  }
  loadRecords();renderRecords();

  function roadBounds(y) {
    const t = y / H;
    const half = 95 + t * 275;
    const center = W / 2 + Math.sin(state.distance * 0.00022) * 22 * t;
    return { left:center-half, right:center+half, center, half };
  }
  function project(lane, y) {
    const b = roadBounds(y);
    return b.center + lane * b.half * 0.76;
  }
  function drawRoad() {
    const sky = ctx.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,"#7dc5d2"); sky.addColorStop(.48,"#d2dcae"); sky.addColorStop(1,"#5c9b65");
    ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);
    // Distant scenery and roadside grass
    ctx.fillStyle="#548b59"; ctx.fillRect(0,H*.42,W,H*.58);
    for(let i=0;i<18;i++){
      const y=(i*47 + state.roadOffset*.32)%H;
      const scale=.25+y/H*.9;
      const x=(i%2===0?45:W-45)+(Math.sin(i*8)*18);
      ctx.fillStyle=i%2?"#316c4c":"#39784d";
      ctx.beginPath(); ctx.arc(x,y,12*scale,0,Math.PI*2); ctx.fill();
      ctx.fillStyle="#6e9c55"; ctx.beginPath(); ctx.arc(x-3*scale,y-5*scale,8*scale,0,Math.PI*2); ctx.fill();
    }
    const top=roadBounds(0), bottom=roadBounds(H);
    ctx.fillStyle="#4b5058";
    ctx.beginPath(); ctx.moveTo(top.left,0);ctx.lineTo(top.right,0);ctx.lineTo(bottom.right,H);ctx.lineTo(bottom.left,H);ctx.closePath();ctx.fill();
    // Road edge rumble strips
    for(let y=-40;y<H+50;y+=42){
      const yy=((y+state.roadOffset*1.35)% (H+42));
      const b=roadBounds(yy);
      const bh=roadBounds(Math.min(H,yy+22));
      ctx.fillStyle=(Math.floor((y+state.roadOffset*1.35)/42)%2===0)?"#f4f4ed":"#d84c4c";
      ctx.beginPath();ctx.moveTo(b.left-7,yy);ctx.lineTo(b.left,yy);ctx.lineTo(bh.left,yy+22);ctx.lineTo(bh.left-7,yy+22);ctx.fill();
      ctx.beginPath();ctx.moveTo(b.right,yy);ctx.lineTo(b.right+7,yy);ctx.lineTo(bh.right+7,yy+22);ctx.lineTo(bh.right,yy+22);ctx.fill();
    }
    // Road surface
    ctx.fillStyle="#343b45";
    ctx.beginPath();ctx.moveTo(top.left,0);ctx.lineTo(top.right,0);ctx.lineTo(bottom.right,H);ctx.lineTo(bottom.left,H);ctx.closePath();ctx.fill();
    // Side edge lines
    ctx.strokeStyle="#f6f4e9";ctx.lineWidth=5;
    for(const side of [-1,1]){
      ctx.beginPath();
      for(let y=0;y<=H;y+=20){const b=roadBounds(y);ctx.lineTo(b.center+side*b.half,y);}
      ctx.stroke();
    }
    // Dashed lane markings
    ctx.strokeStyle="#f7f2d8";ctx.lineWidth=4;
    for(const lane of [-1/3,1/3]){
      for(let y=-70;y<H+70;y+=90){
        const yy=((y+state.roadOffset*1.8)%(H+90));
        const y2=Math.min(H,yy+42);
        ctx.beginPath();ctx.moveTo(project(lane,yy),yy);ctx.lineTo(project(lane,y2),y2);ctx.stroke();
      }
    }
    // Finish stripe at the end of each level (visible as progress nears completion)
    if(state.progress>.88){
      const alpha=Math.min(1,(state.progress-.88)/.12);
      ctx.globalAlpha=alpha;
      const y=70+(1-(state.progress-.88)/.12)*-50;
      const b=roadBounds(y);
      const squares=14, sw=(b.right-b.left)/squares, sh=13;
      for(let i=0;i<squares;i++){
        ctx.fillStyle=i%2?"#fff":"#171a20";
        ctx.fillRect(b.left+i*sw,y,sw,sh);
      }
      ctx.globalAlpha=1;
    }
  }
  function drawCar(x,y,w,h,color,isPlayer=false) {
    ctx.save();ctx.translate(x,y);
    // shadow
    ctx.fillStyle="#0006";ctx.beginPath();ctx.ellipse(2,h*.43,w*.62,h*.18,0,0,Math.PI*2);ctx.fill();
    // wheels
    ctx.fillStyle="#10151b";
    ctx.fillRect(-w*.58,-h*.27,w*.2,h*.34);ctx.fillRect(w*.38,-h*.27,w*.2,h*.34);
    ctx.fillRect(-w*.58,h*.12,w*.2,h*.34);ctx.fillRect(w*.38,h*.12,w*.2,h*.34);
    // body
    ctx.fillStyle=color;ctx.beginPath();
    ctx.moveTo(-w*.42,h*.42);ctx.lineTo(-w*.48,-h*.24);ctx.quadraticCurveTo(-w*.45,-h*.48,-w*.25,-h*.5);
    ctx.lineTo(w*.25,-h*.5);ctx.quadraticCurveTo(w*.45,-h*.48,w*.48,-h*.24);
    ctx.lineTo(w*.42,h*.42);ctx.quadraticCurveTo(0,h*.52,-w*.42,h*.42);ctx.fill();
    // windshield / roof
    ctx.fillStyle=isPlayer?"#9be9f4":"#b8d4e2";
    ctx.beginPath();ctx.moveTo(-w*.29,-h*.25);ctx.lineTo(-w*.21,-h*.43);ctx.lineTo(w*.21,-h*.43);ctx.lineTo(w*.29,-h*.25);ctx.lineTo(w*.31,h*.04);ctx.lineTo(-w*.31,h*.04);ctx.closePath();ctx.fill();
    ctx.fillStyle="#23384b";ctx.fillRect(-w*.29,h*.08,w*.58,h*.15);
    // lights
    ctx.fillStyle="#fff4b0";ctx.fillRect(-w*.36,-h*.45,w*.18,h*.06);ctx.fillRect(w*.18,-h*.45,w*.18,h*.06);
    ctx.fillStyle="#ff4c4c";ctx.fillRect(-w*.35,h*.34,w*.17,h*.06);ctx.fillRect(w*.18,h*.34,w*.17,h*.06);
    if(isPlayer){ctx.strokeStyle="#d8fbff";ctx.lineWidth=2;ctx.stroke();}
    ctx.restore();
  }
  function drawTraffic() {
    for(const car of state.traffic){
      const scale=.34+car.y/H*.75;
      const w=42*scale,h=76*scale;
      drawCar(project(car.lane,car.y)+car.offset,car.y,w,h,car.color,false);
    }
  }
  function drawPlayer() {
    const y=H-105, scale=1;
    drawCar(project(state.playerX, H)+0,y,54*scale,94*scale,"#27b9ed",true);
  }
  function draw() {
    ctx.clearRect(0,0,W,H);drawRoad();drawTraffic();drawPlayer();
    if(state.paused && state.running){
      ctx.fillStyle="#07101b99";ctx.fillRect(0,0,W,H);
      ctx.fillStyle="#fff";ctx.font="bold 42px Arial";ctx.textAlign="center";ctx.fillText("PAUSED",W/2,H/2);
    }
  }
  function spawnTraffic() {
    const lane=lanes[Math.floor(Math.random()*lanes.length)];
    const direction=Math.random();
    // Traffic appears ahead in the player's lane or an adjacent lane; cars travel toward the player.
    state.traffic.push({lane,y:-100,offset:(Math.random()-.5)*14,color:colors[Math.floor(Math.random()*colors.length)],speed:0.78+Math.random()*.48,kind:direction<.12?"fast":"normal"});
  }
  function overlaps(a,b) {
    return Math.abs(a.x-b.x)<(a.w+b.w)*.38 && Math.abs(a.y-b.y)<(a.h+b.h)*.38;
  }
  function update(dt) {
    if(!state.running||state.paused||state.over)return;
    const maxSpeed=150+(state.level-1)*28;
    const accelerating=keys.has("ArrowUp")||keys.has("w")||keys.has("W")||keys.has("accel");
    const braking=keys.has("ArrowDown")||keys.has("s")||keys.has("S")||keys.has("brake");
    const steerLeft=keys.has("ArrowLeft")||keys.has("a")||keys.has("A")||keys.has("left");
    const steerRight=keys.has("ArrowRight")||keys.has("d")||keys.has("D")||keys.has("right");
    state.targetSpeed=accelerating?maxSpeed:Math.max(65,maxSpeed*.68);
    if(braking)state.targetSpeed=45;
    state.speed+=(state.targetSpeed-state.speed)*Math.min(1,dt*2.2);
    const steering=(steerRight?1:0)-(steerLeft?1:0);
    state.playerX+=steering*dt*(1.35+state.speed/150*.55);
    // Player must remain within the road boundaries.
    if(state.playerX<-.79||state.playerX>.79){endGame(false,"You left the road! Stay between the white edge lines.");return;}
    const travel=state.speed*dt*.72;
    state.distance+=travel;state.score+=Math.floor(travel*.08);state.progress=Math.min(1,state.distance/state.levelDistance);
    state.roadOffset+=travel;
    state.spawnTimer-=dt;
    const spawnGap=Math.max(.42,1.05-(state.level-1)*.07);
    if(state.spawnTimer<=0){spawnTraffic();state.spawnTimer=spawnGap*(.7+Math.random()*.6);}
    const player={x:project(state.playerX,H),y:H-105,w:48,h:82};
    for(let i=state.traffic.length-1;i>=0;i--){
      const car=state.traffic[i];
      car.y+=(travel*car.speed+95*dt);
      const scale=.34+car.y/H*.75;
      const other={x:project(car.lane,car.y)+car.offset,y:car.y,w:42*scale,h:76*scale};
      if(overlaps(player,other)){endGame(false,"You collided with another car. Avoid traffic and try again.");return;}
      if(car.y>H+100){state.traffic.splice(i,1);state.passed++;state.score+=25;}
    }
    if(state.progress>=1){
      state.level++;updateHighestLevel();state.distance=0;state.progress=0;state.traffic=[];state.score+=250;state.speed=0;
      $("statusText").textContent="LEVEL "+state.level+" — FASTER!";
    }
    updateUI();
  }
  function updateUI(){
    $("level").textContent=state.level;$("score").textContent=state.score;$("best").textContent=state.best;$("highestLevel").textContent=state.highestLevel;
    $("speedValue").textContent=Math.round(state.speed);$("distance").textContent=Math.floor(state.distance)+" m";
    $("passed").textContent=state.passed;$("progressText").textContent=Math.round(state.progress*100)+"%";
    $("progressBar").style.width=(state.progress*100)+"%";
    if(state.running&&!state.paused)$("statusText").textContent="RACING";
  }
  function endGame(won,message){
    state.running=false;state.over=true;
    state.best=Math.max(state.best,state.score);
    state.records.totalRaces++;
    state.records.history.unshift({result:won?"Completed":"Crashed",level:state.level,score:state.score,at:new Date().toLocaleDateString()});
    state.records.history=state.records.history.slice(0,8);
    saveRecords();renderRecords();
    $("endEyebrow").textContent=won?"LEVEL COMPLETE":"RACE OVER";
    $("endTitle").textContent=won?"Great driving!":"Crashed!";
    $("endMessage").textContent=message+" Final score: "+state.score;
    $("endOverlay").classList.remove("hidden");$("pauseBtn").disabled=true;
    $("statusText").textContent="GAME OVER";updateUI();
  }
  function reset(){
    keys.clear();
    Object.assign(state,{running:true,paused:false,over:false,level:1,score:0,distance:0,passed:0,progress:0,speed:0,targetSpeed:150,playerX:0,traffic:[],spawnTimer:.6,roadOffset:0,lastTime:0});
    $("startOverlay").classList.add("hidden");$("endOverlay").classList.add("hidden");$("pauseBtn").disabled=false;$("pauseBtn").textContent="Pause game";
    updateUI();
    renderRecords();
  }
  function exitToMenu(){
    if(state.running && !state.over){
      const ok=window.confirm("Exit this race and return to the main menu? Your score and level will be saved in recent races.");
      if(!ok)return;
      state.best=Math.max(state.best,state.score);state.records.totalRaces++;
      state.records.history.unshift({result:"Exited",level:state.level,score:state.score,at:new Date().toLocaleDateString()});
      state.records.history=state.records.history.slice(0,8);saveRecords();
    }
    state.running=false;state.paused=false;state.over=false;keys.clear();
    $("endOverlay").classList.add("hidden");$("startOverlay").classList.remove("hidden");
    $("pauseBtn").disabled=true;$("pauseBtn").textContent="Pause game";
    $("statusText").textContent="READY";renderRecords();updateUI();
  }
  function frame(ts){
    const dt=state.lastTime?Math.min(.04,(ts-state.lastTime)/1000):0;
    state.lastTime=ts;update(dt);draw();requestAnimationFrame(frame);
  }
  function bindHold(id,key){
    const el=$(id);
    const down=e=>{e.preventDefault();keys.add(key);};
    const up=e=>{e.preventDefault();keys.delete(key);};
    el.addEventListener("pointerdown",down);el.addEventListener("pointerup",up);
    el.addEventListener("pointerleave",up);el.addEventListener("pointercancel",up);
  }
  bindHold("leftBtn","left");bindHold("rightBtn","right");bindHold("brakeBtn","brake");bindHold("accelerateBtn","accel");
  window.addEventListener("keydown",e=>{
    if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"," "].includes(e.key))e.preventDefault();
    keys.add(e.key);
    if((e.key==="p"||e.key==="P")&&state.running)togglePause();
  });
  window.addEventListener("keyup",e=>keys.delete(e.key));
  window.addEventListener("blur",()=>keys.clear());
  function togglePause(){
    if(!state.running)return;state.paused=!state.paused;
    $("pauseBtn").textContent=state.paused?"Resume game":"Pause game";
    $("statusText").textContent=state.paused?"PAUSED":"RACING";
  }
  $("startBtn").addEventListener("click",reset);$("restartBtn").addEventListener("click",reset);
  $("pauseBtn").addEventListener("click",togglePause);
  $("exitBtn").addEventListener("click",exitToMenu);
  $("clearRecordsBtn").addEventListener("click",()=>{
    if(!window.confirm("Delete all saved scores, highest level and race history? This cannot be undone."))return;
    state.best=0;state.highestLevel=1;state.records={totalRaces:0,history:[]};saveRecords();renderRecords();updateUI();
  });
  window.addEventListener("beforeunload",()=>{
    if(state.running&&!state.over){
      state.best=Math.max(state.best,state.score);state.records.totalRaces++;
      state.records.history.unshift({result:"Interrupted",level:state.level,score:state.score,at:new Date().toLocaleDateString()});
      state.records.history=state.records.history.slice(0,8);
    }
    saveRecords();
  });
  updateUI();draw();requestAnimationFrame(frame);
})();