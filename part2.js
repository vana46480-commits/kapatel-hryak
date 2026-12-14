// === ЧАСТЬ 2: ЭКШЕН, ПИТБАЙК, БИТВА ЗА МАМУ И КОНЦОВКИ ===
let bData = { spd: 0, hold: false, ready: false, done: false, zx: 610, zy: 0, spin: 0 };
let fData = { x: 140, y: 260, vy: 0, gas: false, bars: [], ok: 0 };
let mData = { x: 380, y: 0, vy: 0, hp: 10, ens: [], atk: 0, dir: 1 };

Game.registerScene('ALARM_SCENE', {
  init() {
    Game.shake = 18;
    AudioEngine.sfx(160, 60, 0.35, 'sawtooth');
    Game.setHUD('Тревога в деревне!');
    Game.say('Выйдя из школы, Хряк в ужасе замирает: на деревню напали злые снежные жирасы!');
    controlsZone.innerHTML = `<button class="g-btn" onclick="AudioEngine.sfx(220,480,0.2); Game.transition('BIKE_STUNT')">Запрыгнуть на питбайк!</button>`;
  },
  draw() {
    const bg = ctx.createLinearGradient(0, 0, 0, 400);
    bg.addColorStop(0, '#4a151b'); bg.addColorStop(1, '#261418');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 860, 400);
    ctx.fillStyle = '#1f1618'; ctx.fillRect(0, 400, 860, 140);
    Art.drawPig(250, 340, 1.35, { shocked: true, crying: true });
    Art.drawZhiras(610, 345, 1.15, { flip: true });
  }
});

