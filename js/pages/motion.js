/* ==========================================================
   Motion layer (GSAP + ScrollTrigger + SplitText), shared by
   every page. Headlines split into words and rise in, blocks
   arrive in staggered batches, photos drift with the scroll,
   stickers spin as you pass, banners part as you scroll away
   and the photo strip leans with your scroll speed.

   GSAP is self-hosted in js/vendor/gsap and loaded with
   `defer`, so it is ready before this module runs. If it is
   missing, or the visitor prefers reduced motion, the plain
   CSS reveals in site.js take over and nothing is hidden.
   ========================================================== */

export const gsapReady = () => Boolean(window.gsap && window.ScrollTrigger);
export const prefersReduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let started = false;

export function initMotion() {
  if (started || !gsapReady() || prefersReduced()) return false;
  started = true;
  const { gsap, ScrollTrigger, SplitText } = window;
  gsap.registerPlugin(ScrollTrigger, ...(SplitText ? [SplitText] : []));
  document.documentElement.classList.add("gsap");

  headlines(gsap, SplitText);
  reveals(gsap, ScrollTrigger);
  tiles(gsap, ScrollTrigger);
  parallax(gsap);
  banners(gsap);
  stickers(gsap);
  lean(gsap, ScrollTrigger);

  // fonts change line lengths; recalc trigger positions once they land
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return true;
}

/* Section headlines: words rise and un-tilt in sequence. The scribble
   underline inside a headline keeps its own wipe. */
function headlines(gsap, SplitText) {
  if (!SplitText) return;
  const els = document.querySelectorAll(
    ".nt-section h2.nt-display, .nt-split-head h2, .nt-pdp-section h2.nt-display, .nt-banner:not(.nt-banner--full) .nt-banner-title, .nt-cta h2, .nt-teaser h2, .nt-page-head h1",
  );
  els.forEach((el) => {
    if (el.closest("[data-statement]")) return;
    const inBanner = Boolean(el.closest(".nt-banner"));
    SplitText.create(el, {
      type: "words",
      wordsClass: "nt-split-w",
      autoSplit: true,
      onSplit(self) {
        el.classList.add("nt-split");
        return gsap.from(self.words, {
          yPercent: 70, rotate: 7, autoAlpha: 0, transformOrigin: "0% 100%",
          duration: 1.05, ease: "expo.out", stagger: 0.07, delay: inBanner ? 0.15 : 0,
          scrollTrigger: inBanner ? undefined : { trigger: el, start: "top 88%", once: true },
        });
      },
    });
  });
}

/* Blocks marked data-reveal arrive in staggered batches as they enter. */
function reveals(gsap, ScrollTrigger) {
  const all = [...document.querySelectorAll("[data-reveal]")];
  // banners are already on screen: just mark them so their underline draws
  all.filter((el) => el.matches(".nt-banner")).forEach((el) => el.classList.add("is-in"));
  const els = all.filter((el) => !el.matches(".nt-banner"));
  if (!els.length) return;
  gsap.set(els, { autoAlpha: 0, y: 56 });
  ScrollTrigger.batch(els, {
    start: "top 90%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.12, overwrite: true,
        onStart: () => batch.forEach((el) => el.classList.add("is-in")),
      }),
  });
}

/* Product tiles on shelves: the card rises, then its bottle pops up with a wobble. */
function tiles(gsap, ScrollTrigger) {
  const cards = [...document.querySelectorAll("[data-shelf] .nt-tile, .nt-boxes .nt-tile, #pairs .nt-tile")];
  if (!cards.length) return;
  gsap.set(cards, { autoAlpha: 0, y: 70 });
  ScrollTrigger.batch(cards, {
    start: "top 92%",
    once: true,
    onEnter: (batch) => {
      const tl = gsap.timeline();
      tl.to(batch, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.1 });
      const bottles = batch.map((c) => c.querySelector(".nt-tile-bottle")).filter(Boolean);
      if (bottles.length)
        tl.from(bottles, { yPercent: 35, rotation: 22, autoAlpha: 0, duration: 0.9, ease: "back.out(2.2)", stagger: 0.1, clearProps: "transform" }, 0.25);
    },
  });
}

/* Photos drift inside their frames as the page scrolls past. */
function parallax(gsap) {
  document.querySelectorAll(".nt-figure .nt-photo img, .nt-teaser > img, .nt-journey figure img, .nt-place img").forEach((img) => {
    const frame = img.parentElement;
    frame.style.overflow = "hidden";
    gsap.fromTo(img, { yPercent: -7, scale: 1.16 }, {
      yPercent: 7, scale: 1.16, ease: "none",
      scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
    });
  });
}

/* Inner-page banners: the photo sinks and the words lift away as you scroll on. */
function banners(gsap) {
  const fine = matchMedia("(pointer: fine)").matches;
  document.querySelectorAll(".nt-banner").forEach((banner) => {
    const word = banner.querySelector(".nt-banner-word span");
    const bottles = [...banner.querySelectorAll(".nt-banner-bottle")];
    const copy = banner.querySelector(".nt-banner-copy");

    // arrival: the word lands, then the bottles pop up one after another
    const intro = gsap.timeline({ delay: 0.05 });
    if (word) intro.from(word, { yPercent: 35, scale: 0.92, autoAlpha: 0, duration: 1.1, ease: "expo.out" }, 0);
    if (bottles.length) intro.from(bottles, { yPercent: 40, rotation: (i) => (i % 2 ? 14 : -14), scale: 0.8, autoAlpha: 0, duration: 1, ease: "back.out(1.5)", stagger: 0.09 }, 0.15);

    // leaving: the word slides, the bottles rise and spread, the copy fades
    const st = { trigger: banner, start: "top top", end: "bottom top", scrub: true };
    if (word) gsap.to(word, { xPercent: -14, ease: "none", scrollTrigger: st });
    bottles.forEach((b, i) => gsap.to(b, { y: -40 - i * 18, x: (Number(b.style.getPropertyValue("--o")) || 0) * 24, ease: "none", scrollTrigger: st }));
    if (copy) gsap.to(copy, { yPercent: -14, autoAlpha: 0.25, ease: "none", scrollTrigger: st });

    // the word drifts against the pointer
    if (fine && word) {
      const wx = gsap.quickTo(word, "x", { duration: 0.9, ease: "power3" });
      banner.addEventListener("pointermove", (e) => wx(((e.clientX / innerWidth) - 0.5) * -40));
    }
  });
}

/* Stickers spin a little as they pass through the screen. */
function stickers(gsap) {
  document.querySelectorAll(".nt-sticker").forEach((el, i) => {
    if (el.closest(".nt-pop")) return; // the hero handles its own
    gsap.fromTo(el, { rotation: i % 2 ? 25 : -25 }, {
      rotation: i % 2 ? -25 : 25, ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 },
    });
  });
}

/* The "real days" photo strip leans with how fast you scroll. */
function lean(gsap, ScrollTrigger) {
  const photos = document.querySelectorAll(".nt-days figure");
  if (!photos.length) return;
  const skew = gsap.quickTo(photos, "skewX", { duration: 0.6, ease: "power3" });
  ScrollTrigger.create({
    trigger: ".nt-days",
    start: "top bottom",
    end: "bottom top",
    onUpdate: (self) => skew(gsap.utils.clamp(-10, 10, self.getVelocity() / -250)),
    onLeave: () => skew(0),
    onLeaveBack: () => skew(0),
  });
}
