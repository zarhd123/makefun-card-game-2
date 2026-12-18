// Wayang Kartu — stage effects: falling petals, floating sorak numbers,
// screen shake on a crush. One job: juice that never blocks input.
'use strict';

(function defineEffects() {
  WK.petalBurst = function petalBurst(stage, count, big) {
    const colors = ['#c0392b', '#f2c94c', '#0e7c7b', '#e88ca0', '#fff8e7'];
    for (let i = 0; i < (count || 40); i++) {
      const petal = document.createElement('div');
      petal.className = 'petal';
      const x = 8 + Math.random() * 84;
      petal.style.left = x + '%';
      petal.style.background = colors[i % colors.length];
      petal.style.width = (big ? 13 : 9) + Math.random() * 8 + 'px';
      petal.style.height = (big ? 17 : 12) + Math.random() * 9 + 'px';
      petal.style.animationDelay = (Math.random() * 0.7) + 's';
      petal.style.animationDuration = (2.1 + Math.random() * 1.6) + 's';
      petal.style.setProperty('--sway', (Math.random() * 140 - 70) + 'px');
      stage.appendChild(petal);
      setTimeout(() => petal.remove(), 4600);
    }
  };

  WK.floatingText = function floatingText(stage, text, xPct, yPct, cls) {
    const el = document.createElement('div');
    el.className = 'floating-text ' + (cls || '');
    el.textContent = text;
    el.style.left = xPct + '%';
    el.style.top = yPct + '%';
    stage.appendChild(el);
    setTimeout(() => el.remove(), 2100);
    return el;
  };

  WK.stageShake = function stageShake(stage) {
    stage.classList.remove('shake');
    void stage.offsetWidth; // restart the animation
    stage.classList.add('shake');
    setTimeout(() => stage.classList.remove('shake'), 480);
  };
})();