Game.registerScene('BIKE_STUNT', {
  init() {
    bData = { spd: 0, hold: false, ready: false, done: false, zx: 610, zy: 0, spin: 0 };
    Game.setHUD('Стантер на питбайке', 'Разгон: 0%');
    Game.say('Зажми ГАЗ для разгона питбайка, затем нажми СТАНТИТЬ, чтобы спасти друга!');
    controlsZone.innerHTML = `
      <button class="g-btn blue" id="bg-btn">ДЕРЖАТЬ ГАЗ</button>
      <button class="g-btn gold" id="bs-btn" style="display:none;">СТАНТИТЬ!</button>
    `;
    const gb = document.getElementById('bg-btn');
    gb.onmousedown = gb.ontouchstart = (e) => { e.preventDefault(); bData.hold = true; };
    gb.onmouseup = gb.ontouchend = gb.onmouseleave = () => { bData.hold = false; };
    document.getElementById('bs-btn').onclick = () => {
      if (bData.ready && !bData.done) {
        bData.done = true; Game.shake = 16; Game.stats.defeated++;
        AudioEngine.sfx(420, 110, 0.3, 'sawtooth');
        Game.say('БАМ! Жирас отлетел с синяком и звёздочками, Хряк сделал сальто, а друг прыгает от радости!');
        setTimeout(() => Game.transition('FLAPPY_CHASE'), 2500);
      }
    };
  },
  update() {
    if (bData.hold && !bData.done) {
      bData.spd = Math.min(100, bData.spd + 1.4);
      if (Game.timer % 8 === 0) AudioEngine.sfx(110 + bData.spd, 150 + bData.spd, 0.08, 'sawtooth');
      Game.setHUD('Стантер на питбайке', `Разгон: ${Math.floor(bData.spd)}%`);
      if (bData.spd >= 72 && !bData.ready) {
        bData.ready = true;
        document.getElementById('bs-btn').style.display = 'inline-block';
      }
    }
    if (bData.done) { bData.zx += 12; bData.zy -= 8; bData.spin += 0.26; }
  },
  draw() {
    ctx.fillStyle = '#263238'; ctx.fillRect(0, 0, 860, 400);
    ctx.fillStyle = '#1c2429'; ctx.fillRect(0, 400, 860, 140);

    // Питбайк и Хряк
    ctx.save();
    ctx.translate(200 + bData.spd * 2.5, 348 - (bData.done ? 65 : 0));
    if (bData.done) ctx.rotate(bData.spin);
    else if (bData.spd > 40) ctx.rotate(-0.35);
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(-34, 30, 18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(34, 30, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff5722'; ctx.fillRect(-32, 4, 64, 16);
    Art.drawPig(0, -18, 0.95, { angry: true, noShadow: true });
    ctx.restore();

    // Искры и земля из-под колёс
    if (bData.hold && !bData.done) {
      ctx.fillStyle = '#8d6e63';
      ctx.beginPath(); ctx.arc(150 + bData.spd * 2.4, 388, 8, 0, Math.PI * 2); ctx.fill();
    }

    Art.drawZhiras(bData.zx, 345 + bData.zy, 1.15, { flip: true, knocked: bData.done });
    const friendJump = bData.done ? Math.abs(Math.sin(Game.timer * 0.25)) * 50 : 0;
    Art.drawPig(750, 345 - friendJump, 1.0, { flip: true });
  }
});

Game.registerScene('FLAPPY_CHASE', {
  init() {
    fData = {
      x: 140, y: 250, vy: 0, gas: false, ok: 0,
      bars: [{ x: 360, hit: false }, { x: 570, hit: false }, { x: 780, hit: false }, { x: 990, hit: false }, { x: 1200, hit: false }]
    };
    Game.setHUD('Погоня за мамой', 'Прыжки по жирасам: 0 / 5');
    Game.say('Глаза Хряка пылают злостью! Держи ГАЗ и жми ПРЫЖОК по головам жирасов!');
    controlsZone.innerHTML = `
      <button class="g-btn blue" id="fg-btn">ГАЗ</button>
      <button class="g-btn green" id="fj-btn">ПРЫЖОК</button>
    `;
    const fg = document.getElementById('fg-btn');
    fg.onmousedown = fg.ontouchstart = (e) => { e.preventDefault(); fData.gas = true; };
    fg.onmouseup = fg.ontouchend = fg.onmouseleave = () => { fData.gas = false; };
    document.getElementById('fj-btn').onclick = () => { fData.vy = -10.5; AudioEngine.sfx(280, 540, 0.12); };
  },
  update() {
    fData.vy += 0.44; fData.y += fData.vy;
    const vx = fData.gas ? 5.8 : 2.6;
    let fail = fData.y > 415 || fData.y < 15;
    fData.bars.forEach(b => {
      b.x -= vx;
      if (!b.hit && Math.abs(b.x - fData.x) < 46 && Math.abs(fData.y - 335) < 48) {
        b.hit = true; fData.vy = -11.5; fData.ok++; Game.stats.defeated++; Game.shake = 8;
        AudioEngine.sfx(350, 180, 0.14);
        Game.setHUD('Погоня за мамой', `Прыжки по жирасам: ${fData.ok} / 5`);
      } else if (!b.hit && b.x < fData.x - 58) fail = true;
    });
    if (fail) {
      Game.stats.mistakes++;
      Game.say('Промах мимо жираса! Попробуй снова!');
      Game.scenes['FLAPPY_CHASE'].init();
    } else if (fData.ok >= fData.bars.length) {
      Game.transition('FIGHT_MOM');
    }
  },
  draw() {
    ctx.fillStyle = '#1f262e'; ctx.fillRect(0, 0, 860, 410);
    ctx.fillStyle = '#37474f'; ctx.fillRect(0, 410, 860, 130);
    fData.bars.forEach(b => Art.drawZhiras(b.x, 362, 1.05, { flip: true, knocked: b.hit }));
    Art.drawPig(fData.x, fData.y, 0.95, { angry: true, noShadow: true });
  }
});
Game.registerScene('FIGHT_MOM', {
  init() {
    mData = {
      x: 380, y: 0, vy: 0, hp: 10, atk: 0, dir: 1,
      ens: [{ x: 60, hp: 2, cd: 35 }, { x: 800, hp: 2, cd: 50 }, { x: -70, hp: 2, cd: 95 }, { x: 930, hp: 2, cd: 115 }, { x: 1060, hp: 2, cd: 150 }]
    };
    Game.setHUD('Защита мамы', 'ХП: 10 / 10 | Жирасов: 5');
    Game.say('«МАМА, С ТОБОЙ ВСЁ ХОРОШО?!» Шина проколота! Защити маму от 5 жирасов!');
    controlsZone.innerHTML = `
      <button class="g-btn blue" onclick="mData.x=Math.max(60,mData.x-50); mData.dir=-1;">◀ ВЛЕВО</button>
      <button class="g-btn blue" onclick="mData.x=Math.min(800,mData.x+50); mData.dir=1;">ВПРАВО ▶</button>
      <button class="g-btn" id="ma-btn">УДАР</button>
      <button class="g-btn green" onclick="if(mData.y===0){mData.vy=-14.5; AudioEngine.sfx(260,500,0.12);}">ПРЫЖОК</button>
    `;
    document.getElementById('ma-btn').onclick = () => {
      mData.atk = 10; AudioEngine.sfx(300, 120, 0.12, 'square');
      mData.ens.forEach(e => {
        if (e.hp > 0 && Math.abs(e.x - mData.x) < 82) {
          e.hp -= 1; e.x += (e.x > mData.x ? 40 : -40); Game.shake = 7;
          if (e.hp <= 0) Game.stats.defeated++;
        }
      });
    };
  },
  update() {
    mData.y += mData.vy;
    if (mData.y < 0) mData.vy += 0.85; else { mData.y = 0; mData.vy = 0; }
    if (mData.atk > 0) mData.atk--;

    let alive = 0;
    mData.ens.forEach(e => {
      if (e.hp <= 0) return;
      alive++;
      const d = e.x < mData.x ? 1 : -1;
      e.x += d * 2.0;
      if (e.cd > 0) e.cd--;
      if (mData.vy > 0 && Math.abs(e.x - mData.x) < 46 && mData.y > -60 && mData.y < -8) {
        e.hp = 0; mData.vy = -11.5; Game.stats.defeated++; Game.shake = 10;
        AudioEngine.sfx(380, 150, 0.15);
      } else if (Math.abs(e.x - mData.x) < 38 && mData.y > -25 && e.cd === 0) {
        mData.hp -= 2; e.cd = 55; Game.shake = 14; Game.stats.mistakes++;
        AudioEngine.sfx(160, 65, 0.22, 'sawtooth');
        if (mData.hp <= 0) { Game.say('Жирасы прорвались! Попробуй снова защитить маму!'); Game.scenes['FIGHT_MOM'].init(); }
      }
    });
    Game.setHUD('Защита мамы', `ХП: ${Math.max(0, mData.hp)} / 10 | Жирасов: ${alive}`);
    if (alive === 0) Game.transition('KIDNAP_CHOICE');
  },
  draw() {
    ctx.fillStyle = '#33221e'; ctx.fillRect(0, 0, 860, 400);
    ctx.fillStyle = '#1c1513'; ctx.fillRect(0, 400, 860, 140);
    Art.drawPig(430, 305, 1.3, { isMom: true, crying: true });
    mData.ens.forEach(e => { if (e.hp > 0) Art.drawZhiras(e.x, 352, 1.05, { flip: e.x > mData.x }); });
    Art.drawPig(mData.x, 345 + mData.y, 1.15, { angry: true, flip: mData.dir < 0 });
    if (mData.atk > 0) {
      ctx.fillStyle = 'rgba(255, 235, 59, 0.85)';
      ctx.beginPath(); ctx.arc(mData.x + mData.dir * 55, 340, 24, 0, Math.PI * 2); ctx.fill();
    }
  }
});

Game.registerScene('KIDNAP_CHOICE', {
  init() {
    Game.setHUD('Трудный выбор');
    Game.say('Уцелевший жирас запер маму в клетке и уводит! Что сделает Хряк?');
    controlsZone.innerHTML = `
      <button class="g-btn" onclick="Game.transition('ENDING_SUNSET')">Броситься в погоню!</button>
      <button class="g-btn blue" onclick="Game.transition('ENDING_PIT')">Спрятаться и выждать</button>
    `;
  },
  draw() {
    ctx.fillStyle = '#2d1436'; ctx.fillRect(0, 0, 860, 400);
    ctx.fillStyle = '#140c18'; ctx.fillRect(0, 400, 860, 140);
    Art.drawPig(230, 345, 1.2, { shocked: true, crying: true });
    Art.drawPig(610, 315, 1.2, { isMom: true, sad: true, crying: true });
    ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 4;
    ctx.strokeRect(545, 235, 130, 155);
    for (let bx = 565; bx <= 655; bx += 22) { ctx.beginPath(); ctx.moveTo(bx, 235); ctx.lineTo(bx, 390); ctx.stroke(); }
    Art.drawZhiras(730, 350, 1.1, { flip: true });
  }
});

function initEnding(isSunset) {
  const sec = Math.floor((Date.now() - Game.stats.startTime) / 1000);
  Game.setHUD('КОНЕЦ 1 ЧАСТИ', `Время: ${sec}с | Ошибки: ${Game.stats.mistakes} | Побеждено: ${Game.stats.defeated}`);
  Game.say(isSunset
    ? 'КОНЦОВКА 1: Клетку с мамой увезли в горы, и Хряк плачет на закате, клянясь спасти её!'
    : 'КОНЦОВКА 2: Маму увели в горы, а Хряк провалился в глубокую яму...');
  controlsZone.innerHTML = `
    <button class="g-btn green" onclick="Game.transition('PART2_PIT', 'ЧАСТЬ 2: ВСТРЕЧА В ШАХТЕ')">Перейти ко 2 части</button>
    <button class="g-btn blue" onclick="location.reload()">Сыграть заново</button>
  `;
}

Game.registerScene('ENDING_SUNSET', {
  init: () => initEnding(true),
  draw() {
    const g = ctx.createLinearGradient(0, 0, 0, 420);
    g.addColorStop(0, '#ff512f'); g.addColorStop(1, '#dd2476');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 860, 420);
    ctx.fillStyle = '#ffe082'; ctx.beginPath(); ctx.arc(430, 350, 105, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#170d12'; ctx.fillRect(0, 350, 860, 190);
    Art.drawPig(430, 325, 1.55, { sad: true, crying: true });
  }
});

Game.registerScene('ENDING_PIT', {
  init: () => initEnding(false),
  draw() {
    ctx.fillStyle = '#09090d'; ctx.fillRect(0, 0, 860, 540);
    ctx.fillStyle = 'rgba(255, 255, 224, 0.12)';
    ctx.beginPath(); ctx.moveTo(330, 0); ctx.lineTo(530, 0); ctx.lineTo(630, 540); ctx.lineTo(230, 540); ctx.fill();
    ctx.fillStyle = '#3e2723'; ctx.fillRect(0, 420, 860, 120);
    Art.drawPig(430, 360, 1.45, { sad: true, crying: true });
  }
});





     
