// Wayang Kartu — staged scenes for screenshots (?scene=cover|title|win|loss).
// One job: build real game states at dramatic moments so screenshots are
// honest renders of the game's own code, never composited mock-ups.
'use strict';

(function defineScenes() {
  function handOf(names) { return names.map((n) => ({ ...WK.cardByName(n) })); }

  WK.stageScene = function stageScene(name) {
    const state = WK.newMatch(20261218);
    if (name === 'title') {
      state.screen = 'title';
      return state;
    }
    if (name === 'cover') {
      // Mid-duel, babak 2: Semar loses the TENAGA arena to Rangga Buta
      // and steals the crowd's sorak anyway — the game's signature beat.
      state.screen = 'duel';
      state.babak = 2; state.giliran = 5;
      state.player.babakWon = 1; state.dalang.babakWon = 0;
      state.player.sorak = 12; state.dalang.sorak = 5;
      state.player.lastFamily = 'punakawan'; state.player.combo = 1;
      state.dalang.lastFamily = 'raksasa'; state.dalang.combo = 1;
      state.player.hand = handOf(['Rara Wulan', 'Kala Geni', 'Dewi Lintang', 'Gareng Pincang']);
      state.dalang.hand = handOf(['Panji Segara', 'Ditya Lintang', 'Petruk Kantong', 'Batara Bayu']);
      state.player.deck = state.player.deck.slice(0, 11);
      state.dalang.deck = state.dalang.deck.slice(0, 12);
      const semar = { ...WK.cardByName('Semar Lurah') };
      const rangga = { ...WK.cardByName('Rangga Buta') };
      state.played = { player: semar, dalang: rangga };
      state.selectedArena = 'tenaga';
      state.selectedCard = 0;
      state.phase = 'resolved';
      state.lastResult = WK.resolveDuel(state, semar, rangga, 'tenaga');
      state.banner = state.lastResult.headline;
      state.subBanner = 'Semar ' + state.lastResult.playerValue + ' vs Rangga ' +
        state.lastResult.dalangValue + ' di arena TENAGA — tawa mengalahkan otot';
      state.tell = 'tenaga';
      return state;
    }
    if (name === 'win' || name === 'loss') {
      const won = name === 'win';
      state.screen = 'matchEnd';
      state.winner = won ? 'player' : 'dalang';
      state.babak = 3; state.giliran = 7;
      state.player.babakWon = won ? 2 : 1;
      state.dalang.babakWon = won ? 1 : 2;
      state.player.sorak = won ? 21 : 14;
      state.dalang.sorak = won ? 13 : 21;
      state.player.stolen = 6; state.player.bestCombo = 3;
      state.player.hand = handOf(['Sinta Laras', 'Bayu Kencana', 'Bagong Polos', 'Dewi Rimba']);
      state.dalang.hand = handOf(['Gagak Rimba', 'Buta Terong', 'Togog Tua', 'Batara Geni']);
      state.player.deck = state.player.deck.slice(0, 6);
      state.dalang.deck = state.dalang.deck.slice(0, 5);
      state.played = {
        player: { ...WK.cardByName(won ? 'Dewi Wulan' : 'Laras Wira') },
        dalang: { ...WK.cardByName(won ? 'Jagal Segara' : 'Kala Geni') },
      };
      state.selectedArena = 'sorak';
      state.phase = 'resolved';
      state.banner = won ? 'Dewi Wulan memenangi arena SORAK +4 sorak'
        : 'Kala Geni memenangi arena SORAK +4 sorak';
      state.subBanner = won ? 'Penonton berdiri — lakon selesai' : 'Sorak terakhir untuk dalang';
      return state;
    }
    return state;
  };
})();
