import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const run = promisify(execFile);
const root = process.cwd();
const out = path.join(root, "dist");
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const manifest = JSON.parse(await readFile(path.join(root, "manifest.json"), "utf8"));
const files = ["manifest.json", "scripts/main.js", "scripts/core.js"];
const staging = path.join(out, "VYRO_Ultimate_Bedrock");
await mkdir(path.join(staging, "scripts"), { recursive: true });
for (const file of files) {
  const destination = path.join(staging, file);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, await readFile(path.join(root, file)));
}
await run("python", ["-c", "import json,sys; json.load(open(sys.argv[1], encoding='utf-8'))", path.join(staging, "manifest.json")]);
await run("python", ["-c", "import os,sys,zipfile; root=sys.argv[1]; out=sys.argv[2]; z=zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED); [z.write(os.path.join(root,p),p) for p in ('manifest.json','scripts/main.js','scripts/core.js')]; z.close()", staging, path.join(out, "VYRO_Ultimate_Bedrock.mcaddon")]);
console.log("Built dist/VYRO_Ultimate_Bedrock.mcaddon");
