// Wayang Kartu — duel resolution: arena values, combo chains, family
// effects, sorak awards. One job: turn two played cards into a result
// the table can animate and the banner can shout about.
'use strict';

(function defineRules() {
  // Effective value in the chosen arena: printed value + same-family
  // combo chain (+2 per link, capped) + a dewa berkah carried over.
  WK.effectiveValue = function effectiveValue(side, card, arenaKey) {
    let value = card[arenaKey];
    const notes = [];
    if (card.family === side.lastFamily && side.combo > 0) {
      const bonus = Math.min(4, side.combo * 2);
      value += bonus;
      notes.push('Sambung Lakon +' + bonus);
    }
    if (side.berkah > 0) {
      value += side.berkah;
      notes.push('Berkah +' + side.berkah);
    }
    return { value, notes };
  };

  function awardSorak(side, amount) {
    side.sorak = Math.max(0, side.sorak + amount);
    return amount;
  }

  // Resolve one duel. Mutates sorak/combo/berkah, returns a result object
  // describing everything that happened, in shout order.
  WK.resolveDuel = function resolveDuel(state, playerCard, dalangCard, arenaKey) {
    const arena = WK.arenaByKey(arenaKey);
    const pEff = WK.effectiveValue(state.player, playerCard, arenaKey);
    const dEff = WK.effectiveValue(state.dalang, dalangCard, arenaKey);
    const events = [];
    let winner = null;
    if (pEff.value > dEff.value) winner = 'player';
    else if (dEff.value > pEff.value) winner = 'dalang';
    else if (playerCard.family === 'ksatria' && dalangCard.family !== 'ksatria') {
      winner = 'player';
      events.push({ side: 'player', text: 'Kehormatan ksatria memecah seri!' });
    } else if (dalangCard.family === 'ksatria' && playerCard.family !== 'ksatria') {
      winner = 'dalang';
      events.push({ side: 'dalang', text: 'Ksatria dalang memecah seri!' });
    }

    const margin = Math.abs(pEff.value - dEff.value);
    let headline = '';
    if (winner) {
      const winSide = winner === 'player' ? state.player : state.dalang;
      const winCard = winner === 'player' ? playerCard : dalangCard;
      let gain = 3 + (margin >= 4 ? 1 : 0);
      if (winCard.family === 'raksasa' && margin >= 4) {
        gain += 2;
        events.push({ side: winner, text: 'Raksasa menang telak! +2 sorak ekstra' });
      }
      awardSorak(winSide, gain);
      headline = (winner === 'player' ? playerCard.name : dalangCard.name) +
        ' memenangi arena ' + arena.label + ' +' + gain + ' sorak';
      events.unshift({ side: winner, text: '+' + gain + ' sorak' });
    } else {
      awardSorak(state.player, 2);
      awardSorak(state.dalang, 2);
      headline = 'SERI di arena ' + arena.label + ' — penonton bersorak untuk dua-duanya +2';
    }

    // Losing is never a dead turn: the beaten family still does its trick.
    const loser = winner === 'player' ? 'dalang' : winner === 'dalang' ? 'player' : null;
    if (loser) {
      const loseSide = loser === 'player' ? state.player : state.dalang;
      const winSide = loser === 'player' ? state.dalang : state.player;
      const loseCard = loser === 'player' ? playerCard : dalangCard;
      if (loseCard.family === 'punakawan') {
        const stolen = Math.min(2, winSide.sorak);
        winSide.sorak -= stolen;
        awardSorak(loseSide, stolen + 2);
        loseSide.stolen += stolen;
        headline = 'PUNAKAWAN MENCURI SORAK! +' + (stolen + 2) + ' untuk ' + loseCard.name;
        events.push({ side: loser, text: 'Mencuri ' + stolen + ' sorak!' });
      } else if (loseCard.family === 'dewa') {
        loseSide.berkah = 2;
        events.push({ side: loser, text: 'Berkah dewa: +2 duel berikut' });
      } else if (loseCard.family === 'ksatria') {
        awardSorak(loseSide, 1);
        events.push({ side: loser, text: 'Tetap terhormat +1 sorak' });
      } else if (loseCard.family === 'raksasa') {
        awardSorak(loseSide, 1);
        events.push({ side: loser, text: 'Amukan raksasa +1 sorak' });
      }
    }

    // Combo chains: same family as last duel extends the lakon.
    for (const [side, card] of [[state.player, playerCard], [state.dalang, dalangCard]]) {
      side.combo = card.family === side.lastFamily ? side.combo + 1 : 1;
      side.bestCombo = Math.max(side.bestCombo, side.combo);
      side.lastFamily = card.family;
      side.berkah = 0;
      side.discard.push(card);
    }

    const result = {
      arenaKey, winner, margin, headline, events,
      playerValue: pEff.value, dalangValue: dEff.value,
      playerNotes: pEff.notes, dalangNotes: dEff.notes,
    };
    state.log.push('Babak ' + state.babak + ' giliran ' + state.giliran + ': ' + headline);
    return result;
  };

  // After a resolved duel: check babak/match end, else deal and continue.
  WK.advanceAfterDuel = function advanceAfterDuel(state) {
    const babakWinner = WK.babakDecided(state);
    if (babakWinner) {
      state.babakWinner = babakWinner;
      state[babakWinner].babakWon += 1;
      if (state[babakWinner].babakWon >= WK.BABAK_TO_WIN) {
        state.winner = babakWinner;
        state.screen = 'matchEnd';
      } else {
        state.screen = 'babakEnd';
      }
      return state.screen;
    }
    state.giliran += 1;
    WK.drawBackUp(state.player);
    WK.drawBackUp(state.dalang);
    state.selectedCard = 0;
    state.selectedArena = null;
    state.played = { player: null, dalang: null };
    state.phase = 'pick';
    WK.planDalangTell(state);
    return 'duel';
  };
})();
