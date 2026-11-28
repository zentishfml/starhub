const app=$('#app');let me=null;const safe=u=>/^https:\/\//.test(u||'')?u:'#';
async function loadMe(){try{me=await api('/me')}catch{me=null}
 $('#nav').innerHTML=`<a href="#creators">Creators</a><a href="#mission">Mission</a><a href="#/apply">Apply</a>`+(me?`<a href="#/dash">Dashboard</a><a href="#" id="lo">Log out</a>`:`<a href="#/login">Login</a>`)}
document.addEventListener('click',async e=>{if(e.target.id==='lo'){e.preventDefault();await send('/logout',{});location.hash='#/';route()}});
async function home(){
 const [st,fe]=await Promise.all([api('/stats'),api('/featured')]);
 app.innerHTML=`<header class="hero"><h1>STAR CREATORS</h1><p class="sub">A community built around creativity, talent and the stars.</p>
 <p class="intro">Star Creators is an invite-curated network of Gorilla Tag content creators. We spotlight rising talent, share resources and build a constellation of channels that grow together.</p>
 <div class="btns"><a class="btn gold" href="#/apply">Apply Now</a><a class="btn" href="#creators">Explore Creators</a><a class="btn ghost" href="#/${me?'dash':'login'}">${me?'Dashboard':'Login'}</a></div></header>
 <section id="creators"><h2>Featured Creators</h2><div class="grid">${fe.map(c=>`<div class="card cr">${c.avatar?`<img src="${esc(safe(c.avatar))}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<div class="av"></div>'}<h3>${esc(c.gtag)}</h3><p class="muted">${esc(c.ctype)}</p><p>${esc(c.bio||'Star Creators member')}</p><a href="${esc(safe(c.yt))}" rel="noopener nofollow" target="_blank">YouTube ↗</a></div>`).join('')||'<p class="muted" style="text-align:center">Our first creators are joining soon.</p>'}</div></section>
 <section id="mission"><h2>Our Mission</h2><div class="grid"><div class="card flat"><h3>Elevate</h3><p class="muted">Give talented creators the spotlight they deserve.</p></div><div class="card flat"><h3>Connect</h3><p class="muted">Build a supportive network that collaborates and grows together.</p></div><div class="card flat"><h3>Inspire</h3><p class="muted">Raise the standard of Gorilla Tag content, one video at a time.</p></div></div></section>
 <section><h2>Community Stats</h2><div class="grid"><div class="card stat"><b>${st.accepted}</b>Accepted creators</div><div class="card stat"><b>${st.total}</b>Applicants</div><div class="card stat"><b>${Number(st.subs).toLocaleString()}</b>Combined subscribers</div></div></section>`}
function authView(mode='in'){
 app.innerHTML=`<div class="card flat narrow"><div class="tabs"><a class="btn ${mode=='in'?'':'ghost'}" href="#/login">Log in</a><a class="btn ${mode=='up'?'':'ghost'}" href="#/signup">Sign up</a></div>
 <form id="f"><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Password<input name="password" type="password" required minlength="8" autocomplete="${mode=='in'?'current':'new'}-password"></label>
 <button class="btn">${mode=='in'?'Log in':'Create account'}</button><div id="m"></div></form><p class="muted" style="margin-top:12px"><a href="#/forgot">Forgot password?</a></p></div>`;
 $('#f').onsubmit=async e=>{e.preventDefault();try{await send(mode=='in'?'/login':'/signup',Object.fromEntries(new FormData(e.target)));await loadMe();location.hash='#/dash'}catch(x){show($('#m'),x.message,1)}}}
function forgot(){app.innerHTML=`<div class="card flat narrow"><h2>Reset password</h2><form id="f"><label>Email<input name="email" type="email" required></label><button class="btn">Send reset link</button><div id="m"></div></form></div>`;
 $('#f').onsubmit=async e=>{e.preventDefault();try{await send('/forgot',Object.fromEntries(new FormData(e.target)));show($('#m'),'If that email has an account, a reset link is on its way.')}catch(x){show($('#m'),x.message,1)}}}
function reset(){const t=location.hash.slice(7);app.innerHTML=`<div class="card flat narrow"><h2>Choose a new password</h2><form id="f"><label>New password<input name="password" type="password" minlength="8" required></label><button class="btn">Save</button><div id="m"></div></form></div>`;
 $('#f').onsubmit=async e=>{e.preventDefault();try{await send('/reset',{token:t,password:e.target.password.value});show($('#m'),'Password updated. You can log in now.')}catch(x){show($('#m'),x.message,1)}}}
function apply(){
 if(!me){app.innerHTML=`<div class="card flat narrow"><h2>Apply</h2><p>Create a free account or log in first, then submit your application.</p><div class="btns" style="margin-top:16px"><a class="btn" href="#/signup">Sign up</a><a class="btn ghost" href="#/login">Log in</a></div></div>`;return}
 if(me.app){app.innerHTML=`<div class="card flat narrow"><h2>Application received ✦</h2><p>Status: <span class="badge ${me.app.status}">${me.app.status}</span></p><p class="muted">Track it any time from your <a href="#/dash">dashboard</a>.</p></div>`;return}
 const L=(n,l,x='')=>`<label>${l}<${x.startsWith('t')?'textarea':'input'} name="${n}" required ${x.startsWith('t')?'minlength="20" maxlength="1500"':x}></${x.startsWith('t')?'textarea':'input'}></label>`;
 app.innerHTML=`<div class="card flat narrow" style="max-width:720px"><h2>Apply to Star Creators</h2><form id="f">${L('gtag','Gorilla Tag username','maxlength=30')}${L('discord','Discord username','maxlength=40')}${L('yt','YouTube channel link','type=url placeholder=https://youtube.com/@you')}
 ${L('subs','Subscriber count','type=number min=0')}<label>Content type<select name="ctype"><option>Gameplay / Montages</option><option>Tutorials / Guides</option><option>Comedy / Skits</option><option>Maps / Mods</option><option>Livestreams</option><option>Other</option></select></label>
 ${L('why','Why do you want to join?','t')}${L('stand','What makes you stand out?','t')}<label>Example videos (links, one per line)<textarea name="videos" maxlength="800"></textarea></label><label>Additional information<textarea name="extra" maxlength="1000"></textarea></label>
 <button class="btn gold">Submit application</button><div id="m"></div></form></div>`;
 $('#f').onsubmit=async e=>{e.preventDefault();try{await send('/apply',Object.fromEntries(new FormData(e.target)));await loadMe();apply()}catch(x){show($('#m'),x.message,1)}}}
async function dash(){
 if(!me){location.hash='#/login';return}
 const a=me.app;
 app.innerHTML=`<section><h2>Creator Dashboard</h2><div class="grid"><div class="card flat"><h3>Application</h3><p>${a?`<span class="badge ${a.status}">${a.status}</span> <span class="muted">${esc(a.gtag)}</span>`:'<span class="muted">Not submitted.</span> <a href="#/apply">Apply now</a>'}</p></div>
 <div class="card flat"><h3>Profile</h3><form id="p"><label>Display name<input name="gname" maxlength="40" value="${esc(me.gname)}"></label><label>Discord<input name="discord" maxlength="40" value="${esc(me.discord)}"></label><label>Avatar image URL (https)<input name="avatar" type="url" value="${esc(me.avatar)}"></label><label>Bio<textarea name="bio" maxlength="300">${esc(me.bio)}</textarea></label><button class="btn sm">Save</button><div id="pm"></div></form></div></div>
 <div class="card flat" style="margin-top:20px"><h3>Files</h3><p class="muted">${a?.status=='accepted'?'Upload files for the team and download shared resources.':'Accepted creators can upload. Shared resources appear here.'}</p><div id="fl"></div></div></section>`;
 $('#p').onsubmit=async e=>{e.preventDefault();try{await send('/me',Object.fromEntries(new FormData(e.target)),'PUT');show($('#pm'),'Saved');await loadMe()}catch(x){show($('#pm'),x.message,1)}};
 filesPanel($('#fl'),{upload:a?.status=='accepted'})}
async function route(){const h=location.hash;scrollTo(0,0);
 try{if(h.startsWith('#reset='))reset();else if(h=='#/login')authView('in');else if(h=='#/signup')authView('up');else if(h=='#/forgot')forgot();else if(h=='#/apply')apply();else if(h=='#/dash')await dash();
 else{await home();if(h=='#creators'||h=='#mission')document.getElementById(h.slice(1))?.scrollIntoView()}}catch(x){show(app,x.message,1)}}
addEventListener('hashchange',route);loadMe().then(route);
