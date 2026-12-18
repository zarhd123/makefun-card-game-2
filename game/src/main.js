// Wayang Kartu — boot and turn flow: pick, reveal, resolve, advance.
// One job: wire state, rules, rendering, input and sound together.
'use strict';

(function boot() {
  const params = new URLSearchParams(location.search);
  const scene = params.get('scene');
  let state = scene ? WK.stageScene(scene) : WK.newMatch();
  let helpOpen = false;
  let busy = false;

  function fitStage() {
    const stage = document.getElementById('stage');
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
    stage.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
  }
  window.addEventListener('resize', fitStage);

  function paint() {
    WK.renderTable(state);
    if (helpOpen) WK.renderHelp();
    else if (state.screen === 'title') WK.renderTitle(state);
    else if (state.screen === 'babakEnd') WK.renderBabakEnd(state);
    else if (state.screen === 'matchEnd') WK.renderMatchEnd(state);
    else WK.hideOverlay();
    document.getElementById('sound-btn').textContent =
      WK.audio.isMuted() ? 'SUARA: MATI' : 'SUARA: HIDUP';
  }

  function startMatch() {
    state = WK.newMatch();
    state.screen = 'duel';
    state.banner = 'BABAK 1 — LAKON DIMULAI';
    state.subBanner = 'Baca condongnya dalang, pilih kartu dan arena';
    helpOpen = false; busy = false;
    WK.audio.gong();
    paint();
  }

  const actions = {
    pickCard(index) {
      if (state.screen !== 'duel' || state.phase !== 'pick' || busy) return;
      if (index < 0 || index >= state.player.hand.length) return;
      state.selectedCard = index;
      WK.audio.pick();
      paint();
    },
    moveSelection(delta) {
      if (state.screen !== 'duel' || state.phase !== 'pick') return;
      const n = state.player.hand.length;
      state.selectedCard = (state.selectedCard + delta + n) % n;
      WK.audio.pick();
      paint();
    },
    pickArena(arenaKey) {
      if (state.screen !== 'duel' || state.phase !== 'pick' || busy) return;
      state.selectedArena = arenaKey;
      WK.audio.arena();
      paint();
    },
    confirmDuel() {
      if (state.screen !== 'duel' || state.phase !== 'pick' || busy) return;
      if (!state.selectedArena || !state.player.hand[state.selectedCard]) return;
      busy = true;
      const arenaKey = state.selectedArena;
      const playerCard = state.player.hand.splice(state.selectedCard, 1)[0];
      const dalangCard = WK.dalangPick(state, arenaKey);
      state.played = { player: playerCard, dalang: dalangCard };
      state.phase = 'reveal';
      state.banner = '';
      state.subBanner = '';
      WK.audio.slide();
      paint();
      setTimeout(() => {
        const result = WK.resolveDuel(state, playerCard, dalangCard, arenaKey);
        state.lastResult = result;
        state.phase = 'resolved';
        state.banner = result.headline;
        state.subBanner = playerCard.name + ' ' + result.playerValue + ' vs ' +
          dalangCard.name + ' ' + result.dalangValue + ' di arena ' +
          WK.arenaByKey(arenaKey).label +
          (result.playerNotes.length ? ' • ' + result.playerNotes.join(', ') : '');
        const stage = document.getElementById('stage');
        if (result.headline.indexOf('MENCURI') >= 0) {
          WK.audio.steal();
          WK.petalBurst(stage, 46, false);
          WK.floatingText(stage, 'CURI SORAK!', 50, 38, 'float-steal');
        } else if (result.winner === 'player') {
          WK.audio.winDuel();
          WK.petalBurst(stage, 30, false);
          WK.floatingText(stage, '+' + 'SORAK', 36, 38, 'float-good');
        } else if (result.winner === 'dalang') {
          WK.audio.loseDuel();
          if (result.margin >= 4) WK.stageShake(stage);
          WK.floatingText(stage, 'DALANG BERSORAK', 64, 38, 'float-bad');
        }
        paint();
        setTimeout(() => {
          const next = WK.advanceAfterDuel(state);
          busy = false;
          if (next === 'matchEnd') {
            if (state.winner === 'player') {
              WK.audio.flourish();
              WK.petalBurst(document.getElementById('stage'), 90, true);
            } else WK.audio.gong();
          } else if (next === 'babakEnd') {
            WK.audio.gong();
          } else {
            state.banner = '';
            state.subBanner = '';
          }
          paint();
        }, 2000);
      }, 750);
    },
    confirmOrStart(event) {
      if (helpOpen) { actions.closeHelp(); return; }
      if (state.screen === 'title' || state.screen === 'matchEnd') {
        event.preventDefault(); startMatch(); return;
      }
      if (state.screen === 'babakEnd') { actions.nextBabak(); return; }
      event.preventDefault();
      actions.confirmDuel();
    },
    startMatch,
    nextBabak() {
      if (state.screen !== 'babakEnd') return;
      state.babak += 1;
      WK.startBabak(state, false);
      WK.audio.gong();
      paint();
    },
    toTitle() {
      state = WK.newMatch();
      state.screen = 'title';
      helpOpen = false; busy = false;
      paint();
    },
    openHelp() { helpOpen = true; paint(); },
    closeHelp() { if (helpOpen) { helpOpen = false; paint(); } },
    toggleSound() { WK.audio.toggleMute(); paint(); },
  };

  WK.bindInput(actions);
  fitStage();
  paint();
  if (scene === 'win') WK.petalBurst(document.getElementById('stage'), 70, true);
  if (scene === 'cover') WK.petalBurst(document.getElementById('stage'), 34, false);

  // Playtest handle: lets headless checks drive the real game.
  window.__game = {
    get state() { return state; },
    actions,
    WK,
  };
})();
