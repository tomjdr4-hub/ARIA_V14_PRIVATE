/**
 * Menu de configuration des paquets de cartes de magie (main, deck et défausse de chaque personnage).
 */
import {SYSTEM_ID} from "../config.js";

const {ApplicationV2, HandlebarsApplicationMixin} = foundry.applications.api;

export default class cardsSettingMenu extends HandlebarsApplicationMixin(ApplicationV2) {

    /** @override */
    static DEFAULT_OPTIONS = {
        id: "aria-card-settings",
        tag: "form",
        classes: ["aria", "aria-card-settings", "themed", "theme-light"],
        window: {title: "Configuration des paquets de cartes de Magie", resizable: true},
        position: {width: 1000, height: "auto"},
        form: {
            handler: cardsSettingMenu.#onSubmit,
            submitOnChange: false,
            closeOnSubmit: true
        },
        actions: {
            cancel: cardsSettingMenu.#onCancel
        }
    };

    /** @override */
    static PARTS = {
        form: {template: `systems/${SYSTEM_ID}/templates/cards/cardSettingMenu.hbs`}
    };

    /**
     * Les personnages qui possèdent la compétence "Modélisation" (magie).
     * @returns {Actor[]}
     */
    static getMagicCharacters() {
        return game.actors.filter(act => (act.type === "character")
            && act.items.some(item => (item.type === "competence") && (item.name === "Modélisation")));
    }

    /** @override */
    async _prepareContext(options) {
        return {
            isGM: game.user.isGM,
            deckList: game.cards.contents,
            decksByActorID: cardsSettingMenu.getMagicCharacters()
        };
    }

    /** @inheritDoc */
    async _onRender(context, options) {
        await super._onRender(context, options);
        for ( const select of this.element.querySelectorAll("select.selectCards") ) {
            select.addEventListener("change", () => this.checkDoubled());
        }
        this.checkDoubled();
    }

    /**
     * Enregistre l'association personnage -> main / deck / défausse.
     * @this {cardsSettingMenu}
     */
    static async #onSubmit(event, form, formData) {
        const data = foundry.utils.expandObject(formData.object);
        const current = game.settings.get(SYSTEM_ID, "deckSetting");
        const setting = {
            decksByActorID: {...current.decksByActorID, ...(data.decksByActorID ?? {})},
            handsByActorID: {...current.handsByActorID, ...(data.handsByActorID ?? {})},
            discardsByActorID: {...current.discardsByActorID, ...(data.discardsByActorID ?? {})},
            actorsByDeckID: {},
            actorsByHandsID: {},
            actorsByDiscardsID: {}
        };
        for ( const [actorId, id] of Object.entries(setting.decksByActorID) ) if ( id ) setting.actorsByDeckID[id] = actorId;
        for ( const [actorId, id] of Object.entries(setting.handsByActorID) ) if ( id ) setting.actorsByHandsID[id] = actorId;
        for ( const [actorId, id] of Object.entries(setting.discardsByActorID) ) if ( id ) setting.actorsByDiscardsID[id] = actorId;
        await game.settings.set(SYSTEM_ID, "deckSetting", setting);
        ui.notifications.info("Configuration des paquets enregistrée.");
    }

    static #onCancel() {
        return this.close();
    }

    /**
     * Signale les paquets sélectionnés plusieurs fois et bloque l'enregistrement tant qu'il y a des doublons.
     */
    checkDoubled() {
        const selects = [...this.element.querySelectorAll("select.selectCards")];
        const counts = {};
        for ( const select of selects ) counts[select.value] = (counts[select.value] ?? 0) + 1;
        for ( const select of selects ) select.classList.toggle("doubled", !!select.value && (counts[select.value] > 1));

        const submitButton = this.element.querySelector('button[type="submit"]');
        if ( !submitButton ) return;
        const hasDoubles = !!this.element.querySelector(".doubled");
        submitButton.disabled = hasDoubles;
        submitButton.innerText = hasDoubles ? "Supprimer les doubles" : "Enregistrer";
    }
}
