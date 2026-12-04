/** Identifiant du système (doit correspondre au nom du dossier et à "id" dans system.json). */
export const SYSTEM_ID = "ARIA_V14_PRIVATE";

export const System = {};

System.label = "Aria";
System.abbrev = "ARIA VTT";
System.name = SYSTEM_ID;
System.rootPath = "/systems/" + System.name;
System.dataPath = System.rootPath + "/_data";
System.templatesPath = System.rootPath + "/templates";
System.logPrefix = System.abbrev;
System.debugMode = true;

export const ARIA = {};

ARIA.itemProperties = {
    "equipable": "ARIA.properties.equipable",
    "stackable": "ARIA.properties.stackable",
    "unique": "ARIA.properties.unique",
    "ranged": "ARIA.properties.ranged",
    "equipment": "ARIA.properties.equipment",
    "weapon": "ARIA.properties.weapon",
    "protection": "ARIA.properties.protection",
    "2Handed": "ARIA.properties.2Handed"
};

ARIA.itemSubCategories = {
    "alchemy" : "ARIA.category.alchemy",
    "ranged" : "ARIA.category.ranged",
    "melee" : "ARIA.category.melee",
    "armor" : "ARIA.category.armor",
    "jewel" : "ARIA.category.jewel",
    "shield" : "ARIA.category.shield",
    "consumable" : "ARIA.category.consumable",
    "document" : "ARIA.category.document",
    "trapping" : "ARIA.category.other",
    "ingredient" : "ARIA.category.ingredient",
    "mount" : "ARIA.category.mount",
    "ammunition" : "ARIA.category.ammunition",
    "potion" : "ARIA.category.potion",
    "cloath" : "ARIA.category.cloath"
};

// Languages
ARIA.languages = {
    "common": "ARIA.languages.Common",
    "kohestien": "ARIA.languages.Kohestien",
    "aqab": "ARIA.languages.Aqab",
    "staum": "ARIA.languages.Staum",
    "osmanlien": "ARIA.languages.Osmanlien",
    "mon": "ARIA.languages.Mon",
    "nok": "ARIA.languages.Nok",
    "carredass": "ARIA.languages.Carredass",
    "blanc": "ARIA.languages.Blanc",
    "knigien": "ARIA.languages.Knigien",
    "esperan": "ARIA.languages.Esperan",
    "altabiancais": "ARIA.languages.Altabiancais",
    "altanegrais": "ARIA.languages.Altanegrais"
  };

  ARIA.caracDropdown = {
    "": "ARIA.None",
    "FOR": "ARIA.stats.str.label",
    "DEX": "ARIA.stats.dex.label",
    "END": "ARIA.stats.end.label",
    "INT": "ARIA.stats.int.label",
    "CHA": "ARIA.stats.cha.label",
    "INTU": "ARIA.stats.intu.label"
  };

  ARIA.bodyDropdown = {
    "": "ARIA.None",
    "hand": "ARIA.slot.hand",
    "head": "ARIA.slot.head",
    "ear": "ARIA.slot.ear",
    "neck": "ARIA.slot.neck",
    "shoulders": "ARIA.slot.shoulders",
    "chest": "ARIA.slot.chest",
    "back": "ARIA.slot.back",
    "arm": "ARIA.slot.arm",
    "finger": "ARIA.slot.finger",
    "wrist": "ARIA.slot.wrist",
    "waist": "ARIA.slot.waist",
    "legs": "ARIA.slot.legs",
    "feet": "ARIA.slot.feet",
    "belt": "ARIA.slot.belt",
    "backpack": "ARIA.slot.backpack",
    "quiver": "ARIA.slot.quiver"
  };

  ARIA.rarityDropdown = {
    "": "ARIA.None",
    "common": "ARIA.rarity.common",
    "moderate": "ARIA.rarity.moderate",
    "rare": "ARIA.rarity.rare",
    "very-rare": "ARIA.rarity.very-rare",
    "unique": "ARIA.rarity.unique"
  };

/**
 * Charge le contenu d'un compendium du système sous forme de données brutes.
 * Renvoie un tableau vide si le compendium n'existe pas.
 * @param {string} name  Nom du compendium (sans le préfixe du système)
 * @returns {Promise<object[]>}
 */
export async function getPackData(name) {
    const pack = game.packs.get(`${SYSTEM_ID}.${name}`);
    if (!pack) {
        console.warn(`${SYSTEM_ID} | Compendium introuvable : ${name}`);
        return [];
    }
    const docs = await pack.getDocuments();
    return docs.map(d => d.toObject(false));
}

ARIA.professions = [];
ARIA.origines = [];
ARIA.competences = [];
ARIA.competencesSpe = [];

// Mise en cache des données de profession
ARIA.getProfessions = async function () {
    let professions;
    let professionsactualplay;
    let professionsexceptions;

    if(game.settings.get(SYSTEM_ID, "ariaVersion") == "aria"){
        professions = await getPackData("professions");
        professionsactualplay = await getPackData("professionsactualplay");
        professionsexceptions = await getPackData("professionsexceptions");
        ARIA.professions = professions.concat(professionsactualplay).concat(professionsexceptions);
    }else{
        if(game.settings.get(SYSTEM_ID, "ariaVersion") == "stars"){
            professions = await getPackData("professionsstars");
            ARIA.professions = professions;
        }else{
            professions = await getPackData("professionscont");
            ARIA.professions = professions;
        }
    }
    
    console.debug("Professions loaded");
};

// Mise en cache des données d'origine
ARIA.getOrigines = async function () {
    let origines;
    
    if(game.settings.get(SYSTEM_ID, "ariaVersion") == "aria"){
        origines = await getPackData("origines");
    }else{
        if(game.settings.get(SYSTEM_ID, "ariaVersion") == "stars"){
            origines = await getPackData("originesstars");
        }else{
            origines = await getPackData("originescont");
        }
    }
    ARIA.origines = origines;
    console.debug("Origines loaded");
};


// Mise en cache des données de compétences
ARIA.getCompetences = async function () {
    let competences;

    if(game.settings.get(SYSTEM_ID, "ariaVersion") == "aria"){
        competences = await getPackData("competences");
    }else{
        if(game.settings.get(SYSTEM_ID, "ariaVersion") == "stars"){
            competences = await getPackData("competencesstars");
        }else{
            competences = await getPackData("competencescont");
        }
    }
    ARIA.competences = competences;
    console.debug("Competences loaded");
};

// Mise en cache des données de compétences
ARIA.getCompetencesSpe = async function () {
    let competencesspepretire;
    let competencesspeexception;
    
    if(game.settings.get(SYSTEM_ID, "ariaVersion") == "aria"){
        competencesspepretire = await getPackData("competencesspepretire");
        competencesspeexception = await getPackData("competencesspeexception");
        ARIA.competencesSpe = competencesspepretire.concat(competencesspeexception);
    }else{
        if(game.settings.get(SYSTEM_ID, "ariaVersion") == "stars"){
            competencesspepretire = await getPackData("competencesspepretirestars");
            ARIA.competencesSpe = competencesspepretire;
        }else{
            competencesspepretire = await getPackData("competencesspepretirestars");
            ARIA.competencesSpe = competencesspepretire;
        }
    }
    
    console.debug("Competences loaded");
};

ARIA.itemTypes = {
    "origine": "ARIA.category.origines",
    "profession": "ARIA.category.profession",
    "competence": "ARIA.category.competence"
};

