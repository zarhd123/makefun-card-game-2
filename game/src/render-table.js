// Wayang Kartu — table rendering: score ribbons, both hands, the duel
// in the centre, arena buttons, banner. One job: paint state to the kelir.
'use strict';

(function defineTable() {
  const $ = (id) => document.getElementById(id);

  function babakPips(side) {
    let out = '';
    for (let i = 0; i < WK.BABAK_TO_WIN; i++) {
      out += '<span class="pip' + (i < side.babakWon ? ' pip-won' : '') + '"></span>';
    }
    return out;
  }

  function scoreRibbon(el, side, state, isPlayer) {
    const pct = WK.clamp((side.sorak / WK.TARGET_SORAK) * 100, 0, 100);
    const combo = side.combo > 1
      ? '<div class="combo-chip">Sambung Lakon ×' + side.combo + '</div>' : '';
    const berkah = side.berkah > 0
      ? '<div class="berkah-chip">Berkah +' + side.berkah + '</div>' : '';
    el.innerHTML =
      '<div class="ribbon-name">' + side.name + '</div>' +
      '<div class="ribbon-score"><span class="sorak-num">' + side.sorak + '</span>' +
      '<span class="sorak-word">SORAK</span></div>' +
      '<div class="sorak-bar"><div class="sorak-fill' + (isPlayer ? '' : ' fill-dalang') +
      '" style="width:' + pct + '%"></div></div>' +
      '<div class="ribbon-sub">target ' + WK.TARGET_SORAK + ' • babak ' +
      babakPips(side) + ' • dek ' + side.deck.length + '</div>' + combo + berkah;
    el.classList.toggle('ribbon-leading',
      side.sorak > (isPlayer ? state.dalang.sorak : state.player.sorak));
  }

  WK.renderTable = function renderTable(state) {
    $('babak-label').textContent =
      'BABAK ' + state.babak + ' • GILIRAN ' + Math.min(state.giliran, WK.MAX_GILIRAN) +
      '/' + WK.MAX_GILIRAN;
    scoreRibbon($('score-player'), state.player, state, true);
    scoreRibbon($('score-dalang'), state.dalang, state, false);

    // Opponent hand: face-down backs, fanned, count always visible.
    const oppHand = $('opp-hand');
    oppHand.innerHTML = '<div class="hand-label">TANGAN DALANG</div>';
    state.dalang.hand.forEach((card, i) => {
      const back = WK.cardBackElement({ size: 'opp' });
      back.style.transform = 'rotate(' + ((i - 1.5) * 5) + 'deg) translateY(' +
        Math.abs(i - 1.5) * 4 + 'px)';
      oppHand.appendChild(back);
    });

    // The dalang's readable tell, with the arena shape+colour.
    const tellArena = WK.arenaByKey(state.tell);
    $('tell-bubble').innerHTML = WK.arenaIcon(tellArena, 20) +
      '<span>' + WK.tellText(state) + '</span>';
    $('tell-bubble').style.borderColor = tellArena.color;
    $('tell-bubble').style.visibility = state.phase === 'pick' ? 'visible' : 'hidden';

    renderCentre(state);
    renderArenaRow(state);
    renderPlayerHand(state);

    const banner = $('banner');
    banner.innerHTML = state.banner
      ? '<div class="banner-main">' + state.banner + '</div>' +
        (state.subBanner ? '<div class="banner-sub">' + state.subBanner + '</div>' : '')
      : '';
    banner.classList.toggle('banner-show', !!state.banner);
  };

  function renderCentre(state) {
    const centre = $('centre-duel');
    centre.innerHTML = '';
    const result = state.lastResult;
    const arenaKey = state.selectedArena || (result && result.arenaKey);
    if (state.played.player) {
      const card = WK.cardElement(state.played.player, {
        size: 'duel', arena: arenaKey,
        value: result ? result.playerValue : null,
        winner: result && result.winner === 'player',
        loser: result && result.winner === 'dalang',
      });
      card.classList.add('played-player');
      centre.appendChild(card);
    } else {
      const slot = document.createElement('div');
      slot.className = 'duel-slot';
      slot.innerHTML = '<span>Pilih kartu<br>di tanganmu</span>';
      centre.appendChild(slot);
    }
    const vs = document.createElement('div');
    vs.className = 'vs-medallion';
    vs.innerHTML = arenaKey
      ? WK.arenaIcon(WK.arenaByKey(arenaKey), 30) +
        '<span>' + WK.arenaByKey(arenaKey).label + '</span>'
      : '<span>VS</span>';
    if (arenaKey) vs.style.background = WK.arenaByKey(arenaKey).color;
    centre.appendChild(vs);
    if (state.played.dalang) {
      const card = WK.cardElement(state.played.dalang, {
        size: 'duel', arena: arenaKey,
        value: result ? result.dalangValue : null,
        winner: result && result.winner === 'dalang',
        loser: result && result.winner === 'player',
      });
      card.classList.add('played-dalang');
      centre.appendChild(card);
    } else {
      const back = WK.cardBackElement({ size: 'duel', label: 'DALANG MENUNGGU' });
      back.classList.add('played-dalang');
      centre.appendChild(back);
    }
  }

  function renderArenaRow(state) {
    const row = $('arena-row');
    row.innerHTML = '';
    WK.ARENAS.forEach((arena, i) => {
      const btn = document.createElement('button');
      btn.className = 'arena-btn' + (state.selectedArena === arena.key ? ' arena-on' : '');
      btn.style.setProperty('--arena', arena.color);
      btn.style.setProperty('--arena-soft', arena.soft);
      btn.disabled = state.phase !== 'pick';
      btn.dataset.arena = arena.key;
      const picked = state.player.hand[state.selectedCard];
      const preview = picked && state.phase === 'pick'
        ? WK.effectiveValue(state.player, picked, arena.key).value : null;
      btn.innerHTML = WK.arenaIcon(arena, 22) +
        '<span class="arena-label">' + arena.label + '</span>' +
        (preview != null ? '<span class="arena-preview">' + preview + '</span>' : '') +
        '<span class="arena-key">' + (i + 1) + '</span>';
      btn.title = arena.hint;
      row.appendChild(btn);
    });
    const confirm = document.createElement('button');
    confirm.id = 'confirm-btn';
    confirm.className = 'confirm-btn';
    confirm.textContent = 'TAMPILKAN!';
    confirm.disabled = !(state.phase === 'pick' && state.selectedArena &&
      state.player.hand[state.selectedCard]);
    row.appendChild(confirm);
  }

  function renderPlayerHand(state) {
    const hand = $('player-hand');
    hand.innerHTML = '<div class="hand-label hand-label-player">TANGANMU</div>';
    state.player.hand.forEach((card, i) => {
      const el = WK.cardElement(card, {
        size: 'hand', selected: i === state.selectedCard && state.phase === 'pick',
        arena: state.selectedArena,
      });
      el.style.transform = 'rotate(' + ((i - 1.5) * 2.2) + 'deg)';
      el.dataset.handIndex = i;
      el.setAttribute('role', 'button');
      hand.appendChild(el);
    });
  }
})();
