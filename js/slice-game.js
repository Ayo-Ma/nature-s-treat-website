/* ==========================================================
   Fruit-slice game (homepage footer). No dependencies.
   Markup: #play-zone > canvas#slice-canvas, #slice-score,
   #slice-freeze, optional #slice-play (shown for reduced motion).
   ========================================================== */
const FRUIT = [
  ["🍎", "#e63946"], ["🍊", "#ff9f1c"], ["🍉", "#ff4d6d"], ["🍍", "#ffd23f"],
  ["🥕", "#ff8355"], ["🍋", "#ffe66d"], ["🍓", "#ff5c7a"], ["🥭", "#ffb347"],
];
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
const rand = (a, b) => a + Math.random() * (b - a);

export function initSliceGame() {
  const zone = document.getElementById("play-zone");
  const canvas = document.getElementById("slice-canvas");
  if (!zone || !canvas) return;
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("slice-score");
  const freezeBtn = document.getElementById("slice-freeze");
  const playBtn = document.getElementById("slice-play");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let w = 0, h = 0;
  let fruits = [], halves = [], drops = [], trail = [];
  let score = 0, last = 0, spawnT = 0.2, prev = null;
  let inView = false, started = !reduced, raf = 0;
  let ts = 1, tsTarget = 1;

  const resize = () => {
    const r = zone.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  new ResizeObserver(resize).observe(zone);

  const gravity = () => h * 1.5;
  const spawn = () => {
    const [emoji, color] = FRUIT[Math.floor(rand(0, FRUIT.length))];
    const r = rand(30, 50) * (w < 600 ? 0.8 : 1);
    fruits.push({
      emoji, color, r, x: rand(w * 0.12, w * 0.88), y: h + r,
      vx: rand(-w * 0.1, w * 0.1), vy: -Math.sqrt(2 * gravity() * h * rand(0.6, 0.92)),
      rot: rand(0, 6.28), vr: rand(-3, 3),
    });
  };
  const distToSeg = (px, py, a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / len2));
    return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy));
  };
  const slice = (f, a, b) => {
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    [-1, 1].forEach((side) =>
      halves.push({
        emoji: f.emoji, r: f.r, side, x: f.x, y: f.y,
        vx: f.vx + side * rand(90, 240) * Math.abs(Math.cos(ang) + 0.4),
        vy: f.vy * 0.4 - rand(0, 120), rot: f.rot, vr: f.vr + side * rand(2, 5),
      }),
    );
    for (let i = 0; i < 14; i++)
      drops.push({ x: f.x, y: f.y, r: rand(2, 6), color: f.color, vx: rand(-320, 320), vy: rand(-380, 120), life: 1 });
    score += 1;
    if (scoreEl) {
      scoreEl.textContent = String(score);
      scoreEl.classList.remove("is-pop");
      void scoreEl.offsetWidth;
      scoreEl.classList.add("is-pop");
    }
  };
  const pointFromEvent = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
  };
  canvas.addEventListener("pointermove", (e) => {
    const p = pointFromEvent(e);
    trail.push(p);
    if (prev && Math.hypot(p.x - prev.x, p.y - prev.y) > 3) {
      for (let i = fruits.length - 1; i >= 0; i--) {
        const f = fruits[i];
        if (distToSeg(f.x, f.y, prev, p) < f.r * 0.95) { slice(f, prev, p); fruits.splice(i, 1); }
      }
    }
    prev = p;
  });
  canvas.addEventListener("pointerleave", () => (prev = null));
  canvas.addEventListener("pointerdown", (e) => (prev = pointFromEvent(e)));

  freezeBtn?.addEventListener("click", () => {
    const frozen = freezeBtn.getAttribute("aria-pressed") !== "true";
    freezeBtn.setAttribute("aria-pressed", String(frozen));
    freezeBtn.textContent = frozen ? "Unfreeze" : "Freeze";
    tsTarget = frozen ? 0.12 : 1;
  });
  if (playBtn) {
    playBtn.hidden = !reduced;
    playBtn.addEventListener("click", () => {
      started = !started;
      playBtn.textContent = started ? "Stop" : "Play";
      playBtn.setAttribute("aria-pressed", String(started));
      run();
    });
  }

  const drawEmoji = (emoji, r) => {
    ctx.font = `${r * 2}px ${EMOJI_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji, 0, r * 0.08);
  };
  const step = (dt) => {
    const g = gravity();
    spawnT -= dt;
    if (spawnT <= 0) {
      const n = Math.random() < 0.35 ? 2 : 1;
      for (let i = 0; i < n; i++) spawn();
      spawnT = rand(0.55, 1.15);
    }
    for (const f of fruits) { f.vy += g * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; }
    fruits = fruits.filter((f) => !(f.y > h + f.r * 2 && f.vy > 0));
    for (const p of halves) { p.vy += g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
    halves = halves.filter((p) => p.y < h + p.r * 2);
    for (const d of drops) { d.vy += g * 0.7 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt * 1.1; }
    drops = drops.filter((d) => d.life > 0);
  };
  const draw = (now) => {
    ctx.clearRect(0, 0, w, h);
    for (const f of fruits) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); drawEmoji(f.emoji, f.r); ctx.restore(); }
    for (const p of halves) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath();
      if (p.side < 0) ctx.rect(-p.r * 1.3, -p.r * 1.3, p.r * 1.3, p.r * 2.6);
      else ctx.rect(0, -p.r * 1.3, p.r * 1.3, p.r * 2.6);
      ctx.clip(); drawEmoji(p.emoji, p.r); ctx.restore();
    }
    for (const d of drops) {
      ctx.globalAlpha = Math.max(d.life, 0); ctx.fillStyle = d.color;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    trail = trail.filter((p) => now - p.t < 260);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (let i = 1; i < trail.length; i++) {
      const age = 1 - (now - trail[i].t) / 260;
      ctx.strokeStyle = `rgba(239,250,241,${Math.max(age, 0)})`;
      ctx.lineWidth = 2 + age * 8;
      ctx.beginPath(); ctx.moveTo(trail[i - 1].x, trail[i - 1].y); ctx.lineTo(trail[i].x, trail[i].y); ctx.stroke();
    }
  };
  const loop = (now) => {
    if (!inView || !started) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    const real = Math.min((now - last) / 1000, 0.033);
    last = now;
    ts += (tsTarget - ts) * Math.min(1, real * 6);
    step(real * ts);
    draw(now);
  };
  const run = () => {
    if (raf || !inView || !started) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([en]) => { inView = en.isIntersecting; run(); }).observe(zone);
}
