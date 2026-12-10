const fs=require("fs"),path=require("path");
const DIR=process.env.DATA_DIR||path.join(__dirname,"data"),F=path.join(DIR,"db.json"),URL=process.env.DATABASE_URL;
let db,pool,chain=Promise.resolve();exports.DIR=DIR;exports.usePg=!!URL;exports.pg=()=>pool;
if(!URL)fs.mkdirSync(path.join(DIR,"uploads"),{recursive:true});
exports.get=()=>db;
exports.save=()=>{if(!URL){fs.writeFileSync(F+".tmp",JSON.stringify(db,null,1));fs.renameSync(F+".tmp",F);return}
 const s=JSON.stringify(db);chain=chain.then(()=>pool.query("INSERT INTO kx_store(id,data) VALUES('db',$1) ON CONFLICT (id) DO UPDATE SET data=$1",[s])).catch(e=>console.error("save failed",e))};
const fill=()=>{const def=require("./seed")();for(const k of Object.keys(def)){if(db[k]===undefined)db[k]=def[k];else if(!Array.isArray(def[k])&&typeof def[k]==="object")db[k]={...def[k],...db[k]}}};
exports.ready=(async()=>{
 if(URL){const {Pool}=require("pg");pool=new Pool({connectionString:URL,max:5});
  await pool.query("CREATE TABLE IF NOT EXISTS kx_store(id text primary key,data text);CREATE TABLE IF NOT EXISTS kx_files(name text primary key,mime text,data bytea)");
  const r=await pool.query("SELECT data FROM kx_store WHERE id='db'");
  if(r.rows[0]){db=JSON.parse(r.rows[0].data);fill()}else{db=require("./seed")();exports.save();await chain}
 }else{db=fs.existsSync(F)?JSON.parse(fs.readFileSync(F,"utf8")):require("./seed")();if(!fs.existsSync(F))exports.save();else fill()}
})();
