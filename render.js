const db=require("./db");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nl=s=>esc(s).split(/\n{2,}/).filter(Boolean).map(p=>`<p>${p.replace(/\n/g,"<br>")}</p>`).join("");
const pub=a=>[...(a||[])].filter(x=>x.published!==false).sort((a,b)=>(a.order||0)-(b.order||0));
const safeUrl=u=>/^(https?:\/\/|\/|mailto:|tel:)/.test(u||"")?esc(u):"#";
const NAV=[["Home","/"],["About","/about"],["Services","/services"],["Academy","/academy"],["Courses","/courses"],["Internships","/internships"],["Projects","/projects"],["Blog","/blog"],["Contact","/contact"]];
const ICON={email:"✉️",phone:"📞",whatsapp:"💬",address:"📍",hours:"🕒",linkedin:"in",instagram:"📷",facebook:"f",x:"𝕏",youtube:"▶",github:"⌥",other:"•"};
const href=c=>c.link||(c.kind==="email"?`mailto:${c.value}`:c.kind==="phone"?`tel:${String(c.value).replace(/\s/g,"")}`:c.kind==="whatsapp"?`https://wa.me/${String(c.value).replace(/\D/g,"")}`:"");
const contactList=(d,small)=>`<ul class="clist${small?" sm":""}">${pub(d.contacts).map(c=>{const h=href(c),v=`<span class="ci">${ICON[c.kind]||"•"}</span><small>${esc(c.label)}</small> ${esc(c.value)}`;return `<li>${h?`<a href="${safeUrl(h)}"${h.startsWith("http")?' target="_blank" rel="noopener"':""}>${v}</a>`:v}</li>`}).join("")}</ul>`;
const logoOf=(s,v)=>`<span class="logo"><img class="logoimg ${v==="f"?"ft":""}" src="${esc(s.logo||(v==="f"?"/img/logo.png":"/img/logo-wordmark.png"))}" alt="${esc(s.company_name)}"></span>`;
const img=(u,cls="pic")=>u?`<img class="${cls}" src="${esc(u)}" alt="" loading="lazy">`:"";
const chips=a=>(a&&a.length)?`<div class="chips">${a.map(x=>`<span>${esc(x)}</span>`).join("")}</div>`:"";
const head=(t,s)=>`<div class="head reveal"><h1>${esc(t)}</h1>${s?`<p>${esc(s)}</p>`:""}</div>`;
const btn=(t,l,c="")=>t?`<a class="btn ${c}" href="${safeUrl(l)}">${esc(t)}</a>`:"";
function layout({title,desc,path,body,robots}){
  const d=db.get(),s=d.site,full=title?`${title} | ${s.company_name}`:`${s.company_name} — ${s.tagline}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title><meta name="description" content="${esc(desc||s.footer_text)}">${robots?'<meta name="robots" content="noindex">':""}<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc||s.footer_text)}">
<link rel="icon" href="${esc(s.logo||"/img/favicon.png")}">
<link rel="stylesheet" href="/css/style.css"></head><body>
<header class="nav"><div class="wrap navin"><a href="/">${logoOf(s,"h")}</a><button id="mb" aria-label="Menu">☰</button><nav id="nv">${NAV.map(([n,p])=>`<a href="${p}"${p===path?' class="on"':""}>${n}</a>`).join("")}</nav></div></header>
<main class="wrap">${body}</main>
${s.whatsapp?`<a class="wa" href="https://wa.me/${esc(s.whatsapp)}" target="_blank" rel="noopener" aria-label="WhatsApp">💬</a>`:""}
<footer><div class="wrap fgrid"><div>${logoOf(s,"f")}<p>${esc(s.footer_text)}</p></div><div><h4>Explore</h4>${NAV.slice(1).map(([n,p])=>`<a href="${p}">${n}</a>`).join("")}<a href="/verify">Verify Certificate</a></div><div><h4>Contact</h4>${contactList(d,true)}</div></div>
<p class="copy">© ${new Date().getFullYear()} ${esc(s.company_name)} · <a href="/privacy-policy">Privacy Policy</a> · <a href="/terms-and-conditions">Terms and Conditions</a></p></footer><script src="/js/app.js"></script></body></html>`;
}
const card=(o,{tag,base,list})=>`<article class="glass card reveal">${img(o.image||o.thumbnail||o.cover)}${o.icon?`<div class="ico">${esc(o.icon)}</div>`:""}<h3>${esc(o[tag])}</h3><p>${esc(o.description||o.excerpt||"")}</p>
${o.features?`<ul>${o.features.map(f=>`<li>${esc(f)}</li>`).join("")}</ul>`:""}${chips([...(o.technologies||[]),...(o.skills||[])])}
${(o.duration||o.mode||o.delivery_mode)?`<p class="meta">${esc([o.duration,o.mode||o.delivery_mode].filter(Boolean).join(" · "))}</p>`:""}
<div class="acts">${base?btn("View details",`${base}/${o.slug}`,"sm"):""}${o.apply_link?btn("Apply",o.apply_link,"sm"):""}${o.link?btn("Visit",o.link,"sm"):""}</div></article>`;
const grid=(a,o)=>a.length?`<div class="grid">${a.map(x=>card(x,o)).join("")}</div>`:`<p>Coming soon.</p>`;
const items=(a,num)=>`<div class="grid4">${(a||[]).map((i,n)=>`<div class="glass tc reveal">${num?`<div class="num">${n+1}</div>`:""}<div class="${num?"it":"big"}">${esc(i.title)}</div><p>${esc(i.text)}</p></div>`).join("")}</div>`;
const sh=s=>`<div class="sh reveal"><h2>${esc(s.title)}</h2>${s.subtitle?`<p>${esc(s.subtitle)}</p>`:""}</div>`;
const more=s=>s.button_text?`<div class="mt">${btn(s.button_text,s.button_link)}</div>`:"";
const hero=(h,site)=>`<section class="hero" ${h.hero_image?`style="background-image:linear-gradient(#05060fd0,#05060fd0),url('${esc(h.hero_image)}')"`:""}><div><h1 class="gt">${esc(h.hero_title)}</h1><p class="tag">${esc(h.tagline)}</p><p>${esc(h.hero_subtitle)}</p><div class="acts">${btn(h.button1_text,h.button1_link)}${btn(h.button2_text,h.button2_link,"ghost")}</div></div>
<svg viewBox="0 0 300 300" class="art"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#3b82f6"/></linearGradient></defs>${[140,105,70].map(r=>`<circle cx="150" cy="150" r="${r}" fill="none" stroke="url(#g)" stroke-opacity=".4" stroke-dasharray="4 8"/>`).join("")}<circle cx="150" cy="10" r="6" fill="url(#g)"/><circle cx="251" cy="100" r="6" fill="url(#g)"/><circle cx="60" cy="230" r="6" fill="url(#g)"/><rect x="35" y="85" width="230" height="130" rx="22" fill="#fff"/><image href="${esc(site.logo||"/img/logo.png")}" x="45" y="93" width="210" height="114" preserveAspectRatio="xMidYMid meet"/></svg></section>`;
const pages={
home(){const d=db.get();const sv=pub(d.services).filter(x=>x.featured),cs=pub(d.courses).filter(x=>x.featured);
 const B=s=>({hero:hero(d.home,d.site),stats:items(s.items),services:sh(s)+grid(sv,{tag:"name"})+more(s),why:sh(s)+items(s.items),about:`<div class="glass">${sh(s)}${more(s)}</div>`,courses:sh(s)+grid(cs,{tag:"title",base:"/courses"})+more(s),process:sh(s)+items(s.items,1),cta:`<div class="glass cta">${sh(s)}${more(s)}</div>`})[s.key]||"";
 return {title:"",body:`<div class="stack">${pub(d.sections).map(s=>`<section>${B(s)}</section>`).join("")}</div>`}},
about(){const a=db.get().about,d=db.get(),ph=pub(d.photos),tm=pub(d.team);
 return {title:"About Us",desc:a.intro,body:head("About Kynovex",a.intro)+`<div class="grid2"><div class="glass reveal"><h3>Our Mission</h3><p>${esc(a.mission)}</p></div><div class="glass reveal"><h3>Our Vision</h3><p>${esc(a.vision)}</p></div></div><h2 class="h2">Our Story</h2><div class="prose">${nl(a.story)}</div><h2 class="h2">Our Values</h2>${items(a.values)}
 <h2 class="h2">Our Journey</h2><div class="tl">${pub(d.milestones).map(m=>`<div class="reveal"><i></i><b>${esc(m.year)}</b> <span>${esc(m.title)}</span><p>${esc(m.description)}</p></div>`).join("")}</div>
 ${ph.length?`<h2 class="h2">Gallery</h2><div class="gal">${ph.map(p=>`<figure>${img(p.image,"")}<figcaption>${esc(p.caption)}</figcaption></figure>`).join("")}</div>`:""}
 ${tm.length?`<h2 class="h2">Our Team</h2><div class="grid4">${tm.map(t=>`<div class="glass tc">${img(t.photo)}<b>${esc(t.name)}</b><p>${esc(t.role)}</p><small>${esc(t.bio)}</small></div>`).join("")}</div>`:""}`}},
services(){return {title:"Services",desc:"Technology services and AI solutions",body:head("Our Services","End-to-end technology services and AI solutions for growing businesses.")+grid(pub(db.get().services),{tag:"name"})}},
academy(){const d=db.get(),s=d.sections.find(x=>x.key==="academy")||{};return {title:"Kynovex Academy",desc:s.subtitle,body:head(s.title||"Kynovex Academy",s.subtitle)+items(s.items,1)+`<h2 class="h2">Popular Courses</h2>`+grid(pub(d.courses).filter(x=>x.featured),{tag:"title",base:"/courses"})+`<div class="acts mt">${btn("All Courses","/courses")}${btn("Internships","/internships","ghost")}</div>`}},
courses(){return {title:"Courses",desc:"Professional courses",body:head("Professional Courses","Career-focused programs in analytics, AI and business technology.")+grid(pub(db.get().courses),{tag:"title",base:"/courses"})}},
course(slug){const c=pub(db.get().courses).find(x=>x.slug===slug);if(!c)return null;
 return {title:c.seo_title||c.title,desc:c.seo_description||c.description,body:head(c.title,c.description)+img(c.thumbnail,"pic big")+`<div class="grid4">${[["Duration",c.duration],["Fees",c.fee],["Mode",c.delivery_mode],["Eligibility",c.eligibility]].filter(x=>x[1]).map(([k,v])=>`<div class="glass"><small>${k}</small><p>${esc(v)}</p></div>`).join("")}</div>
 ${c.outcomes?.length?`<h2 class="h2">What you will learn</h2><ul class="tick">${c.outcomes.map(o=>`<li>${esc(o)}</li>`).join("")}</ul>`:""}
 ${c.modules?.length?`<h2 class="h2">Curriculum</h2>${c.modules.map((m,i)=>`<div class="glass mod"><b>Module ${i+1}: ${esc(m.title)}</b>${m.content?`<p>${esc(m.content)}</p>`:""}</div>`).join("")}`:""}
 ${c.trainer_name?`<div class="glass mt"><b>Trainer: ${esc(c.trainer_name)}</b><p>${esc(c.trainer_bio)}</p></div>`:""}<div class="mt">${btn("Enquire / Enrol",`/contact?subject=${encodeURIComponent("Enquiry: "+c.title)}`)}</div>`}},
internships(){return {title:"Internships",desc:"Internship programs",body:head("Internship Programs","Gain real project experience with mentorship from our team.")+grid(pub(db.get().internships),{tag:"title"})}},
projects(){return {title:"Projects",desc:"Our projects",body:head("Projects","Selected work and engineering initiatives.")+grid(pub(db.get().projects),{tag:"title"})}},
blog(){return {title:"Blog",desc:"Insights on AI, data and technology",body:head("Blog","Insights on AI, data and technology.")+grid(pub(db.get().posts).reverse(),{tag:"title",base:"/blog"})}},
post(slug){const p=pub(db.get().posts).find(x=>x.slug===slug);if(!p)return null;return {title:p.title,desc:p.excerpt,body:`<article class="prose narrow">${head(p.title,`${p.author||""} · ${p.date||""}`)}${img(p.cover,"pic big")}${nl(p.body)}</article>`}},
contact(q){const d=db.get(),m=d.site.map_embed;return {title:"Contact Us",desc:"Get in touch with Kynovex",body:head("Contact Us","Have a project, course enquiry or internship question? We would love to hear from you.")+`<div class="grid2"><div><div class="glass"><h3>Get in touch</h3>${contactList(d)}</div>${/^https:\/\/www\.google\.com\/maps\/embed/.test(m)?`<iframe class="map" src="${esc(m)}" loading="lazy"></iframe>`:""}</div>
 <form class="glass form" data-contact><input name="name" placeholder="Your name" required maxlength="120"><input name="email" type="email" placeholder="Email" required maxlength="160"><input name="subject" placeholder="Subject" maxlength="200" value="${esc(q.subject||"")}"><textarea name="message" rows="6" placeholder="Message" required maxlength="3000"></textarea><input name="website" class="hp" tabindex="-1" autocomplete="off"><button class="btn">Send Message</button><p class="msg"></p></form></div>`}},
legal(slug){const p=pub(db.get().legal).find(x=>x.slug===slug);if(!p)return null;return {title:p.title,desc:p.title,body:`<article class="prose narrow">${head(p.title)}${nl(p.body)}</article>`}}};

