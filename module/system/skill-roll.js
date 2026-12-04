import {chatTemplate, sendRollMessage} from "./roll-message.js";

export class AriaSkillRoll {

    constructor(label, calcLabel, cmpValue){
        this._label = label;
        this._calcLabel = calcLabel;
        this._formula = "1d100";
        this._cmpValue = cmpValue;
    }

    async roll(actor, rollType){
        const r = new Roll(this._formula);
        await r.evaluate();

        const result = r.total;
        const isSuccess = result <= this._cmpValue;

        const templateContextData = {
            actor: actor,
            label: this._label,
            calcLabel: this._calcLabel,
            cmpValue: this._cmpValue,

            isCritical: (result <= 5),
            isFumble: (result >= 96),

            isPerfect: (result === 1),
            isTotalFumble: (result === 100),

            isSuccess: isSuccess,
            result: result,
        };

        return sendRollMessage(r, actor, chatTemplate("carac-card.hbs"), templateContextData, rollType);
    }
}
