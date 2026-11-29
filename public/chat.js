(()=>{const root=document.createElement('div');root.id='chat';root.className='hide';
root.innerHTML='<div id="chatw" class="hide"><div class="ch"><span>Star Support</span><button class="btn sm ghost" id="chatx">×</button></div><div id="chatm"></div><p class="note">AI assistant. It can make mistakes and can\'t give out keys.</p><form id="chatf"><input id="chati" maxlength="500" placeholder="Ask a question..." autocomplete="off"><button class="btn sm">Send</button></form></div><button class="btn" id="chatb">💬 Support</button>';
document.body.append(root);
const $$=s=>root.querySelector(s);let hist=[],busy=false;
function add(role,text){const d=document.createElement('div');d.className='m '+(role==='user'?'u':'a');d.textContent=text;$$('#chatm').append(d);$$('#chatm').scrollTop=1e9;return d}
add('assistant',"Hi! I'm the Star Creators support bot. Ask me about applying, how the group works, or anything on the site.");
$$('#chatb').onclick=()=>$$('#chatw').classList.toggle('hide');
$$('#chatx').onclick=()=>$$('#chatw').classList.add('hide');
$$('#chatf').onsubmit=async e=>{e.preventDefault();if(busy)return;const i=$$('#chati'),t=i.value.trim();if(!t)return;
 i.value='';add('user',t);hist.push({role:'user',content:t});busy=true;const w=add('assistant','...');
 try{const r=await send('/support',{messages:hist.slice(-8)});w.textContent=r.reply;hist.push({role:'assistant',content:r.reply})}catch(x){w.textContent=x.message}
 busy=false};
addEventListener('me',e=>root.classList.toggle('hide',!!e.detail));
})();
