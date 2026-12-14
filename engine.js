const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const fadeScreen = document.getElementById('fade-screen');
const speechBubble = document.getElementById('speech-bubble');
const controlsZone = document.getElementById('controls-zone');
const hudTitle = document.getElementById('hud-title');
const hudInfo = document.getElementById('hud-info');

window.Game = {
  state: 'TITLE_SCREEN',
  timer: 0,
  shake: 0,
  stats: { mistakes: 0, defeated: 0, startTime: Date.now() },
  scenes: {},
  registerScene(name, handlers) { this.scenes[name] = handlers; },
  say(text) {
    if (!text) { speechBubble.style.display = 'none'; return; }
    speechBubble.textContent = text;
    speechBubble.style.display = 'block';
  },
  setHUD(title, info = '') {
    if (title) hudTitle.textContent = title;
    if (info) { hudInfo.style.display = 'block'; hudInfo.textContent = info; }
    else { hudInfo.style.display = 'none'; }
  },
  transition(nextState, dateText = '', fadeOutMs = 750) {
    fadeScreen.textContent = dateText;
    fadeScreen.style.opacity = 1;
    speechBubble.style.display = 'none';
    controlsZone.innerHTML = '';
    setTimeout(() => {
      this.state = nextState;
      this.timer = 0;
      if (this.scenes[nextState] && this.scenes[nextState].init) this.scenes[nextState].init();
      setTimeout(() => { fadeScreen.style.opacity = 0; }, dateText ? 1300 : 250);
    }, fadeOutMs);
  }
};

window.AudioEngine = {
  ctx: null,
  init() { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); },
  oink() {
    try {
      this.init();
      const now = this.ctx.currentTime, osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.25);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.26);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + 0.27);
    } catch(e) {}
  },
  sfx(f1, f2, dur = 0.18, type = 'triangle') {
    try {
      this.init();
      const now = this.ctx.currentTime, osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(f2, now + dur);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + dur);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + dur);
    } catch(e) {}
  }
};

