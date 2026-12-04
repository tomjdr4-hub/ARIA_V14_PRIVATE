/**
 * Fiche d'objet Aria (objets, compétences, professions, origines), basée sur ItemSheetV2.
 */
import {SYSTEM_ID} from "../config.js";
import {ArrayUtils} from "../utils/array-utils.js";
import {Traversal} from "../utils/traversal.js";

const {HandlebarsApplicationMixin} = foundry.applications.api;
const {ItemSheetV2} = foundry.applications.sheets;
const TextEditor = foundry.applications.ux.TextEditor.implementation;

export class GlobalAriaItemSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

    /** @override */
    static DEFAULT_OPTIONS = {
        classes: ["aria", "sheet", "item", "themed", "theme-light"],
        position: {width: 600, height: 680},
        window: {resizable: true},
        form: {submitOnChange: true, closeOnSubmit: false}
    };

    /** @inheritDoc */
    _initializeApplicationOptions(options) {
        const initialized = super._initializeApplicationOptions(options);
        initialized.classes.push(initialized.document.type);
        return initialized;
    }

    /* -------------------------------------------- */

    /** @override */
    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        const itemData = this.item.toObject(false);

        Object.assign(context, {
            owner: this.item.isOwner,
            editable: this.isEditable,
            config: CONFIG.ARIA,
            systemId: SYSTEM_ID,
            item: itemData,
            system: itemData.system,
            itemType: game.i18n.localize(`TYPES.Item.${itemData.type}`),
            itemProperties: this._getItemProperties(itemData),
            optionsCaracDrop: CONFIG.ARIA.caracDropdown,
            optionsBodyDrop: CONFIG.ARIA.bodyDropdown,
            optionsRarityDrop: CONFIG.ARIA.rarityDropdown,
            optionsSubCatDrop: CONFIG.ARIA.itemSubCategories
        });

        context.descriptionHTML = await TextEditor.enrichHTML(itemData.system.description ?? "", {
            secrets: this.item.isOwner,
            relativeTo: this.item
        });

        return context;
    }

    /** @inheritDoc */
    async _onRender(context, options) {
        await super._onRender(context, options);
        const html = this.element;

        // Zones de dépôt (professions / origines)
        if ( this.isEditable ) {
            html.addEventListener("dragover", ev => ev.preventDefault());
            html.addEventListener("drop", this._onDrop.bind(this));
        }

        for ( const el of html.querySelectorAll(".droppable") ) {
            el.addEventListener("dragover", ev => el.classList.add("dragging"));
            el.addEventListener("dragleave", ev => el.classList.remove("dragging"));
            el.addEventListener("drop", ev => el.classList.remove("dragging"));
        }

        // Display item sheet
        for ( const el of html.querySelectorAll(".item-name, .item-edit") ) {
            el.addEventListener("click", this._onEditItem.bind(this));
        }
        // Delete items
        if ( this.isEditable ) {
            for ( const el of html.querySelectorAll(".item-delete") ) {
                el.addEventListener("click", this._onDeleteItem.bind(this));
            }
        }
    }

    /* -------------------------------------------- */
    /*  Drag & drop                                 */
    /* -------------------------------------------- */

    async _onDrop(event) {
        event.preventDefault();
        if ( !this.isEditable ) return false;
        const data = TextEditor.getDragEventData(event);
        if ( data?.type !== "Item" ) return false;
        event.stopPropagation();
        const item = await Item.implementation.fromDropData(data);
        if ( item ) return this._onDropItem(event, item);
    }

    /**
     * Seules les compétences peuvent être ajoutées à une profession ou une origine.
     * @param {DragEvent} event
     * @param {Item} item
     */
    async _onDropItem(event, item) {
        switch (this.item.type) {
            case "profession" :
            case "origine" :
                if ( item.type === "competence" ) return this._onDropCompetenceItem(event, item.toObject());
                ui.notifications.error("Seules les compétences peuvent être ajoutées.");
                return;
            default:
                return;
        }
    }

    _onDropCompetenceItem(event, itemData) {
        const caps = foundry.utils.deepClone(this.item.system.competences);
        if ( !Array.isArray(caps) ) return ui.notifications.error("Ajout de cette compétence impossible.");
        if ( ArrayUtils.findById(caps, itemData._id) ) return ui.notifications.error("Cette compétence existe déja.");
        caps.push(itemData);
        return this.item.update({"system.competences": caps});
    }

    /* -------------------------------------------- */

    async _onEditItem(ev){
        ev.preventDefault();
        const li = ev.currentTarget.closest(".item");
        if ( !li ) return;
        const id = li.dataset.itemId;
        const itemType = li.dataset.itemType;

        // Compétence intégrée à une profession/origine : on l'affiche depuis les données stockées
        const embedded = (this.item.system.competences ?? []).find(c => c._id === id);
        let pack = null;
        switch(itemType){
            case "origine" : pack = `${SYSTEM_ID}.origines`; break;
            case "profession" : pack = `${SYSTEM_ID}.professions`; break;
            case "competence" : pack = `${SYSTEM_ID}.competences`; break;
        }
        let entity = pack ? await Traversal.getEntity(id, "item", pack) : null;
        if ( !entity && embedded ) entity = new Item.implementation(embedded);
        if ( entity ) entity.sheet.render(true);
    }

    /* -------------------------------------------- */

    _onDeleteItem(ev){
        ev.preventDefault();
        const li = ev.currentTarget.closest(".item");
        if ( !li ) return;
        const id = li.dataset.itemId;
        if ( li.dataset.itemType !== "competence" ) return;
        const caps = foundry.utils.deepClone(this.item.system.competences ?? []);
        ArrayUtils.removeObjectById(caps, id);
        return this.item.update({"system.competences": caps});
    }

    /* -------------------------------------------- */

    /**
     * Get the Array of item properties which are used in the small sidebar of the description tab
     * @return {Array}
     * @private
     */
    _getItemProperties(item) {
        const props = [];
        if ( item.type === "item" ) {
            const entries = Object.entries(item.system.properties ?? {});
            props.push(...entries.filter(e => e[1] === true).map(e => game.aria.config.itemProperties[e[0]]));
        }
        return props.filter(p => !!p);
    }
}
