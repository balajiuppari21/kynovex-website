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
function layout({title,desc,path,body}){
  const d=db.get(),s=d.site,full=title?`${title} | ${s.company_name}`:`${s.company_name} — ${s.tagline}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title><meta name="description" content="${esc(desc||s.footer_text)}"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc||s.footer_text)}">
<link rel="icon" href="${esc(s.logo||"/img/favicon.png")}">
<link rel="stylesheet" href="/css/style.css"></head><body>
<header class="nav"><div class="wrap navin"><a href="/">${logoOf(s,"h")}</a><button id="mb" aria-label="Menu">☰</button><nav id="nv">${NAV.map(([n,p])=>`<a href="${p}"${p===path?' class="on"':""}>${n}</a>`).join("")}</nav></div></header>
<main class="wrap">${body}</main>
${s.whatsapp?`<a class="wa" href="https://wa.me/${esc(s.whatsapp)}" target="_blank" rel="noopener" aria-label="WhatsApp">💬</a>`:""}
<footer><div class="wrap fgrid"><div>${logoOf(s,"f")}<p>${esc(s.footer_text)}</p></div><div><h4>Explore</h4>${NAV.slice(1).map(([n,p])=>`<a href="${p}">${n}</a>`).join("")}</div><div><h4>Contact</h4>${contactList(d,true)}</div></div>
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
module.exports={pages,layout,pub,esc};
