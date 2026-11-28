const app=$('#app');
function loginView(){app.innerHTML=`<div class="card flat narrow"><h2>Admin Login</h2><form id="f"><label>Email<input name="email" type="email" required></label><label>Password<input name="password" type="password" required></label><button class="btn">Enter</button><div id="m"></div></form></div>`;
 $('#f').onsubmit=async e=>{e.preventDefault();try{await send('/admin/login',Object.fromEntries(new FormData(e.target)));start()}catch(x){show($('#m'),x.message,1)}}}
async function board(){
 const apps=await api('/admin/apps');
 app.innerHTML=`<section><h2>Applications (${apps.length})</h2><div class="card flat">${apps.map(a=>`<div class="arow"><div class="wrap"><b>${esc(a.gtag)}</b> <span class="badge ${a.status}">${a.status}</span><br><span class="muted">${esc(a.email)} · ${esc(a.discord)} · ${Number(a.subs).toLocaleString()} subs · ${esc(a.ctype)}</span>
 <details><summary>Details</summary><p class="wrap"><a href="${/^https:\/\//.test(a.yt)?esc(a.yt):'#'}" rel="noopener nofollow" target="_blank">${esc(a.yt)}</a></p><p class="wrap"><b>Why:</b> ${esc(a.why)}</p><p class="wrap"><b>Stands out:</b> ${esc(a.stand)}</p><p class="wrap"><b>Videos:</b> ${esc(a.videos)}</p><p class="wrap"><b>Extra:</b> ${esc(a.extra)}</p></details></div>
 <span><button class="btn sm" data-s="accepted" data-id="${a.id}">Accept</button> <button class="btn sm ghost" data-s="declined" data-id="${a.id}">Decline</button> <button class="btn sm ghost" data-s="pending" data-id="${a.id}">Reset</button></span></div>`).join('')||'<p class="muted">No applications yet.</p>'}</div></section>
 <section><h2>Files</h2><div class="card flat" id="fl"></div></section>`;
 app.onclick=async e=>{const s=e.target.dataset.s;if(s){await send('/admin/apps/'+e.target.dataset.id,{status:s},'PUT');board()}};
 filesPanel($('#fl'),{upload:true,admin:true})}
async function start(){let me=null;try{me=await api('/me')}catch{}
 if(me?.role==='admin'){$('#lo').hidden=false;$('#lo').onclick=async e=>{e.preventDefault();await send('/logout',{});location.reload()};board()}else loginView()}
start();
