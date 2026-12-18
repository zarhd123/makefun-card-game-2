// Wayang Kartu — match state: babak, sorak, hands, decks, combo chain.
// One job: hold and reset state. Rules live in duel-rules.js.
'use strict';

(function defineState() {
  function newDuelist(name) {
    return {
      name, deck: [], hand: [], discard: [], sorak: 0, babakWon: 0,
      lastFamily: null, combo: 0, berkah: 0, stolen: 0, bestCombo: 0,
    };
  }

  WK.newMatch = function newMatch(seed) {
    const rng = WK.makeRng(seed == null ? (Date.now() % 2147483647) : seed);
    const state = {
      screen: 'title',        // title | duel | babakEnd | matchEnd
      phase: 'pick',          // pick | reveal | resolved
      babak: 1, giliran: 1,
      player: newDuelist('KAMU'),
      dalang: newDuelist('DALANG SANGKALA'),
      selectedCard: 0, selectedArena: null,
      tell: null,             // arena the dalang leans toward (readable)
      tellBluff: false,
      played: { player: null, dalang: null },
      lastResult: null,       // filled by duel-rules resolveDuel
      banner: '', subBanner: '',
      winner: null, babakWinner: null,
      log: [],
      rng,
    };
    WK.startBabak(state, true);
    return state;
  };

  // Reset sorak/hands for a babak; babak score and stats carry over.
  WK.startBabak = function startBabak(state, first) {
    for (const side of [state.player, state.dalang]) {
      side.deck = WK.freshDeck(state.rng);
      side.hand = side.deck.splice(0, WK.HAND_SIZE);
      side.discard = [];
      side.sorak = 0; side.lastFamily = null; side.combo = 0; side.berkah = 0;
    }
    state.giliran = 1;
    state.phase = 'pick';
    state.selectedCard = 0;
    state.selectedArena = null;
    state.played = { player: null, dalang: null };
    state.lastResult = null;
    state.babakWinner = null;
    if (!first) state.screen = 'duel';
    WK.planDalangTell(state);
    state.banner = first ? '' : 'BABAK ' + state.babak + ' DIMULAI';
    state.subBanner = 'Rebut ' + WK.TARGET_SORAK + ' sorak penonton';
    return state;
  };

  WK.drawBackUp = function drawBackUp(side) {
    while (side.hand.length < WK.HAND_SIZE && side.deck.length) {
      side.hand.push(side.deck.pop());
    }
    if (!side.deck.length && side.discard.length) {
      side.deck = side.discard.splice(0).reverse();
    }
  };

  WK.babakDecided = function babakDecided(state) {
    const p = state.player.sorak, d = state.dalang.sorak;
    if (p >= WK.TARGET_SORAK || d >= WK.TARGET_SORAK) return p >= d ? 'player' : 'dalang';
    if (state.giliran > WK.MAX_GILIRAN) return p >= d ? 'player' : 'dalang';
    return null;
  };
})();
