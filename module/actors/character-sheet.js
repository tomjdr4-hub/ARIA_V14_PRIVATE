/**
 * Fiche de personnage (types "character" et "npc").
 */
import {SYSTEM_ID} from "../config.js";
import {AriaActorSheet} from "./actor-sheet.js";

export class AriaCharacterSheet extends AriaActorSheet {

    static defaultHeight() {
        switch ( game.settings.get(SYSTEM_ID, "ariaVersion") ) {
            case "stars": return 850;
            case "contemporain": return 780;
            default: return 920;
        }
    }

    /** @override */
    static DEFAULT_OPTIONS = {
        classes: ["character"],
        position: {width: 910, height: 920}
    };

    /** @override */
    static PARTS = {
        sheet: {template: `systems/${SYSTEM_ID}/templates/actors/character/character-sheet.hbs`}
    };
}
