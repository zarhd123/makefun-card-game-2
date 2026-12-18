// Wayang Kartu — overlays: title + how to play, babak end, win and loss
// screens, help. One job: full-screen moments over the dimmed kelir.
'use strict';

(function defineOverlays() {
  function familyLegend() {
    return Object.keys(WK.FAMILIES).map((key) => {
      const fam = WK.FAMILIES[key];
      return '<div class="legend-row">' + WK.familyIcon(key, 20) +
        '<b style="color:' + fam.color + '">' + fam.label + '</b>' +
        '<span>' + fam.trait + '</span></div>';
    }).join('');
  }

  WK.renderTitle = function renderTitle(state) {
    const heroes = ['Rara Wulan', 'Semar Lurah', 'Rangga Buta']
      .map((name) => WK.cardByName(name));
    const overlay = document.getElementById('overlay');
    overlay.className = 'overlay overlay-show overlay-title';
    overlay.innerHTML =
      '<div class="title-kicker">DUEL SEMALAM SUNTUK</div>' +
      '<h1 class="game-title">WAYANG<br>KARTU</h1>' +
      '<p class="title-sub">Kalahkan Dalang Sangkala merebut sorak penonton — ' +
      'best of 3 babak, rebut ' + WK.TARGET_SORAK + ' sorak tiap babak.</p>' +
      '<div class="title-heroes" id="title-heroes"></div>' +
      '<div class="howto">' +
        '<div class="howto-step"><b>1</b><span>Pilih 1 kartu dari tanganmu</span></div>' +
        '<div class="howto-step"><b>2</b><span>Pilih arena: ' +
          WK.ARENAS.map((a) => WK.arenaIcon(a, 15) + ' ' + a.label).join(' • ') +
          '</span></div>' +
        '<div class="howto-step"><b>3</b><span>Baca condongnya dalang, lalu counter dia. ' +
          'Kalah pun kartu keluargamu tetap beraksi!</span></div>' +
      '</div>' +
      '<div class="legend">' + familyLegend() + '</div>' +
      '<button id="start-btn" class="big-btn">MULAI DUEL</button>' +
      '<div class="title-keys">Mouse / sentuh • ←→ pilih kartu • 1 2 3 arena • ' +
      'Enter tampilkan • M suara • H bantuan</div>';
    const heroBox = document.getElementById('title-heroes');
    heroes.forEach((card, i) => {
      const el = WK.cardElement(card, { size: 'hand' });
      el.style.transform = 'rotate(' + ((i - 1) * 7) + 'deg) translateY(' +
        (i === 1 ? -14 : 6) + 'px)';
      heroBox.appendChild(el);
    });
  };

  WK.renderBabakEnd = function renderBabakEnd(state) {
    const overlay = document.getElementById('overlay');
    const won = state.babakWinner === 'player';
    overlay.className = 'overlay overlay-show';
    overlay.innerHTML =
      '<div class="end-panel">' +
      '<div class="end-kicker">BABAK ' + state.babak + ' SELESAI</div>' +
      '<h2 class="end-title">' + (won ? 'BABAK UNTUKMU!' : 'BABAK UNTUK DALANG') + '</h2>' +
      '<div class="end-score">Sorak ' + state.player.sorak + ' — ' +
        state.dalang.sorak + '</div>' +
      '<div class="end-sub">Babak dimenangi: Kamu ' + state.player.babakWon +
        ' • Dalang ' + state.dalang.babakWon + ' — rebut ' +
        WK.BABAK_TO_WIN + ' babak untuk menang semalam suntuk.</div>' +
      '<button id="next-babak-btn" class="big-btn">BABAK ' + (state.babak + 1) + '</button>' +
      '</div>';
  };

  WK.renderMatchEnd = function renderMatchEnd(state) {
    const overlay = document.getElementById('overlay');
    const won = state.winner === 'player';
    overlay.className = 'overlay overlay-show ' + (won ? 'overlay-win' : 'overlay-loss');
    const hero = WK.cardByName(won ? 'Dewi Wulan' : 'Rangga Buta');
    overlay.innerHTML =
      '<div class="end-panel end-panel-match">' +
      '<div class="end-kicker">' + (won ? 'PENONTON BERDIRI BERSORAK' : 'KELIR DITUTUP PERLAHAN') + '</div>' +
      '<h2 class="end-title end-title-big">' +
        (won ? 'LAKON MENANG!' : 'DALANG MENANG') + '</h2>' +
      '<div class="end-hero" id="end-hero"></div>' +
      '<div class="end-score">Babak ' + state.player.babakWon + ' — ' +
        state.dalang.babakWon + ' • Sorak terakhir ' + state.player.sorak +
        ' — ' + state.dalang.sorak + '</div>' +
      '<div class="end-stats">' +
        '<span>Sorak dicuri punakawanmu: <b>' + state.player.stolen + '</b></span>' +
        '<span>Sambung Lakon terpanjang: <b>×' + Math.max(1, state.player.bestCombo) + '</b></span>' +
        '<span>' + (won
          ? 'Dalang Sangkala menyerahkan gunungan. Semalam suntuk jadi milikmu!'
          : 'Dalang Sangkala tersenyum di balik kelir. Baca condongnya, counter arenanya, coba lagi!') +
        '</span></div>' +
      '<div class="end-buttons">' +
        '<button id="rematch-btn" class="big-btn">MAIN LAGI</button>' +
        '<button id="to-title-btn" class="ghost-btn">KE JUDUL</button></div>' +
      '</div>';
    document.getElementById('end-hero').appendChild(
      WK.cardElement(hero, { size: 'hand', winner: won }));
  };

  WK.renderHelp = function renderHelp() {
    const overlay = document.getElementById('overlay');
    overlay.className = 'overlay overlay-show';
    overlay.innerHTML =
      '<div class="end-panel help-panel">' +
      '<h2 class="end-title">CARA MAIN</h2>' +
      '<p>Tiap giliran: pilih kartu, pilih arena (TENAGA / AKAL / SORAK), ' +
      'lalu TAMPILKAN. Angka besarmu di arena itu melawan angka dalang. ' +
      'Menang dapat 3 sorak (+1 kalau selisih 4+). Dalang selalu memberi ' +
      'tanda arena condongnya — counter dia, atau bait dia dengan kartu lemah.</p>' +
      '<p>Kartu sekeluarga berurutan menyambung lakon: +2, lalu +4. ' +
      'Kalah tidak pernah sia-sia — lihat sifat tiap keluarga:</p>' +
      '<div class="legend">' + familyLegend() + '</div>' +
      '<p>Rebut ' + WK.TARGET_SORAK + ' sorak atau unggul setelah ' +
      WK.MAX_GILIRAN + ' giliran untuk memenangi babak. Menangi ' +
      WK.BABAK_TO_WIN + ' babak untuk memenangi semalam suntuk.</p>' +
      '<button id="close-help-btn" class="big-btn">KEMBALI KE KELIR</button></div>';
  };

  WK.hideOverlay = function hideOverlay() {
    const overlay = document.getElementById('overlay');
    overlay.className = 'overlay';
    overlay.innerHTML = '';
  };
})();
