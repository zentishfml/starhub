const app=$('#app');let me=null;const safe=u=>/^https:\/\//.test(u||'')?u:'#';
async function loadMe(){try{me=await api('/me')}catch{me=null}
 $('#nav').innerHTML=`<a href="#creators">Creators</a><a href="#mission">Mission</a><a href="#/apply">Apply</a><a href="#/credits">Credits</a>`+(me?(me.role!=='creator'?'<a href="/admin/login">Admin</a>':'')+`<a href="#/dash">Dashboard</a><a href="#" id="lo">Log out</a>`:'');dispatchEvent(new CustomEvent('me',{detail:me}))}
document.addEventListener('click',async e=>{if(e.target.id==='lo'){e.preventDefault();await send('/logout',{});me=null;await loadMe();location.hash='#/';route()}});
async function home(){
 const [st,fe]=await Promise.all([api('/stats'),api('/featured')]);
 app.innerHTML=`<header class="hero"><h1>STAR CREATORS</h1><p class="sub">A community built around creativity, talent and the stars.</p>
 <p class="intro">Star Creators is an invite-curated network of Gorilla Tag content creators. We spotlight rising talent, share resources and build a community of channels that grow together.</p>
 <div class="btns"><a class="btn" href="#/apply">Apply Now</a><a class="btn ghost" href="#creators">Explore Creators</a>${me?'<a class="btn ghost" href="#/dash">Dashboard</a>':''}</div></header>
 <section id="creators"><h2>Featured Creators</h2><div class="grid">${fe.map(c=>`<div class="card cr">${c.avatar?`<img src="${esc(safe(c.avatar))}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<div class="av"></div>'}<h3>${esc(c.gtag)}</h3><p class="muted">${esc(c.ctype)}</p><p>${esc(c.bio||'Star Creators member')}</p><a href="${esc(safe(c.yt))}" rel="noopener nofollow" target="_blank">YouTube ↗</a></div>`).join('')||'<p class="muted center">Our first creators are joining soon.</p>'}</div></section>
 <section id="mission"><h2>Our Mission</h2><div class="grid"><div class="card flat"><h3>Elevate</h3><p class="muted">Give talented creators the spotlight they deserve.</p></div><div class="card flat"><h3>Connect</h3><p class="muted">Build a supportive network that collaborates and grows together.</p></div><div class="card flat"><h3>Inspire</h3><p class="muted">Raise the standard of Gorilla Tag content, one video at a time.</p></div></div></section>
 <section><h2>Community Stats</h2><div class="grid"><div class="card stat"><b>${st.accepted}</b>Accepted creators</div><div class="card stat"><b>${st.total}</b>Applicants</div><div class="card stat"><b>${Number(st.subs).toLocaleString()}</b>Combined subscribers</div></div></section>`}
async function credits(){const list=await api('/credits');
 app.innerHTML=`<section><h2>Credits</h2><p class="muted center">The people behind Star Creators.</p><div class="grid">${list.map(c=>`<div class="card cr"><h3>${esc(c.name)}</h3><p class="muted">${esc(c.role)}</p>${c.link?`<a href="${esc(safe(c.link))}" rel="noopener noreferrer nofollow" target="_blank">Visit ↗</a>`:''}</div>`).join('')||'<p class="muted center">Credits coming soon.</p>'}</div></section>`}
function loginView(){mountDoor(app,{endpoint:'/login',onSuccess:async()=>{await loadMe();location.hash='#/dash'}})}
function apply(){
 const L=(n,l,x='')=>`<label>${l}<${x.startsWith('t')?'textarea':'input'} name="${n}" required ${x.startsWith('t')?'minlength="20" maxlength="1500"':x}></${x.startsWith('t')?'textarea':'input'}></label>`;
 app.innerHTML=`<div class="card flat narrow w"><h2>Apply to Star Creators</h2><form id="f"><input class="hp" name="website" tabindex="-1" autocomplete="off">${L('gtag','Gorilla Tag username','maxlength=30')}${L('discord','Discord username (we contact you here)','maxlength=40')}${L('yt','YouTube channel link','type=url placeholder=https://youtube.com/@you')}
 ${L('subs','Subscriber count','type=number min=0')}<label>Content type<select name="ctype"><option>Gameplay / Montages</option><option>Tutorials / Guides</option><option>Comedy / Skits</option><option>Maps / Mods</option><option>Livestreams</option><option>Other</option></select></label>
 ${L('why','Why do you want to join?','t')}${L('stand','What makes you stand out?','t')}<label>Example videos (links, one per line)<textarea name="videos" maxlength="800"></textarea></label><label>Additional information<textarea name="extra" maxlength="1000"></textarea></label>
 <button class="btn">Submit application</button><div id="m"></div></form></div>`;
 $('#f').onsubmit=async e=>{e.preventDefault();try{await send('/apply',Object.fromEntries(new FormData(e.target)));app.innerHTML=`<div class="card flat narrow"><h2>Application received ✦</h2><p class="center">Thank you! An admin will review it and contact you on Discord.</p></div>`}catch(x){show($('#m'),x.message,1)}}}
async function dash(){
 if(!me){location.hash='#/login';return}
 app.innerHTML=`<section><h2>Creator Dashboard</h2><div class="grid"><div class="card flat"><h3>Profile</h3><form id="p"><label>Display name<input name="gname" maxlength="40" value="${esc(me.gname)}"></label><label>Discord<input name="discord" maxlength="40" value="${esc(me.discord)}"></label><label>Avatar image URL (https)<input name="avatar" type="url" value="${esc(me.avatar)}"></label><label>Bio<textarea name="bio" maxlength="300">${esc(me.bio)}</textarea></label><button class="btn sm">Save</button><div id="pm"></div></form></div>
 <div class="card flat"><h3>Files from the team</h3><p class="muted">Download resources shared by the admins.</p><div id="files"></div></div></div></section>`;
 $('#p').onsubmit=async e=>{e.preventDefault();try{await send('/me',Object.fromEntries(new FormData(e.target)),'PUT');show($('#pm'),'Saved')}catch(x){show($('#pm'),x.message,1)}};
 filesPanel($('#files'),{upload:false})}
async function route(){const h=location.hash;scrollTo(0,0);
 try{if(h=='#/login')loginView();else if(h=='#/apply')apply();else if(h=='#/credits')await credits();else if(h=='#/dash')await dash();
 else{await home();if(h=='#creators'||h=='#mission')document.getElementById(h.slice(1))?.scrollIntoView()}}catch(x){show(app,x.message,1)}}
addEventListener('hashchange',route);loadMe().then(route);
