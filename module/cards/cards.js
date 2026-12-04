/**
 * Pile de cartes Aria : les mouvements de cartes ne génèrent pas de notification automatique dans le chat
 * (le système publie ses propres messages lorsqu'une carte est jouée, défaussée ou piochée).
 */
export class AriaCards extends foundry.documents.Cards {

    /** @override */
    async pass(to, ids, options={}) {
        return super.pass(to, ids, {chatNotification: false, ...options});
    }

    /** @override */
    async deal(to, number=1, options={}) {
        return super.deal(to, number, {chatNotification: false, ...options});
    }

    /** @override */
    async shuffle(options={}) {
        return super.shuffle({chatNotification: false, ...options});
    }
}
