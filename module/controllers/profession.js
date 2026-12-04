import {confirmDialog} from "../utils/dialogs.js";

export class Profession {

    static addToActor(actor, event, itemData) {
        if (actor.items.filter(item => item.type === "profession").length > 0) {
            ui.notifications.error("Vous avez déjà une profession.");
            return false;
        }
        const competences = foundry.utils.duplicate(itemData.system.competences ?? []);
        competences.push(itemData);
        return actor.createEmbeddedDocuments("Item", competences);
    }

    static async removeFromActor(actor, event, entity) {
        const ok = await confirmDialog("Supprimer la profession ?",
            `<p>Etes-vous sûr de vouloir supprimer la profession de ${actor.name} ?</p>`);
        if ( ok ) return actor.deleteEmbeddedDocuments("Item", [entity.id]);
    }
}
