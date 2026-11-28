(()=>{if(!('speechSynthesis' in window))return;
let done=false;try{done=localStorage.getItem('sc_welcomed')==='1'}catch{}
if(done)return;
const hint=document.createElement('div');hint.className='hint';hint.textContent='🔊 Tap anywhere to hear the welcome';document.body.append(hint);
function say(){if(done)return;
 const u=new SpeechSynthesisUtterance('Welcome, new user. Welcome to Star Creators.');u.pitch=0.1;u.rate=0.8;u.volume=1;
 const v=speechSynthesis.getVoices().find(v=>/^en/i.test(v.lang));if(v)u.voice=v;
 u.onstart=()=>{done=true;hint.remove();try{localStorage.setItem('sc_welcomed','1')}catch{}};
 speechSynthesis.cancel();speechSynthesis.speak(u)}
say();['click','touchstart','keydown'].forEach(e=>addEventListener(e,say,{once:true}));
})();
