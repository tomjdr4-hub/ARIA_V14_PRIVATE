import {SYSTEM_ID} from "../config.js";

/**
 * Correspondance entre les types de jets d'Aria et les modes de message de Foundry v14
 * (CONFIG.ChatMessage.modes : public, gm, blind, self).
 */
const MESSAGE_MODES = {
    PUBLIC: "public",
    BLIND: "blind",
    SELF: "self",
    PRIVATE: "gm"
};

/**
 * Chemin d'un template de carte de chat du système.
 * @param {string} name
 */
export function chatTemplate(name) {
    return `systems/${SYSTEM_ID}/templates/chat/${name}`;
}

/**
 * Crée le message de chat d'un jet.
 * @param {Roll} roll               Le jet déjà évalué
 * @param {Actor} actor             L'acteur qui lance
 * @param {string} template         Chemin du template de la carte
 * @param {object} context          Données du template
 * @param {string} rollType         PUBLIC | BLIND | SELF | PRIVATE
 */
export async function sendRollMessage(roll, actor, template, context, rollType="PUBLIC") {
    const chatData = {
        author: game.user.id,
        speaker: ChatMessage.getSpeaker({actor}),
        rolls: [roll],
        content: await foundry.applications.handlebars.renderTemplate(template, context),
        sound: CONFIG.sounds.dice
    };
    ChatMessage.applyMode(chatData, MESSAGE_MODES[rollType] ?? "public");
    return ChatMessage.create(chatData);
}
