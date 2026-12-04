/**
 * Fiche d'acteur Aria, basée sur ActorSheetV2 (ApplicationV2) pour Foundry v14.
 */
import {SYSTEM_ID} from "../config.js";
import {Competence} from "../controllers/competence.js";
import {Profession} from "../controllers/profession.js";
import {Origines} from "../controllers/origines.js";
import {AriaRoll} from "../controllers/roll.js";
import {Traversal} from "../utils/traversal.js";
import {AriaItem} from "../items/item.js";
import {confirmDialog, formDialog} from "../utils/dialogs.js";

const {HandlebarsApplicationMixin} = foundry.applications.api;
const {ActorSheetV2} = foundry.applications.sheets;

export class AriaActorSheet extends HandlebarsApplicationMixin(ActorSheetV2) {

    /** @override */
    static DEFAULT_OPTIONS = {
        classes: ["aria", "sheet", "actor", "themed", "theme-light"],
        position: {width: 910, height: 920},
        window: {resizable: true},
        form: {submitOnChange: true, closeOnSubmit: false}
    };

    /** Onglet actif par défaut */
    tabGroups = {primary: "stats"};

    /**
     * Hauteur par défaut de la fenêtre selon la version d'Aria choisie (à surcharger).
     * @returns {number|undefined}
     */
    static defaultHeight() {
        return undefined;
    }

    /** @inheritDoc */
    _initializeApplicationOptions(options) {
        const initialized = super._initializeApplicationOptions(options);
        const height = this.constructor.defaultHeight();
        if ( height ) initialized.position.height = height;
        return initialized;
    }

    /* -------------------------------------------- */
    /*  Rendu                                       */
    /* -------------------------------------------- */

    /** @override */
    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        const actorData = this.actor.toObject(false);

        Object.assign(context, {
            owner: this.actor.isOwner,
            limited: this.actor.limited,
            options: this.options,
            editable: this.isEditable,
            config: CONFIG.ARIA,
            systemId: SYSTEM_ID,
            actor: actorData,
            system: actorData.system,
            items: actorData.items.sort((a, b) => (a.sort || 0) - (b.sort || 0)),
            tabGroups: this.tabGroups
        });

