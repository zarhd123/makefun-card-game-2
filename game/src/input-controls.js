// Wayang Kartu — input: mouse clicks and keyboard, both first-class.
// One job: translate gestures into game actions via callbacks from main.
'use strict';

(function defineInput() {
  WK.bindInput = function bindInput(actions) {
    document.addEventListener('click', (event) => {
      const handCard = event.target.closest('#player-hand .card');
      if (handCard) { actions.pickCard(Number(handCard.dataset.handIndex)); return; }
      const arenaBtn = event.target.closest('.arena-btn');
      if (arenaBtn && !arenaBtn.disabled) { actions.pickArena(arenaBtn.dataset.arena); return; }
      if (event.target.id === 'confirm-btn') { actions.confirmDuel(); return; }
      if (event.target.id === 'start-btn') { actions.startMatch(); return; }
      if (event.target.id === 'next-babak-btn') { actions.nextBabak(); return; }
      if (event.target.id === 'rematch-btn') { actions.startMatch(); return; }
      if (event.target.id === 'to-title-btn') { actions.toTitle(); return; }
      if (event.target.id === 'close-help-btn') { actions.closeHelp(); return; }
      if (event.target.id === 'help-btn') { actions.openHelp(); return; }
      if (event.target.id === 'sound-btn') { actions.toggleSound(); return; }
    });

    document.addEventListener('keydown', (event) => {
      const key = event.key;
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') actions.moveSelection(-1);
      else if (key === 'ArrowRight' || key === 'd' || key === 'D') actions.moveSelection(1);
      else if (key === '1') actions.pickArena('tenaga');
      else if (key === '2') actions.pickArena('akal');
      else if (key === '3') actions.pickArena('sorak');
      else if (key === 'Enter' || key === ' ') actions.confirmOrStart(event);
      else if (key === 'm' || key === 'M') actions.toggleSound();
      else if (key === 'h' || key === 'H') actions.openHelp();
      else if (key === 'Escape') actions.closeHelp();
    });
  };
})();
