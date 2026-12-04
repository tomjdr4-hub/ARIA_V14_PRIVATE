/**
 * ARIA_V14_PRIVATE — Système Aria (Game of Rôles) pour Foundry VTT v14.
 * Basé sur le système "aria" de Dilomos. Licence : GNU GPLv3.
 */

// Import Modules
import {SYSTEM_ID, ARIA} from "./config.js";
import { registerSystemSettings } from "./settings.js";
import { preloadHandlebarsTemplates } from "./templates.js";
import { AriaTokenDocument } from "./token.js";

import {AriaActor} from "./actors/actor.js";
import {AriaItem} from "./items/item.js";

import {AriaItemSheet} from "./items/item-sheet.js";
import {AriaCharacterSheet} from "./actors/character-sheet.js";
import {AriaLootSheet} from "./actors/loot-sheet.js";

import {AriaPlayerHand} from "./cards/player-hand.js";
import {AriaCards} from "./cards/cards.js";

import { registerHandlebarsHelpers } from "./helpers.js";
import { registerProseMirrorStyles } from "./prosemirror.js";

import {Macros} from "./system/macros.js";

import * as AriaChat from "./chat.js";


Hooks.once("init", async function () {

    console.info(`----------   ${SYSTEM_ID} : System Initializing...`);

    // Register System Settings
    registerSystemSettings();

    CONFIG.ARIA = ARIA;

    // Define custom Document classes
    CONFIG.Actor.documentClass = AriaActor;
    CONFIG.Item.documentClass = AriaItem;
    CONFIG.Token.documentClass = AriaTokenDocument;
    CONFIG.Cards.documentClass = AriaCards;

    // Initiative formula
    CONFIG.Combat.initiative = {
        formula: "@attributes.initiative+1d6",
        decimals: 2
    };

    // Create a namespace within the game global
    game.aria = {
        skin : "base",
        macros : Macros,
        config: ARIA
    };

    // Register sheet application classes
    const {Actors, Items} = foundry.documents.collections;
    const {DocumentSheetConfig} = foundry.applications.apps;

    Items.registerSheet(SYSTEM_ID, AriaItemSheet, {
        types: ["item", "competence", "profession", "origine"],
        makeDefault: true,
        label: "ARIA.SheetClassItem"
    });

    Actors.registerSheet(SYSTEM_ID, AriaCharacterSheet, {
        types: ["character", "npc"],
        makeDefault: true,
        label: "ARIA.SheetClassCharacter"
    });

    Actors.registerSheet(SYSTEM_ID, AriaLootSheet, {
        types: ["loot"],
        makeDefault: true,
        label: "ARIA.SheetClassLoot"
    });

    DocumentSheetConfig.registerSheet(foundry.documents.Cards, SYSTEM_ID, AriaPlayerHand, {
        label: "Aria Player Hand",
        types: ["hand"],
        makeDefault: true
    });

    // Preload Handlebars Templates
    preloadHandlebarsTemplates();

    // Register Handlebars helpers
    registerHandlebarsHelpers();

    // Styles "Aria" dans l'éditeur ProseMirror (remplace l'ancien menu TinyMCE)
    registerProseMirrorStyles();

    console.info(`${SYSTEM_ID} : Init Done`);
});

Hooks.once("setup", function() {

    console.info(`${SYSTEM_ID} : Setup...`);

    const toLocalize = ["itemProperties", "itemSubCategories", "languages"];

    // Exclude some from sorting where the default order matters
    const noSort = ["itemProperties", "itemSubCategories", "languages"];

    // Localize and sort CONFIG objects
    for ( let o of toLocalize ) {
        const localized = Object.entries(CONFIG.ARIA[o]).map(e => [e[0], game.i18n.localize(e[1])]);
        if ( !noSort.includes(o) ) localized.sort((a, b) => a[1].localeCompare(b[1]));
        CONFIG.ARIA[o] = localized.reduce((obj, e) => {
            obj[e[0]] = e[1];
            return obj;
        }, {});
    }

    console.info(`${SYSTEM_ID} : Setup done`);
});


/* -------------------------------------------- */

/**
 * Once the entire VTT framework is initialized, check to see if we should perform a data migration
 */
Hooks.once("ready", async () => {

    console.info(`${SYSTEM_ID} : Ready...`);

    const version = game.settings.get(SYSTEM_ID, "ariaVersion");
    if ( ["aria", "stars", "contemporain"].includes(version) ) {
        console.info("Aria Skin : " + version);
    }
    else if ( game.user.isGM ) {
        await game.settings.set(SYSTEM_ID, "ariaVersion", "aria");
        console.info("Aria Skin Reset : aria");
    }

    await game.aria.config.getProfessions();
    await game.aria.config.getOrigines();
    await game.aria.config.getCompetences();
    await game.aria.config.getCompetencesSpe();

    console.info("-------------------------------------System Initialized.");

    // Determine whether a system migration is required and feasible
    if ( !game.user.isGM ) return;
    const cv = game.settings.get(SYSTEM_ID, "systemMigrationVersion");
    const totalDocuments = game.actors.size;
    if ( !cv && totalDocuments === 0 ) return game.settings.set(SYSTEM_ID, "systemMigrationVersion", game.system.version);
    if ( cv && !foundry.utils.isNewerVersion(game.system.flags.needsMigrationVersion, cv) ) return;

    const characters = game.actors.filter(act => act.type === "character");
    for (const charac of characters) {
        if ( charac.items.some(item => (item.type === "competence") && (item.name === "Modélisation")) ) {
            if (!charac.getDefaultHand()) await charac.createDefaultCards();
        }
        await charac.update({
            "prototypeToken.actorLink": true,
            "prototypeToken.sight.enabled": true,
            "prototypeToken.disposition": CONST.TOKEN_DISPOSITIONS.FRIENDLY
        });
    }

    await game.settings.set(SYSTEM_ID, "systemMigrationVersion", game.system.version);
    console.info("-------------------------------------System Migrated.");
});

Hooks.on("renderChatMessageHTML", (message, html, context) => AriaChat.sortCustomAgeChatCards(message, html, context));

Hooks.on("updateActor", (actor, change, options, userId) => {
    // updating playerList with users character up-to-date data
    ui.players?.render();

    if ( actor.type !== "character" ) return;
    if ( !change.ownership || (game.userId !== userId) ) return;
    if ( !actor.items.some(item => (item.type === "competence") && (item.name === "Modélisation")) ) return;

    // Synchronise les permissions de la main, du deck et de la défausse avec celles de l'acteur.
    // DO NOT PUT ANYTHING ELSE IN THESE UPDATES! diff:false, recursive:false can easily nuke stuff
    const ownership = actor.getCardOwnership();
    for ( const stack of [actor.getDefaultHand(), actor.getDefaultDeck(), actor.getDefaultDiscard()] ) {
        if ( stack ) stack.update({ ownership }, { diff: false, recursive: false });
    }
});