        context.biographyHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
            context.system.description ?? "", {
                secrets: this.actor.isOwner,
                relativeTo: this.actor
            });

        return context;
    }

    /** @inheritDoc */
    async _onRender(context, options) {
        await super._onRender(context, options);
        const html = this.element;

        // Onglets
        if ( html.querySelector(`.tabs [data-group="primary"][data-tab="${this.tabGroups.primary}"]`) ) {
            this.changeTab(this.tabGroups.primary, "primary", {force: true, updatePosition: false});
        }
        this._resizeSheetBody();

        // Everything below here is only needed if the sheet is editable
        if ( !this.isEditable ) return;

        const on = (selector, type, handler) => {
            for ( const el of html.querySelectorAll(selector) ) el.addEventListener(type, handler);
        };

        // Ouvrir un compendium
        on(".aria-compendium-pack", "click", ev => {
            if ( ev.target.closest(".item-delete") ) return;
            ev.preventDefault();
            game.packs.get(ev.currentTarget.dataset.pack)?.render(true);
        });

        // Création
        on(".item-create.new-capa", "click", ev => {
            ev.preventDefault();
            return Competence.create(this.actor);
        });
        on(".item-create.new-capa-spe", "click", ev => {
            ev.preventDefault();
            return Competence.create(this.actor, true);
        });
        on(".item-create.new-item", "click", ev => {
            ev.preventDefault();
            return AriaItem.createForActor(this.actor);
        });
        on(".competence-create", "click", ev => {
            ev.preventDefault();
            return Competence.create(this.actor);
        });

        // Jets de dés (clic : jet direct, clic droit : options)
        on(".rollable", "click", ev => {
            ev.preventDefault();
            return this._onRoll(ev, false);
        });
        on(".rollable", "contextmenu", ev => {
            ev.preventDefault();
            return this._onRoll(ev, true);
        });

        on(".competence-toggle", "click", ev => {
            ev.preventDefault();
            const desc = ev.currentTarget.closest(".competence")?.querySelector(".competence-description");
            if ( desc ) desc.style.display = (desc.style.display === "none") ? "" : "none";
        });

        // Equip/Unequip items
        on(".item-equip", "click", ev => {
            ev.preventDefault();
            const item = this._getItemFromEvent(ev);
            if ( item ) return item.update({"system.equiped": !item.system.equiped});
        });

        // Quantités
        on(".item-qty", "click", ev => {
            ev.preventDefault();
            const item = this._getItemFromEvent(ev);
            if ( item ) return item.update({"system.qty": (Number(item.system.qty) || 0) + 1});
        });
        on(".item-qty", "contextmenu", ev => {
            ev.preventDefault();
            const item = this._getItemFromEvent(ev);
            if ( item ) return item.update({"system.qty": Math.max((Number(item.system.qty) || 0) - 1, 0)});
        });

        // Score et bonus des compétences
        on(".capa_score", "change", ev => {
            ev.preventDefault();
            ev.stopPropagation();
            const item = this._getItemFromEvent(ev);
            if ( !item ) return;
            const score = Math.clamp(Number(ev.currentTarget.value) || 0, 0, 100);
            return item.update({"system.score": score});
        });
        on(".capa_bonus", "change", ev => {
            ev.preventDefault();
            ev.stopPropagation();
            const item = this._getItemFromEvent(ev);
            if ( !item ) return;
            const value = String(ev.currentTarget.value).trim();
            const bonus = ((value.charAt(0) === "-") || (value.charAt(0) === "+")) ? value : `+${value || 0}`;
            return item.update({"system.bonus": bonus});
        });

        on(".item-edit", "click", this._onEditItem.bind(this));
        on(".calc-comp", "click", this._onCalcComp.bind(this));
        on(".item-delete", "click", ev => this._onDeleteItem(ev));
        on(".carte_magie", "click", this.onOpenMagicCards.bind(this));
    }

    /** @inheritDoc */
    _onPosition(position) {
        super._onPosition?.(position);
        this._resizeSheetBody();
    }

    /**
     * Ajuste la hauteur de la zone des onglets à la taille de la fenêtre (comme la version V1).
     * @protected
     */
    _resizeSheetBody() {
        const sheetBody = this.element?.querySelector(".sheet-body");
        const height = this.position?.height;
        if ( !sheetBody || !Number.isFinite(height) ) return;
        sheetBody.style.height = `${height - 192}px`;
    }

    /* -------------------------------------------- */
    /*  Soumission du formulaire                     */
    /* -------------------------------------------- */

    /** @override */
    _prepareSubmitData(event, form, formData, updateData) {
        const submitData = super._prepareSubmitData(event, form, formData, updateData);
        // Les PV restants sont toujours "PV max - blessures"
        const hp = submitData.system?.attributes?.hp;
        if ( hp && (("bonus" in hp) || ("max" in hp)) ) {
            const max = Number(hp.max ?? this.actor.system.attributes.hp.max) || 0;
            const bonus = Number(hp.bonus ?? this.actor.system.attributes.hp.bonus) || 0;
            hp.value = max - bonus;
        }
        return submitData;
    }

    /* -------------------------------------------- */
    /*  Helpers                                     */
    /* -------------------------------------------- */

    /**
     * Retrouve l'objet de l'acteur correspondant à l'élément cliqué.
     * @param {Event} event
     * @returns {Item|undefined}
     */
    _getItemFromEvent(event) {
        const li = event.currentTarget.closest("[data-item-id]");
        return li ? this.actor.items.get(li.dataset.itemId) : undefined;
    }

    async _onEditItem(event) {
        event.preventDefault();
        const li = event.currentTarget.closest("[data-item-id]");
        if ( !li ) return;
        const id = li.dataset.itemId;
        const type = li.dataset.itemType || "item";
        const pack = li.dataset.pack || null;

        // look first in actor owned items, then into world/compendiums items
        const entity = this.actor.items.get(id) ?? await Traversal.getEntity(id, type, pack);
        if ( entity ) return entity.sheet.render(true);
    }

    async _onCalcComp(event) {
        event.preventDefault();
        const ok = await confirmDialog("Calcul des compétences",
            "<p>Voulez-vous (re)calculer automatiquement les pourcentages des compétences de ce personnage en fonction de ses valeurs de caractéristiques ?<br/><br/>ex : \"Discrétion\"  ( (Dextérité+Charisme) / 2 ) x 5 <br/><br/>Attention les valeurs actuelles seront remplacées.<br/><br/></p>");
        if ( ok ) return this._updateCompValue();
    }

    async _updateCompValue() {
        const stats = this.actor.system.stats;
        const statByAbbrev = {};
        for ( const key of ["str", "dex", "end", "int", "cha", "intu"] ) {
            statByAbbrev[game.i18n.localize(`ARIA.stats.${key}.abbrev`)] = Number(stats[key]?.base) || 0;
        }

        const updates = this.actor.items
            .filter(item => (item.type === "competence") && (item.system.special === false))
            .map(item => {
                let score = (statByAbbrev[item.system.link1] ?? 0) + (statByAbbrev[item.system.link2] ?? 0);
                score = Math.min(Math.floor(score / 2) * 5, 100);
                return {_id: item.id, "system.score": score};
            });
        if ( updates.length ) return this.actor.updateEmbeddedDocuments("Item", updates);
    }

    /* -------------------------------------------- */
    /* DELETE EVENTS CALLBACKS                      */
    /* -------------------------------------------- */

    _onDeleteItem(event) {
        event.preventDefault();
        event.stopPropagation();
        const item = this._getItemFromEvent(event);
        if ( !item ) return;
        switch (item.type) {
            case "profession" :
                return Profession.removeFromActor(this.actor, event, item);
            case "origine" :
                return Origines.removeFromActor(this.actor, event, item);
            default:
                return this.actor.deleteEmbeddedDocuments("Item", [item.id]);
        }
    }

    /* -------------------------------------------- */
    /* ROLL EVENTS CALLBACKS                        */
    /* -------------------------------------------- */

    async getRollOptions(templatePath, dialogTitle, data={}) {
        return formDialog(templatePath, dialogTitle, data);
    }

    /**
     * Initiates a roll from any kind depending on the "data-roll-type" attribute
     * @param {Event} event the roll event
     * @param {boolean} forceConfig  Afficher la boîte d'options
     * @private
     */
    async _onRoll(event, forceConfig) {
        // L'élément est mémorisé : event.currentTarget n'est plus disponible après un "await"
        const elt = event.currentTarget;
        const rollEvent = {currentTarget: elt, shiftKey: event.shiftKey};
        const rolltype = elt.dataset.rollType;
        const optionsTemplate = `systems/${SYSTEM_ID}/templates/config/skill-options.hbs`;

        let extraOptions = {
            rollType : "PUBLIC",
            bonusMalus : "+0",
            multi : 1,
        };

        const configJet = {
            showGM : true,
        };

        if (event.shiftKey) {
            configJet.checkGM = true;
            extraOptions.rollType = "BLIND";
        }

        switch (rolltype) {
            case "skillcheck" :
                if ( game.settings.get(SYSTEM_ID, "carac100") ) {
                    if ( forceConfig ) {
                        configJet.showBonus = true;
                        extraOptions = await this.getRollOptions(optionsTemplate, "Configuration du jet de caractéristique", configJet);
                        if (extraOptions.cancelled) return;
                        extraOptions.multi = 1;
                    }
                }
                else {
                    configJet.showBonus = true;
                    configJet.showMulti = true;
                    extraOptions = await this.getRollOptions(optionsTemplate, "Configuration du jet de caractéristique", configJet);
                    if (extraOptions.cancelled) return;
                }
                if (extraOptions.bonusMalus == "0") extraOptions.bonusMalus = "+0";
                return AriaRoll.skillCheck(null, this.actor, rollEvent, extraOptions.multi, extraOptions.rollType, extraOptions.bonusMalus);

            case "competencycheck" :
                if ( forceConfig ) {
                    configJet.showBonus = true;
                    extraOptions = await this.getRollOptions(optionsTemplate, "Configuration du jet de compétence", configJet);
                    if (extraOptions.cancelled) return;
                    if (extraOptions.bonusMalus == "0") extraOptions.bonusMalus = "+0";
                }
                return AriaRoll.competencyCheck(null, this.actor, rollEvent, extraOptions.bonusMalus, extraOptions.rollType);

            case "weapon" :
                if ( forceConfig ) {
                    configJet.checkGM = true;
                    extraOptions = await this.getRollOptions(optionsTemplate, "Configuration du jet d'attaque", configJet);
                    if (extraOptions.cancelled) return;
                }
                return AriaRoll.rollWeapon(null, this.actor, rollEvent, extraOptions.rollType);

            case "initiative" :
                if ( forceConfig ) {
                    configJet.checkGM = true;
                    extraOptions = await this.getRollOptions(optionsTemplate, "Configuration du jet d'initiative", configJet);
                    if (extraOptions.cancelled) return;
                }
                return AriaRoll.rollInitiative(null, this.actor, rollEvent, extraOptions.rollType);
        }
    }

    /* -------------------------------------------- */
    /* DROP EVENTS CALLBACKS                        */
    /* -------------------------------------------- */

    /** @override */
    async _onDropActor(event, actor) {
        return null;
    }

    async _addItemToInventory(itemData) {
        const similarItem = this.actor.items.find(i => (i.type === "item")
            && (i.system.properties?.stackable === true) && (i.name === itemData.name));

        if ( !similarItem ) {
            return this.actor.createEmbeddedDocuments("Item", [itemData]);
        }
        return similarItem.update({
            "system.qty": (Number(similarItem.system.qty) || 0) + Math.max(Number(itemData.system.qty) || 0, 1)
        });
    }

    /**
     * Handle dropping of an Item onto the Actor Sheet
     * @param {DragEvent} event     The concluding DragEvent
     * @param {Item} item           The dropped Item document
     * @override
     */
    async _onDropItem(event, item) {
        if ( !this.actor.isOwner ) return null;
        const itemData = item.toObject();
        delete itemData._id;

        switch (itemData.type) {
            case "profession" :
                return Profession.addToActor(this.actor, event, itemData);
            case "origine" :
                return Origines.addToActor(this.actor, event, itemData);
        }

        const sourceActor = item.parent instanceof Actor ? item.parent : null;
        if ( !sourceActor ) return this._addItemToInventory(itemData);

        // Tri au sein du même acteur
        if ( sourceActor.uuid === this.actor.uuid ) return this._onSortItem(event, item);

        // Depuis un autre acteur : copie ou déplacement (MAJ inverse le comportement)
        const moveSetting = game.settings.get(SYSTEM_ID, "moveItem") === "1";
        const moveItem = moveSetting !== event.shiftKey;
        if ( !moveItem ) return this._addItemToInventory(itemData);

        const ok = await confirmDialog("Déplacer l'objet", "<p>Etes-vous sûr de vouloir déplacer cet objet ?</p>",
            {defaultYes: true});
        if ( !ok ) return null;
        await sourceActor.deleteEmbeddedDocuments("Item", [item.id]);
        return this._addItemToInventory(itemData);
    }

    async onOpenMagicCards(event) {
        event?.preventDefault();
        if ( !this.actor.getDefaultHand() ) await this.actor.createDefaultCards();
        const cardHand = this.actor.getDefaultHand();
        if ( cardHand ) cardHand.sheet.render(true);
    }
}
