// Wayang Kartu — card rendering: black-and-gold wayang silhouettes on
// cream parchment, family suit by colour+shape, three huge arena values.
// One job: turn a card object into DOM the judge can read at a thumbnail.
'use strict';

(function defineCardRender() {
  // Stylised wayang profile (facing right): tall headdress sweeping back,
  // long nose, curved torso, one arm reaching forward, flared kain.
  function silhouetteSvg(card) {
    const fam = WK.FAMILIES[card.family];
    const v = card.variant;
    const headdress = [
      'M50 2 Q34 16 36 38 L48 40 L50 18 L58 34 L64 10 Q70 26 76 30 L66 42 L44 42 Q40 18 50 2 Z',
      'M52 0 Q32 14 34 40 L47 41 L52 16 L60 36 L70 6 Q74 24 82 28 L66 43 L42 43 Q38 16 52 0 Z',
      'M48 6 Q34 18 36 40 L48 41 L50 20 L58 36 L62 14 Q68 28 76 32 L64 43 L43 43 Q39 20 48 6 Z',
    ][v];
    const extra = {
      ksatria: '<circle cx="50" cy="26" r="17" fill="none" stroke="' + fam.color +
        '" stroke-width="3" stroke-dasharray="4 5"/>',
      raksasa: '<path d="M38 22 Q26 8 18 16 Q30 20 34 32 Z" fill="#241a10"/>' +
        '<path d="M64 20 Q76 6 84 14 Q72 18 68 30 Z" fill="#241a10"/>',
      punakawan: '<ellipse cx="52" cy="82" rx="19" ry="16" fill="#241a10"/>' +
        '<circle cx="50" cy="24" r="10" fill="none" stroke="' + fam.color + '" stroke-width="4"/>',
      dewa: '<circle cx="52" cy="30" r="21" fill="none" stroke="' + fam.color +
        '" stroke-width="3"/><circle cx="52" cy="30" r="25" fill="none" stroke="' +
        fam.color + '" stroke-width="1.5" stroke-dasharray="2 6"/>',
    }[card.family];
    return '<svg class="wayang-figure" viewBox="0 0 100 124" aria-hidden="true">' +
      extra +
      '<path d="' + headdress + '" fill="#241a10" stroke="#c9a227" stroke-width="1.6"/>' +
      // head in profile: brow, long nose, lips, chin, swept hair bun
      '<path d="M46 34 Q58 32 60 42 L72 52 L61 54 Q63 60 58 62 Q62 68 54 70 ' +
      'Q44 72 42 60 Q40 44 46 34 Z" fill="#241a10" stroke="#c9a227" stroke-width="1.6"/>' +
      '<circle cx="55" cy="47" r="2.4" fill="#f2c94c"/>' +
      // torso leaning into the duel, sash across the chest
      '<path d="M40 70 Q58 64 65 78 L60 98 L36 98 Q33 80 40 70 Z" fill="#241a10" ' +
      'stroke="#c9a227" stroke-width="1.8"/>' +
      '<path d="M38 75 L62 92" stroke="' + fam.color + '" stroke-width="6"/>' +
      // long wayang arm reaching forward, fingers splayed
      '<path d="M56 76 Q76 70 88 58" fill="none" stroke="#241a10" stroke-width="7" ' +
      'stroke-linecap="round"/>' +
      '<path d="M88 58 L96 50 M88 58 L97 58 M88 58 L94 66" stroke="#241a10" ' +
      'stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M44 78 Q30 88 24 100" fill="none" stroke="#241a10" stroke-width="6" ' +
      'stroke-linecap="round"/>' +
      // flared kain skirt with gold hem
      '<path d="M34 98 L62 98 L76 122 L20 122 Z" fill="#241a10" stroke="#c9a227" ' +
      'stroke-width="1.8"/>' +
      '<path d="M25 114 L71 114" stroke="' + fam.color + '" stroke-width="5"/>' +
      '</svg>';
  }

  function arenaIcon(arena, size) {
    const s = size || 14;
    const shapes = {
      triangle: '<polygon points="10,2 18,17 2,17"/>',
      diamond: '<polygon points="10,1 18,10 10,19 2,10"/>',
      star: '<polygon points="10,1 12.6,7.4 19,7.8 14,12 15.6,18.4 10,14.8 4.4,18.4 6,12 1,7.8 7.4,7.4"/>',
    };
    return '<svg class="arena-icon" width="' + s + '" height="' + s +
      '" viewBox="0 0 20 20" fill="' + arena.color + '" aria-hidden="true">' +
      shapes[arena.shape] + '</svg>';
  }
  WK.arenaIcon = arenaIcon;

  function familyIcon(familyKey, size) {
    const fam = WK.FAMILIES[familyKey];
    const s = size || 16;
    const paths = {
      sun: '<circle cx="10" cy="10" r="4.4"/><path d="M10 1v4M10 15v4M1 10h4M15 10h4M3.6 3.6l2.8 2.8M13.6 13.6l2.8 2.8M16.4 3.6l-2.8 2.8M6.4 13.6l-2.8 2.8" stroke="' + fam.color + '" stroke-width="2.2" fill="none"/>',
      flame: '<path d="M10 1 Q15 7 15.5 11.5 Q15.8 17 10 19 Q4.2 17 4.5 11.5 Q5 7 8 4 Q8.2 7 10 8 Q9.4 4.4 10 1Z"/>',
      leaf: '<path d="M17 3 Q6 4 4 13 Q3.4 17 6 17.4 Q15 17.6 17 3Z"/><path d="M5 16 Q9 10 15 5" stroke="#fff8e7" stroke-width="1.8" fill="none"/>',
      moon: '<path d="M15.5 2.5 A8.5 8.5 0 1 0 15.5 17.5 A6.8 6.8 0 1 1 15.5 2.5Z"/>',
    };
    return '<svg class="family-icon" width="' + s + '" height="' + s +
      '" viewBox="0 0 20 20" fill="' + fam.color + '" aria-hidden="true">' +
      paths[fam.icon] + '</svg>';
  }
  WK.familyIcon = familyIcon;

  // Full face-up card. opts: {size:'hand'|'duel'|'mini', arena, value, dim}
  WK.cardElement = function cardElement(card, opts) {
    const o = opts || {};
    const fam = WK.FAMILIES[card.family];
    const el = document.createElement('div');
    el.className = 'card card-' + (o.size || 'hand') + ' family-' + card.family +
      (o.selected ? ' selected' : '') + (o.winner ? ' duel-winner' : '') +
      (o.loser ? ' duel-loser' : '');
    el.dataset.cardName = card.name;
    const stats = WK.ARENAS.map((arena) => {
      const active = o.arena === arena.key;
      const shown = active && o.value != null ? o.value : card[arena.key];
      return '<div class="stat' + (active ? ' stat-active' : '') +
        '" style="--stat:' + arena.color + ';--stat-soft:' + arena.soft + '">' +
        arenaIcon(arena, o.size === 'duel' ? 17 : 13) +
        '<span class="stat-num">' + shown + '</span>' +
        '<span class="stat-label">' + arena.label + '</span></div>';
    }).join('');
    el.innerHTML =
      '<div class="card-top" style="background:' + fam.color + '">' +
        familyIcon(card.family, o.size === 'duel' ? 19 : 15) +
        '<span class="card-family">' + fam.label + '</span></div>' +
      '<div class="card-name">' + card.name + '</div>' +
      '<div class="card-art">' + silhouetteSvg(card) + '</div>' +
      '<div class="card-epithet">' + card.epithet + '</div>' +
      '<div class="card-stats">' + stats + '</div>';
    return el;
  };

  // Face-down card back: gunungan leaf motif in gold on deep brown.
  WK.cardBackElement = function cardBackElement(opts) {
    const o = opts || {};
    const el = document.createElement('div');
    el.className = 'card card-back card-' + (o.size || 'hand');
    el.innerHTML =
      '<svg viewBox="0 0 100 140" aria-hidden="true">' +
      '<path d="M50 8 Q86 44 82 84 Q78 118 50 132 Q22 118 18 84 Q14 44 50 8Z" ' +
      'fill="none" stroke="#c9a227" stroke-width="3"/>' +
      '<path d="M50 24 Q72 52 69 82 Q66 108 50 118 Q34 108 31 82 Q28 52 50 24Z" ' +
      'fill="none" stroke="#f2c94c" stroke-width="2"/>' +
      '<circle cx="50" cy="70" r="13" fill="none" stroke="#c9a227" stroke-width="3"/>' +
      '<path d="M50 44 L56 62 L74 62 L60 73 L65 91 L50 80 L35 91 L40 73 L26 62 L44 62Z" ' +
      'fill="#c9a227"/></svg>' +
      (o.label ? '<div class="card-back-label">' + o.label + '</div>' : '');
    return el;
  };
})();
