/**
 * Compile les sources JSON (packs-src/<pack>) en compendiums LevelDB (packs/<pack>) pour Foundry v14.
 * Usage : node tools/build-packs.mjs
 */
import fs from "node:fs";
import path from "node:path";
import {compilePack} from "@foundryvtt/foundryvtt-cli";

const ROOT = path.resolve(import.meta.dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "system.json"), "utf8"));

for ( const pack of manifest.packs ) {
  const src = path.join(ROOT, "packs-src", pack.name);
  const dest = path.join(ROOT, pack.path);
  if ( !fs.existsSync(src) ) throw new Error(`Sources introuvables pour le compendium ${pack.name} : ${src}`);
  fs.rmSync(dest, {recursive: true, force: true});
  await compilePack(src, dest, {log: false});
  console.log(`${pack.name} -> ${pack.path}`);
}