const fmtD=d=>{const x=new Date((d||"")+"T00:00:00");return isNaN(x)?esc(d||""):x.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})};
const verifyForm=()=>({title:"Verify Certificate",desc:"Verify a Kynovex certificate",robots:1,body:head("Verify a Certificate","Enter the certificate ID printed on the certificate, or simply scan its QR code.")+`<form class="glass form" style="max-width:520px" action="/verify" method="get"><input name="id" placeholder="e.g. KYX-2026-ABC123" required maxlength="40"><button class="btn">Verify</button></form>`});
const verifyPage=(c,id)=>{const row=(k,v)=>v?`<tr><td>${k}</td><td>${v}</td></tr>`:"";
 if(!c)return {title:"Verify Certificate",robots:1,body:head("Certificate Verification")+`<div class="glass vbox"><div class="vb bad">✖ Not found</div><p>No certificate with ID <b>${esc(id)}</b> exists in our records. Please check the ID and try again, or <a href="/contact"><u>contact us</u></a>.</p><a class="btn" href="/verify">Try another ID</a></div>`};
 if(c.published===false)return {title:"Verify Certificate",robots:1,body:head("Certificate Verification")+`<div class="glass vbox"><div class="vb bad">✖ Certificate revoked</div><p>Certificate <b>${esc(c.cert_id)}</b> is no longer valid. Please <a href="/contact"><u>contact us</u></a> for details.</p></div>`};
 return {title:"Certificate Verified",robots:1,body:head("Certificate Verification")+`<div class="glass vbox"><div class="vb ok">✔ Certificate Verified</div><p>This certificate was issued by Kynovex Technologies and is valid.</p><table class="vt">${row("Student",esc(c.student_name))}${row("Course / Program",esc(c.course))}${row("Duration",esc(c.duration))}${row("Grade / Remarks",esc(c.grade))}${row("Completed on",fmtD(c.completion_date))}${row("Issued on",fmtD(c.issued_date))}${row("Certificate ID",esc(c.cert_id))}</table><a class="btn" href="/certificate/${esc(c.cert_id)}" target="_blank">View certificate</a></div>`}};
