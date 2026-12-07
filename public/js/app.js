const mb=document.getElementById("mb"),nv=document.getElementById("nv");mb&&mb.addEventListener("click",()=>nv.classList.toggle("open"));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1});
document.querySelectorAll(".reveal").forEach(e=>io.observe(e));setTimeout(()=>document.querySelectorAll(".reveal").forEach(e=>e.classList.add("in")),2500);
const f=document.querySelector("[data-contact]");
f&&f.addEventListener("submit",async e=>{e.preventDefault();const m=f.querySelector(".msg"),b=f.querySelector("button");b.disabled=true;
 try{const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(f)))});const j=await r.json();
  if(r.ok){m.textContent="Thank you! We will get back to you shortly.";f.reset()}else m.textContent=j.error||"Something went wrong."}catch{m.textContent="Network error. Please try again."}b.disabled=false});
