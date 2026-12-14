// === ЧАСТЬ 1: ДЕТСТВО И ШКОЛА ===
let wData = { pos: 10, dir: 1, spd: 2.0, steps: 0, miss: 0, fall: 0 };
let tData = { words: ['КА-БАН', 'СЕН-ОР', 'ГОЛ-ДА', 'БО-ЛОНЬ-ЕЗЕ'], idx: 0, prog: 0, hold: false };
let rData = { y: 0, vy: 0, duck: false, obs: [], pass: 0, hp: 2, cd: 40, inv: 0 };

Game.registerScene('INTRO_BABY', {
  init() {
    Game.setHUD('Глава 1: Рождение Хряка');
    Game.say('');
    setTimeout(() => {
      Game.state = 'INTRO_MOM';
      AudioEngine.oink();
      Game.say('Мама: «Хрю-хрю! Привет, малыш!»');
      controlsZone.innerHTML = `<button class="g-btn" onclick="AudioEngine.oink(); Game.transition('WALK_GAME')">Продолжить</button>`;
    }, 2400);
  },
  draw() {
    ctx.fillStyle = '#241b35'; ctx.fillRect(0, 0, 860, 540);
    ctx.fillStyle = '#3d2e59'; ctx.fillRect(0, 390, 860, 150);
    Art.drawPig(430, 320, 1.35, { swaddle: true });
  }
});

Game.registerScene('INTRO_MOM', {
  draw() {
    ctx.fillStyle = '#241b35'; ctx.fillRect(0, 0, 860, 540);
    ctx.fillStyle = '#3d2e59'; ctx.fillRect(0, 390, 860, 150);
    Art.drawPig(290, 330, 1.15, { swaddle: true });
    Art.drawPig(550, 285, 1.55, { isMom: true, flip: true });
  }
});

Game.registerScene('WALK_GAME', {
  init() {
    wData = { pos: 10, dir: 1, spd: 2.0, steps: 0, miss: 0, fall: 0 };
    AudioEngine.oink();
    Game.say('Мама: «Давай научимся ходить!»');
    Game.setHUD('Первые шаги', 'Шаги: 0 / 5 | Промахи: 0 / 3');
    controlsZone.innerHTML = `
      <div class="scale-container">
        <div class="scale-green" style="left:36%; width:26%;"></div>
        <div class="scale-cursor" id="w-cur" style="left:10%;"></div>
      </div>
      <button class="g-btn green" id="w-btn">ШАГНУТЬ!</button>
    `;
    document.getElementById('w-btn').onclick = () => {
      if (wData.fall > 0) return;
      if (wData.pos >= 36 && wData.pos <= 62) {
        AudioEngine.sfx(300, 520, 0.14);
        wData.steps++; wData.spd += 0.55;
        Game.setHUD('Первые шаги', `Шаги: ${wData.steps} / 5 | Промахи: ${wData.miss} / 3`);
        if (wData.steps >= 5) Game.transition('TALK_GAME', 'Через 3 года...');
      } else {
        AudioEngine.sfx(220, 90, 0.25, 'sawtooth');
        wData.miss++; Game.stats.mistakes++; wData.spd = 2.0; wData.fall = 45;
        Game.setHUD('Первые шаги', `Шаги: ${wData.steps} / 5 | Промахи: ${wData.miss} / 3`);
        if (wData.miss >= 3) Game.transition('PART2_PIT', 'Ой! 3 промаха — секретный переход во 2-ю часть!');
      }
    };
  },
  update() {
    if (wData.fall > 0) wData.fall--;
    wData.pos += wData.dir * wData.spd;
    if (wData.pos >= 96 || wData.pos <= 0) wData.dir *= -1;
    const c = document.getElementById('w-cur');
    if (c) c.style.left = wData.pos + '%';
  },
  draw() {
    ctx.fillStyle = '#5d4037'; ctx.fillRect(0, 0, 860, 400);
    ctx.fillStyle = '#4e342e';
    for (let bx = 0; bx < 860; bx += 95) ctx.fillRect(bx, 0, 12, 400);
    ctx.fillStyle = '#3e2723'; ctx.fillRect(0, 400, 860, 140);
    Art.drawPig(180 + wData.steps * 60, 345, 1.05, { walkPhase: wData.steps * 1.6, fallen: wData.fall > 0 });
    Art.drawPig(680, 305, 1.45, { isMom: true, flip: true });
  }
});

