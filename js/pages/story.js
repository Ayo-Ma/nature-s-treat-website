/* ==========================================================
   Our story: a scroll experience. The real bottle stays pinned
   while the chapters pass; each chapter pops in that flavour's
   bottle and tints the scene with its juice colour. With GSAP,
   ScrollTrigger runs the chapters and the bottle turns with the
   scroll; without it, an IntersectionObserver swaps instantly.
   ========================================================== */
import { initSite } from "./site.js";
import { gsapReady, prefersReduced } from "./motion.js";

initSite();

const scene = document.querySelector("[data-scrolly]");
const stage = document.getElementById("story-stage");
const steps = [...document.querySelectorAll(".nt-chapter-step")];
const bottles = new Map([...document.querySelectorAll("[data-bottle]")].map((b) => [b.dataset.bottle, b]));
const g = gsapReady() && !prefersReduced() ? window.gsap : null;

let current = steps[0]?.dataset.flavour;

function tint(step) {
  const c = `color-mix(in oklab, ${step.dataset.juice} 18%, white)`;
  scene.style.setProperty("--tint", c);
}

function activate(step, dir = 1) {
  steps.forEach((s) => s.classList.toggle("is-active", s === step));
  tint(step);
  const id = step.dataset.flavour;
  if (id === current) return;
  const out = bottles.get(current);
  const inn = bottles.get(id);
  current = id;
  if (!inn) return;
  out?.setAttribute("aria-hidden", "true");
  inn.removeAttribute("aria-hidden");
  if (!g) {
    out?.classList.remove("is-on");
    inn.classList.add("is-on");
    return;
  }
  g.killTweensOf([out, inn]);
  inn.classList.add("is-on");
  if (out) {
    g.to(out, {
      yPercent: -30 * dir, rotation: -18 * dir, scale: 0.8, autoAlpha: 0, duration: 0.45, ease: "power3.in",
      onComplete: () => { out.classList.remove("is-on"); g.set(out, { clearProps: "transform,opacity,visibility" }); },
    });
  }
  g.fromTo(inn,
    { yPercent: 40 * dir, rotation: 16 * dir, scale: 0.75, autoAlpha: 0 },
    { yPercent: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 0.9, ease: "back.out(1.6)", delay: 0.2 });
}

if (scene && steps.length) {
  steps[0].classList.add("is-active");
  if (g) {
    const { ScrollTrigger } = window;
    steps.forEach((step, i) => {
      ScrollTrigger.create({
        trigger: step,
        start: "top 55%",
        end: "bottom 55%",
        onEnter: () => activate(step, 1),
        onEnterBack: () => activate(step, -1),
        onLeaveBack: () => i === 0 && activate(step, -1),
      });
    });
    // the whole stage leans and drifts as you move through the chapters
    g.fromTo(stage, { rotation: -4 }, {
      rotation: 4, ease: "none",
      scrollTrigger: { trigger: scene, start: "top top", end: "bottom bottom", scrub: 1 },
    });
  } else {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && activate(en.target)),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    steps.forEach((s) => io.observe(s));
  }
}
