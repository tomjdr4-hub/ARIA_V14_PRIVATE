import {SYSTEM_ID} from "../config.js";
import {AriaSkillRoll} from "../system/skill-roll.js";
import {AriaDamageRoll} from "../system/dmg-roll.js";
import {AriaInitiativeRoll} from "../system/init-roll.js";

/**
 * Convertit une valeur saisie ("12", "+10", "-5", "") en nombre.
 * Remplace les anciens appels à eval() sur les valeurs de la fiche.
 * @param {*} value
 * @returns {number}
 */
function toNumber(value) {
    const n = Number(String(value ?? "").replace(/\s+/g, ""));
    return Number.isFinite(n) ? n : 0;
}

/**
 * Normalise un modificateur en chaîne signée ("+10", "-5", "+0").
 * @param {*} value
 * @returns {string}
 */
function signed(value) {
    const s = String(value ?? "").trim();
    if ( !s ) return "+0";
    return ((s.charAt(0) === "-") || (s.charAt(0) === "+")) ? s : `+${s}`;
}

export class AriaRoll {
    static options() {
        return { classes: ["aria", "dialog"] };
    }

    /**
     * Handles skill check rolls
     * @param {object} data
     * @param {Actor} actor
     * @param {Event} event         event.currentTarget est l'élément qui a déclenché le jet
     * @param {number} multiplier
     * @param {string} rollType
     * @param {string} bonus
     */
    static skillCheck(data, actor, event, multiplier, rollType = "PUBLIC", bonus = "+0") {
        const elt = event.currentTarget;
        const base = toNumber(elt.dataset.rollingValue);
        multiplier = toNumber(multiplier) || 1;
        bonus = signed(bonus);
        const cmpValue = (base * multiplier) + toNumber(bonus);
        let label = elt.dataset.rolling;
        label = (label) ? game.i18n.localize(label) : null;

        let calcLabel;
        if (multiplier !== 1) {
            calcLabel = (bonus !== "+0") ? `(${base}x${multiplier})${bonus}` : `${base}x${multiplier}`;
        } else {
            calcLabel = (bonus !== "+0") ? `${base}${bonus}` : base;
        }

        return new AriaSkillRoll(label, calcLabel, cmpValue).roll(actor, rollType);
    }

    static competencyCheck(data, actor, event, modifier, rollType = "PUBLIC") {
        const elt = event.currentTarget;
        const keyValue = toNumber(elt.dataset.rollingValue);
        const bonus = signed(elt.dataset.rollingBonus);
        modifier = signed(modifier);

        const bonusValue = toNumber(bonus);
        const modifierValue = toNumber(modifier);

        const cmpValue = keyValue + bonusValue + modifierValue;
        const label = elt.getAttribute("title");
        let calcLabel = keyValue;

        if (modifierValue < 0) calcLabel = calcLabel + modifier;
        else if (modifierValue > 0) calcLabel = calcLabel + "+" + modifierValue;

        if (bonusValue < 0) calcLabel = calcLabel + bonus;
        else if (bonusValue > 0) calcLabel = calcLabel + "+" + bonusValue;

        return new AriaSkillRoll(label, calcLabel, cmpValue).roll(actor, rollType);
    }

    /**
     * Handles weapon damage rolls
     */
    static rollWeapon(data, actor, event, rollType = "PUBLIC") {
        const elt = event.currentTarget;
        let formula = elt.dataset.rollFormula;
        const label = elt.dataset.rollWeaponName;
        const img = elt.dataset.rollWeaponImg;

        if (game.settings.get(SYSTEM_ID, "carac100")) {
            const valTMP = toNumber(actor.system.stats.str.base) + toNumber(actor.system.stats.dex.base);
            if (valTMP < 41) formula += '+1';
            else if (valTMP < 81) formula += '+2';
            else if (valTMP < 121) formula += '+3';
            else if (valTMP < 141) formula += '+4';
            else formula += '+5';
        }

        return new AriaDamageRoll(label, formula, img).roll(actor, rollType);
    }

    /**
     * Handles initiative rolls
     */
    static rollInitiative(data, actor, event, rollType = "PUBLIC") {
        const elt = event.currentTarget;
        const formula = elt.dataset.rollFormula;
        return new AriaInitiativeRoll("Initiative", formula, "").roll(actor, rollType);
    }
}
