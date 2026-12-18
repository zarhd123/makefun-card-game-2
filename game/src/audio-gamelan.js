// Wayang Kartu — synth gamelan: saron metallophone plinks and a gong,
// all WebAudio, no audio files. One job: sound, with a mute toggle.
'use strict';

(function defineAudio() {
  let ctx = null;
  let muted = false;
  // Pelog-ish scale around A: bright, slightly inharmonic pairs sell metal.
  const SCALE = [440, 466.16, 523.25, 587.33, 659.25, 698.46, 783.99, 880];

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function strike(freq, when, seconds, gainValue) {
    const ac = ensureContext();
    if (!ac || muted) return;
    const t = ac.currentTime + (when || 0);
    for (const [mult, amp] of [[1, 1], [2.76, 0.35], [5.4, 0.12]]) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * mult;
      gain.gain.setValueAtTime(gainValue * amp, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
      osc.connect(gain).connect(ac.destination);
      osc.start(t);
      osc.stop(t + seconds + 0.05);
    }
  }

  WK.audio = {
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    pick() { strike(SCALE[2], 0, 0.35, 0.08); },
    arena() { strike(SCALE[4], 0, 0.4, 0.09); },
    slide() { strike(SCALE[1], 0, 0.25, 0.05); strike(SCALE[3], 0.07, 0.3, 0.05); },
    winDuel() { [0, 2, 4, 7].forEach((n, i) => strike(SCALE[n], i * 0.09, 0.7, 0.1)); },
    loseDuel() { [4, 2, 1].forEach((n, i) => strike(SCALE[n], i * 0.11, 0.6, 0.08)); },
    steal() { [7, 5, 7, 5].forEach((n, i) => strike(SCALE[n], i * 0.07, 0.4, 0.09)); },
    gong() { strike(98, 0, 2.4, 0.22); strike(147, 0, 1.8, 0.1); },
    flourish() {
      [0, 2, 4, 5, 7, 5, 7].forEach((n, i) => strike(SCALE[n], i * 0.1, 0.9, 0.11));
      strike(98, 0.15, 2.6, 0.2);
    },
  };
})();