Game.registerScene('TALK_GAME', {
  init() {
    tData = { words: ['КА-БАН', 'СЕН-ОР', 'ГОЛ-ДА', 'БО-ЛОНЬ-ЕЗЕ'], idx: 0, prog: 0, hold: false };
    AudioEngine.oink();
    Game.setHUD('Учимся говорить');
    Game.say('Мама: «Теперь научимся говорить! Скажи: КА-БАН!»');
    controlsZone.innerHTML = `<button class="g-btn blue" id="t-btn">ЗАЖМИ ЧТОБЫ ГОВОРИТЬ</button>`;
    const b = document.getElementById('t-btn');
    b.onmousedown = b.ontouchstart = (e) => { e.preventDefault(); tData.hold = true; };
    b.onmouseup = b.ontouchend = b.onmouseleave = () => { tData.hold = false; };
  },
  update() {
    if (tData.hold) {
      tData.prog += 1.5;
      if (Game.timer % 12 === 0) AudioEngine.sfx(190, 260, 0.1);
      if (tData.prog >= 100) {
        tData.prog = 0; tData.idx++;
        if (tData.idx >= tData.words.length) Game.transition('SCHOOL_PREP', 'Через 6 лет...');
        else { AudioEngine.oink(); Game.say(`Молодец! Теперь скажи: ${tData.words[tData.idx]}!`); }
      }
    }
  },
  draw() {
    ctx.fillStyle = '#4e342e'; ctx.fillRect(0, 0, 860, 540);
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(230, 350, 400, 24);
    ctx.fillRect(260, 374, 24, 166); ctx.fillRect(576, 374, 24, 166);
    Art.drawPig(290, 290, 1.15, { mouthOpen: tData.hold });
    Art.drawPig(570, 265, 1.45, { isMom: true, flip: true });
    const w = tData.words[tData.idx] || '';
    const ch = Math.ceil((tData.prog / 100) * w.length);
    ctx.fillStyle = '#ffbe0b'; ctx.font = '900 36px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(w.slice(0, ch), 430, 195);
  }
});
Game.registerScene('SCHOOL_PREP', {
  init() {
    AudioEngine.oink();
    Game.setHUD('Сборы в школу');
    Game.say('Мама: «Возьми портфель и беги скорей в школу!»');
    controlsZone.innerHTML = `<button class="g-btn" onclick="AudioEngine.sfx(350,600,0.15); Game.transition('SCHOOL_RUN')">Взять портфель</button>`;
  },
  draw() {
    ctx.fillStyle = '#81d4fa'; ctx.fillRect(0, 0, 860, 400);
    ctx.fillStyle = '#66bb6a'; ctx.fillRect(0, 400, 860, 140);
    Art.drawPig(310, 340, 1.15, { backpack: true });
    Art.drawPig(560, 300, 1.45, { isMom: true, flip: true });
  }
});

function setupRunner(isCorr) {
  rData = { y: 0, vy: 0, duck: false, obs: [], pass: 0, hp: 2, cd: 35, inv: 0 };
  Game.setHUD(isCorr ? 'Школьный коридор' : 'Дорога в школу', 'ХП: ❤️❤️ | Препятствия: 0 / 8');
  Game.say(isCorr ? 'Уворачивайся от комков бумаги (Присесть) и луж (Прыгнуть)!' : 'Перепрыгни 8 камней, кочек и луж!');
  controlsZone.innerHTML = isCorr
    ? `<button class="g-btn blue" id="d-btn">ПРИСЕСТЬ</button><button class="g-btn green" id="j-btn">ПРЫГНУТЬ</button>`
    : `<button class="g-btn green" id="j-btn">ПРЫГНУТЬ</button>`;
  document.getElementById('j-btn').onclick = () => { if (rData.y === 0) { rData.vy = -15; AudioEngine.sfx(260, 520, 0.14); } };
  if (isCorr) {
    const db = document.getElementById('d-btn');
    db.onmousedown = db.ontouchstart = () => rData.duck = true;
    db.onmouseup = db.ontouchend = db.onmouseleave = () => rData.duck = false;
  }
}

