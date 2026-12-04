# ARIA_V14_PRIVATE

![aria.jpg](logos/aria.jpg)

Système **Foundry VTT v14** pour **Aria**, le jeu de rôle de la série *Game of Rôles* imaginée par
[FibreTigre](https://www.fibretigre.com/) et publié chez [Elder Craft](https://www.elder-craft.com/).

Il s'agit d'une adaptation privée pour Foundry VTT v14 du système « aria » développé par
**Dilomos** (Jonathan Bernard) : [github.com/Dilomos/aria_foundryvtt](https://github.com/Dilomos/aria_foundryvtt).
Toutes les fonctionnalités du système d'origine sont conservées : versions **Aria**, **Stars** et
**Contemporain**, compétences, professions, origines, inventaire, jets de caractéristiques / compétences /
dégâts / initiative, cartes magiques, règles avancées.

| | |
|---|---|
| Identifiant | `ARIA_V14_PRIVATE` |
| Foundry VTT | v14 (testé sur le build 364) |
| Licence | GNU GPL v3 (voir [LICENSE](LICENSE)) |

Le détail des changements par rapport au système d'origine est dans le [CHANGELOG](CHANGELOG.md).

## Installation

Le dépôt est privé : Foundry ne peut pas télécharger le manifeste tout seul. Deux possibilités :

**Depuis le zip de la release (recommandé)**
1. Télécharger `ARIA_V14_PRIVATE.zip` dans la [dernière release](https://github.com/tomjdr4-hub/ARIA_V14_PRIVATE/releases/latest).
2. Le décompresser dans `{Données Foundry}/Data/systems/ARIA_V14_PRIVATE/`
   (le dossier doit s'appeler exactement `ARIA_V14_PRIVATE` et contenir `system.json`).
3. Redémarrer Foundry : le système apparaît dans l'onglet *Systèmes de jeu*.

**Depuis git**
```bash
cd "{Données Foundry}/Data/systems"
git clone https://github.com/tomjdr4-hub/ARIA_V14_PRIVATE.git
```
Les compendiums compilés (`packs/`) sont inclus dans le dépôt.

Si le dépôt devient public, l'installation par URL de manifeste fonctionnera directement avec :
`https://github.com/tomjdr4-hub/ARIA_V14_PRIVATE/releases/latest/download/system.json`

## Mondes existants

L'identifiant étant différent de celui du système d'origine (`aria`), un monde existant ne bascule pas
automatiquement. Pour utiliser ce système dans un monde existant, **sauvegarder le monde**, puis modifier
`"system": "aria"` en `"system": "ARIA_V14_PRIVATE"` dans son `world.json`. Les chemins d'images
`systems/aria/...` déjà enregistrés dans le monde devront être remplacés par `systems/ARIA_V14_PRIVATE/...`.

## Développement

Prérequis : Node.js 20+.

```bash
npm install
npm run css          # compile scss/ -> css/aria.css
npm run packs        # compile packs-src/ (JSON) -> packs/ (LevelDB)
npm run packs:extract  # l'inverse, après modification d'un compendium dans Foundry (Foundry fermé)
npm run release      # css + compendiums + dist/ARIA_V14_PRIVATE.zip + dist/system.json
```

`packs-legacy/` contient les compendiums d'origine (NeDB) et `tools/convert-legacy-packs.mjs` le script qui
les a convertis ; il n'est plus nécessaire de les relancer.

### Publier une nouvelle version
1. Mettre à jour `version` **et** `download` dans `system.json` (ex. `1.0.1` et `.../releases/download/v1.0.1/ARIA_V14_PRIVATE.zip`), puis le `CHANGELOG.md`.
2. Committer et pousser, puis publier la release, au choix :
   - **à la main** : `npm run release`, puis
     `gh release create v1.0.1 dist/system.json dist/ARIA_V14_PRIVATE.zip --title "ARIA_V14_PRIVATE v1.0.1" --notes-file CHANGELOG.md` ;
   - **automatiquement** : activer une fois le workflow fourni (voir ci-dessous), puis `git tag v1.0.1 && git push origin v1.0.1`.

### Activer la release automatique (GitHub Actions)
Le workflow est fourni dans `tools/github-release-workflow.yml`. Pour l'activer :
```bash
gh auth refresh -h github.com -s workflow   # autorise gh à pousser des workflows (une seule fois)
mkdir -p .github/workflows
git mv tools/github-release-workflow.yml .github/workflows/release.yml
git commit -m "Active la release automatique" && git push
```
Ensuite, chaque tag `vX.Y.Z` poussé construit le zip et publie la release.

## Crédits

- Système d'origine : Dilomos (Jonathan Bernard) — [aria_foundryvtt](https://github.com/Dilomos/aria_foundryvtt).
- Jeu : FibreTigre / Elder Craft.
