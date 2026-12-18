// Wayang Kartu — the dalang AI: a readable tell, then a counterable pick.
// One job: decide what the opponent leans toward and which card he plays.
// He is strong in his tell arena, weak elsewhere — bait him, then switch.
'use strict';

(function defineDalang() {
  // At the start of each giliran the dalang leans toward the arena his
  // best card loves. In babak 3 he sometimes bluffs (shown as a wavering
  // tell), so late-game reads stay a decision, not a formula.
  WK.planDalangTell = function planDalangTell(state) {
    const hand = state.dalang.hand;
    if (!hand.length) { state.tell = 'tenaga'; state.tellBluff = false; return; }
    let best = hand[0];
    for (const c of hand) if (WK.cardTotal(c) > WK.cardTotal(best)) best = c;
    state.tell = WK.bestArenaOf(best);
    state.tellBluff = state.babak >= 3 && state.rng() < 0.3;
    if (state.tellBluff) {
      const others = WK.ARENAS.map((a) => a.key).filter((k) => k !== state.tell);
      state.tell = others[Math.floor(state.rng() * others.length)];
    }
  };

  // He answers the arena the player chose: mostly his strongest card in
  // that arena, but he saves a punakawan for when he expects to lose big
  // and a dewa for when the babak is slipping away.
  WK.dalangPick = function dalangPick(state, arenaKey) {
    const hand = state.dalang.hand;
    const scored = hand.map((card, index) => {
      let score = card[arenaKey] * 2 + WK.cardTotal(card) * 0.3;
      if (card.family === 'punakawan' && card[arenaKey] <= 4) score += 3.5;
      if (card.family === 'dewa' && state.player.sorak > state.dalang.sorak + 5) score += 2;
      if (card.family === state.dalang.lastFamily) score += 2; // combo chain
      if (arenaKey === state.tell && !state.tellBluff) score += card[arenaKey] * 0.4;
      score += state.rng() * 1.6; // a dalang is never fully predictable
      return { card, index, score };
    }).sort((a, b) => b.score - a.score);
    const pick = scored[0];
    return hand.splice(pick.index, 1)[0];
  };

  WK.tellText = function tellText(state) {
    const arena = WK.arenaByKey(state.tell);
    return state.tellBluff
      ? 'Dalang ragu-ragu… condong ke ' + arena.label + '?'
      : 'Dalang condong ke ' + arena.label;
  };
})();
