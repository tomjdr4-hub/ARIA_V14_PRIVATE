import {SYSTEM_ID} from "../config.js";
/**
 * Extend the base Actor entity by defining a custom roll data structure which is ideal for the Simple system.
 * @extends {Actor}
 */


export class AriaActor extends Actor {

    async fixPrototypeToken(){
      // Configure prototype token settings
      const prototypeToken = {};
      if ( this.type === "character" ) Object.assign(prototypeToken, {
        sight: { enabled: true }, actorLink: true, disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY
      });
      this.updateSource({ prototypeToken });
      //return this.update({'prototypeToken': prototypeToken});
    }


   /** @inheritdoc */
   async _preCreate(data, options, user) {
    if ( (await super._preCreate(data, options, user)) === false ) return false;

    await this.fixPrototypeToken();

    // Un nouveau personnage reçoit les compétences de base du compendium correspondant à la version d'Aria
    if ( (this.type === "character") && !(data.items?.length) ) {
      const competences = foundry.utils.deepClone(game.aria?.config?.competences ?? []);
      for ( const c of competences ) delete c._id;
      if ( competences.length ) this.updateSource({items: competences});
    }
  }

    /** @override */
    prepareBaseData() {
        super.prepareBaseData();
    }

    prepareData() {
        super.prepareData();
    }

    /* -------------------------------------------- */

    /** @override */
    prepareDerivedData() {
        super.prepareDerivedData();
    }

    /* -------------------------------------------- */

    getProfession(items) {
        return items.find(i => i.type === "profession")
    }

    /* -------------------------------------------- */

    getOrigines(items) {
        return items.find(i => i.type === "origine")
    }

  /** @override */
  async modifyTokenAttribute(attribute, value, isDelta=false, isBar=true) {
    if ( attribute === "attributes.hp" ) {
      // La barre de PV affiche "PV max - blessures" : on modifie donc les blessures (hp.bonus)
      const hp = this.system.attributes.hp;
      const max = Number(hp.max) || 0;
      const current = max - (Number(hp.bonus) || 0);
      const target = isDelta ? current + Number(value) : Number(value);
      const bonus = max - target;
      return this.update({"system.attributes.hp.bonus": bonus, "system.attributes.hp.value": max - bonus});
    }
    return super.modifyTokenAttribute(attribute, value, isDelta, isBar);
  }

  /**
   * Met à jour les blessures du personnage (et donc ses PV restants).
   * @param {number|string} value
   */
  async modifyActorBlessureAttribute(value) {
    const max = Number(this.system.attributes.hp.max) || 0;
    const bonus = Number(value) || 0;
    return this.update({"system.attributes.hp.bonus": bonus, "system.attributes.hp.value": max - bonus});
  }


    getDefaultHand() {
      
      if (game.settings.get(SYSTEM_ID, "deckSetting").handsByActorID.hasOwnProperty(this.id)) {
          return game.cards.get(game.settings.get(SYSTEM_ID, "deckSetting").handsByActorID[this.id]);

      } else {
         /* console.error(`
          no default hand for actor : ${this.name}`);*/
          return false;
      }
  }

  getDefaultDeck() {
    if (game.settings.get(SYSTEM_ID, "deckSetting").decksByActorID.hasOwnProperty(this.id)) {
        return game.cards.get(game.settings.get(SYSTEM_ID, "deckSetting").decksByActorID[this.id]);

    } else {
       /* console.error(`
        no default deck for actor : ${this.name}`);*/
        return false;
    }
}

  getDefaultDiscard() {
    if (game.settings.get(SYSTEM_ID, "deckSetting").discardsByActorID.hasOwnProperty(this.id)) {
        return game.cards.get(game.settings.get(SYSTEM_ID, "deckSetting").discardsByActorID[this.id]);

    } else {
       /* console.error(`
        no default discard for actor : ${this.name}`);*/
        return false;
    }
  }
  async createDefaultCards() {
      let cartesMagie;
      const pack = game.packs.get(`${SYSTEM_ID}.cartesmagiquesdaria`);
      if ( !pack ) {
          ui.notifications.error("Compendium des cartes magiques introuvable.");
          return null;
      }
      cartesMagie = (await pack.getDocuments()).map(entity => entity.toObject(false));

      cartesMagie[0].name = "Deck de "+this.name;
      cartesMagie[0].ownership = this.getCardOwnership();

      // storing ids in game.settings
      let settingData = game.settings.get(SYSTEM_ID, "deckSetting");
      let actorId = this.id;

      delete cartesMagie[0]._id;
      delete cartesMagie[0].folder;
      let characterDeck = await Cards.create(cartesMagie[0]);
      await characterDeck.shuffle({chatNotification: false});
      let deckId = characterDeck.id;
      settingData.decksByActorID[actorId] = deckId;
      settingData.actorsByDeckID[deckId] = actorId;




      // creating a card hand then render it
      let handData = {
          name: "Main de "+this.name,
          type: "hand",
          ownership: this.getCardOwnership()
      }
      let characterHand = await Cards.create(handData);

      // getting ids of actor and card hand
      let handId = characterHand.id;
      settingData.handsByActorID[actorId] = handId; 
      settingData.actorsByHandsID[handId] = actorId;


      // creating a card hand then render it
      let discardData = {
        name: "Défausse de "+this.name,
        type: "pile",
        ownership: this.getCardOwnership()
      }
      let characterDiscard = await Cards.create(discardData);

      // getting ids of actor and card hand
      let discardId = characterDiscard.id;
      settingData.discardsByActorID[actorId] = discardId;
      settingData.actorsByDiscardsID[discardId] = actorId;

      await game.settings.set(SYSTEM_ID, "deckSetting", settingData);

      //return the hand
      return characterHand
  }

  getCardOwnership() {
      let handOwnership = foundry.utils.duplicate(this.ownership)
      for(let key of Object.keys(handOwnership)){
          //remove any permissions that are not owner
          if(handOwnership[key] < CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER){
              delete handOwnership[key]
          }
          //set default permission to observer
          handOwnership.default = CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE
      }
      return handOwnership
  }
}
