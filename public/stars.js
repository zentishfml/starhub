(()=>{
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
// star cursor + sparkle trail
const cur=document.getElementById('cur');
if(fine&&cur){document.body.classList.add('cc');let tx=-50,ty=-50,x=tx,y=ty,last=0;
 addEventListener('mousemove',e=>{tx=e.clientX;ty=e.clientY;cur.classList.add('on');const n=performance.now();
  if(!reduce&&n-last>50){last=n;const s=document.createElement('b');s.className='sp';s.style.left=tx+'px';s.style.top=ty+'px';document.body.append(s);setTimeout(()=>s.remove(),700)}});
 document.addEventListener('mouseleave',()=>cur.classList.remove('on'));
 document.addEventListener('mousedown',()=>cur.classList.add('dn'));document.addEventListener('mouseup',()=>cur.classList.remove('dn'));
 (function loop(){x+=(tx-x)*.4;y+=(ty-y)*.4;cur.style.transform='translate('+x+'px,'+y+'px)';requestAnimationFrame(loop)})()}
// shooting stars across the top
const c=document.getElementById('top');
if(c&&!reduce){const g=c.getContext('2d');let w,S=[],nx=0;
 const size=()=>{w=c.width=innerWidth;c.height=260};size();addEventListener('resize',size);
 (function draw(t){g.clearRect(0,0,w,260);
  if(t>nx&&S.length<4){S.push({x:w*.15+Math.random()*w*.85,y:Math.random()*50,vx:-(6+Math.random()*5),vy:2.5+Math.random()*2.5,l:0,m:60+Math.random()*30,len:90+Math.random()*80});nx=t+700+Math.random()*1800}
  S=S.filter(s=>{s.x+=s.vx;s.y+=s.vy;s.l++;const a=Math.sin(Math.PI*s.l/s.m),an=Math.atan2(s.vy,s.vx),tx=s.x-Math.cos(an)*s.len,ty=s.y-Math.sin(an)*s.len;
   const gr=g.createLinearGradient(s.x,s.y,tx,ty);gr.addColorStop(0,'rgba(255,248,200,'+a+')');gr.addColorStop(1,'rgba(255,210,63,0)');
   g.strokeStyle=gr;g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(s.x,s.y);g.lineTo(tx,ty);g.stroke();
   g.fillStyle='rgba(255,255,255,'+a+')';g.beginPath();g.arc(s.x,s.y,2,0,6.3);g.fill();return s.l<s.m&&s.x>-200});
  requestAnimationFrame(draw)})(0)}
// a star floating around the page
const f=document.getElementById('fl');
if(f){if(reduce)f.style.transform='translate(80vw,30vh)';else(function loop(t){const s=t/1000,
 x=(.5+.38*Math.sin(s*.23)+.08*Math.sin(s*.9))*innerWidth,y=(.5+.32*Math.sin(s*.31+1.3)+.06*Math.cos(s*.7))*innerHeight;
 f.style.transform='translate('+x+'px,'+y+'px) rotate('+(s*20)+'deg)';requestAnimationFrame(loop)})(0)}
})();
