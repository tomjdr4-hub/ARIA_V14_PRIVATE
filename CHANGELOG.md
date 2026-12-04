# ARIA_V14_PRIVATE — Journal des modifications

## v1.0.0 — Adaptation à Foundry VTT v14

Première version du système, adaptée de la version 5.1.0 du système « aria » de Dilomos (Foundry v13).
Testée sur Foundry VTT v14 build 364.

### Compatibilité v14
- Nouvel identifiant de système : `ARIA_V14_PRIVATE` (installable à côté du système « aria » d'origine).
- Fiches de personnage, de PNJ, de butin et d'objet réécrites en **ApplicationV2** (`ActorSheetV2` / `ItemSheetV2`) : plus d'avertissement de dépréciation AppV1.
- Éditeur de description : **ProseMirror** (`<prose-mirror>`) à la place de l'ancien éditeur.
- TinyMCE a disparu de Foundry v14 : les styles « Aria » (Info, Texte, Règle, Point clé, Quêtes…) sont désormais dans un menu déroulant **Aria** de la barre d'outils ProseMirror. Pour un bloc secret, utiliser *Format › Bloc › Secret*.
- Boîtes de dialogue (options de jet, confirmations) en **DialogV2**.
- Jets de dés : modes de message v14 (`public`, `gm`, `blind`, `self`) ; le mode de jet global de l'utilisateur n'est plus modifié à chaque jet.
- Cartes de chat : hook `renderChatMessageHTML` (HTMLElement) à la place de `renderChatMessage` (jQuery).
- Main de cartes magiques réécrite sur `CardHandConfig` (ApplicationV2) ; menu de configuration des paquets en ApplicationV2.
- Plus aucune utilisation de jQuery ni des globales dépréciées (`renderTemplate`, `loadTemplates`, `TextEditor`, `Dialog`, `Actors`, `Items`, `DocumentSheetConfig`, `CONST.DICE_ROLL_MODES`…).
- Libellés des types de documents (`TYPES.Actor.*`, `TYPES.Item.*`).

### Compendiums
- Les 28 compendiums (521 documents) ont été convertis de l'ancien format NeDB / données v9 (`data`, `permission`) vers le format actuel (`system`, `ownership`) et compilés en **LevelDB**. Sans cette conversion, Foundry v14 chargeait des objets vides.
- Sources JSON lisibles dans `packs-src/`.

### Corrections
- Les compétences créées depuis la fiche (« compétence spéciale ») utilisaient l'ancien champ `data` : le statut spécial était perdu.
- Un nouveau personnage reçoit de nouveau les compétences de base de la version d'Aria choisie.
- Barre de PV du token : les modifications relatives (+/-) sont prises en compte.
- Glisser un acteur sur la barre de macros fonctionne avec les UUID ; le hook ne bloque plus le dépôt des autres éléments (macros, objets…).
- Menu « Configuration des paquets de cartes de Magie » : le bouton *Enregistrer* enregistre réellement l'association personnage → main / deck / défausse.
- Suppression des notifications automatiques de Foundry lors des mouvements de cartes (le système publie ses propres messages).
- Les fiches Aria restent en thème clair (parchemin) même si Foundry est en thème sombre.