function updateRunner(isCorr) {
  if (rData.inv > 0) rData.inv--;
  rData.y += rData.vy;
  if (rData.y < 0) rData.vy += 0.85; else { rData.y = 0; rData.vy = 0; }
  rData.cd--;
  if (rData.cd <= 0) {
    rData.cd = isCorr ? 62 : 78;
    const list = isCorr ? ['paper', 'puddle'] : ['rock', 'bump', 'puddle'];
    rData.obs.push({ x: 890, type: list[Math.floor(Math.random() * list.length)], done: false });
  }
  rData.obs.forEach(o => {
    o.x -= isCorr ? 7.6 : 6.5;
    if (!o.done && Math.abs(o.x - 170) < 34) {
      const hitP = o.type === 'paper' && !rData.duck && rData.y > -42;
      const hitG = o.type !== 'paper' && rData.y > -34;
      if ((hitP || hitG) && rData.inv === 0) {
        o.done = true; rData.hp--; rData.inv = 35; Game.shake = 12; Game.stats.mistakes++;
        AudioEngine.sfx(180, 70, 0.25, 'sawtooth');
        if (rData.hp <= 0) { Game.say('Хряк упал! Попробуй ещё раз!'); setupRunner(isCorr); }
      } else if (o.x < 145) { o.done = true; rData.pass++; }
    }
  });
  Game.setHUD(isCorr ? 'Школьный коридор' : 'Дорога в школу', `ХП: ${'❤️'.repeat(Math.max(0, rData.hp))} | Препятствия: ${rData.pass} / 8`);
  if (rData.pass >= 8) Game.transition(isCorr ? 'CLASS_SCENE' : 'CORRIDOR_RUN');
}

function drawRunner(isCorr) {
  ctx.fillStyle = isCorr ? '#cfd8dc' : '#81d4fa'; ctx.fillRect(0, 0, 860, 400);
  ctx.fillStyle = isCorr ? '#90a4ae' : '#66bb6a'; ctx.fillRect(0, 400, 860, 140);
  rData.obs.forEach(o => {
    if (o.type === 'paper') {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(o.x, 295, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#90a4ae'; ctx.stroke();
    } else if (o.type === 'rock') {
      ctx.fillStyle = '#616161'; ctx.beginPath(); ctx.arc(o.x, 392, 22, Math.PI, 0); ctx.fill();
    } else if (o.type === 'bump') {
      ctx.fillStyle = '#5d4037'; ctx.beginPath(); ctx.ellipse(o.x, 398, 26, 14, 0, Math.PI, 0); ctx.fill();
    } else {
      ctx.fillStyle = '#29b6f6'; ctx.beginPath(); ctx.ellipse(o.x, 404, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
  });
  Art.drawPig(170, 345 + rData.y + (rData.duck ? 24 : 0), rData.duck ? 0.85 : 1.1, { backpack: true, walkPhase: Game.timer * 0.35 });
}

Game.registerScene('SCHOOL_RUN', { init: () => setupRunner(false), update: () => updateRunner(false), draw: () => drawRunner(false) });
Game.registerScene('CORRIDOR_RUN', { init: () => setupRunner(true), update: () => updateRunner(true), draw: () => drawRunner(true) });

Game.registerScene('CLASS_SCENE', {
  init() {
    AudioEngine.oink();
    Game.setHUD('Урок и школьная столовая');
    Game.say('Лидия Хряковна: «Итак, дети, здравствуйте! Меня зовут Лидия Хряковна!»');
    controlsZone.innerHTML = `<button class="g-btn gold" onclick="Game.state='CANTEEN_SCENE'; Game.say('За этот день Хряк нашёл много новых друзей, смеялся с ними, а в столовой давали БОЛОНЬЕЗЕ!'); controlsZone.innerHTML='<button class=\\'g-btn\\' onclick=\\'Game.transition(\\\"ALARM_SCENE\\\")\\'>Выйти из школы</button>'">Провести день в школе</button>`;
  },
  draw() {
    ctx.fillStyle = '#fff9c4'; ctx.fillRect(0, 0, 860, 400);
    ctx.fillStyle = '#2e7d32'; ctx.fillRect(280, 110, 300, 135);
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(0, 400, 860, 140);
    Art.drawPig(220, 345, 1.1, { backpack: true });
    Art.drawPig(630, 305, 1.45, { isMom: true, flip: true });
  }
});

Game.registerScene('CANTEEN_SCENE', {
  draw() {
    ctx.fillStyle = '#ffe0b2'; ctx.fillRect(0, 0, 860, 400);
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(0, 400, 860, 140);
    const bounce = Math.abs(Math.sin(Game.timer * 0.15)) * 12;
    Art.drawPig(280, 335 - bounce, 1.1);
    Art.drawPig(580, 335 - bounce, 1.1, { flip: true });
    ctx.fillStyle = '#6d4c41'; ctx.fillRect(350, 365, 160, 35);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(430, 362, 42, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffca28'; ctx.beginPath(); ctx.arc(430, 358, 22, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#d32f2f'; ctx.beginPath(); ctx.arc(430, 352, 12, Math.PI, 0); ctx.fill();
  }
});
