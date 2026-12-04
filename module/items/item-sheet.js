/**
 * Fiche d'objet utilisée pour tous les types d'objets Aria.
 */
import {SYSTEM_ID} from "../config.js";
import {GlobalAriaItemSheet} from "./globalitem-sheet.js";

export class AriaItemSheet extends GlobalAriaItemSheet {
    /** @override */
    static PARTS = {
        sheet: {template: `systems/${SYSTEM_ID}/templates/items/item-sheet.hbs`, scrollable: [".sheet-body"]}
    };
}
