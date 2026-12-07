const fs=require("fs"),path=require("path");
const DIR=process.env.DATA_DIR||path.join(__dirname,"data"),F=path.join(DIR,"db.json");
fs.mkdirSync(path.join(DIR,"uploads"),{recursive:true});
let db;exports.DIR=DIR;
exports.save=()=>{fs.writeFileSync(F+".tmp",JSON.stringify(db,null,1));fs.renameSync(F+".tmp",F)};
exports.get=()=>db;
db=fs.existsSync(F)?JSON.parse(fs.readFileSync(F,"utf8")):(()=>{const d=require("./seed")();return d})();
if(!fs.existsSync(F))exports.save();
