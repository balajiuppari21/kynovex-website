const fs=require("fs"),path=require("path"),crypto=require("crypto");
try{for(const l of fs.readFileSync(path.join(__dirname,".env"),"utf8").split(/\r?\n/)){const m=l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);if(m&&!(m[1] in process.env))process.env[m[1]]=m[2].replace(/^["']|["']$/g,"")}}catch{}
const express=require("express"),multer=require("multer"),db=require("./db"),S=require("./schema"),{uid,slug}=require("./util"),{pages,layout,pub,verifyForm,verifyPage,certificateHtml}=require("./render"),QRCode=require("qrcode");
const app=express(),PORT=process.env.PORT||3000,USER=process.env.ADMIN_USER||"admin",PASS=process.env.ADMIN_PASSWORD||"admin123";
const SECRET=process.env.SESSION_SECRET||crypto.createHash("sha256").update("kx"+PASS+db.DIR).digest("hex");
if(!process.env.ADMIN_PASSWORD)console.warn("WARNING: set ADMIN_PASSWORD in .env (using default admin / admin123)");
app.set("trust proxy",1);app.disable("x-powered-by");
app.use((q,r,n)=>{r.set({"X-Content-Type-Options":"nosniff","X-Frame-Options":"SAMEORIGIN","Referrer-Policy":"strict-origin-when-cross-origin"});n()});
app.use(express.json({limit:"5mb"}));
const PG=db.usePg,EXT={"image/png":".png","image/jpeg":".jpg","image/webp":".webp","image/gif":".gif"};
if(!PG)app.use("/uploads",express.static(path.join(db.DIR,"uploads"),{maxAge:"30d"}));
else app.get("/uploads/:n",async(q,r)=>{try{const x=await db.pg().query("SELECT mime,data FROM kx_files WHERE name=$1",[q.params.n]);if(!x.rows[0])return r.status(404).end();r.set("Cache-Control","public,max-age=2592000").type(x.rows[0].mime).send(x.rows[0].data)}catch{r.status(500).end()}});
app.use(express.static(path.join(__dirname,"public"),{maxAge:"1h"}));
// ---- auth
const sign=p=>p+"."+crypto.createHmac("sha256",SECRET).update(p).digest("hex");
const cookie=q=>Object.fromEntries((q.headers.cookie||"").split(/;\s*/).map(c=>c.split("=")));
const authed=q=>{const t=cookie(q).kx;if(!t)return false;const[p,s]=t.split(".");return !!s&&sign(p)===t&&+p>Date.now()};
const eq=(a,b)=>{const h=x=>crypto.createHash("sha256").update(String(x)).digest();return crypto.timingSafeEqual(h(a),h(b))};
const tries=new Map();
app.post("/api/login",(q,r)=>{const t=tries.get(q.ip)||{n:0,t:Date.now()};if(Date.now()-t.t>9e5){t.n=0;t.t=Date.now()}if(t.n>=8)return r.status(429).json({error:"Too many attempts. Try later."});
 const ok=eq(q.body.username,USER)&eq(q.body.password,PASS);if(!ok){t.n++;tries.set(q.ip,t);return r.status(401).json({error:"Invalid username or password"})}
 r.set("Set-Cookie",`kx=${sign(String(Date.now()+12*36e5))}; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200${q.secure?"; Secure":""}`);r.json({ok:1})});
app.post("/api/logout",(q,r)=>{r.set("Set-Cookie","kx=; Path=/; Max-Age=0");r.json({ok:1})});
// ---- public contact form
const hits=new Map();
app.post("/api/contact",(q,r)=>{const b=q.body||{};if(b.website)return r.json({ok:1});const n=(hits.get(q.ip)||0)+1;hits.set(q.ip,n);setTimeout(()=>hits.delete(q.ip),36e5).unref();if(n>10)return r.status(429).json({error:"Too many messages"});
 if(!b.name||!/^\S+@\S+\.\S+$/.test(b.email||"")||!b.message)return r.status(400).json({error:"Please fill name, valid email and message"});
 db.get().messages.unshift({id:uid(),name:String(b.name).slice(0,120),email:String(b.email).slice(0,160),subject:String(b.subject||"").slice(0,200),message:String(b.message).slice(0,3000),date:new Date().toISOString().slice(0,16).replace("T"," ")});db.save();r.json({ok:1})});
// ---- admin API
const adm=express.Router();adm.use((q,r,n)=>authed(q)?n():r.status(401).json({error:"Login required"}));
const up=multer({storage:PG?multer.memoryStorage():multer.diskStorage({destination:path.join(db.DIR,"uploads"),filename:(q,f,cb)=>cb(null,uid()+EXT[f.mimetype])}),limits:{fileSize:5e6},fileFilter:(q,f,cb)=>cb(null,/^image\/(png|jpeg|webp|gif)$/.test(f.mimetype))});
adm.post("/upload",up.single("file"),async(q,r)=>{if(!q.file)return r.status(400).json({error:"Only PNG, JPG, WEBP or GIF up to 5MB"});if(!PG)return r.json({url:"/uploads/"+q.file.filename});
 try{const n=uid()+EXT[q.file.mimetype];await db.pg().query("INSERT INTO kx_files(name,mime,data) VALUES($1,$2,$3)",[n,q.file.mimetype,q.file.buffer]);r.json({url:"/uploads/"+n})}catch(e){console.error(e);r.status(500).json({error:"Upload failed"})}});
adm.get("/backup",(q,r)=>{r.set("Content-Disposition",`attachment; filename="kynovex-backup-${new Date().toISOString().slice(0,10)}.json"`);r.type("json").send(JSON.stringify(db.get(),null,1))});
adm.post("/restore",(q,r)=>{const b=q.body,d=db.get();if(!b||typeof b!=="object"||!b.home||!Array.isArray(b.services)||!Array.isArray(b.courses))return r.status(400).json({error:"Not a valid Kynovex backup"});for(const k of Object.keys(d))delete d[k];Object.assign(d,b);db.save();r.json({ok:1})});
adm.get("/schema",(q,r)=>r.json(Object.fromEntries(Object.entries(S).map(([k,v])=>[k,{label:v.label,single:!!v.single,readonly:!!v.readonly,title:v.title,fields:v.fields}]))));
const clean=(col,b)=>{const o={};for(const f of S[col].fields){let v=b[f.name];if(v===undefined)continue;
 if(f.type==="bool")v=!!v;else if(f.type==="number")v=Number(v)||0;else if(f.type==="lines")v=(Array.isArray(v)?v:[]).slice(0,100).map(x=>String(x).slice(0,500));
 else if(f.type==="pairs")v=(Array.isArray(v)?v:[]).slice(0,100).map(x=>Object.fromEntries(f.keys.map(k=>[k,String(x?.[k]??"").slice(0,3000)])));
 else{v=String(v).slice(0,f.type==="textarea"?20000:600);if(f.type==="image"&&v&&!v.startsWith("/uploads/"))v=""}o[f.name]=v}return o};
const col=(q,r,n)=>S[q.params.col]?n():r.status(404).json({error:"Unknown"});
adm.get("/:col",col,(q,r)=>r.json(db.get()[q.params.col]));
adm.put("/:col",col,(q,r)=>{const c=q.params.col;if(!S[c].single)return r.status(400).json({error:"n/a"});Object.assign(db.get()[c],clean(c,q.body));db.save();r.json(db.get()[c])});
adm.post("/:col",col,(q,r)=>{const c=q.params.col,L=db.get()[c];if(S[c].single||S[c].readonly)return r.status(400).json({error:"n/a"});const o={id:uid(),published:true,order:L.reduce((m,x)=>Math.max(m,x.order||0),0)+1,...clean(c,q.body)};
 if(S[c].fields.some(f=>f.name==="slug")){let b=slug(o.slug||o.title),s=b,i=2;while(L.some(x=>x.slug===s))s=b+"-"+i++;o.slug=s}if(c==="certificates"){const gen=()=>`KYX-${new Date().getFullYear()}-${Array.from({length:6},()=>"ABCDEFGHJKMNPQRSTUVWXYZ23456789"[crypto.randomInt(31)]).join("")}`;let id=String(o.cert_id||"").toUpperCase().replace(/[^A-Z0-9-]/g,"")||gen();while(L.some(x=>x.cert_id===id))id=gen();o.cert_id=id;if(!o.issued_date)o.issued_date=new Date().toISOString().slice(0,10)}
 L.push(o);db.save();r.json(o)});
adm.put("/:col/:id",col,(q,r)=>{const L=db.get()[q.params.col],o=Array.isArray(L)&&L.find(x=>x.id===q.params.id);if(!o)return r.status(404).json({error:"Not found"});const c=clean(q.params.col,q.body);if("slug"in c)c.slug=slug(c.slug||o.title);
 if("cert_id"in c){c.cert_id=String(c.cert_id).toUpperCase().replace(/[^A-Z0-9-]/g,"")||o.cert_id;if(L.some(x=>x!==o&&x.cert_id===c.cert_id))return r.status(400).json({error:"That certificate ID already exists"})}Object.assign(o,c);db.save();r.json(o)});
adm.delete("/:col/:id",col,(q,r)=>{const c=q.params.col,L=db.get()[c];if(!Array.isArray(L))return r.status(400).end();const i=L.findIndex(x=>x.id===q.params.id);if(i<0)return r.status(404).end();L.splice(i,1);db.save();r.json({ok:1})});
app.use("/api/admin",adm);
app.use("/admin-dashboard",(q,r,n)=>{r.set("X-Robots-Tag","noindex");n()},express.static(path.join(__dirname,"admin")));
// ---- public pages (server-side rendered)
const send=(r,p)=>p?r.send(layout(p)):null;
const R=(p,f)=>app.get(p,(q,r,n)=>{const x=f(q);x?r.send(layout({...x,path:q.path})):n()});
R("/",()=>pages.home());R("/about",()=>pages.about());R("/services",()=>pages.services());R("/academy",()=>pages.academy());R("/courses",()=>pages.courses());R("/courses/:slug",q=>pages.course(q.params.slug));
R("/internships",()=>pages.internships());R("/projects",()=>pages.projects());R("/blog",()=>pages.blog());R("/blog/:slug",q=>pages.post(q.params.slug));R("/contact",q=>pages.contact(q.query));
R("/privacy-policy",()=>pages.legal("privacy-policy"));R("/terms-and-conditions",()=>pages.legal("terms-and-conditions"));
const base=q=>(process.env.SITE_URL||`${q.protocol}://${q.get("host")}`).replace(/\/$/,"");
const findCert=id=>db.get().certificates.find(c=>c.cert_id===String(id).toUpperCase());
const vh=new Map(),vlim=(q,r,n)=>{const t=Date.now(),a=(vh.get(q.ip)||[]).filter(x=>t-x<6e4);a.push(t);vh.set(q.ip,a);a.length>60?r.status(429).send("Too many requests. Please wait a minute."):n()};
app.get("/verify",vlim,(q,r)=>q.query.id?r.redirect("/verify/"+encodeURIComponent(String(q.query.id).trim().slice(0,40))):r.send(layout({...verifyForm(),path:"/verify"})));
app.get("/verify/:id",vlim,(q,r)=>r.send(layout({...verifyPage(findCert(q.params.id),q.params.id),path:"/verify"})));
app.get("/certificate/:id",vlim,async(q,r)=>{const c=findCert(q.params.id);if(!c||c.published===false)return r.redirect("/verify/"+encodeURIComponent(q.params.id));
 const qr=await QRCode.toString(base(q)+"/verify/"+c.cert_id,{type:"svg",margin:0,color:{dark:"#0a1030",light:"#ffffff"}});r.send(certificateHtml(c,qr,db.get().site,base(q)))});
app.get("/robots.txt",(q,r)=>r.type("text").send(`User-agent: *\nDisallow: /admin-dashboard\nSitemap: ${(process.env.SITE_URL||"")}/sitemap.xml\n`));
app.get("/sitemap.xml",(q,r)=>{const d=db.get(),u=["/","/about","/services","/academy","/courses","/internships","/projects","/blog","/contact",...pub(d.courses).map(c=>"/courses/"+c.slug),...pub(d.posts).map(c=>"/blog/"+c.slug)];
 r.type("xml").send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u.map(x=>`<url><loc>${process.env.SITE_URL||""}${x}</loc></url>`).join("")}</urlset>`)});
app.use((q,r)=>r.status(404).send(layout({title:"Not found",path:"",body:`<div class="head"><h1>Page not found</h1><p><a href="/">Back to home</a></p></div>`})));
app.use((e,q,r,n)=>{console.error(e);r.status(500).json({error:"Server error"})});
db.ready.then(()=>app.listen(PORT,()=>console.log(`Kynovex running: http://localhost:${PORT}  |  Admin: http://localhost:${PORT}/admin-dashboard  |  Storage: ${PG?"PostgreSQL":"local files"}`))).catch(e=>{console.error("Startup failed:",e.message);process.exit(1)});
