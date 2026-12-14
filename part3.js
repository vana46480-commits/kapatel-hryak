// === ЧАСТЬ 3 (ГЛАВА 2): ВСТРЕЧА С ПАПОЙ-ШАХТЁРОМ И КАМНЕПАД ===
let p2 = { px: 430, rocks: [], surv: 0, phase: 'SAD', dadX: -80 };

Game.registerScene('PART2_PIT', {
  init() {
    p2 = { px: 430, rocks: [], surv: 0, phase: 'SAD', dadX: -80 };
    Game.setHUD('Часть 2: Глубокая яма');
    Game.say('Хряк грустит в яме, вспоминая маму и виня себя за то, что не смог её спасти...');

    setTimeout(() => {
      if (Game.state !== 'PART2_PIT') return;
      p2.phase = 'DIGGING';
      Game.shake = 22;
      AudioEngine.sfx(120, 50, 0.4, 'sawtooth');
      Game.say('Вдруг раздаются звуки копания земли! Стена ямы трясётся...');
    }, 2800);

    setTimeout(() => {
      if (Game.state !== 'PART2_PIT') return;
      p2.phase = 'DAD_APPEAR';
      AudioEngine.oink();
      Game.say('Из стены вылазит кабан в голубом шлеме и с киркой! Хряк пугается, но узнаёт ПАПУ, ушедшего в шахты 10 лет назад!');
    }, 5400);

    setTimeout(() => {
      if (Game.state !== 'PART2_PIT') return;
      p2.phase = 'ROCKFALL';
      Game.setHUD('Обвал в шахте!', 'Выживание: 0%');
      Game.say('Хряк радостно бежит к папе, но сверху падают камни! Води ползунок влево и вправо!');
      controlsZone.innerHTML = `<input type="range" class="pit-slider" min="90" max="770" value="430" oninput="p2.px = Number(this.value)">`;
    }, 8800);
  },

  update() {
    if (p2.phase === 'DIGGING' && Game.timer % 15 === 0) {
      Game.shake = 10;
      AudioEngine.sfx(150, 70, 0.15, 'square');
    }
    if (p2.phase === 'DAD_APPEAR' || p2.phase === 'ROCKFALL') {
      if (p2.dadX < 165) p2.dadX += 6;
    }
    if (p2.phase === 'ROCKFALL') {
      p2.surv++;
      if (Game.timer % 16 === 0) {
        p2.rocks.push({ x: 80 + Math.random() * 700, y: -25, vy: 5.5 + Math.random() * 3.5, r: 16 + Math.random() * 8 });
      }
      p2.rocks.forEach(r => {
        r.y += r.vy;
        if (Math.abs(r.x - p2.px) < r.r + 26 && Math.abs(r.y - 360) < r.r + 28) {
          Game.shake = 18;
          Game.stats.mistakes++;
          AudioEngine.sfx(160, 60, 0.25, 'sawtooth');
          Game.say('Камень задел Хряка! Попробуй увернуться снова!');
          p2.rocks = [];
          p2.surv = 0;
        }
      });
      const pct = Math.min(100, Math.floor((p2.surv / 650) * 100));
      Game.setHUD('Обвал в шахте!', `Выживание: ${pct}%`);

      if (p2.surv >= 650) {
        p2.phase = 'VICTORY';
        AudioEngine.oink();
        Game.setHUD('Глава 2 пройдена!');
        Game.say('Вы с папой-шахтёром пережили обвал и готовы вместе отправиться в горы спасать маму!');
        controlsZone.innerHTML = `<button class="g-btn gold" onclick="location.reload()">Пройти всю сагу заново</button>`;
      }
    }
  },

  draw() {
    ctx.fillStyle = '#0e0c14'; ctx.fillRect(0, 0, 860, 540);
    ctx.fillStyle = 'rgba(255, 250, 210, 0.08)';
    ctx.beginPath(); ctx.moveTo(320, 0); ctx.lineTo(540, 0); ctx.lineTo(660, 540); ctx.lineTo(200, 540); ctx.fill();
    ctx.fillStyle = '#3e2723'; ctx.fillRect(0, 420, 860, 120);
    ctx.fillStyle = '#261714'; ctx.fillRect(0, 0, 60, 540); ctx.fillRect(800, 0, 60, 540);

    if (p2.phase !== 'SAD') {
      ctx.fillStyle = '#1b110f';
      ctx.beginPath(); ctx.arc(110, 345, 75, 0, Math.PI * 2); ctx.fill();
    }
    if (p2.dadX > -70) {
      Art.drawPig(p2.dadX, 340, 1.35, { isDad: true });
    }
    const pigOpts = p2.phase === 'SAD'
      ? { sad: true, crying: true }
      : (p2.phase === 'DIGGING' ? { shocked: true } : {});
    Art.drawPig(p2.px, 360, 1.15, pigOpts);

    if (p2.phase === 'ROCKFALL') {
      p2.rocks.forEach(r => {
        ctx.fillStyle = '#757575';
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#424242'; ctx.lineWidth = 2; ctx.stroke();
      });
    }
  }
});
