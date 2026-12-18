// Wayang Kartu — shared constants: arenas, families, match targets.
// One job: every number and colour the rest of the game agrees on.
'use strict';

const WK = window.WK = window.WK || {};

WK.TARGET_SORAK = 21;      // sorak penonton that wins one babak
WK.BABAK_TO_WIN = 2;       // best of three babak
WK.MAX_GILIRAN = 8;        // duels per babak before sorak decides it
WK.HAND_SIZE = 4;          // cards held by each duelist

// The three arenas a duel can be fought in. Each has its own colour AND
// shape, so a card's strength reads at thumbnail size without any text.
WK.ARENAS = [
  { key: 'tenaga', label: 'TENAGA', shape: 'triangle', color: '#c0392b',
    soft: '#f6d9d2', hint: 'adu otot dan keberanian' },
  { key: 'akal', label: 'AKAL', shape: 'diamond', color: '#0e7c7b',
    soft: '#d2ecea', hint: 'adu siasat dan tipu daya' },
  { key: 'sorak', label: 'SORAK', shape: 'star', color: '#b8860b',
    soft: '#f7ead0', hint: 'adu pesona di mata penonton' },
];
WK.arenaByKey = function arenaByKey(key) {
  return WK.ARENAS.find((a) => a.key === key) || WK.ARENAS[0];
};

// Four card families (the suits). Colour + silhouette + icon all differ.
WK.FAMILIES = {
  ksatria:   { label: 'KSATRIA',   color: '#b8860b', dark: '#7a5a06',
               icon: 'sun',   trait: 'Seri jadi menang — kehormatan ksatria' },
  raksasa:   { label: 'RAKSASA',   color: '#c0392b', dark: '#7c2318',
               icon: 'flame', trait: 'Menang telak (selisih 4+) dapat +2 sorak' },
  punakawan: { label: 'PUNAKAWAN', color: '#0e7c7b', dark: '#084f4e',
               icon: 'leaf',  trait: 'Kalah pun mencuri 2 sorak dari lawan' },
  dewa:      { label: 'DEWA',      color: '#6c3483', dark: '#44204f',
               icon: 'moon',  trait: 'Kalah memberi berkah: +2 di duel berikut' },
};

WK.PALETTE = {
  kelir: '#f3e5c3', kelirDeep: '#e8d3a2', ink: '#241a10', gold: '#c9a227',
  goldBright: '#f2c94c', wood: '#4a2c14', woodDark: '#2e1a0a',
  cream: '#fff8e7', red: '#c0392b', teal: '#0e7c7b',
};

// Deterministic shuffle so screenshot scenes and playtests are stable
// when a seed is given; live games seed from the clock.
WK.makeRng = function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function nextRandom() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};
WK.shuffled = function shuffled(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
WK.clamp = function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
