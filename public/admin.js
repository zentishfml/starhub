const app=$('#app');let me=null,shown=null;
function loginView(){app.innerHTML=`<div class="card flat narrow"><h2>Admin Access</h2><form id="f"><label>Access key<input name="key" required autocomplete="off" placeholder="Enter your access key"></label><button class="btn">Enter</button><div id="m"></div></form></div>`;
 $('#f').onsubmit=async e=>{e.preventDefault();try{await send('/admin/login',{...Object.fromEntries(new FormData(e.target)),device:devId()});start()}catch(x){show($('#m'),x.message,1)}}}
async function board(){
 const owner=me.role==='owner';
 const [apps,cr,admins]=await Promise.all([api('/admin/apps'),api('/admin/creators'),owner?api('/owner/admins'):[]]);
 app.innerHTML=(shown?`<div class="card flat keybox"><h3>Access key for ${esc(shown.name)}</h3><p class="muted">Copy it and send it to them now. It will not be shown again.</p><p class="big wrap">${esc(shown.key)}</p><button class="btn sm" data-copy="${esc(shown.key)}">Copy</button> <button class="btn sm ghost" id="dismiss">Done</button></div>`:'')+
 `<section><h2>Creators</h2><div class="card flat"><div class="row"><input id="cname" maxlength="30" placeholder="New creator name"><button class="btn sm" id="addc">Create creator + key</button></div>
 ${cr.map(c=>`<div class="arow"><b class="wrap">${esc(c.username)} ${c.locked?'<span class="badge pending">device locked</span>':''}</b><span>${c.locked?`<button class="btn sm ghost" data-rd="${c.id}">Reset device</button> `:''}<button class="btn sm" data-rk="${c.id}">New key</button> <button class="btn sm ghost" data-dc="${c.id}">Delete</button></span></div>`).join('')||'<p class="muted">No creators yet. Accept an application or create one above.</p>'}</div></section>
 <section><h2>Applications (${apps.length})</h2><div class="card flat">${apps.map(a=>`<div class="arow"><div class="wrap"><b>${esc(a.gtag)}</b> <span class="badge ${a.status}">${a.status}</span><br><span class="muted">${esc(a.discord)} · ${Number(a.subs).toLocaleString()} subs · ${esc(a.ctype)}</span>
 <details><summary>Details</summary><p class="wrap"><a href="${/^https:\/\//.test(a.yt)?esc(a.yt):'#'}" rel="noopener nofollow" target="_blank">${esc(a.yt)}</a></p><p class="wrap"><b>Why:</b> ${esc(a.why)}</p><p class="wrap"><b>Stands out:</b> ${esc(a.stand)}</p><p class="wrap"><b>Videos:</b> ${esc(a.videos)}</p><p class="wrap"><b>Extra:</b> ${esc(a.extra)}</p></details></div>
 <span><button class="btn sm" data-s="accepted" data-id="${a.id}">Accept</button> <button class="btn sm ghost" data-s="declined" data-id="${a.id}">Decline</button></span></div>`).join('')||'<p class="muted">No applications yet.</p>'}</div></section>
 <section><h2>Files</h2><div class="card flat" id="fl"></div></section>`+
 (owner?`<section><h2>Admin Keys</h2><div class="card flat"><div class="row"><input id="an" maxlength="30" placeholder="New admin name"><button class="btn sm" id="adda">Create admin + key</button></div>
 ${admins.map(a=>`<div class="arow"><b>${esc(a.username||'admin')} <span class="muted">${a.role}</span> ${a.locked&&a.role==='admin'?'<span class="badge pending">device locked</span>':''}</b><span>${a.role==='admin'?`${a.locked?`<button class="btn sm ghost" data-rda="${a.id}">Reset device</button> `:''}<button class="btn sm" data-pk="${a.id}">New key</button> <button class="btn sm ghost" data-da="${a.id}">Delete</button>`:''}</span></div>`).join('')}</div></section>`:'');
 app.onclick=async e=>{const t=e.target,d=t.dataset;
  try{
   if(d.rd&&confirm('Let this creator use their key on a new device?')){await send('/admin/creators/'+d.rd+'/reset-device',{});return board()}
   if(d.rda&&confirm('Let this admin use their key on a new device?')){await send('/owner/admins/'+d.rda+'/reset-device',{});return board()}
   if(t.id==='dismiss'){shown=null;return board()}
   if(d.copy){navigator.clipboard.writeText(d.copy);t.textContent='Copied';return}
   if(d.s){const r=await send('/admin/apps/'+d.id,{status:d.s},'PUT');if(r.key)shown={name:r.name,key:r.key};return board()}
   if(t.id==='addc'){const r=await send('/admin/creators',{name:$('#cname').value});shown=r;return board()}
   if(d.rk&&confirm('Make a new key? The old key stops working.')){shown=await send('/admin/creators/'+d.rk+'/key',{});return board()}
   if(d.dc&&confirm('Delete this creator?')){await api('/admin/creators/'+d.dc,{method:'DELETE'});return board()}
   if(t.id==='adda'){shown=await send('/owner/admins',{name:$('#an').value});return board()}
   if(d.pk&&confirm('Make a new key? The old key stops working.')){shown=await send('/owner/admins/'+d.pk+'/key',{});return board()}
   if(d.da&&confirm('Delete this admin?')){await api('/owner/admins/'+d.da,{method:'DELETE'});return board()}
  }catch(x){alert(x.message)}};
 filesPanel($('#fl'),{upload:true})}
async function start(){try{me=await api('/me')}catch{me=null}
 if(me&&(me.role==='admin'||me.role==='owner')){$('#lo').hidden=false;$('#lo').onclick=async e=>{e.preventDefault();await send('/logout',{});location.reload()};board()}else loginView()}
start();
