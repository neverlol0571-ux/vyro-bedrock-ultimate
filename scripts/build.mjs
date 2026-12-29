import {mkdir,readFile,writeFile,rm} from "node:fs/promises";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import path from "node:path";

const run=promisify(execFile);
const root=process.cwd();
const out=path.join(root,"dist");
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});

const stage=path.join(out,"VYRO_Ultimate_Bedrock");
await mkdir(path.join(stage,"scripts"),{recursive:true});
for(const file of ["manifest.json","scripts/main.js","scripts/core.js"]){
  const dest=path.join(stage,file);
  await mkdir(path.dirname(dest),{recursive:true});
  await writeFile(dest,await readFile(path.join(root,file)));
}

await run("python",["-c","import json,sys;json.load(open(sys.argv[1],encoding='utf-8'))",path.join(stage,"manifest.json")]);

const pack=path.join(out,"VYRO_Ultimate_Bedrock.mcpack");
const addon=path.join(out,"VYRO_Ultimate_Bedrock.mcaddon");
const py="import os,sys,zipfile; root,pack,addon=sys.argv[1:]; files=('manifest.json','scripts/main.js','scripts/core.js'); z=zipfile.ZipFile(pack,'w',zipfile.ZIP_DEFLATED); [z.write(os.path.join(root,p),p) for p in files]; z.close(); z=zipfile.ZipFile(addon,'w',zipfile.ZIP_DEFLATED); z.write(pack,os.path.basename(pack)); z.close(); p=zipfile.ZipFile(pack); assert set(p.namelist())==set(files); assert p.testzip() is None; a=zipfile.ZipFile(addon); assert a.namelist()==[os.path.basename(pack)]; assert a.testzip() is None; inner=zipfile.ZipFile(a.open(os.path.basename(pack))); assert set(inner.namelist())==set(files); assert inner.testzip() is None";
await run("python",["-c",py,stage,pack,addon]);
console.log("Built and validated nested .mcpack inside .mcaddon");
