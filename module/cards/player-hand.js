/**
 * Main de cartes magiques d'un personnage, présentée en éventail (ApplicationV2).
 */
import {SYSTEM_ID} from "../config.js";

const {CardHandConfig} = foundry.applications.sheets;

export class AriaPlayerHand extends CardHandConfig {

    /** @override */
    static DEFAULT_OPTIONS = {
        classes: ["aria", "cardsHand", "themed", "theme-light"],
        position: {width: 400, height: 350},
        window: {resizable: false, contentClasses: []},
        actions: {
            drawCard: AriaPlayerHand.#onDrawCard,
            playCard: AriaPlayerHand.#onPlayCard,
            discardCard: AriaPlayerHand.#onDiscardCard,
            focusCard: AriaPlayerHand.#onFocusCard
        }
    };

    /** @override */
    static PARTS = {
        cards: {template: `systems/${SYSTEM_ID}/templates/cards/ariaPlayerHand_evantail.hbs`}
    };

    /* -------------------------------------------- */

    /** @inheritDoc */
    async _onRender(context, options) {
        await super._onRender(context, options);
        this.rotateCards(this.element);
    }

    /**
     * Retrouve l'acteur, le deck et la défausse associés à cette main.
     * @returns {{actor: Actor, deck: Cards, discard: Cards}|null}
     */
    _getHandOwner() {
        const settingData = game.settings.get(SYSTEM_ID, "deckSetting");
        const actor = game.actors.get(settingData.actorsByHandsID?.[this.document.id]);
        if ( !actor ) {
            ui.notifications.warn("Aucun personnage n'est associé à cette main de cartes.");
            return null;
        }
        return {actor, deck: actor.getDefaultDeck(), discard: actor.getDefaultDiscard()};
    }

    _getCard(target) {
        const li = target.closest("[data-card-id]");
        return li ? this.document.cards.get(li.dataset.cardId) : null;
    }

    /* -------------------------------------------- */
    /*  Actions                                     */
    /* -------------------------------------------- */

    static async #onDrawCard() {
        const owner = this._getHandOwner();
        if ( !owner?.deck ) return;
        if ( !owner.deck.cards.size ) return ui.notifications.warn("Le paquet est vide.");
        await this.document.draw(owner.deck, 1, {chatNotification: false});
        await ChatMessage.create({
            author: game.user.id,
            speaker: ChatMessage.getSpeaker({actor: owner.actor}),
            content: `<div class="card-draw flexrow"><h4 class="card-name">Pioche.</h4></div>`
        });
    }

    static async #onPlayCard(event, target) {
        return this._moveToDiscard(target, card => `<div class="card-draw flexrow"><img style="width:75px" src="${card.img}"><span class="card-name">&nbsp;&nbsp;Joue ${card.name}.</span></div><span class="card-desc"><br/>${card.description ?? ""}</span>`);
    }

    static async #onDiscardCard(event, target) {
        return this._moveToDiscard(target, card => `<div class="card-draw flexrow"><img style="width:75px" src="${card.img}"><span class="card-name">Jette ${card.name}</span></div>`);
    }

    static #onFocusCard(event, target) {
        target.closest("li.card")?.classList.toggle("focusedCard");
    }

    /**
     * Passe une carte de la main vers la défausse du personnage et l'annonce dans le chat.
     * @param {HTMLElement} target
     * @param {(card: Card) => string} messageContent
     */
    async _moveToDiscard(target, messageContent) {
        const card = this._getCard(target);
        const owner = this._getHandOwner();
        if ( !card || !owner?.discard ) return;
        const content = messageContent(card);
        await this.document.pass(owner.discard, [card.id], {chatNotification: false});
        await ChatMessage.create({
            author: game.user.id,
            speaker: ChatMessage.getSpeaker({actor: owner.actor}),
            content
        });
    }

    /* -------------------------------------------- */

    rotateCards(html) {
        for ( const area of html.querySelectorAll(".cards") ) {
            const n = area.children.length;
            for ( let i = 0; i < n; i++ ) area.children[i].style.transform = `translateX(${i * 60}px)`;
            area.style.transform = `translateX(${123 - ((n - 1) * 30)}px)`;
        }
    }

    toggleRender() {
        if ( this.rendered ) {
            if ( this.minimized ) return this.maximize();
            return this.close();
        }
        return this.render(true);
    }
}
