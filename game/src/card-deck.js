// Wayang Kartu — the 24-card deck: six original tokoh per family.
// One job: card data. Every card trades one arena against the others,
// so the same hand can be played three different ways.
'use strict';

(function defineDeck() {
  // [name, epithet, tenaga, akal, sorak, silhouette variant]
  const RAW = [
    // Ksatria — balanced, strong sorak, tie-break honour.
    ['Laras Wira', 'Panah Bulan Sabit', 7, 5, 6, 0],
    ['Panji Segara', 'Layar Tak Pernah Turun', 6, 6, 6, 1],
    ['Rara Wulan', 'Pedang di Balik Senyum', 5, 7, 7, 2],
    ['Gagak Rimba', 'Penjaga Hutan Larangan', 8, 4, 5, 1],
    ['Sinta Laras', 'Suara yang Menenangkan Badai', 4, 6, 8, 2],
    ['Bayu Kencana', 'Langkah Secepat Angin', 7, 6, 4, 0],
    // Raksasa — huge tenaga, weak akal, crush bonus.
    ['Rangga Buta', 'Gunung yang Berjalan', 9, 2, 5, 0],
    ['Kala Geni', 'Napas Api Kawah', 9, 3, 4, 1],
    ['Buta Terong', 'Tertawa Mengguncang Kelir', 8, 3, 6, 2],
    ['Jagal Segara', 'Raksasa Muara Sungai', 8, 4, 4, 0],
    ['Wreksa Ageng', 'Pohon yang Mencabut Akar', 7, 2, 7, 1],
    ['Ditya Lintang', 'Pemburu Bintang Jatuh', 9, 4, 3, 2],
    // Punakawan — low numbers, steal sorak even in defeat.
    ['Semar Lurah', 'Lurah yang Tahu Segalanya', 3, 8, 5, 0],
    ['Gareng Pincang', 'Langkah Miring, Akal Lurus', 2, 7, 6, 1],
    ['Petruk Kantong', 'Kantong Bolong, Tawa Penuh', 3, 6, 7, 2],
    ['Bagong Polos', 'Jujur Sampai Menyakitkan', 4, 5, 6, 0],
    ['Togog Tua', 'Penasihat Dua Kubu', 2, 8, 4, 1],
    ['Bilung Licik', 'Senyum di Balik Tirai', 3, 7, 5, 2],
    // Dewa — high akal/sorak, blessing when beaten.
    ['Dewi Lintang', 'Penjaga Fajar Pertama', 4, 8, 7, 0],
    ['Batara Segara', 'Penguasa Arus Dalam', 6, 8, 5, 1],
    ['Dewi Wulan', 'Cahaya di Atas Kelir', 3, 7, 9, 2],
    ['Batara Geni', 'Api yang Tak Membakar', 7, 7, 5, 0],
    ['Dewi Rimba', 'Ibu Segala Daun', 5, 8, 6, 1],
    ['Batara Bayu', 'Napas Kehidupan', 6, 6, 7, 2],
  ];
  const FAMILY_ORDER = ['ksatria', 'raksasa', 'punakawan', 'dewa'];

  WK.CARDS = RAW.map((row, i) => ({
    id: 'card-' + i,
    name: row[0],
    epithet: row[1],
    family: FAMILY_ORDER[Math.floor(i / 6)],
    tenaga: row[2],
    akal: row[3],
    sorak: row[4],
    variant: row[5],
  }));
  WK.cardByName = function cardByName(name) {
    return WK.CARDS.find((c) => c.name === name);
  };
  // A fresh shuffled deck of card copies for one duelist.
  WK.freshDeck = function freshDeck(rng) {
    return WK.shuffled(WK.CARDS.map((c) => ({ ...c })), rng);
  };
  WK.bestArenaOf = function bestArenaOf(card) {
    let best = 'tenaga';
    for (const a of WK.ARENAS) if (card[a.key] > card[best]) best = a.key;
    return best;
  };
  WK.cardTotal = function cardTotal(card) {
    return card.tenaga + card.akal + card.sorak;
  };
})();
