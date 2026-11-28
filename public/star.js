(()=>{const c=document.getElementById('stars'),x=c.getContext('2d');let w,h,S=[],sh=[],on=true;
const mob=innerWidth<700;
function size(){w=c.width=innerWidth;h=c.height=innerHeight;S=Array.from({length:mob?60:130},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.4+.3,p:Math.random()*6,s:Math.random()*.02+.005,c:['#fff','#9ad7ff','#c4a8ff','#ffe29a'][Math.random()*4|0]}))}
size();addEventListener('resize',size);document.addEventListener('visibilitychange',()=>{on=!document.hidden;if(on)draw()});
if(matchMedia('(prefers-reduced-motion:reduce)').matches)on=false;
function draw(){if(!on)return;x.clearRect(0,0,w,h);
 for(const s of S){s.p+=s.s;x.globalAlpha=.45+.55*Math.abs(Math.sin(s.p));x.fillStyle=s.c;x.beginPath();x.arc(s.x,s.y,s.r,0,6.3);x.fill()}
 if(Math.random()<.006&&sh.length<2)sh.push({x:Math.random()*w,y:Math.random()*h*.4,l:0});
 sh=sh.filter(m=>{m.x+=9;m.y+=4.5;m.l++;const g=x.createLinearGradient(m.x,m.y,m.x-90,m.y-45);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(56,189,248,0)');
  x.globalAlpha=1;x.strokeStyle=g;x.lineWidth=1.6;x.beginPath();x.moveTo(m.x,m.y);x.lineTo(m.x-90,m.y-45);x.stroke();return m.l<80});
 requestAnimationFrame(draw)}
draw()})();