window.Art = {
  drawPig(x, y, scale = 1, opts = {}) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * (opts.flip ? -1 : 1), scale);
    if (opts.fallen) ctx.rotate(Math.PI / 2.1);

    if (!opts.noShadow) {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath(); ctx.ellipse(0, 50, 38, 10, 0, 0, Math.PI * 2); ctx.fill();
    }
    const legSwing = opts.walkPhase ? Math.sin(opts.walkPhase) * 9 : 0;
    const drawHoof = (hx, hy) => {
      ctx.fillStyle = '#f2a6a6'; ctx.fillRect(hx - 6, hy - 8, 12, 10);
      ctx.fillStyle = '#3d261e'; ctx.beginPath(); ctx.roundRect(hx - 7, hy, 14, 12, 4); ctx.fill();
    };
    drawHoof(-22, 36 + legSwing); drawHoof(22, 36 - legSwing);

    if (opts.isMom) {
      ctx.fillStyle = '#4a2c18'; ctx.beginPath(); ctx.roundRect(-48, -22, 96, 66, 24); ctx.fill();
    }

    const bg = ctx.createRadialGradient(-12, -12, 8, 0, 5, 52);
    bg.addColorStop(0, '#ffd6d6'); bg.addColorStop(0.65, '#f4a4a4'); bg.addColorStop(1, '#d47474');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(0, 4, 44, 48, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#b55d5d'; ctx.stroke();

    ctx.strokeStyle = '#c46868'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-32, 14, 11, 0.2, 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(32, 14, 11, 1.2, 2.9); ctx.stroke();

    if (opts.swaddle) {
      const sg = ctx.createLinearGradient(0, 5, 0, 52);
      sg.addColorStop(0, '#fff'); sg.addColorStop(1, '#bbdefb');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(0, 20, 43, 33, 0, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = '#64b5f6'; ctx.lineWidth = 2; ctx.stroke();
    }
    if (opts.backpack) {
      ctx.fillStyle = '#3949ab'; ctx.beginPath(); ctx.roundRect(-50, -14, 18, 38, 6); ctx.fill();
      ctx.strokeStyle = '#1a237e'; ctx.stroke();
    }
    if (opts.isMom) {
      ctx.fillStyle = '#5c3822';
      ctx.beginPath(); ctx.arc(0, -18, 45, Math.PI, 0);
      ctx.lineTo(48, 38); ctx.lineTo(35, 38); ctx.lineTo(34, -8);
      ctx.quadraticCurveTo(0, -24, -34, -8); ctx.lineTo(-35, 38); ctx.lineTo(-48, 38);
      ctx.closePath(); ctx.fill();
    } else if (opts.isDad) {
      ctx.fillStyle = '#29b6f6'; ctx.fillRect(-40, -52, 80, 26);
      ctx.fillRect(-44, -34, 14, 26); ctx.fillRect(30, -34, 14, 26);
      ctx.strokeStyle = '#01579b'; ctx.strokeRect(-40, -52, 80, 26);
      ctx.fillStyle = 'rgba(62,39,35,0.7)';
      [[-24,12,9],[26,-6,7],[-14,32,8]].forEach(([gx,gy,gr]) => { ctx.beginPath(); ctx.arc(gx,gy,gr,0,Math.PI*2); ctx.fill(); });
      ctx.save(); ctx.translate(48, 6); ctx.rotate(0.45);
      ctx.fillStyle = '#6d4c41'; ctx.fillRect(-4, -26, 8, 52);
      ctx.fillStyle = '#cfd8dc'; ctx.fillRect(-22, -30, 44, 9);
      ctx.restore();
    } else {
      ctx.fillStyle = '#241c1a'; ctx.beginPath(); ctx.ellipse(0, -37, 25, 9, 0, 0, Math.PI * 2); ctx.fill();
    }

    if (opts.shocked) {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-16, -20, 9, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(16, -20, 9, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(-16, -20, 3.5, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(16, -20, 3.5, 0, Math.PI*2); ctx.fill();
    } else {
      ctx.fillStyle = opts.angry ? '#ff1744' : '#1b1718';
      ctx.beginPath(); ctx.roundRect(-22, -23, 12, 6, 3); ctx.fill();
      ctx.beginPath(); ctx.roundRect(10, -23, 12, 6, 3); ctx.fill();
    }
    if (opts.crying) {
      const td = (Game.timer % 20) * 0.8;
      ctx.fillStyle = '#4fc3f7';
      ctx.beginPath(); ctx.ellipse(-18, -12 + td, 3.5, 7, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(18, -12 + td, 3.5, 7, 0, 0, Math.PI*2); ctx.fill();
    }

    const sng = ctx.createRadialGradient(-6, -2, 4, 0, 4, 26);
    sng.addColorStop(0, '#ffb3c1'); sng.addColorStop(1, '#ff758f');
    ctx.fillStyle = sng; ctx.beginPath(); ctx.ellipse(0, 4, 25, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c94a63'; ctx.lineWidth = 2.5; ctx.stroke();

    ctx.fillStyle = '#591826';
    ctx.beginPath(); ctx.ellipse(-8, 4, 4.5, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, 4, 4.5, 7.5, 0, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#6e2333'; ctx.lineWidth = 2.8; ctx.beginPath();
    if (opts.sad) ctx.arc(0, 35, 8, Math.PI + 0.3, -0.3);
    else ctx.arc(0, 29, 8, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.restore();
  },

  drawZhiras(x, y, scale = 1, opts = {}) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * (opts.flip ? -1 : 1), scale);
    if (opts.knocked) ctx.rotate(-0.65);

    const zg = ctx.createRadialGradient(-10, -10, 6, 0, 0, 42);
    zg.addColorStop(0, '#eceff1'); zg.addColorStop(1, '#90a4ae');
    ctx.fillStyle = zg; ctx.beginPath(); ctx.ellipse(0, 0, 40, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 2.5; ctx.stroke();

    ctx.fillStyle = '#455a64';
    [[-18,-8,6],[16,-10,5.5],[-12,14,5],[18,12,6]].forEach(([px,py,pr]) => { ctx.beginPath(); ctx.arc(px,py,pr,0,Math.PI*2); ctx.fill(); });

    ctx.fillStyle = '#b0bec5';
    ctx.beginPath(); ctx.arc(-24, -27, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(24, -27, 10, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#0d1117';
    ctx.beginPath(); ctx.arc(-14, -5, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14, -5, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff1744';
    ctx.beginPath(); ctx.arc(-14, -5, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14, -5, 3.5, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#1c262b'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-25, -17); ctx.lineTo(-6, -11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(25, -17); ctx.lineTo(6, -11); ctx.stroke();

    if (opts.knocked) {
      ctx.fillStyle = '#6a1b9a'; ctx.beginPath(); ctx.arc(18, -22, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffea00';
      for (let i = 0; i < 3; i++) {
        const a = Game.timer * 0.15 + i * 2.1;
        ctx.beginPath(); ctx.arc(Math.cos(a)*26, -42 + Math.sin(a)*8, 4, 0, Math.PI*2); ctx.fill();
      }
    }
    ctx.restore();
  }
};

Game.registerScene('TITLE_SCREEN', {
  init() {
    Game.setHUD('Хряк: Сага о Сеньоре Кабаньезе');
    Game.say('Полная интерактивная история Хряка — от пелёнок до встречи с папой-шахтёром!');
    controlsZone.innerHTML = `<button class="g-btn gold" onclick="AudioEngine.oink(); Game.transition('INTRO_BABY')">НАЧАТЬ ИГРУ</button>`;
  },
  draw() {
    const bg = ctx.createLinearGradient(0, 0, 0, 540);
    bg.addColorStop(0, '#2b193d'); bg.addColorStop(1, '#110d1a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 860, 540);
    ctx.fillStyle = '#3c2a4d'; ctx.fillRect(0, 400, 860, 140);
    Art.drawPig(430, 320 + Math.sin(Game.timer * 0.06) * 6, 1.5);
    Art.drawPig(220, 330, 1.25, { isMom: true });
    Art.drawPig(640, 330, 1.25, { isDad: true, flip: true });
  }
});

function mainLoop() {
  Game.timer++;
  ctx.save();
  if (Game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * Game.shake, (Math.random() - 0.5) * Game.shake);
    Game.shake *= 0.88;
    if (Game.shake < 0.5) Game.shake = 0;
  }
  ctx.clearRect(0, 0, 860, 540);
  const current = Game.scenes[Game.state];
  if (current) {
    if (current.update) current.update();
    if (current.draw) current.draw();
  }
  ctx.restore();
  requestAnimationFrame(mainLoop);
}

window.addEventListener('load', () => {
  Game.scenes['TITLE_SCREEN'].init();
  fadeScreen.style.opacity = 0;
  mainLoop();
});
