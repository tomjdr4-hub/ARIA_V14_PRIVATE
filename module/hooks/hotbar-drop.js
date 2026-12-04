/**
 * Crée une macro quand un acteur est déposé sur la barre de macros :
 * la macro ouvre la fiche de l'acteur.
 */
Hooks.on("hotbarDrop", (bar, data, slot) => {
    if ( data.type !== "Actor" ) return;
    createActorSheetMacro(data, slot);
    return false;
});

async function createActorSheetMacro(data, slot) {
    const actor = await fromUuid(data.uuid);
    if ( !actor ) return;
    const command = `(await fromUuid("${actor.uuid}"))?.sheet.render(true);`;
    let macro = game.macros.contents.find(m => (m.name === actor.name) && (m.command === command));
    if ( !macro ) {
        macro = await Macro.create({
            name: actor.name,
            type: "script",
            img: actor.img,
            command: command
        }, {displaySheet: false});
    }
    await game.user.assignHotbarMacro(macro, slot);
}
