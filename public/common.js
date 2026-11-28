const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const api=async(u,o={})=>{const fd=o.body instanceof FormData;const r=await fetch('/api'+u,{credentials:'same-origin',...o,headers:{'X-Requested-With':'fetch',...(o.body&&!fd?{'Content-Type':'application/json'}:{})}});
 let d=null;try{d=await r.json()}catch{}if(!r.ok)throw new Error(d?.error||'Something went wrong');return d};
const send=(u,b,m='POST')=>api(u,{method:m,body:JSON.stringify(b)});
const show=(el,t,err)=>{el.innerHTML=`<div class="msg ${err?'err':''}">${esc(t)}</div>`};
async function filesPanel(el,{upload,admin}){
 const list=await api('/files');
 el.innerHTML=(upload?`<form class="row" id="up"><input type="file" name="file" required>${admin?'<label class="row"><input type="checkbox" name="shared" value="1" style="width:auto"> Share with all creators</label>':''}<button class="btn sm">Upload</button></form><p class="muted" id="upm">Max 5 MB per file.</p>`:'')+
 (list.map(f=>`<div class="file"><div><b>${esc(f.name)}</b><span class="muted">${Math.max(1,Math.round(f.size/1024))} KB · ${esc(f.owner)}${f.shared?' · shared':''}</span></div><span><a class="btn sm" href="/api/files/${f.id}">Download</a> ${f.can_delete?`<button class="btn sm ghost" data-del="${f.id}">Delete</button>`:''}</span></div>`).join('')||'<p class="muted">No files yet.</p>');
 const f=el.querySelector('#up');
 if(f)f.onsubmit=async e=>{e.preventDefault();const m=el.querySelector('#upm');m.textContent='Uploading…';
  try{const fd=new FormData(f);if(!fd.get('shared'))fd.delete('shared');await api('/files',{method:'POST',body:fd});filesPanel(el,{upload,admin})}catch(x){m.textContent=x.message}};
 el.onclick=async e=>{const id=e.target.dataset.del;if(id&&confirm('Delete this file?')){await api('/files/'+id,{method:'DELETE'});filesPanel(el,{upload,admin})}};
}
