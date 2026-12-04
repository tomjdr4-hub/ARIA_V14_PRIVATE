/**
 * Prépare les fichiers d'une release GitHub dans dist/ :
 *  - dist/system.json            (manifeste, avec l'URL de téléchargement de la version)
 *  - dist/ARIA_V14_PRIVATE.zip   (le système prêt à installer, system.json à la racine du zip)
 *
 * Usage : npm run release   (compile d'abord le CSS et les compendiums)
 */
import fs from "node:fs";
import path from "node:path";
import archiver from "archiver";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "system.json"), "utf8"));
const {id, version, url} = manifest;

// Contenu distribué
const INCLUDE = ["system.json", "template.json", "LICENSE", "README.md", "css", "fonts", "lang", "logos", "module", "packs", "templates", "ui"];

// Vérifications de cohérence
const tag = `v${version}`;
const expectedDownload = `${url}/releases/download/${tag}/${id}.zip`;
if ( manifest.download !== expectedDownload ) {
  throw new Error(`"download" dans system.json doit valoir ${expectedDownload} (actuellement ${manifest.download})`);
}
for ( const pack of manifest.packs ) {
  if ( !fs.existsSync(path.join(ROOT, pack.path, "CURRENT")) ) throw new Error(`Compendium non compilé : ${pack.path}`);
}

fs.rmSync(DIST, {recursive: true, force: true});
fs.mkdirSync(DIST, {recursive: true});
fs.copyFileSync(path.join(ROOT, "system.json"), path.join(DIST, "system.json"));

const zipPath = path.join(DIST, `${id}.zip`);
const output = fs.createWriteStream(zipPath);
const archive = archiver("zip", {zlib: {level: 9}});
const done = new Promise((resolve, reject) => {
  output.on("close", resolve);
  archive.on("error", reject);
});
archive.pipe(output);
for ( const entry of INCLUDE ) {
  const full = path.join(ROOT, entry);
  if ( !fs.existsSync(full) ) throw new Error(`Fichier manquant : ${entry}`);
  if ( fs.statSync(full).isDirectory() ) {
    // Les fichiers LOCK/LOG de LevelDB ne doivent pas être distribués
    archive.directory(full, entry, data => (/(^|[\/])(LOCK|LOG(\.old)?)$/.test(data.name) ? false : data));
  }
  else archive.file(full, {name: entry});
}
await archive.finalize();
await done;
console.log(`Release ${tag} prête : ${path.relative(ROOT, zipPath)} (${(archive.pointer() / 1048576).toFixed(1)} Mo) + dist/system.json`);
