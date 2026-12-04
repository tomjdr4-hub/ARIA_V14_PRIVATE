/**
 * Fiche de butin (type "loot").
 */
import {SYSTEM_ID} from "../config.js";
import {AriaActorSheet} from "./actor-sheet.js";

export class AriaLootSheet extends AriaActorSheet {

    static defaultHeight() {
        return (game.settings.get(SYSTEM_ID, "ariaVersion") === "aria") ? 770 : 730;
    }

    /** @override */
    static DEFAULT_OPTIONS = {
        classes: ["loot"],
        position: {width: 770, height: 770}
    };

    /** @override */
    static PARTS = {
        sheet: {template: `systems/${SYSTEM_ID}/templates/actors/loot/loot-sheet.hbs`}
    };

    /** Le butin n'a qu'un onglet */
    tabGroups = {primary: "inventory"};
}
