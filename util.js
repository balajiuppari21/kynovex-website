exports.uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
exports.slug=s=>String(s||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,80)||"item";
