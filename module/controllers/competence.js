export class Competence {
    /**
     * Crée une nouvelle compétence sur l'acteur et ouvre sa fiche.
     * @param {Actor} actor
     * @param {boolean} [special=false]   Compétence spéciale ?
     */
    static create(actor, special=false) {
        const data = {name: "Nom de la Compétence", type: "competence", system: {special: special === true}};
        return actor.createEmbeddedDocuments("Item", [data], {renderSheet: true});
    }
}
