/* Case studies: the lead video, Anatomy's effort and compare sliders, Motion Studio's rendering demo. */
(() => {
  const reduced = document.documentElement.classList.contains('reduce-motion');

  /* ---- Reels: each loads and plays only while it can be seen ---- */
  const reel = document.querySelector('.case-hero .case-reel video');
  document.querySelectorAll('.case-reel video').forEach(v => {
    // with motion turned off a finished film still needs a way to be watched
    if (reduced) { if ('controls' in v.dataset) { v.poster = v.previousElementSibling.src; v.controls = true; v.src = v.dataset.src; } return; }
    new IntersectionObserver(seen => {
      if (seen[seen.length - 1].isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
    }, { threshold: 0.2 }).observe(v);
  });

  /* ---- Anatomy: effort drives the heart. The clip holds four beats in 112 frames at 30fps. ---- */
  const effort = document.querySelector('.effort');
  if (effort && reel) {
    const CLIP_BPM = 4 / (112 / 30) * 60, at = [0, 0.33, 0.66, 1], bpm = [54, 68, 108, 184], names = ['Asleep', 'Resting', 'Walking', 'Sprinting'];
    const input = effort.querySelector('input'), name = effort.querySelector('b'), beats = effort.querySelector('.effort-say span');
    const set = () => {
      const e = +input.value; let i = 0; while (i < 2 && e > at[i + 1]) i++;
      const b = Math.round(bpm[i] + (bpm[i + 1] - bpm[i]) * (e - at[i]) / (at[i + 1] - at[i]));
      name.textContent = names[at.reduce((best, v, k) => (Math.abs(v - e) < Math.abs(at[best] - e) ? k : best), 0)];
      beats.textContent = `${b} beats a minute`; input.setAttribute('aria-valuetext', `${name.textContent}, ${b} beats a minute`);
      reel.defaultPlaybackRate = reel.playbackRate = b / CLIP_BPM;
    };
    // moving the slider is a clear request to see it move, even when the page started still
    input.addEventListener('input', () => { set(); if (reel.paused) { if (!reel.src) reel.src = reel.dataset.src; reel.play().catch(() => {}); } }); reel.addEventListener('loadedmetadata', set); set();
  }

  /* ---- Before and after ---- */
  document.querySelectorAll('.compare').forEach(c => c.querySelector('input').addEventListener('input', e => c.style.setProperty('--at', e.target.value + '%')));

  /* ---- Demo ----
     24 frames are shared between four "tabs" and drawn out of order.
     Frame mode draws frame k from k. Clock mode draws whatever time it happens
     to be when a tab gets there, which is how real-time animation breaks. */
  const root = document.getElementById('demo');
  if (!root) return;
  const N = 24, COLS = 8, ROWS = 3, TABS = ['#F04E23', '#A8DCFF', '#8E5CF7', '#EEEAE1'];
  const grid = root.querySelector('.demo-grid'), out = root.querySelector('.demo-out canvas');
  const g = grid.getContext('2d'), o = out.getContext('2d'), say = root.querySelector('.demo-say');
  const CW = grid.width / COLS, CH = grid.height / ROWS, PAD = 7;
  const SAY = {
    clock: 'Each tab drew whatever the clock said when it got there. Played in order, the bars jump around.',
    frame: 'Each tab worked its picture out from the frame number. The order stopped mattering, and it plays perfectly.'
  };
  let mode = 'clock', shown = [], run = 0, playing = 0;

  const back = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); // rises, overshoots, settles
  const VALUES = [0.3, 0.5, 0.74, 1];
  /** The whole animation: a picture for any moment p between 0 and 1. */
  const scene = (c, x, y, w, h, p) => {
    c.fillStyle = '#2F41FA'; c.fillRect(x, y, w, h);
    const bw = w * 0.15, gap = w * 0.055, left = x + (w - 4 * bw - 3 * gap) / 2, base = y + h * 0.88;
    VALUES.forEach((v, i) => {
      const t = Math.min(1, Math.max(0, (p - i * 0.13) / 0.5)), bar = h * 0.7 * v * (t > 0 ? back(t) : 0);
      c.fillStyle = i === 3 ? '#F04E23' : '#EEEAE1'; c.fillRect(left + i * (bw + gap), base - bar, bw, bar);
    });
  };
  const at = k => k / (N - 1);

  const cell = (k, tab, fresh) => {
    const x = (k % COLS) * CW + PAD, y = Math.floor(k / COLS) * CH + PAD, w = CW - PAD * 2, h = CH - PAD * 2;
    g.clearRect(x - PAD, y - PAD, CW, CH);
    if (shown[k] === undefined) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x, y, w, h); return; }
    scene(g, x, y, w, h, shown[k]);
    if (fresh) { g.strokeStyle = TABS[tab]; g.lineWidth = 5; g.strokeRect(x - 2, y - 2, w + 4, h + 4); }
  };

  /** Four tabs each take a block of frames and work through it at their own pace. */
  const schedule = () => {
    const jobs = [], size = N / 4, pace = [1, 1.35, 0.8, 1.15];
    for (let tab = 0; tab < 4; tab++) for (let i = 0; i < size; i++) jobs.push({ k: tab * size + i, tab, when: (i + 1) * pace[tab] + tab * 0.07 });
    return jobs.sort((a, b) => a.when - b.when);
  };

  const play = () => {
    const id = ++playing; let k = 0, last = 0;
    const step = now => {
      if (id !== playing) return;
      if (now - last > 75) { last = now; scene(o, 0, 0, out.width, out.height, shown[Math.min(N - 1, k)] ?? 0); k = (k + 1) % (N + 12); }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const render = async () => {
    const id = ++run; playing++; shown = []; say.textContent = '';
    for (let k = 0; k < N; k++) cell(k);
    o.fillStyle = '#17171b'; o.fillRect(0, 0, out.width, out.height);
    const jobs = schedule(), end = jobs[jobs.length - 1].when; let prev = null, t = 0;
    for (const j of jobs) {
      if (!reduced) { await new Promise(r => setTimeout(r, (j.when - t) * 300)); if (id !== run) return; }
      t = j.when; shown[j.k] = mode === 'frame' ? at(j.k) : j.when / end;
      if (prev) cell(prev.k, prev.tab, false);
      cell(j.k, j.tab, true); prev = j;
    }
    cell(prev.k, prev.tab, false); say.textContent = SAY[mode];
    reduced ? scene(o, 0, 0, out.width, out.height, shown[N - 1]) : play();
  };

  root.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    root.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    render();
  }));
  for (let k = 0; k < N; k++) cell(k);
  let begun = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !begun) { begun = true; render(); }
    else if (!e.isIntersecting) playing++;
    else if (begun && shown.filter(v => v !== undefined).length === N && !reduced) play();
  }, { threshold: 0.35 }).observe(root);
})();
