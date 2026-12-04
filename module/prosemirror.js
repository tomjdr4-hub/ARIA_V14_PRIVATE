/**
 * Styles de blocs "Aria" pour l'éditeur ProseMirror.
 *
 * Les anciennes versions ajoutaient ces styles au menu de TinyMCE, qui n'existe plus dans Foundry v14.
 * Ils sont désormais proposés dans un menu déroulant "Aria" de la barre d'outils ProseMirror : chaque
 * entrée entoure la sélection d'une <section> portant les classes CSS d'Aria (définies dans css/aria.css).
 *
 * Pour un bloc caché aux joueurs, utiliser le bloc "Secret" natif de Foundry (Format > Bloc > Secret).
 */

const ARIA_BLOCK_STYLES = [
    { title: "Info", classes: "aria-info" },
    { title: "Texte", classes: "aria-block aria-texte" },
    { title: "Règle", classes: "aria-block aria-regle" },
    { title: "Point clé", classes: "aria-block aria-point-cle" },
    { title: "Quête principale", classes: "aria-block aria-quete-principale" },
    { title: "Quête parallèle", classes: "aria-block aria-quete-parallele" },
    { title: "Quête personnelle", classes: "aria-block aria-quete-personnelle" },
    { title: "Quête principale fin", classes: "aria-block aria-quete-principale-fin" },
    { title: "Quête parallèle fin", classes: "aria-block aria-quete-parallele-fin" },
    { title: "Quête personnelle fin", classes: "aria-block aria-quete-personnelle-fin" },
    { title: "Quête résolue", classes: "aria-block aria-quete-resolue" },
    { title: "Quête Personnage Exception", classes: "aria-block aria-quete-exception" },
    { title: "Quête Alchimiste", classes: "aria-block aria-quete-alchimiste" },
    { title: "Quête Magicien", classes: "aria-block aria-quete-magicien" },
    { title: "Quête Noble", classes: "aria-block aria-quete-noble" },
    { title: "Quête Combattant", classes: "aria-block aria-quete-combattant" },
    { title: "Quête Dieu Ennemi", classes: "aria-block aria-quete-ennemi" }
];

/**
 * Entoure la sélection courante d'une <section> portant les classes données.
 * @param {ProseMirrorMenu} menu
 * @param {string} classes
 */
function wrapInAriaSection(menu, classes) {
    const {state, dispatch} = menu.view;
    const section = menu.schema.nodes.section;
    if ( !section ) return;
    const {$from, $to} = state.selection;
    const range = $from.blockRange($to);
    if ( !range ) return;
    const wrap = foundry.prosemirror.commands.wrapIn(section, {classes});
    wrap(state, dispatch);
    menu.view.focus();
}

export function registerProseMirrorStyles() {
    Hooks.on("getProseMirrorMenuDropDowns", (menu, dropdowns) => {
        if ( !menu.schema?.nodes?.section ) return;
        dropdowns.aria = {
            title: "Aria",
            cssClass: "aria-styles",
            entries: ARIA_BLOCK_STYLES.map((style, i) => ({
                action: `aria-style-${i}`,
                title: style.title,
                cmd: () => wrapInAriaSection(menu, style.classes)
            }))
        };
    });
}
