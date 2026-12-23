'use strict';

(() => {
  const art = window.MineArt;
  const { levels, createField, checkGoals } = window.MineLevels;
  const view = document.querySelector('#mine');
  const ctx = view.getContext('2d');
  const action = document.querySelector('#action');
  const actionLabel = document.querySelector('#action-label');
  const overlay = document.querySelector('#overlay');
  const resultAction = document.querySelector('#result-action');
  const resultIcon = document.querySelector('#result-icon');
  const themeButton = document.querySelector('#theme');
  const themeIcon = themeButton.querySelector('canvas');
  const icons = document.querySelectorAll('canvas[data-icon]');
  const soundButton = document.querySelector('#sound');
  const soundIcon = soundButton.querySelector('canvas');
  const timer = document.querySelector('#time');
  const bestLabel = document.querySelector('#best');
  const announce = document.querySelector('#announcement');
  const recordKey = 'sunny-gold-mine.best';
  const soundKey = 'sunny-gold-mine.sound';
  const themes = {
    night: {
      title: '月夜金矿', subtitle: 'MOONLIT GOLD MINE', color: '#0b1020',
      intro: '趁着月色放下矿钩，把地底的宝藏带上来。',
      sky: '月牙和星空下的矿场', nextIcon: 'sun', nextLabel: '切换白天',
    },
    day: {
      title: '晴空金矿', subtitle: 'SUNNY GOLD MINE', color: '#111a2b',
      intro: '看准时机，放下矿钩，把地底的宝藏带上来。',
      sky: '蓝天和白云下的矿场', nextIcon: 'moon', nextLabel: '切换月夜',
    },
  };
  const minLength = 15;
  const swingLimit = 1.42;
  const labels = {
    level: document.querySelector('#level'),
    score: document.querySelector('#score'),
    target: document.querySelector('#target'),
    name: document.querySelector('#level-name'),
    rule: document.querySelector('#level-rule'),
    hint: document.querySelector('#level-hint'),
    objective: document.querySelector('#level-objective'),
  };
  let state = 'ready';
  let stage = 0;
  let total = 0;
  let round = { score: 0, collected: {} };
  let remaining = levels[stage].seconds;
  let lastSecond = -1;
  let best = Number(read(recordKey)) || 0;
  let sound = read(soundKey) === 'on';
  let theme = 'night';
  let background;
  let audio;
  let field = createField(levels[stage]);
  let angle = -.29;
  let direction = 1;
  let length = minLength;
  let hookState = 'swinging';
  let caught = null;
  let floating = [];

  document.querySelectorAll('canvas[data-ore]').forEach(canvas => {
    art.drawOre(canvas.getContext('2d'), canvas.dataset.ore, 16, 12);
  });
  updateTheme();
  updateSound();
  updateHud();
  draw(0);

  function read(key) {
    try { return localStorage.getItem(key); }
    catch { return null; }
  }

  function save(key, value) {
    try { localStorage.setItem(key, value); }
    catch { /* The game also runs when browser storage is unavailable. */ }
  }

  function updateTheme() {
    const appearance = themes[theme];
    background = art.landscape(theme);
    document.documentElement.dataset.theme = theme;
    document.title = `${appearance.title} · 像素淘金`;
    document.querySelector('meta[name="theme-color"]').content = appearance.color;
    document.querySelector('#brand-name').textContent = appearance.title;
    document.querySelector('#brand-subtitle').textContent = appearance.subtitle;
    document.querySelector('#game-title').textContent = appearance.title;
    document.querySelector('#intro-copy').textContent = appearance.intro;
    document.querySelector('#theme-label').textContent = appearance.nextLabel;
    view.setAttribute('aria-label', `${appearance.sky}里埋着大小金块、石头和宝石。点击矿场或按空格开始游戏和放钩。`);
    themeIcon.dataset.icon = appearance.nextIcon;
    icons.forEach(drawIcon);
  }

  function drawIcon(canvas) {
    art.icon(canvas, canvas.dataset.icon, theme);
  }

  function updateSound() {
    soundButton.setAttribute('aria-pressed', String(sound));
    soundButton.setAttribute('aria-label', sound ? '关闭音效' : '开启音效');
    document.querySelector('#sound-label').textContent = sound ? '音效开' : '音效关';
    soundIcon.dataset.icon = sound ? 'sound' : 'muted';
    drawIcon(soundIcon);
  }

  function play(notes, type = 'square') {
    if (!sound || !window.AudioContext) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      notes.forEach(([frequency, delay, duration]) => {
        const start = audio.currentTime + delay;
        const oscillator = audio.createOscillator();
        const envelope = audio.createGain();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        envelope.gain.setValueAtTime(.047, start);
        envelope.gain.exponentialRampToValueAtTime(.001, start + duration);
        oscillator.connect(envelope).connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + duration);
      });
    } catch { /* Gameplay does not depend on the audio device. */ }
  }

  function objectiveText({ label, current, target }) {
    return `${label} ${current} / ${target}`;
  }

  function updateHud(goals = checkGoals(levels[stage], round)) {
    const level = levels[stage];
    labels.level.textContent = String(stage + 1).padStart(2, '0');
    labels.score.textContent = round.score;
    labels.target.textContent = level.target;
    labels.name.textContent = level.name;
    labels.rule.textContent = goals.extra
      ? `限时内达到 ${level.target} 分并完成附加目标。`
      : `限时内达到 ${level.target} 分即可过关。`;
    labels.hint.hidden = !level.hint;
    labels.hint.textContent = level.hint ?? '';
    labels.objective.hidden = !goals.extra;
    labels.objective.textContent = goals.extra ? objectiveText(goals.extra) : '';
    bestLabel.textContent = best;
    updateTimer();
  }

  function updateTimer() {
    const seconds = Math.max(0, Math.ceil(remaining));
    if (seconds === lastSecond) return;
    lastSecond = seconds;
    timer.firstChild.nodeValue = String(seconds);
    timer.classList.toggle('is-low', seconds <= 10);
  }

  function start(resetRun) {
    if (resetRun) {
      stage = 0;
      total = 0;
    }
    const level = levels[stage];
    round = { score: 0, collected: {} };
    remaining = level.seconds;
    field = createField(level);
    angle = 0;
    direction = 1;
    length = minLength;
    caught = null;
    floating = [];
    hookState = 'swinging';
    state = 'playing';
    overlay.hidden = true;
    action.hidden = false;
    action.classList.add('is-playing');
    actionLabel.textContent = '放下矿钩';
    updateHud();
    announce.textContent = `第 ${stage + 1} 关，${level.name}。${labels.rule.textContent}${labels.hint.textContent}${labels.objective.textContent}`;
    play([[400, 0, .08], [600, .09, .12]], 'triangle');
  }

  function activate() {
    if (state === 'ready') {
      start(true);
    } else if (state === 'playing' && hookState === 'swinging') {
      hookState = 'extending';
      play([[270, 0, .10], [190, .05, .13]], 'triangle');
    }
  }

  function finish(cleared, goals = checkGoals(levels[stage], round)) {
    state = cleared && stage + 1 < levels.length ? 'cleared' : 'finished';
    const title = cleared ? (state === 'cleared' ? '成功过关！' : '全部通关！') : '时间到啦';
    const extra = !cleared && goals.extra ? `${objectiveText(goals.extra)}。` : '';
    document.querySelector('#result-title').textContent = title;
    document.querySelector('#result-text').textContent = cleared
      ? `本关 ${round.score} 分，累计 ${total} 分。`
      : `本关 ${round.score} / ${levels[stage].target} 分，累计 ${total} 分。${extra}`;
    resultIcon.dataset.icon = cleared ? 'cup' : 'clock';
    drawIcon(resultIcon);
    resultAction.textContent = state === 'cleared' ? '进入下一关' : '再玩一次';
    overlay.hidden = false;
    action.hidden = true;
    resultAction.focus({ preventScroll: true });
    announce.textContent = title;
    play(cleared ? [[392,0,.13],[523,.10,.13],[659,.20,.13],[784,.30,.27]] : [[350,0,.14],[262,.15,.24]], 'triangle');
  }

  function pointAt(distance) {
    return { x: art.pivot.x + Math.sin(angle) * distance, y: art.pivot.y + Math.cos(angle) * distance };
  }

  function takeOre() {
    const kind = caught.kind;
    const value = art.ores[kind].value;
    round.score += value;
    round.collected[kind] = (round.collected[kind] ?? 0) + 1;
    total += value;
    if (total > best) {
      best = total;
      save(recordKey, String(best));
    }
    floating.push({ ...pointAt(minLength), text: `+${value}`, life: 1.05 });
    caught = null;
    const goals = checkGoals(levels[stage], round);
    updateHud(goals);
    const extra = goals.extra ? `${objectiveText(goals.extra)}。` : '';
    announce.textContent = `获得 ${value} 分，本关 ${round.score} 分。${extra}`;
    if (goals.cleared) finish(true, goals);
    else play([[523,0,.09],[784,.08,.13]], 'triangle');
  }

  function update(dt) {
    if (state === 'playing') {
      remaining -= dt;
      updateTimer();
      if (remaining <= 0) {
        finish(false);
        return;
      }
    } else if (state !== 'ready') {
      return;
    }

    if (hookState === 'swinging') {
      const speed = state === 'ready' ? .64 : levels[stage].swingSpeed;
      angle += speed * dt * direction;
      if (Math.abs(angle) >= swingLimit) {
        angle = swingLimit * direction;
        direction *= -1;
      }
    } else if (hookState === 'extending') {
      length += 163 * dt;
      const tip = pointAt(length + 5);
      const index = field.findIndex(ore => Math.hypot(ore.x - tip.x, ore.y - tip.y) <= art.ores[ore.kind].radius + 1);
      if (index >= 0) {
        [caught] = field.splice(index, 1);
        hookState = 'returning';
        play([[165, 0, .09]], 'triangle');
      } else if (tip.x < 8 || tip.x > art.width - 8 || tip.y > art.height - 8) {
        hookState = 'returning';
      }
    } else {
      length -= (caught ? art.ores[caught.kind].speed : 186) * dt;
      if (length <= minLength) {
        length = minLength;
        hookState = 'swinging';
        if (caught) takeOre();
      }
    }

    floating = floating.filter(item => {
      item.life -= dt;
      return item.life > 0;
    });
  }

  function draw(time) {
    ctx.drawImage(background, 0, 0);
    for (const [i, ore] of field.entries()) {
      art.drawOre(ctx, ore.kind, ore.x, ore.y);
      if (ore.kind !== 'rock' && (time + i * .43) % 3.4 < .39) {
        const x = ore.x + (ore.kind === 'large' ? 10 : 7);
        const y = ore.y - (ore.kind === 'large' ? 11 : 7);
        ctx.fillStyle = '#fff5c9';
        ctx.fillRect(x-2, y, 5, 1);
        ctx.fillRect(x, y-2, 1, 5);
      }
    }
    const tip = pointAt(length);
    if (caught) {
      const load = pointAt(length + art.ores[caught.kind].radius + 2);
      art.drawOre(ctx, caught.kind, load.x, load.y);
    }
    art.rope(ctx, tip.x, tip.y, angle, !!caught);
    for (const item of floating) {
      ctx.save();
      ctx.globalAlpha = Math.min(item.life * 2, 1);
      ctx.font = 'bold 13px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#593720';
      ctx.lineWidth = 2;
      const y = item.y - (1.05 - item.life) * 24;
      ctx.strokeText(item.text, item.x, y);
      ctx.fillStyle = '#fff29a';
      ctx.fillText(item.text, item.x, y);
      ctx.restore();
    }
  }

  themeButton.addEventListener('click', () => {
    theme = theme === 'night' ? 'day' : 'night';
    updateTheme();
  });
  soundButton.addEventListener('click', () => {
    sound = !sound;
    save(soundKey, sound ? 'on' : 'off');
    updateSound();
    play([[660, 0, .14]], 'triangle');
  });
  action.addEventListener('click', activate);
  view.addEventListener('click', activate);
  resultAction.addEventListener('click', () => {
    const nextStage = state === 'cleared';
    if (nextStage) stage++;
    start(!nextStage);
    action.focus({ preventScroll: true });
  });
  window.addEventListener('keydown', event => {
    if (event.code !== 'Space' || event.target.closest('button, a')) return;
    event.preventDefault();
    if (!event.repeat) activate();
  });

  let lastFrame;
  function animate(now) {
    const dt = lastFrame === undefined ? 0 : Math.min((now - lastFrame) / 1000, .05);
    lastFrame = now;
    update(dt);
    draw(now / 1000);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();
