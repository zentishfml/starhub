const express=require('express'),helmet=require('helmet'),compression=require('compression'),session=require('express-session'),
PgStore=require('connect-pg-simple')(session),{Pool}=require('pg'),bcrypt=require('bcryptjs'),crypto=require('crypto'),multer=require('multer'),rl=require('express-rate-limit');
const prod=process.env.NODE_ENV==='production';
const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:prod?{rejectUnauthorized:false}:false});
const q=(t,p)=>pool.query(t,p);
const app=express();app.set('trust proxy',1);
app.use(compression());
app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'self'"],scriptSrc:["'self'"],styleSrc:["'self'","https://fonts.googleapis.com"],fontSrc:["https://fonts.gstatic.com"],imgSrc:["'self'","data:","https:"],connectSrc:["'self'"],frameAncestors:["'none'"],objectSrc:["'none'"]}}}));
app.use(express.json({limit:'50kb'}));
if(!process.env.SESSION_SECRET&&prod)throw new Error('SESSION_SECRET required');
app.use(session({store:new PgStore({pool,createTableIfMissing:true}),secret:process.env.SESSION_SECRET||'dev-only',resave:false,saveUninitialized:false,name:'sc.sid',
 cookie:{httpOnly:true,secure:prod,sameSite:'lax',maxAge:7*864e5}}));
app.use(express.static('public',{maxAge:'7d',etag:true}));
app.get('/healthz',(r,s)=>s.send('ok'));
// CSRF defence: state-changing calls must come from our own fetch() code
app.use('/api',(r,s,n)=>r.method==='GET'||r.get('x-requested-with')==='fetch'?n():s.status(403).json({error:'Bad request'}));
const ah=f=>(a,b,n)=>f(a,b,n).catch(e=>{console.error(e);b.status(500).json({error:'Server error'})});
const need=(a,b,n)=>a.session.uid?n():b.status(401).json({error:'Please log in'});
const needAdmin=ah(async(a,b,n)=>{if(!a.session.uid)return b.status(401).json({error:'Admin login required'});
 const r=await q('select role from users where id=$1',[a.session.uid]);r.rows[0]?.role==='admin'?n():b.status(403).json({error:'Forbidden'})});
const lim=(m,max)=>rl({windowMs:m*6e4,max,standardHeaders:true,legacyHeaders:false,message:{error:'Too many attempts, try again later'}});
const auth=lim(15,15),slow=lim(60,5);
const str=(v,max)=>String(v??'').trim().slice(0,max);
const login=(a,uid)=>new Promise((ok,no)=>a.session.regenerate(e=>{if(e)return no(e);a.session.uid=uid;ok()}));
const DUMMY=bcrypt.hashSync('x',10);
async function check(email,pw,admin){
 const r=await q('select id,hash,role from users where email=$1',[str(email,200).toLowerCase()]);const u=r.rows[0];
 const ok=await bcrypt.compare(String(pw||''),u?u.hash:DUMMY);
 return ok&&u&&(!admin||u.role==='admin')?u:null}
app.post('/api/signup',auth,ah(async(a,b)=>{
 const email=str(a.body.email,200).toLowerCase(),pw=String(a.body.password||'');
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return b.status(400).json({error:'Enter a valid email'});
 if(pw.length<8||pw.length>100)return b.status(400).json({error:'Password must be 8-100 characters'});
 try{const r=await q('insert into users(email,hash) values($1,$2) returning id',[email,await bcrypt.hash(pw,11)]);await login(a,r.rows[0].id);b.json({ok:1})}
 catch(e){if(e.code==='23505')return b.status(400).json({error:'An account with that email already exists'});throw e}}));
app.post('/api/login',auth,ah(async(a,b)=>{const u=await check(a.body.email,a.body.password);
 if(!u)return b.status(401).json({error:'Incorrect email or password'});await login(a,u.id);b.json({ok:1})}));
app.post('/api/admin/login',auth,ah(async(a,b)=>{const u=await check(a.body.email,a.body.password,true);
 if(!u)return b.status(401).json({error:'Invalid admin credentials'});await login(a,u.id);b.json({ok:1})}));
