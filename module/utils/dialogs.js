/**
 * Petits utilitaires autour de DialogV2 (remplace l'ancienne classe Dialog V1, dépréciée).
 */

const {DialogV2} = foundry.applications.api;

/**
 * Affiche une boîte de confirmation Oui / Non.
 * @param {string} title
 * @param {string} content          Contenu HTML
 * @param {object} [options]
 * @param {boolean} [options.defaultYes=false]
 * @returns {Promise<boolean>}      true si l'utilisateur a confirmé
 */
export async function confirmDialog(title, content, {defaultYes=false}={}) {
    const result = await DialogV2.confirm({
        window: {title},
        content,
        yes: {label: "Oui", default: defaultYes},
        no: {label: "Non", default: !defaultYes},
        rejectClose: false
    });
    return result === true;
}

/**
 * Affiche un formulaire (rendu depuis un template Handlebars) et renvoie les valeurs saisies.
 * @param {string} templatePath     Chemin du template (son contenu ne doit pas contenir de balise <form>)
 * @param {string} title
 * @param {object} [data]           Données passées au template
 * @returns {Promise<object>}       Les valeurs du formulaire, ou {cancelled: true}
 */
export async function formDialog(templatePath, title, data={}) {
    const content = await foundry.applications.handlebars.renderTemplate(templatePath, data);
    const result = await DialogV2.wait({
        id: "configRollDialog",
        classes: ["aria", "aria-roll-dialog"],
        window: {title},
        position: {width: 480},
        content,
        buttons: [{
            action: "normal",
            label: "Lancer les Dés",
            icon: "fa-solid fa-dice-d20",
            default: true,
            callback: (event, button) => new foundry.applications.ux.FormDataExtended(button.form).object
        }, {
            action: "cancel",
            label: "Annuler",
            icon: "fa-solid fa-xmark",
            callback: () => ({cancelled: true})
        }],
        rejectClose: false
    });
    return (result && (typeof result === "object")) ? result : {cancelled: true};
}
