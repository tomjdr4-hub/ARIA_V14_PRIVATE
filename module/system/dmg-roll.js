import {chatTemplate, sendRollMessage} from "./roll-message.js";

export class AriaDamageRoll {
    constructor(label, formula, img){
        this._label = label;
        this._formula = formula;
        this._img = img;
    }

    async roll(actor, rollType){
        const r = new Roll(this._formula);
        await r.evaluate();

        const result = r.total;

        const templateContextData = {
            actor: actor,
            label: this._label,
            img: this._img,
            text: this._buildDamageRollMessage(),
            isFumble: (result === 0),
            formula: this._formula,
            result: result,
            calc: r.result,
            mod: (r.terms.length > 1),
        };

        return sendRollMessage(r, actor, chatTemplate("weapon-card.hbs"), templateContextData, rollType);
    }

    /* -------------------------------------------- */

    _buildDamageRollMessage() {
        const subtitle = `<div><strong>${this._label}</strong></div>`;
        return `<h2 class="damage">Jet de dommages</h2>${subtitle}`;
    }
}
