/**
 * Set properties of elements inside cards rendered on chat.
 * Appelé par le hook "renderChatMessageHTML" (v13+), qui fournit un HTMLElement (et non plus jQuery).
 * @param {ChatMessage} message     The ChatMessage document being rendered
 * @param {HTMLElement} html        The rendered HTML element of the message
 */
export function sortCustomAgeChatCards(message, html) {
    if ( !message.content?.includes("aria-roll-chat") ) return;

    // Affiche la carte Aria à la place du rendu standard du jet de dés
    const content = html.querySelector(".message-content");
    if ( content ) content.innerHTML = message.content;

    if ( html.querySelector(".aria-roll-chat") ) _handleAgeRollVisibility(html, message);
}

/**
 * Set visibility properties for buttons and blind-roll segments
 *
 * @param {HTMLElement} html        The chat card being processed
 * @param {ChatMessage} message     The ChatMessage document
 */
function _handleAgeRollVisibility(html, message) {
    const isBlind = message.blind;
    const whisperTo = message.whisper ?? [];
    const author = message.author?.id;
    const userId = game.user.id;

    for ( const el of html.querySelectorAll(".aria-roll-chat") ) {
        const canSee = (whisperTo.includes(userId) || (whisperTo.length < 1) || (author === userId)) && !isBlind;
        if ( canSee || (isBlind && whisperTo.includes(userId)) ) {
            el.querySelector(".blind-roll-card")?.remove();
        } else {
            el.querySelector(".regular-roll-card")?.remove();
        }
    }
}
