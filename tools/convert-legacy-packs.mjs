/**
 * Conversion unique des anciens compendiums NeDB (packs-legacy/*.db, format Foundry v9)
 * en sources JSON (packs-src/<pack>/*.json) compatibles Foundry v14 :
 *  - "data" -> "system" et "permission" -> "ownership" (y compris dans les compétences intégrées
 *    aux professions et origines, et dans les cartes)
 *  - chemins "systems/aria/" et références "Compendium.aria." -> nouvel identifiant du système
 *  - ajout des clés "_key" attendues par @foundryvtt/foundryvtt-cli
 *
 * Usage : node tools/convert-legacy-packs.mjs
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SYSTEM_ID = JSON.parse(fs.readFileSync(path.join(ROOT, "system.json"), "utf8")).id;
const LEGACY = path.join(ROOT, "packs-legacy");
const SRC = path.join(ROOT, "packs-src");

/** Correspondance fichier .db -> compendium (tools/legacy-pack-map.json) */
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "system.json"), "utf8"));
const legacyMap = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "legacy-pack-map.json"), "utf8"));
const packByFile = Object.fromEntries(Object.entries(legacyMap).map(([file, name]) => [file, manifest.packs.find(p => p.name === name)]));

function renameStrings(value) {
  if ( typeof value === "string" ) {
    return value
      .replaceAll("systems/aria/", `systems/${SYSTEM_ID}/`)
      .replaceAll("Compendium.aria.", `Compendium.${SYSTEM_ID}.`)
      .replaceAll("@Compendium[aria.", `@Compendium[${SYSTEM_ID}.`);
  }
  if ( Array.isArray(value) ) return value.map(renameStrings);
  if ( value && (typeof value === "object") ) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, renameStrings(v)]));
  }
  return value;
}

/** Migre un document (ou une donnée de document) du format v9 vers le format actuel. */
function migrateDocument(doc) {
  if ( "data" in doc ) {
    if ( !("system" in doc) ) doc.system = doc.data ?? {};
    delete doc.data;
  }
  if ( "permission" in doc ) {
    if ( !("ownership" in doc) ) doc.ownership = doc.permission;
    delete doc.permission;
  }
  // Les droits propres à un utilisateur d'un autre monde n'ont pas de sens dans un compendium
  if ( doc.ownership ) doc.ownership = {default: doc.ownership.default ?? 0};
  // flags.core.sourceId est obsolète (remplacé par _stats.compendiumSource)
  if ( doc.flags?.core?.sourceId ) {
    delete doc.flags.core.sourceId;
    if ( !Object.keys(doc.flags.core).length ) delete doc.flags.core;
  }
  // Compétences intégrées aux professions / origines
  if ( Array.isArray(doc.system?.competences) ) doc.system.competences = doc.system.competences.map(migrateDocument);
  return doc;
}

fs.rmSync(SRC, {recursive: true, force: true});
let total = 0;
for ( const file of fs.readdirSync(LEGACY).filter(f => f.endsWith(".db")).sort() ) {
  const pack = packByFile[file];
  if ( !pack ) throw new Error(`Aucun compendium de system.json ne correspond à ${file}`);
  const outDir = path.join(SRC, pack.name);
  fs.mkdirSync(outDir, {recursive: true});

  const lines = fs.readFileSync(path.join(LEGACY, file), "utf8").split(/\r?\n/).filter(l => l.trim());
  const byId = new Map();
  for ( const line of lines ) {
    const raw = JSON.parse(line);
    if ( raw.$$deleted ) { byId.delete(raw._id); continue; }
    byId.set(raw._id, raw);   // NeDB : la dernière ligne d'un _id fait foi
  }

  for ( let doc of byId.values() ) {
    doc = renameStrings(migrateDocument(doc));
    doc.folder = null;
    if ( pack.type === "Cards" ) {
      doc._key = `!cards!${doc._id}`;
      doc.cards = (doc.cards ?? []).map(card => {
        card = migrateDocument(card);
        card.origin = doc._id;
        card._key = `!cards.cards!${doc._id}.${card._id}`;
        return card;
      });
    } else {
      doc._key = `!items!${doc._id}`;
      doc.effects = (doc.effects ?? []).map((e, i) => {
        e = migrateDocument(e);
        e._key = `!items.effects!${doc._id}.${e._id}`;
        return e;
      });
    }
    const safeName = doc.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "");
    fs.writeFileSync(path.join(outDir, `${safeName}_${doc._id}.json`), JSON.stringify(doc, null, 2) + "\n");
    total++;
  }
  console.log(`${file} -> packs-src/${pack.name} (${byId.size} documents)`);
}
console.log(`Total : ${total} documents convertis.`);
