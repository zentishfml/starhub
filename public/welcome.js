(()=>{if(!('speechSynthesis' in window))return;
let done=false;try{done=localStorage.getItem('sc_welcomed')==='1'}catch{}
if(done)return;
const hint=document.createElement('div');hint.className='hint';hint.textContent='🔊 Tap anywhere to hear the welcome';document.body.append(hint);
const FEM=/(female|zira|aria|jenny|samantha|karen|moira|tessa|serena|susan|hazel|libby|sonia|emma|natasha|victoria|allison|ava|joanna|salli|kendra|ivy|fiona)/i;
function pick(){const vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
 return vs.find(v=>/natural|neural|online/i.test(v.name)&&FEM.test(v.name))||vs.find(v=>FEM.test(v.name))||vs[0]}
function go(){if(done)return;
 const u=new SpeechSynthesisUtterance('Hey there... welcome, new user. Welcome to Star Creators.');u.pitch=1.05;u.rate=0.88;u.volume=1;
 const v=pick();if(v){u.voice=v;u.lang=v.lang}
 u.onstart=()=>{done=true;hint.remove();try{localStorage.setItem('sc_welcomed','1')}catch{}};
 speechSynthesis.cancel();speechSynthesis.speak(u)}
function say(){if(done)return;if(speechSynthesis.getVoices().length)return go();
 const t=setTimeout(go,600);speechSynthesis.onvoiceschanged=()=>{clearTimeout(t);go()}}
say();['click','touchstart','keydown'].forEach(e=>addEventListener(e,say,{once:true}));
})();
