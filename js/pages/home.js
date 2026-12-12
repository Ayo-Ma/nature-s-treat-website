/* ==========================================================
   Homepage: the bottle stage hero, shared tile behaviour and
   scroll scenes (site.js), and the fruit game in the footer.

   Hero: one real bottle at a time on its own flavour colour.
   Tap the bottle, swipe it, use the arrows or pick a flavour
   and the next one pops in. GSAP drives the motion; without it
   (or under reduced motion) the swaps are instant.
   ========================================================== */
import { initSite } from "./site.js";
import { initSliceGame } from "../slice-game.js";
import { addToCart } from "../store/state.js";
import { toast, bumpBag, esc } from "../store/shell.js";
import { liftToBag } from "../store/crate.js";
import { gsapReady, prefersReduced } from "./motion.js";

initSite();
initSliceGame();
initPop();

const PAUSE_ICON = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
const PLAY_ICON = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg>';

function initPop() {
  const hero = document.querySelector("[data-pop]");
  const data = JSON.parse(document.getElementById("pop-data")?.textContent || "[]");
  if (!hero || data.length < 2) return;

  const DURATION = 5500;
  const reduced = prefersReduced();
  const g = gsapReady() && !reduced ? window.gsap : null;
  const SplitText = g ? window.SplitText : null;
  const $ = (sel) => hero.querySelector(sel);

  const stage = $("[data-pop-stage]");
  const bottles = [...hero.querySelectorAll("[data-pop-bottle]")];
  const tabs = [...hero.querySelectorAll("[data-pop-tab]")];
  const shadow = $(".nt-pop-shadow");
  const wordEl = $("[data-pop-word]");
  const nameEl = $("[data-pop-name]");
  const name2 = $("[data-pop-name2]");
  const lineEl = $("[data-pop-line]");
  const ingsEl = $("[data-pop-ings]");
  const countEl = $("[data-pop-count]");
  const link = $("[data-pop-link]");
  const add = $("[data-pop-add]");
  const pauseBtn = $("[data-pop-pause]");
  const hint = $(".nt-pop-hint");
  const copy = [$(".nt-pop-kicker"), nameEl, lineEl, ingsEl];

  let index = 0;
  let timer = 0;
  let paused = reduced;
  let hovering = false;
  let visible = true;
  let tl = null;
  let float = null;

  hero.style.setProperty("--dur", `${DURATION}ms`);

  /* ---------- text + colour ---------- */
  function setText(d) {
    nameEl.textContent = d.name;
    name2.textContent = d.name;
    lineEl.textContent = d.line;
    ingsEl.innerHTML = d.ings.map((i) => `<li>${esc(i)}</li>`).join("");
    countEl.textContent = String(index + 1).padStart(2, "0");
    link.href = `./product.html?flavour=${d.id}`;
    add.setAttribute("aria-label", `Add one ${d.name} to bag`);
  }
  const setColours = (d) => {
    hero.style.setProperty("--bg", d.bg);
    hero.style.setProperty("--ink", d.ink);
    hero.style.setProperty("--juice", d.juice);
  };

  /* ---------- the giant word: letters drop out, new ones bounce in ---------- */
  let wSplit = null;
  let wTween = null;
  function swapWord(word) {
    wTween?.kill();
    wSplit?.revert();
    wSplit = null;
    if (!g || !SplitText) { wordEl.textContent = word; return; }
    wSplit = SplitText.create(wordEl, { type: "chars" });
    wTween = g.to(wSplit.chars, {
      yPercent: -70, rotation: -12, autoAlpha: 0, duration: 0.32, ease: "power2.in", stagger: 0.02,
      onComplete: () => {
        wSplit.revert();
        wordEl.textContent = word;
        wSplit = SplitText.create(wordEl, { type: "chars" });
        wTween = g.from(wSplit.chars, {
          yPercent: 90, rotation: 14, autoAlpha: 0, duration: 0.9, ease: "back.out(1.8)", stagger: 0.045,
          onComplete: () => { wSplit?.revert(); wSplit = null; },
        });
      },
    });
  }

  /* ---------- idle float on the bottle in front ---------- */
  function startFloat(el) {
    float?.kill();
    if (!g) return;
    float = g.to(el, { y: -14, rotation: 1.5, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }

  /* ---------- go to a flavour ---------- */
  function show(next, dir = 1) {
    next = (next + data.length) % data.length;
    if (next === index) return;
    const prev = index;
    index = next;
    const d = data[next];
    const out = bottles[prev];
    const inn = bottles[next];
    tabs.forEach((t, i) => t.setAttribute("aria-selected", String(i === next)));
    out.setAttribute("aria-hidden", "true");
    inn.removeAttribute("aria-hidden");
    restart();
    // the "tap or swipe" hint has done its job once anything has moved
    if (hint) { g ? g.to(hint, { autoAlpha: 0, duration: 0.4 }) : (hint.hidden = true); }

    if (!g) {
      out.classList.remove("is-on");
      inn.classList.add("is-on");
      setColours(d);
      wordEl.textContent = d.word;
      setText(d);
      return;
    }

    tl?.progress(1);
    float?.kill();
    swapWord(d.word);
    inn.classList.add("is-on");
    tl = g.timeline({ onComplete: () => { tl = null; startFloat(inn); } });
    tl.to(hero, { "--bg": d.bg, "--juice": d.juice, "--ink": d.ink, duration: 0.8, ease: "power2.inOut" }, 0)
      .to(out, { xPercent: -70 * dir, yPercent: 6, rotation: -16 * dir, scale: 0.82, autoAlpha: 0, duration: 0.5, ease: "power3.in" }, 0)
      .call(() => out.classList.remove("is-on"))
      .set(out, { clearProps: "transform,opacity,visibility" })
      .fromTo(inn,
        { x: 0, y: 0, xPercent: 75 * dir, yPercent: 12, rotation: 18 * dir, scale: 0.7, autoAlpha: 0 },
        { xPercent: 0, yPercent: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 1, ease: "back.out(1.5)" }, 0.28)
      .fromTo(shadow, { scaleX: 0.4, autoAlpha: 0.2 }, { scaleX: 1, autoAlpha: 1, duration: 0.8, ease: "power3.out" }, 0.4)
      .to(hero.querySelectorAll(".nt-sticker"), { rotation: `+=${90 * dir}`, duration: 1, ease: "back.out(1.6)" }, 0.15)
      .to(copy, { y: -16, autoAlpha: 0, duration: 0.24, stagger: 0.03, ease: "power2.in" }, 0)
      .call(() => setText(d), null, 0.3)
      .fromTo(copy, { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.06, ease: "expo.out" }, 0.32);
  }

  /* ---------- autoplay (pauses on hover, focus, off-screen, hidden tab) ---------- */
  function restart() {
    clearTimeout(timer);
    hero.removeAttribute("data-playing");
    if (paused || hovering || !visible || document.hidden) return;
    void hero.offsetWidth; // restart the progress bar
    hero.setAttribute("data-playing", "");
    timer = setTimeout(() => show(index + 1, 1), DURATION);
  }
  function setPaused(p) {
    paused = p;
    pauseBtn.setAttribute("aria-label", p ? "Play the slideshow" : "Pause the slideshow");
    pauseBtn.innerHTML = p ? PLAY_ICON : PAUSE_ICON;
    restart();
  }
  if (reduced) setPaused(true);

  /* ---------- controls ---------- */
  tabs.forEach((t, i) => t.addEventListener("click", () => show(i, i > index ? 1 : -1)));
  $("[data-pop-prev]").addEventListener("click", () => show(index - 1, -1));
  $("[data-pop-next]").addEventListener("click", () => show(index + 1, 1));
  pauseBtn.addEventListener("click", () => setPaused(!paused));
  $(".nt-pop-thumbs").addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    show(index + step, step);
    tabs[index].focus();
  });
  hero.addEventListener("mouseenter", () => { hovering = true; restart(); });
  hero.addEventListener("mouseleave", () => { hovering = false; restart(); });
  hero.addEventListener("focusin", () => { hovering = true; restart(); });
  hero.addEventListener("focusout", (e) => { if (!hero.contains(e.relatedTarget)) { hovering = false; restart(); } });
  document.addEventListener("visibilitychange", restart);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; restart(); }, { threshold: 0.25 }).observe(hero);

  add.addEventListener("click", () => {
    const d = data[index];
    liftToBag(add, bottles[index]);
    addToCart({ type: "flavour", id: d.id, pack: "1", qty: 1 });
    toast(`${d.name} added to your bag`);
    bumpBag();
    if (g) g.fromTo(bottles[index], { yPercent: 0 }, { yPercent: -7, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" });
  });

  /* ---------- tap or swipe the bottle (it follows your finger) ---------- */
  const Observer = g && window.Observer;
  if (Observer) {
    g.registerPlugin(Observer);
    Observer.create({
      target: stage,
      type: "touch,pointer",
      dragMinimum: 4,
      lockAxis: true,
      onPress: () => { float?.pause(); tl?.progress(1); },
      onDrag: (self) => {
        const dx = self.x - self.startX;
        g.set(bottles[index], { x: dx * 0.5, rotation: dx * 0.04 });
      },
      onRelease: (self) => {
        const dx = self.x - self.startX;
        const dy = self.y - self.startY;
        if (Math.abs(dx) > 50) return show(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return show(index + 1, 1); // a tap
        g.to(bottles[index], { x: 0, rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.5)", onComplete: () => startFloat(bottles[index]) });
      },
    });
  } else {
    stage.addEventListener("click", () => show(index + 1, 1));
  }

  /* ---------- entrance, pointer depth, scroll-away ---------- */
  if (g) {
    const intro = g.timeline({ delay: 0.1, onComplete: () => startFloat(bottles[0]) });
    intro
      .from(bottles[0], { yPercent: 45, rotation: 14, scale: 0.78, autoAlpha: 0, duration: 1.2, ease: "back.out(1.4)" })
      .from(shadow, { scaleX: 0.3, autoAlpha: 0, duration: 0.9, ease: "power3.out" }, 0.3)
      .from(copy, { y: 26, autoAlpha: 0, duration: 0.8, stagger: 0.07, ease: "expo.out" }, 0.15)
      .from([$(".nt-pop-actions"), ...hero.querySelectorAll(".nt-pop-nav > *")], { y: 18, autoAlpha: 0, duration: 0.7, stagger: 0.05, ease: "expo.out" }, 0.45)
      .from(hint, { autoAlpha: 0, duration: 0.6 }, 1.2);
    if (SplitText) {
      const split = SplitText.create(wordEl, { type: "chars" });
      intro.from(split.chars, { yPercent: 90, rotation: 14, autoAlpha: 0, duration: 1, ease: "back.out(1.7)", stagger: 0.05, onComplete: () => split.revert() }, 0);
    }

    if (matchMedia("(pointer: fine)").matches) {
      const wordX = g.quickTo($(".nt-pop-word"), "x", { duration: 0.8, ease: "power3" });
      const haloX = g.quickTo($(".nt-pop-halo"), "x", { duration: 0.8, ease: "power3" });
      const haloY = g.quickTo($(".nt-pop-halo"), "y", { duration: 0.8, ease: "power3" });
      hero.addEventListener("pointermove", (e) => {
        const px = e.clientX / innerWidth - 0.5;
        const py = e.clientY / innerHeight - 0.5;
        wordX(px * -40);
        haloX(px * 30);
        haloY(py * 30);
      });
    }

    const away = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
    g.to(stage, { yPercent: 14, scale: 0.9, ease: "none", scrollTrigger: away });
    g.to($(".nt-pop-word"), { yPercent: -35, ease: "none", scrollTrigger: away });
  }

  restart();
}