app.post('/api/logout',(a,b)=>a.session.destroy(()=>{b.clearCookie('sc.sid');b.json({ok:1})}));
app.get('/api/me',ah(async(a,b)=>{if(!a.session.uid)return b.json(null);
 const u=(await q('select id,email,role,gname,discord,bio,avatar from users where id=$1',[a.session.uid])).rows[0];
 if(!u)return b.json(null);u.app=(await q('select status,gtag,created from apps where user_id=$1',[u.id])).rows[0]||null;b.json(u)}));
app.put('/api/me',need,ah(async(a,b)=>{const d=a.body,av=str(d.avatar,300);
 await q('update users set gname=$1,discord=$2,bio=$3,avatar=$4 where id=$5',[str(d.gname,40),str(d.discord,40),str(d.bio,300),/^https:\/\//.test(av)?av:'',a.session.uid]);b.json({ok:1})}));
// password reset
app.post('/api/forgot',auth,ah(async(a,b)=>{
 const u=(await q('select id,email from users where email=$1',[str(a.body.email,200).toLowerCase()])).rows[0];
 if(u){const t=crypto.randomBytes(32).toString('hex');
  await q('delete from resets where user_id=$1',[u.id]);
  await q("insert into resets values($1,$2,now()+interval '1 hour')",[crypto.createHash('sha256').update(t).digest('hex'),u.id]);
  const link=(process.env.BASE_URL||'http://localhost:3000')+'/#reset='+t;
  if(process.env.SMTP_URL){try{await require('nodemailer').createTransport(process.env.SMTP_URL).sendMail({from:process.env.MAIL_FROM||'Star Creators <no-reply@example.com>',to:u.email,subject:'Reset your Star Creators password',text:'Reset link (valid 1 hour): '+link})}catch(e){console.error('mail failed',e.message)}}
  else console.log('PASSWORD RESET LINK for',u.email,link)}
 b.json({ok:1})}));
app.post('/api/reset',auth,ah(async(a,b)=>{const pw=String(a.body.password||'');
 if(pw.length<8)return b.status(400).json({error:'Password must be at least 8 characters'});
 const r=await q('delete from resets where token=$1 and expires>now() returning user_id',[crypto.createHash('sha256').update(str(a.body.token,100)).digest('hex')]);
 if(!r.rows[0])return b.status(400).json({error:'Reset link is invalid or expired'});
 await q('update users set hash=$1 where id=$2',[await bcrypt.hash(pw,11),r.rows[0].user_id]);b.json({ok:1})}));
// applications
const yt=v=>/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(v);
app.post('/api/apply',need,slow,ah(async(a,b)=>{const d=a.body,f={gtag:str(d.gtag,30),discord:str(d.discord,40),yt:str(d.yt,200),ctype:str(d.ctype,60),
 why:str(d.why,1500),stand:str(d.stand,1500),videos:str(d.videos,800),extra:str(d.extra,1000)},subs=parseInt(d.subs,10);
 if(!f.gtag||!f.discord||!f.ctype||f.why.length<20||f.stand.length<20||!(subs>=0))return b.status(400).json({error:'Please complete all required fields (answers need at least 20 characters)'});
 if(!yt(f.yt))return b.status(400).json({error:'Enter a valid https YouTube channel link'});
 try{await q('insert into apps(user_id,gtag,discord,yt,subs,ctype,why,stand,videos,extra) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',[a.session.uid,f.gtag,f.discord,f.yt,subs,f.ctype,f.why,f.stand,f.videos,f.extra]);b.json({ok:1})}
 catch(e){if(e.code==='23505')return b.status(409).json({error:'You (or this username/channel) already submitted an application'});throw e}}));
app.get('/api/stats',ah(async(a,b)=>{const r=(await q(`select count(*)::int total,count(*) filter(where status='accepted')::int accepted,coalesce(sum(subs) filter(where status='accepted'),0)::bigint subs from apps`)).rows[0];b.json({...r,subs:Number(r.subs)})}));
app.get('/api/featured',ah(async(a,b)=>b.json((await q(`select a.gtag,a.yt,a.ctype,u.bio,u.avatar from apps a join users u on u.id=a.user_id where a.status='accepted' order by a.subs desc limit 12`)).rows)));
app.get('/api/admin/apps',needAdmin,ah(async(a,b)=>b.json((await q('select a.*,u.email from apps a join users u on u.id=a.user_id order by a.id desc limit 500')).rows)));
app.put('/api/admin/apps/:id',needAdmin,ah(async(a,b)=>{if(!['pending','accepted','declined'].includes(a.body.status))return b.status(400).json({error:'Bad status'});
 await q('update apps set status=$1 where id=$2',[a.body.status,parseInt(a.params.id,10)]);b.json({ok:1})}));
// files (stored in Postgres so they survive Render's ephemeral disk)
const up=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1048576,files:1}}).single('file');
app.post('/api/files',need,(a,b,n)=>up(a,b,e=>e?b.status(400).json({error:e.code==='LIMIT_FILE_SIZE'?'File too large (max 5 MB)':'Upload failed'}):n()),ah(async(a,b)=>{
 const me=(await q(`select u.role,exists(select 1 from apps where user_id=u.id and status='accepted') ok,(select count(*) from files where user_id=u.id)::int n from users u where id=$1`,[a.session.uid])).rows[0];
 const admin=me.role==='admin';
 if(!admin&&!me.ok)return b.status(403).json({error:'Only accepted creators can upload'});
 if(!admin&&me.n>=25)return b.status(400).json({error:'File limit reached (25)'});
 if(!a.file)return b.status(400).json({error:'No file'});
 await q('insert into files(user_id,name,mime,size,data,shared) values($1,$2,$3,$4,$5,$6)',[a.session.uid,str(a.file.originalname,120),'application/octet-stream',a.file.size,a.file.buffer,admin&&a.body.shared==='1']);b.json({ok:1})}));
app.get('/api/files',need,ah(async(a,b)=>{const admin=(await q('select role from users where id=$1',[a.session.uid])).rows[0]?.role==='admin';
 const r=admin?await q('select f.id,f.name,f.size,f.shared,u.email owner,true can_delete from files f join users u on u.id=f.user_id order by f.id desc limit 200')
 :await q(`select f.id,f.name,f.size,f.shared,coalesce(nullif(u.gname,''),'Creator') owner,f.user_id=$1 can_delete from files f join users u on u.id=f.user_id where f.user_id=$1 or f.shared order by f.id desc limit 200`,[a.session.uid]);b.json(r.rows)}));
app.get('/api/files/:id',need,ah(async(a,b)=>{const admin=(await q('select role from users where id=$1',[a.session.uid])).rows[0]?.role==='admin';
 const f=(await q('select * from files where id=$1',[parseInt(a.params.id,10)])).rows[0];
 if(!f||!(admin||f.user_id===a.session.uid||f.shared))return b.status(404).json({error:'Not found'});
 b.set({'Content-Type':'application/octet-stream','Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(f.name),'Content-Length':f.size,'Cache-Control':'private, no-store'});b.send(f.data)}));
app.delete('/api/files/:id',need,ah(async(a,b)=>{const admin=(await q('select role from users where id=$1',[a.session.uid])).rows[0]?.role==='admin';
 await q('delete from files where id=$1 and ($2 or user_id=$3)',[parseInt(a.params.id,10),admin,a.session.uid]);b.json({ok:1})}));
app.get('/admin/login',(a,b)=>b.sendFile(__dirname+'/public/admin.html'));
app.get('/admin',(a,b)=>b.sendFile(__dirname+'/public/admin.html'));
(async()=>{
 await q(`create table if not exists users(id serial primary key,email text unique not null,hash text not null,role text not null default 'creator',gname text default '',discord text default '',bio text default '',avatar text default '',created timestamptz default now());
 create table if not exists apps(id serial primary key,user_id int unique references users(id) on delete cascade,gtag text not null,discord text,yt text not null,subs bigint,ctype text,why text,stand text,videos text,extra text,status text not null default 'pending',created timestamptz default now());
 create unique index if not exists apps_gtag on apps(lower(gtag));create unique index if not exists apps_yt on apps(lower(yt));
 create table if not exists files(id serial primary key,user_id int references users(id) on delete cascade,name text,mime text,size int,data bytea,shared boolean default false,created timestamptz default now());
 create table if not exists resets(token text primary key,user_id int references users(id) on delete cascade,expires timestamptz)`);
 if(process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD){const h=await bcrypt.hash(process.env.ADMIN_PASSWORD,11);
  await q(`insert into users(email,hash,role) values($1,$2,'admin') on conflict(email) do update set hash=$2,role='admin'`,[process.env.ADMIN_EMAIL.toLowerCase(),h])}
 app.listen(process.env.PORT||3000,()=>console.log('Star Creators running'));
})().catch(e=>{console.error(e);process.exit(1)});
