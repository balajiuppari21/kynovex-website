const $=s=>document.querySelector(s);let S,cur;
async function api(p,m="GET",b){const r=await fetch("/api/admin/"+p,{method:m,headers:{"Content-Type":"application/json"},body:b&&JSON.stringify(b)});if(r.status===401){login();throw new Error("auth")}const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||r.status);return j}
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function login(){$("#app").hidden=true;$("#login").hidden=false}
$("#lf").onsubmit=async e=>{e.preventDefault();const r=await fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});if(r.ok)start();else $("#le").textContent=(await r.json()).error};
$("#rs").onchange=async e=>{const f=e.target.files[0];if(!f||!confirm("Replace ALL website content with this backup?"))return;const r=await fetch("/api/admin/restore",{method:"POST",headers:{"Content-Type":"application/json"},body:await f.text()});alert(r.ok?"Restored":"Invalid backup file");location.reload()};
$("#lo").onclick=async()=>{await fetch("/api/logout",{method:"POST"});login()};
async function start(){try{S=await api("schema")}catch{return}$("#login").hidden=true;$("#app").hidden=false;api("site").then(s=>{if(s.logo)document.querySelectorAll(".logoimg").forEach(l=>l.src=s.logo)});
 $("#nav").innerHTML=Object.entries(S).map(([k,v])=>`<button data-k="${k}">${v.label}</button>`).join("");$("#nav").onclick=e=>e.target.dataset.k&&open(e.target.dataset.k);open(cur||"contacts")}
const toText=(f,v)=>f.type==="lines"?(v||[]).join("\n"):f.type==="pairs"?(v||[]).map(o=>f.keys.map(k=>o[k]||"").join(" | ").replace(/ \| $/,"")).join("\n"):v??"";
const fromText=(f,t)=>f.type==="lines"?t.split("\n").map(s=>s.trim()).filter(Boolean):f.type==="pairs"?t.split("\n").map(s=>s.trim()).filter(Boolean).map(l=>{const[a,...r]=l.split("|");return{[f.keys[0]]:a.trim(),[f.keys[1]]:r.join("|").trim()}}):t;
async function open(k){cur=k;document.querySelectorAll("aside button[data-k]").forEach(b=>b.classList.toggle("on",b.dataset.k===k));const c=S[k],d=await api(k),m=$("#main");
 if(c.single)return form(k,d,true);
 const rows=[...d].sort((a,b)=>(a.order||0)-(b.order||0));
 m.innerHTML=`<div style="display:flex;justify-content:space-between"><h2>${c.label}</h2>${c.readonly?"":`<button class="btn" id="add">+ Add new</button>`}</div>`+(rows.length?"":"<p>Nothing here yet.</p>")+rows.map(o=>`<div class="glass row ${o.published===false?"off":""}"><span>${esc(o[c.title]||o.id)} <small>${esc(o.kind||o.email||o.date||"")}</small></span><span class="b">${c.readonly?"":`<button data-a="up" data-i="${o.id}">↑</button><button data-a="dn" data-i="${o.id}">↓</button><button data-a="pub" data-i="${o.id}">${o.published===false?"Publish":"Unpublish"}</button><button data-a="ed" data-i="${o.id}">Edit</button>`}<button data-a="del" data-i="${o.id}">Delete</button>${c.readonly?`<button data-a="ed" data-i="${o.id}">View</button>`:""}</span></div>`).join("");
 if($("#add"))$("#add").onclick=()=>form(k,{},false);
 m.onclick=async e=>{const a=e.target.dataset.a,id=e.target.dataset.i;if(!a)return;const o=rows.find(x=>x.id===id),ix=rows.indexOf(o);
  if(a==="del"){if(confirm("Delete permanently?")){await api(`${k}/${id}`,"DELETE");open(k)}}
  else if(a==="ed")form(k,o,false);else if(a==="pub"){await api(`${k}/${id}`,"PUT",{published:o.published===false});open(k)}
  else{const n=rows[ix+(a==="up"?-1:1)];if(n){const on=o.order,nn=n.order===on?on+(a==="up"?-1:1):n.order;await api(`${k}/${o.id}`,"PUT",{order:nn});await api(`${k}/${n.id}`,"PUT",{order:on});open(k)}}}}
function form(k,o,single){const c=S[k],m=$("#main");
 m.innerHTML=`<h2>${single?"":(o.id?"Edit":"Add")+" — "}${c.label}</h2><form class="glass" id="f">`+c.fields.map(f=>{const v=o[f.name],h=`data-n="${f.name}"`;
  return `<label>${f.label}</label>`+(f.type==="bool"?`<input type="checkbox" class="chk" ${h} ${(v??(f.name==="published"))?"checked":""}>`:f.type==="image"?`<input type="hidden" ${h} value="${esc(v||"")}"><img class="pv" src="${esc(v||"")}" ${v?"":"hidden"}><input type="file" accept="image/*" data-up="${f.name}"> <button type="button" class="lnk" data-rm="${f.name}">Remove image</button>`:f.type==="select"?`<select ${h}>${f.options.map(x=>`<option ${x===v?"selected":""}>${x}</option>`).join("")}</select>`:f.type==="textarea"||f.type==="lines"||f.type==="pairs"?`<textarea rows="${f.type==="textarea"?5:6}" ${h} ${c.readonly?"readonly":""}>${esc(toText(f,v))}</textarea>`:`<input ${h} type="${f.type==="number"?"number":"text"}" value="${esc(v??"")}" ${c.readonly?"readonly":""}>`)}).join("")+
  `<p id="st"></p>${c.readonly?"":`<button class="btn">Save</button> `}${single?"":`<button type="button" class="lnk" id="bk">Back</button>`}</form>`;
 if($("#bk"))$("#bk").onclick=()=>open(k);
 m.onchange=async e=>{const n=e.target.dataset.up;if(!n||!e.target.files[0])return;const fd=new FormData();fd.append("file",e.target.files[0]);const r=await fetch("/api/admin/upload",{method:"POST",body:fd}),j=await r.json();if(!r.ok)return alert(j.error);const h=m.querySelector(`[data-n=${n}]`);h.value=j.url;const p=h.nextElementSibling;p.src=j.url;p.hidden=false};
 m.onclick=e=>{const n=e.target.dataset.rm;if(n){const h=m.querySelector(`[data-n=${n}]`);h.value="";h.nextElementSibling.hidden=true}};
 $("#f").onsubmit=async e=>{e.preventDefault();const b={};c.fields.forEach(f=>{const el=m.querySelector(`[data-n=${f.name}]`);b[f.name]=f.type==="bool"?el.checked:f.type==="number"?+el.value:fromText(f,el.value)});
  try{if(single)await api(k,"PUT",b);else await api(o.id?`${k}/${o.id}`:k,o.id?"PUT":"POST",b);if(single){$("#st").innerHTML='<span class="ok">Saved ✓ — live on the website</span>'}else open(k)}catch(x){$("#st").innerHTML=`<span class="err">${esc(x.message)}</span>`}}}
start();
