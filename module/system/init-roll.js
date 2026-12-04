import {chatTemplate, sendRollMessage} from "./roll-message.js";

export class AriaInitiativeRoll {
    constructor(label, formula, img){
        this._label = label;
        this._formula = '1d6+' + (formula || 0);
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
            text: "",
            isFumble: (result === 0),
            formula: this._formula,
            result: result,
            calc: r.result,
            mod: (r.terms.length > 1),
        };

        return sendRollMessage(r, actor, chatTemplate("initiative-card.hbs"), templateContextData, rollType);
    }
}