const certificateHtml=(c,qr,site,base)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Certificate - ${esc(c.student_name)}</title><style>
@page{size:A4 landscape;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;background:#e5e7eb;font-family:Georgia,"Times New Roman",serif;color:#0a1030}
.bar{text-align:center;padding:14px;font-family:system-ui,sans-serif}.bar button,.bar a{display:inline-block;margin:0 6px;padding:10px 22px;border:0;border-radius:99px;background:linear-gradient(90deg,#8b5cf6,#3b82f6);color:#fff;font:600 14px system-ui;cursor:pointer;text-decoration:none}
.cert{width:297mm;height:210mm;margin:0 auto 20px;background:#fff;padding:11mm;box-shadow:0 4px 30px #0003;position:relative;overflow:hidden}
.cert:before{content:"";position:absolute;top:0;left:0;width:90mm;height:90mm;background:linear-gradient(135deg,#1d4ed8,#8b5cf6);clip-path:polygon(0 0,100% 0,0 100%);opacity:.9}.cert:after{content:"";position:absolute;bottom:0;right:0;width:90mm;height:90mm;background:linear-gradient(315deg,#1d4ed8,#8b5cf6);clip-path:polygon(100% 0,100% 100%,0 100%);opacity:.9}
.in{position:relative;z-index:1;height:100%;border:2.5px solid #0a1030;background:#fff;padding:9mm 16mm;display:flex;flex-direction:column;align-items:center;text-align:center}.in:before{content:"";position:absolute;inset:2mm;border:1px solid #3b82f6;pointer-events:none}
.logo{height:24mm;margin-bottom:2mm}h1{font-size:34pt;letter-spacing:.18em;margin:0;font-weight:700}.sub{letter-spacing:.35em;font-size:11pt;color:#3b82f6;margin:1mm 0 5mm;font-family:system-ui,sans-serif}
.t{font-style:italic;font-size:13pt;margin:2mm 0}.name{font-size:36pt;font-style:italic;border-bottom:1.5px solid #0a1030;padding:0 12mm 1mm;margin:2mm 0 4mm;max-width:100%}.course{font-size:21pt;font-weight:700;color:#1d4ed8;margin:2mm 0}.meta{font-size:11.5pt;color:#334155;margin-top:2mm}
.foot{margin-top:auto;width:100%;display:flex;justify-content:space-between;align-items:flex-end;font-size:10.5pt}.foot>div{width:70mm}.sig img{height:14mm;display:block;margin:0 auto}.line{border-top:1.5px solid #0a1030;margin-top:1mm;padding-top:1mm}
.qr svg{width:28mm;height:28mm;display:block;margin:0 auto}.qr small{display:block;font:9pt system-ui,sans-serif;margin-top:1mm}.vu{font:8.5pt system-ui,sans-serif;color:#475569;margin-top:3mm}
@media screen and (max-width:1150px){.cert{zoom:.55}}@media print{body{background:#fff}.bar{display:none}.cert{margin:0;box-shadow:none}}</style></head><body>
<div class="bar"><button onclick="window.print()">Print / Save as PDF</button><a href="/verify/${esc(c.cert_id)}">Verification page</a></div>
<div class="cert"><div class="in"><img class="logo" src="${esc(site.logo||"/img/logo.png")}" alt="${esc(site.company_name)}"><h1>CERTIFICATE</h1><div class="sub">OF COMPLETION</div><div class="t">This is to certify that</div><div class="name">${esc(c.student_name)}</div><div class="t">has successfully completed the program</div><div class="course">${esc(c.course)}</div>
<div class="meta">${[c.duration&&"Duration: "+esc(c.duration),c.grade&&"Grade: "+esc(c.grade),c.completion_date&&"Completed on "+fmtD(c.completion_date)].filter(Boolean).join(" &nbsp;•&nbsp; ")}</div>
<div class="credits">
  This certificate carries ${esc(c.credit_points || 0)} Credits.
</div>
<div class="foot"><div class="sig">${site.signature?`<img src="${esc(site.signature)}" alt="">`:`<div style="height:14mm"></div>`}<div class="line"><b>${esc(site.signatory||"Authorized Signatory")}</b><br>${esc(site.company_name)}</div></div>
<div class="qr">
  <div class="credits">
    <strong>This Certificate Carries ${esc(c.credit_points ?? 0)} Credits</strong>
    <hr>
  </div>

  ${qr}

  <small>
    Scan to verify<br>
    <b>${esc(c.cert_id)}</b>
  </small>
</div><div><div style="height:14mm;display:flex;align-items:flex-end;justify-content:center">${fmtD(c.issued_date)}</div><div class="line"><b>Date of issue</b></div></div></div>
<div class="vu">Verify at ${esc(base)}/verify/${esc(c.cert_id)}</div></div></div></body></html>`;
module.exports={pages,layout,pub,esc,verifyForm,verifyPage,certificateHtml};
