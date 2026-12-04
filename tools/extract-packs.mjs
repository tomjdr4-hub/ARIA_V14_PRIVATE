/**
 * Extrait les compendiums LevelDB (packs/<pack>) vers les sources JSON (packs-src/<pack>).
 * À utiliser après avoir modifié un compendium depuis Foundry (Foundry doit être fermé).
 * Usage : node tools/extract-packs.mjs
 */
import fs from "node:fs";
import path from "node:path";
import {extractPack} from "@foundryvtt/foundryvtt-cli";

const ROOT = path.resolve(import.meta.dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "system.json"), "utf8"));

for ( const pack of manifest.packs ) {
  const src = path.join(ROOT, pack.path);
  const dest = path.join(ROOT, "packs-src", pack.name);
  if ( !fs.existsSync(src) ) continue;
  await extractPack(src, dest, {clean: true, log: false});
  console.log(`${pack.path} -> packs-src/${pack.name}`);
}
