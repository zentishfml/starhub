// ID-card + door scanner login. Drag the card onto the reader; the reader flashes green and says ACCESS UNLOCKED.
(()=>{
const AC=window.AudioContext||window.webkitAudioContext;let ac=null,custom=null;
const ctx=()=>{if(!AC)return null;ac=ac||new AC();if(ac.state==='suspended')ac.resume();return ac};
function tone(f,t,d,type,g,f2){const c=ctx();if(!c)return;const o=c.createOscillator(),v=c.createGain(),n=c.currentTime+t;
 o.type=type||'sine';o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);
 v.gain.setValueAtTime(.0001,n);v.gain.exponentialRampToValueAtTime(g||.15,n+.01);v.gain.exponentialRampToValueAtTime(.0001,n+d);
 o.connect(v);v.connect(c.destination);o.start(n);o.stop(n+d+.05)}
const sfx={
 write(){[520,780,1040].forEach((f,i)=>tone(f,i*.07,.12,'square',.05))},
 scan(){for(let i=0;i<9;i++)tone(900+i*70,i*.15,.07,'square',.04);tone(260,0,1.4,'sawtooth',.03,1100)},
 ok(){[659.25,880,1318.5,1760].forEach((f,i)=>{tone(f,i*.09,.9,'sine',.12);tone(f*2,i*.09,.5,'triangle',.03)})},
 deny(){tone(180,0,.25,'sawtooth',.12);tone(140,.22,.4,'sawtooth',.12)}};
// Want your own licensed sound? Put it at public/sounds/unlock.mp3 and it plays instead of the built-in chime.
async function playOk(){
 if(custom===null){try{const r=await fetch('/sounds/unlock.mp3',{method:'HEAD'});custom=r.ok&&/audio|mpeg|ogg|wav/.test(r.headers.get('content-type')||'')}catch{custom=false}}
 if(custom){try{await new Audio('/sounds/unlock.mp3').play();return}catch{}}
 sfx.ok()}
const wait=ms=>new Promise(r=>setTimeout(r,ms)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

window.mountDoor=function(root,opt){
 const S=760,H=470,CW=250,CH=158,R={x:462,y:140,w:132,h:170},HOME={x:20,y:262};
 root.innerHTML=`<section class="scene"><h2>Creator Access</h2><p class="muted center">1. Write your key onto the ID card. 2. Drag the card to the door scanner.</p>
 <div class="stagewrap" id="sw"><div class="stage" id="st">
  <div class="door"><div class="inside" id="ins"></div><div class="leaf" id="leaf"><div class="pnl a"></div><div class="pnl b"></div><div class="lever"></div>
   <div class="reader" id="rd"><div class="led" id="led"></div><div class="rtxt" id="rt">LOCKED</div><div class="rzone"><span>SCAN HERE</span></div></div></div></div>
  <div class="cardmenu" id="cm"><h3>CARD WRITER</h3><form id="cf"><input id="ck" autocomplete="off" maxlength="40" placeholder="Paste or type your key"><button class="btn sm">WRITE KEY TO CARD</button></form></div>
  <div class="idcard" id="cd"><div class="cl">STAR CREATORS</div><div class="cs">CREATOR ID</div><div class="chip"></div><div class="cstar"></div><div class="ckey" id="cky">NO DATA</div><div class="cst" id="cst">NOT PROGRAMMED</div><div class="beam"></div></div>
 </div></div><div id="m"></div><p class="center"><button class="btn sm ghost hide" id="scanbtn">Can't drag? Scan the card</button></p></section>`;
 const g=id=>root.querySelector('#'+id),sw=g('sw'),st=g('st'),cd=g('cd'),rd=g('rd'),led=g('led'),rt=g('rt'),leaf=g('leaf'),ins=g('ins'),cm=g('cm'),ck=g('ck'),cky=g('cky'),cst=g('cst'),sb=g('scanbtn'),msg=g('m');
 let sc=1,key=null,busy=false,drag=null,pos={...HOME};
 const fit=()=>{if(!document.body.contains(root)){removeEventListener('resize',fit);return}sc=Math.min(1,sw.clientWidth/S);st.style.transform='scale('+sc+')';sw.style.height=(H*sc)+'px'};
 fit();addEventListener('resize',fit);
 const setPos=()=>{cd.style.left=pos.x+'px';cd.style.top=pos.y+'px'};setPos();
 const state=(s,text)=>{rd.className='reader '+s;led.className='led '+s;rt.textContent=text};
 const overlap=()=>{const ix=Math.max(0,Math.min(pos.x+CW,R.x+R.w)-Math.max(pos.x,R.x)),iy=Math.max(0,Math.min(pos.y+CH,R.y+R.h)-Math.max(pos.y,R.y));return ix*iy/(R.w*R.h)};
 state('idle','LOCKED');
 g('cf').onsubmit=e=>{e.preventDefault();const k=ck.value.trim();
  if(k.length<8){show(msg,'That key looks too short.',1);return}
  key=k;ck.value='';msg.innerHTML='';cky.textContent='•••• •••• •••• ••••';cst.textContent='PROGRAMMED';cd.classList.add('armed');cm.classList.add('hide');sb.classList.remove('hide');
  sfx.write();show(msg,'Card programmed. Drag it onto the scanner on the door.')};
 cd.addEventListener('pointerdown',e=>{if(busy)return;
  if(!key){show(msg,'Write your key onto the card first (use the Card Writer).',1);cd.classList.add('shake');setTimeout(()=>cd.classList.remove('shake'),450);return}
  e.preventDefault();cd.setPointerCapture(e.pointerId);cd.classList.remove('snap');drag={sx:e.clientX,sy:e.clientY,ox:pos.x,oy:pos.y};cd.classList.add('drag')});
 cd.addEventListener('pointermove',e=>{if(!drag)return;
  pos.x=clamp(drag.ox+(e.clientX-drag.sx)/sc,0,S-CW);pos.y=clamp(drag.oy+(e.clientY-drag.sy)/sc,0,H-CH);setPos();rd.classList.toggle('near',overlap()>.3)});
 const end=()=>{if(!drag)return;drag=null;cd.classList.remove('drag');rd.classList.remove('near');if(overlap()>.3)scan()};
 cd.addEventListener('pointerup',end);cd.addEventListener('pointercancel',end);
 sb.onclick=()=>{if(key&&!busy)scan()};
 function snap(){cd.classList.add('snap');pos.x=R.x+R.w/2-CW/2+14;pos.y=R.y+R.h/2-CH/2;setPos()}
 function reset(){key=null;busy=false;cd.classList.remove('armed','scanning','snap');pos={...HOME};setPos();cky.textContent='NO DATA';cst.textContent='NOT PROGRAMMED';cm.classList.remove('hide');sb.classList.add('hide');state('idle','LOCKED')}
 async function scan(){
  busy=true;msg.innerHTML='';snap();state('scan','SCANNING...');cd.classList.add('scanning');sfx.scan();
  const t0=Date.now();let ok=false,err='';
  try{await send(opt.endpoint||'/login',{key,device:devId()});ok=true}catch(x){err=x.message}
  await wait(Math.max(0,1600-(Date.now()-t0)));cd.classList.remove('scanning');
  if(ok){state('ok','ACCESS UNLOCKED');cst.textContent='ACCESS GRANTED';playOk();await wait(500);leaf.classList.add('open');ins.classList.add('on');await wait(1700);await opt.onSuccess()}
  else{state('bad','ACCESS DENIED');sfx.deny();show(msg,err,1);await wait(1500);reset()}}
};
})();
