/* ==========================================================
   NATURE'S TREAT — main.js (full replacement)
   Needs (already in your HTML): Lenis, GSAP, ScrollTrigger
   Needs (new HTML): #loader block + new footer (footer.html)
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const { gsap, ScrollTrigger } = window;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;
  const header = $("#site-header");
  const loader = $("#loader");
  const canAnimate = Boolean(gsap && ScrollTrigger) && !reduceMotion;

  let lenis = null;

  /* ---------- header state (native scroll event works with Lenis) ---------- */
  const onScrollHeader = () =>
    header?.classList.toggle("header-scrolled", window.scrollY > 70);
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- mobile nav ---------- */
  const mobileMenuButton = $("#mobile-menu-button");
  const mobileNav = $("#mobile-nav");
  const mobileNavClose = $("#mobile-nav-close");
  $$("#mobile-nav a").forEach((a, i) => a.style.setProperty("--i", i));

  const setMobileMenu = (open) => {
    if (!mobileMenuButton || !mobileNav) return;
    mobileMenuButton.setAttribute("aria-expanded", String(open));
    mobileMenuButton.setAttribute(
      "aria-label",
      open ? "Close menu" : "Open menu",
    );
    const btnText = mobileMenuButton.querySelector(".mobile-button-text");
    if (btnText) btnText.textContent = open ? "Close" : "Menu";
    const iconMenu = mobileMenuButton.querySelector(".icon-menu");
    const iconClose = mobileMenuButton.querySelector(".icon-close");
    if (iconMenu && iconClose) {
      iconMenu.classList.toggle("hidden", open);
      iconClose.classList.toggle("hidden", !open);
    }
    mobileNav.setAttribute("aria-hidden", String(!open));
    mobileNav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };

  mobileMenuButton?.addEventListener("click", () =>
    setMobileMenu(mobileMenuButton.getAttribute("aria-expanded") !== "true"),
  );
  mobileNavClose?.addEventListener("click", () => setMobileMenu(false));
  $$("#mobile-nav a").forEach((l) =>
    l.addEventListener("click", () => setMobileMenu(false)),
  );
  mobileNav?.addEventListener("click", (e) => {
    if (e.target === mobileNav) setMobileMenu(false);
  });
  document.addEventListener(
    "keydown",
    (e) => e.key === "Escape" && setMobileMenu(false),
  );
  window.addEventListener(
    "resize",
    () => window.innerWidth >= 1024 && setMobileMenu(false),
  );

  /* ---------- footer year ---------- */
  $$("[data-current-year]").forEach(
    (el) => (el.textContent = String(new Date().getFullYear())),
  );

  /* ---------- testimonials (REPLACE with real, verified quotes) ---------- */
  const testimonials = [
    {
      quote: "Add your strongest verified customer quote here.",
      name: "Customer name",
      meta: "Favourite flavour",
    },
    {
      quote: "Add another verified customer quote here.",
      name: "Customer name",
      meta: "Favourite flavour",
    },
    {
      quote: "Add a third verified customer quote here.",
      name: "Customer name",
      meta: "Favourite flavour",
    },
  ];
  const quoteEl = $("#featured-quote");
  const nameEl = $("#testimonial-name");
  const metaEl = $("#testimonial-meta");
  let tIndex = 0;
  let tAuto = null;

  const writeQuote = (item) => {
    quoteEl.textContent = "";
    const words = `“${item.quote}”`.split(" ").map((w, i, arr) => {
      const s = document.createElement("span");
      s.style.display = "inline-block";
      s.textContent = w + (i < arr.length - 1 ? "\u00A0" : "");
      quoteEl.appendChild(s);
      return s;
    });
    nameEl.textContent = item.name;
    metaEl.textContent = item.meta;
    return words;
  };

  const renderTestimonial = () => {
    if (!quoteEl || !nameEl || !metaEl) return;
    const item = testimonials[tIndex];
    if (!canAnimate) {
      quoteEl.textContent = `“${item.quote}”`;
      nameEl.textContent = item.name;
      metaEl.textContent = item.meta;
      return;
    }
    gsap.killTweensOf(quoteEl);
    gsap.to(quoteEl, {
      opacity: 0,
      y: -16,
      duration: 0.25,
      ease: "power2.in",
      onComplete: () => {
        const words = writeQuote(item);
        gsap.set(quoteEl, { opacity: 1, y: 0 });
        gsap.from(words, {
          y: 50,
          opacity: 0,
          rotate: 4,
          duration: 0.8,
          stagger: 0.035,
          ease: "expo.out",
        });
        gsap.from([nameEl, metaEl], {
          y: 14,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
        });
      },
    });
  };
  const stepTestimonial = (dir) => {
    tIndex = (tIndex + dir + testimonials.length) % testimonials.length;
    renderTestimonial();
  };
  const startAuto = () => {
    stopAuto();
    tAuto = window.setInterval(() => stepTestimonial(1), 6500);
  };
  const stopAuto = () => window.clearInterval(tAuto);
  $("#testimonial-next")?.addEventListener("click", () => {
    stepTestimonial(1);
    startAuto();
  });
  $("#testimonial-prev")?.addEventListener("click", () => {
    stepTestimonial(-1);
    startAuto();
  });

  /* ==========================================================
     MOTION SYSTEM
     ========================================================== */
  if (!canAnimate) {
    loader?.remove();
    $("#flood")?.remove();
    document.documentElement.classList.remove("is-loading");
    document.body.classList.remove("is-loading");
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const rand = gsap.utils.random;

  /* ---------- Lenis ---------- */
  if (window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.15,
      smoothWheel: true,
      anchors: true,
      wheelMultiplier: 0.9,
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop(); // released when the intro finishes
  }
  document.documentElement.classList.add("is-loading");

  /* ---------- helpers ---------- */
  // Wrap every character in masked spans. Text inside <svg> is left alone.
  function splitChars(el) {
    const chars = [];
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          if (!child.textContent.trim()) return;
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(" "));
              return;
            }
            const word = document.createElement("span");
            word.className = "split-word";
            word.setAttribute("aria-hidden", "true");
            Array.from(part).forEach((ch) => {
              const c = document.createElement("span");
              c.className = "split-char";
              c.textContent = ch;
              word.appendChild(c);
              chars.push(c);
            });
            frag.appendChild(word);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          const tag = child.tagName.toLowerCase();
          if (tag !== "svg" && tag !== "br") walk(child);
        }
      });
    };
    walk(el);
    return chars;
  }

  // Elements centred with Tailwind's -translate-x/y-1/2 fight GSAP. Hand the centring to GSAP.
  function centered(el) {
    if (!el) return;
    el.style.transform = "none";
    gsap.set(el, { xPercent: -50, yPercent: -50 });
  }

  function prepPaths(paths) {
    paths.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
    });
    return paths;
  }

  function floatEl(el) {
    gsap.to(el, {
      y: `+=${rand(10, 20)}`,
      rotate: `+=${rand(-10, 10)}`,
      duration: rand(2.4, 4),
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      delay: rand(0, 1.5),
    });
  }

  /* ---------- scroll progress bar ---------- */
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  document.body.appendChild(bar);
  gsap.to(bar, {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { start: 0, end: "max", scrub: 0.2 },
  });

  /* ---------- custom cursor ---------- */
  if (finePointer) {
    const dot = document.createElement("div");
    dot.className = "cursor";
    document.body.appendChild(dot);
    const cx = gsap.quickTo(dot, "x", { duration: 0.35, ease: "power3" });
    const cy = gsap.quickTo(dot, "y", { duration: 0.35, ease: "power3" });
    window.addEventListener(
      "pointermove",
      (e) => {
        cx(e.clientX);
        cy(e.clientY);
      },
      { passive: true },
    );
    document.addEventListener("pointerover", (e) => {
      dot.classList.toggle(
        "is-hover",
        Boolean(e.target.closest("a, button, .product-card, .community-card")),
      );
      dot.classList.toggle(
        "is-play",
        Boolean(e.target.closest("#slice-canvas")),
      );
    });
    document.addEventListener("pointerleave", () =>
      dot.classList.add("is-hidden"),
    );
    document.addEventListener("pointerenter", () =>
      dot.classList.remove("is-hidden"),
    );
  }

  /* ---------- magnetic buttons ---------- */
  if (finePointer) {
    $$("a.bg-coral, a.bg-forest.text-cream, .product-link").forEach((btn) => {
      btn.classList.add("magnetic");
      const xTo = gsap.quickTo(btn, "x", {
        duration: 0.6,
        ease: "elastic.out(1, 0.4)",
      });
      const yTo = gsap.quickTo(btn, "y", {
        duration: 0.6,
        ease: "elastic.out(1, 0.4)",
      });
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.35);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      btn.addEventListener("pointerleave", () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  /* ==========================================================
     HEADINGS — every h2 rises out of a mask, char by char.
     "Healthy shouldn't taste like a compromise." is different:
     it lights up word by word as you scroll.
     ========================================================== */
  const heroH1 = $("#hero h1");
  const heroChars = heroH1 ? splitChars(heroH1) : [];

  $$("h2.display-heading").forEach((h2) => {
    const chars = splitChars(h2);
    if (h2.closest("#transformation")) {
      gsap.fromTo(
        chars,
        { opacity: 0.1 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.06,
          scrollTrigger: {
            trigger: h2,
            start: "top 82%",
            end: "bottom 42%",
            scrub: true,
          },
        },
      );
    } else {
      gsap.from(chars, {
        yPercent: 125,
        rotate: 10,
        transformOrigin: "0% 100%",
        duration: 1.15,
        stagger: 0.028,
        ease: "expo.out",
        scrollTrigger: { trigger: h2, start: "top 84%", once: true },
      });
    }
    // hand-drawn underlines/strikes draw themselves
    const paths = prepPaths($$("svg path", h2));
    if (paths.length) {
      gsap.to(paths, {
        strokeDashoffset: 0,
        duration: 1.1,
        ease: "power2.inOut",
        delay: 0.35,
        scrollTrigger: {
          trigger: h2,
          start: h2.closest("#transformation") ? "top 45%" : "top 82%",
          once: true,
        },
      });
    }
  });

  /* ==========================================================
     HERO
     ========================================================== */
  const heroWrap = $("#hero > div:first-child");
  const heroImg = $("#hero > div:first-child img");
  const heroLabel = $("#hero-content > div > div:first-child");
  const heroPara = $("#hero-content p");
  const heroCta = $("#hero-content a");
  const heroDeco = $$("#hero > div.md\\:block");
  const heroTicker = $("#hero > div.lg\\:block");
  const heroUnderline = prepPaths($$("#hero h1 svg path"));

  // scroll-out: image zooms, content lifts and fades
  if (heroImg) {
    gsap.to(heroImg, {
      scale: 1.14,
      yPercent: 12,
      ease: "none",
      scrollTrigger: {
        trigger: "#hero",
        start: "top top",
        end: "bottom top",
        scrub: 0.8,
      },
    });
  }
  gsap.to("#hero-content", {
    yPercent: -22,
    opacity: 0.1,
    ease: "none",
    scrollTrigger: {
      trigger: "#hero",
      start: "top top",
      end: "bottom top",
      scrub: 0.8,
    },
  });
  // headline chars drift apart slightly as you leave the hero
  gsap.to(heroChars, {
    yPercent: (i) => (i % 2 ? -18 : 14),
    rotate: (i) => (i % 2 ? -4 : 4),
    ease: "none",
    scrollTrigger: {
      trigger: "#hero",
      start: "20% top",
      end: "bottom top",
      scrub: 0.6,
    },
  });

  // pointer parallax (desktop)
  if (finePointer && heroImg) {
    const imgX = gsap.quickTo(heroImg, "x", { duration: 1.2, ease: "power3" });
    const decoQ = heroDeco.map((el, i) => ({
      x: gsap.quickTo(el, "x", { duration: 1 + i * 0.2, ease: "power3" }),
      y: gsap.quickTo(el, "y", { duration: 1 + i * 0.2, ease: "power3" }),
      k: i % 2 ? -1 : 1,
    }));
    $("#hero").addEventListener("pointermove", (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      imgX(nx * -26);
      decoQ.forEach((d) => {
        d.x(nx * 70 * d.k);
        d.y(ny * 60 * d.k);
      });
    });
  }

  /* ---------- intro: tree loader complete -> hero reveal ---------- */
  const intro = gsap.timeline({ defaults: { ease: "expo.out" }, paused: true });
  const finishIntro = () => {
    document.documentElement.classList.remove("is-loading");
    document.body.classList.remove("is-loading");
    lenis?.start();
    ScrollTrigger.refresh();
  };

  intro.addLabel("hero", 0);

  if (heroWrap) {
    intro.fromTo(
      heroWrap,
      { clipPath: "inset(14% 9% 14% 9% round 2.5rem)", scale: 1.16 },
      {
        clipPath: "inset(0% 0% 0% 0% round 0rem)",
        scale: 1,
        duration: 1.9,
        ease: "expo.inOut",
      },
      "hero-=0.6",
    );
  }
  intro
    .from(
      "#site-header > div:first-child",
      { y: -40, opacity: 0, duration: 1, clearProps: "transform,opacity" },
      "hero+=0.3",
    )
    .from(
      heroLabel,
      { y: 24, opacity: 0, scale: 0.8, duration: 0.9 },
      "hero+=0.1",
    )
    .from(
      heroChars,
      {
        yPercent: 135,
        rotate: 14,
        transformOrigin: "0% 100%",
        duration: 1.35,
        stagger: 0.04,
      },
      "hero",
    )
    .to(
      heroUnderline,
      { strokeDashoffset: 0, duration: 1, ease: "power2.inOut" },
      "hero+=0.95",
    )
    .from(heroPara, { y: 30, opacity: 0, duration: 1 }, "hero+=0.7")
    .from(
      heroCta,
      {
        y: 40,
        opacity: 0,
        scale: 0.6,
        duration: 1.2,
        ease: "elastic.out(1, 0.6)",
      },
      "hero+=0.9",
    )
    .from(
      heroDeco,
      {
        scale: 0,
        rotate: -120,
        opacity: 0,
        duration: 1.4,
        stagger: 0.15,
        ease: "back.out(2)",
      },
      "hero+=0.6",
    );
  if (heroTicker) intro.from(heroTicker, { x: 420, duration: 1.3 }, "hero+=1");
  intro.add(finishIntro, "hero+=1.2");

  // Play intro once tree loader finishes and circular flood begins unveiling the site
  if (window.__loaderDone) {
    intro.play();
  } else {
    window.addEventListener(
      "loaderComplete",
      () => {
        intro.play();
      },
      { once: true },
    );
  }

  // idle hero life
  heroDeco.forEach((el, i) => {
    gsap.to(el, {
      rotate: i === 0 ? "+=12" : "+=360",
      duration: i === 0 ? 3.2 : 16,
      ease: i === 0 ? "sine.inOut" : "none",
      yoyo: i === 0,
      repeat: -1,
      delay: 2,
    });
  });

  /* ==========================================================
     PRODUCTS
     ========================================================== */
  $$(".product-card").forEach((card, i) => {
    const wrap = $(".product-image-wrap", card);
    gsap.from(card, {
      y: 170,
      rotate: i % 2 ? 5 : -5,
      opacity: 0,
      duration: 1.25,
      delay: (i % 4) * 0.09,
      ease: "expo.out",
      scrollTrigger: { trigger: card, start: "top 90%", once: true },
    });
    if (wrap) {
      gsap.from(wrap, {
        clipPath: "inset(100% 0% 0% 0% round 1.75rem)",
        duration: 1.3,
        delay: (i % 4) * 0.09 + 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: card, start: "top 90%", once: true },
      });
      if (finePointer) {
        card.addEventListener("pointermove", (e) => {
          const r = wrap.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          gsap.to(wrap, {
            rotationY: px * 16,
            rotationX: -py * 16,
            transformPerspective: 900,
            duration: 0.5,
            ease: "power3.out",
          });
        });
        card.addEventListener("pointerleave", () => {
          gsap.to(wrap, {
            rotationX: 0,
            rotationY: 0,
            duration: 0.9,
            ease: "elastic.out(1, 0.5)",
          });
        });
      }
    }
  });

  /* ==========================================================
     TRANSFORMATION
     ========================================================== */
  const tBottle = $(".transformation-bottle");
  centered(tBottle);
  if (tBottle) {
    gsap.fromTo(
      tBottle,
      { y: 90, rotate: -12, scale: 0.88 },
      {
        y: -90,
        rotate: 12,
        scale: 1.06,
        ease: "none",
        scrollTrigger: {
          trigger: "#transformation",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      },
    );
  }
  const tBlob = $("#transformation [class*='DDEFD9']");
  if (tBlob) {
    gsap.fromTo(
      tBlob,
      { scale: 0.6, rotate: -20 },
      {
        scale: 1.05,
        rotate: 20,
        ease: "none",
        scrollTrigger: {
          trigger: "#transformation",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      },
    );
    gsap.to(tBlob, {
      borderRadius: "56% 44% 52% 48% / 44% 58% 42% 56%",
      duration: 4.5,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
  }
  gsap.from(".belief-pill", {
    y: 40,
    scale: 0.5,
    rotate: () => rand(-12, 12),
    opacity: 0,
    duration: 0.9,
    stagger: 0.12,
    ease: "back.out(2.4)",
    scrollTrigger: { trigger: ".belief-pill", start: "top 90%", once: true },
  });
  $$("#transformation p").forEach((p) => {
    gsap.from(p, {
      y: 36,
      opacity: 0,
      duration: 1,
      ease: "expo.out",
      scrollTrigger: { trigger: p, start: "top 90%", once: true },
    });
  });

  /* ==========================================================
     BENEFITS
     ========================================================== */
  const cols = $$("#benefits .space-y-10");
  cols.forEach((col, ci) => {
    $$(".benefit-item", col).forEach((item, i) => {
      gsap.from(item, {
        x: ci === 0 ? -140 : 140,
        opacity: 0,
        rotate: ci === 0 ? -3 : 3,
        duration: 1.2,
        delay: i * 0.12,
        ease: "expo.out",
        scrollTrigger: { trigger: item, start: "top 88%", once: true },
      });
    });
  });
  const bBottle = $(".benefits-bottle");
  centered(bBottle);
  if (bBottle) {
    gsap.fromTo(
      bBottle,
      { y: 120, rotate: -14, scale: 0.8 },
      {
        y: -70,
        rotate: 14,
        scale: 1.06,
        ease: "none",
        scrollTrigger: {
          trigger: "#benefits",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      },
    );
  }
  const bHalo = $("#benefits [class*='2D5A33']");
  if (bHalo) {
    centered(bHalo);
    gsap.fromTo(
      bHalo,
      { scale: 0.6, rotate: 0 },
      {
        scale: 1.2,
        rotate: 90,
        ease: "none",
        scrollTrigger: {
          trigger: "#benefits",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      },
    );
  }
  const bStatement = $("#benefits .border-t p");
  if (bStatement) {
    gsap.from(bStatement, {
      y: 60,
      opacity: 0,
      duration: 1.2,
      ease: "expo.out",
      scrollTrigger: { trigger: bStatement, start: "top 92%", once: true },
    });
  }

  /* ==========================================================
     STORY
     ========================================================== */
  const sMain = $(".story-image-main");
  const sSecond = $(".story-image-secondary");
  [sMain, sSecond].forEach((wrap, i) => {
    if (!wrap) return;
    const img = $("img", wrap);
    const radius = i === 0 ? "2.2rem" : "2rem";
    gsap.fromTo(
      wrap,
      { clipPath: `inset(100% 0% 0% 0% round ${radius})` },
      {
        clipPath: `inset(0% 0% 0% 0% round ${radius})`,
        duration: 1.5,
        ease: "expo.out",
        delay: i * 0.15,
        scrollTrigger: { trigger: wrap, start: "top 88%", once: true },
      },
    );
    gsap.fromTo(
      img,
      { scale: 1.4, yPercent: -8 },
      {
        scale: 1.05,
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: wrap,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
    const collage = wrap.parentElement;
    gsap.fromTo(
      wrap,
      { y: i === 0 ? 50 : -30 },
      {
        y: i === 0 ? -50 : 90,
        ease: "none",
        scrollTrigger: {
          trigger: collage,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      },
    );
  });
  const sCard = $("#story .bg-coral.p-6");
  if (sCard) {
    gsap.from(sCard, {
      scale: 0.4,
      rotate: -16,
      opacity: 0,
      duration: 1.1,
      ease: "back.out(1.8)",
      scrollTrigger: { trigger: sCard, start: "top 90%", once: true },
    });
    gsap.to(sCard, {
      rotate: "+=2.5",
      duration: 2.4,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      delay: 1.2,
    });
  }
  const sWord = $("#story div.font-extrabold");
  if (sWord) {
    gsap.fromTo(
      sWord,
      { xPercent: 18 },
      {
        xPercent: -18,
        ease: "none",
        scrollTrigger: {
          trigger: "#story",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      },
    );
  }

  /* ==========================================================
     SOCIAL PROOF
     ========================================================== */
  const stage = $(".testimonial-stage");
  if (stage) {
    gsap.fromTo(
      stage,
      { y: 90, scale: 0.9, opacity: 0 },
      {
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 1.3,
        ease: "expo.out",
        scrollTrigger: { trigger: stage, start: "top 88%", once: true },
      },
    );
    ScrollTrigger.create({
      trigger: stage,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => (self.isActive ? startAuto() : stopAuto()),
    });
  }
  const cards = $$(".community-card");
  if (cards.length) {
    gsap.from(cards, {
      y: 130,
      rotate: (i) => [-6, 4, -3, 5][i % 4],
      opacity: 0,
      duration: 1.2,
      stagger: 0.12,
      ease: "expo.out",
      scrollTrigger: {
        trigger: ".community-strip",
        start: "top 90%",
        once: true,
      },
    });
  }

  /* ==========================================================
     FINAL CTA
     ========================================================== */
  const bottles = $$(".final-bottle");
  if (bottles.length) {
    gsap.from(bottles, {
      y: -900,
      rotate: (i) => (i - 1.5) * 40,
      opacity: 0,
      duration: 1.7,
      stagger: 0.16,
      ease: "bounce.out",
      scrollTrigger: {
        trigger: ".final-product-scene",
        start: "top 78%",
        once: true,
      },
      onComplete: () => bottles.forEach((b) => floatEl(b)),
    });
  }
  const scene = $(".final-product-scene");
  if (scene) {
    const backdrop = scene.firstElementChild;
    centered(backdrop);
    gsap.to(backdrop, {
      rotate: 16,
      scale: 1.1,
      ease: "none",
      scrollTrigger: {
        trigger: "#final-cta",
        start: "top bottom",
        end: "bottom top",
        scrub: 1,
      },
    });
  }
  const bigType = $("#final-cta > div:first-child");
  if (bigType) {
    centered(bigType);
    gsap.fromTo(
      bigType,
      { x: -260 },
      {
        x: 260,
        ease: "none",
        scrollTrigger: {
          trigger: "#final-cta",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      },
    );
  }
  const coralBlob = $("#final-cta > div.bg-coral");
  if (coralBlob) {
    gsap.fromTo(
      coralBlob,
      { scale: 0.75, rotate: 0 },
      {
        scale: 1.3,
        rotate: 70,
        ease: "none",
        scrollTrigger: {
          trigger: "#final-cta",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      },
    );
  }
  const finalCta = $("#final-cta a.bg-coral");
  if (finalCta) {
    gsap
      .timeline({ repeat: -1, repeatDelay: 2.6, delay: 2 })
      .to(finalCta, { rotate: -4, duration: 0.09 })
      .to(finalCta, { rotate: 4, duration: 0.09 })
      .to(finalCta, { rotate: -3, duration: 0.09 })
      .to(finalCta, { rotate: 0, duration: 0.14 });
  }

  /* ---------- ambient float on decorative leaves, fruit doodles, sparks ---------- */
  ["#transformation", "#benefits", "#story", "#final-cta"].forEach((sel) => {
    const root = $(sel);
    if (!root) return;
    $$("svg.absolute, .botanical-decoration", root)
      .filter(
        (el) => !el.closest("h1, h2, .final-product-scene > div:first-child"),
      )
      .forEach(floatEl);
    $$("div.absolute", root)
      .filter((el) => el.textContent.trim() === "✦")
      .forEach((el) => {
        gsap.to(el, {
          rotate: 360,
          scale: rand(0.7, 1.4),
          duration: rand(3, 5),
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          delay: rand(0, 1),
        });
      });
  });

  /* ==========================================================
     KINETIC RIBBONS — scroll speed drives speed, direction and skew
     ========================================================== */
  const ribbons = $$(".kinetic-ribbon").map((el, i) => ({
    el,
    track: $(".kinetic-ribbon-track", el),
    dir: i % 2 === 0 ? -1 : 1,
    x: 0,
  }));
  if (ribbons.length) {
    let boost = 0;
    let flip = 1;
    let skew = 0;
    gsap.ticker.add((time, deltaTime) => {
      const v = lenis ? lenis.velocity : 0;
      boost += (Math.min(Math.abs(v), 60) * 0.35 - boost) * 0.1;
      if (Math.abs(v) > 0.4) flip = v > 0 ? 1 : -1;
      skew += (gsap.utils.clamp(-12, 12, -v * 0.5) - skew) * 0.12;
      const step = (deltaTime / 16.67) * (1.4 + boost);
      ribbons.forEach((r) => {
        const half = r.track.scrollWidth / 2;
        if (!half) return;
        r.x = gsap.utils.wrap(-half, 0, r.x + r.dir * flip * step);
        r.track.style.transform = `translate3d(${r.x}px,0,0)`;
        r.el.style.transform = `skewX(${skew}deg)`;
      });
    });
  }

  /* ==========================================================
     FOOTER — fitted wordmark + fruit-slice game
     ========================================================== */
  const wordmark = $("#footer-wordmark");
  let wordmarkChars = [];
  if (wordmark) {
    wordmarkChars = splitChars(wordmark);
    const fit = () => {
      const box = wordmark.parentElement;
      const cs = getComputedStyle(box);
      const avail =
        box.clientWidth -
        parseFloat(cs.paddingLeft) -
        parseFloat(cs.paddingRight);
      wordmark.style.display = "inline-block";
      wordmark.style.fontSize = "100px";
      const w = wordmark.getBoundingClientRect().width;
      if (w) wordmark.style.fontSize = `${(100 * avail * 0.995) / w}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    let rt;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(fit, 120);
    });
    gsap.from(wordmarkChars, {
      yPercent: 115,
      duration: 1.3,
      stagger: 0.04,
      ease: "expo.out",
      scrollTrigger: { trigger: wordmark, start: "top bottom", once: true },
    });
  }

  function initSliceGame() {
    const canvas = $("#slice-canvas");
    const zone = $("#play-zone");
    if (!canvas || !zone) return;
    const ctx = canvas.getContext("2d");
    const scoreEl = $("#slice-score");
    const freezeBtn = $("#slice-freeze");

    const FRUIT = [
      ["🍎", "#e63946"],
      ["🍊", "#ff9f1c"],
      ["🍉", "#ff4d6d"],
      ["🍍", "#ffd23f"],
      ["🥕", "#ff8355"],
      ["🍋", "#ffe66d"],
      ["🍓", "#ff5c7a"],
      ["🥭", "#ffb347"],
    ];
    const EMOJI_FONT =
      '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

    let w = 0,
      h = 0,
      dpr = 1;
    let fruits = [],
      halves = [],
      drops = [],
      trail = [];
    let score = 0,
      running = false,
      last = 0,
      spawnT = 0.2;
    const time = { ts: 1 }; // time scale (Freeze slows it)
    let frozen = false;
    let prev = null;

    const resize = () => {
      const r = zone.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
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
      const H = h * rand(0.6, 0.92);
      fruits.push({
        emoji,
        color,
        r,
        x: rand(w * 0.12, w * 0.88),
        y: h + r,
        vx: rand(-w * 0.1, w * 0.1),
        vy: -Math.sqrt(2 * gravity() * H),
        rot: rand(0, 6.28),
        vr: rand(-3, 3),
      });
    };

    const distToSeg = (px, py, a, b) => {
      const dx = b.x - a.x,
        dy = b.y - a.y;
      const len2 = dx * dx + dy * dy || 1;
      const t = Math.max(
        0,
        Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / len2),
      );
      return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy));
    };

    const slice = (f, a, b) => {
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      [-1, 1].forEach((side) => {
        halves.push({
          emoji: f.emoji,
          r: f.r,
          side,
          x: f.x,
          y: f.y,
          vx: f.vx + side * rand(90, 240) * Math.abs(Math.cos(ang) + 0.4),
          vy: f.vy * 0.4 - rand(0, 120),
          rot: f.rot,
          vr: f.vr + side * rand(2, 5),
        });
      });
      for (let i = 0; i < 14; i++) {
        drops.push({
          x: f.x,
          y: f.y,
          r: rand(2, 6),
          color: f.color,
          vx: rand(-320, 320),
          vy: rand(-380, 120),
          life: 1,
        });
      }
      score += 1;
      scoreEl.textContent = String(score);
      gsap.fromTo(
        scoreEl,
        { scale: 1.7 },
        { scale: 1, duration: 0.5, ease: "back.out(3)" },
      );
    };

    const pointFromEvent = (e) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        t: performance.now(),
      };
    };

    canvas.addEventListener("pointermove", (e) => {
      const p = pointFromEvent(e);
      trail.push(p);
      if (prev && Math.hypot(p.x - prev.x, p.y - prev.y) > 3) {
        for (let i = fruits.length - 1; i >= 0; i--) {
          const f = fruits[i];
          if (distToSeg(f.x, f.y, prev, p) < f.r * 0.95) {
            slice(f, prev, p);
            fruits.splice(i, 1);
          }
        }
      }
      prev = p;
    });
    canvas.addEventListener("pointerleave", () => {
      prev = null;
    });
    canvas.addEventListener("pointerdown", (e) => {
      prev = pointFromEvent(e);
    });

    freezeBtn?.addEventListener("click", () => {
      frozen = !frozen;
      freezeBtn.textContent = frozen ? "Unfreeze" : "Freeze";
      freezeBtn.setAttribute("aria-pressed", String(frozen));
      gsap.to(time, {
        ts: frozen ? 0.12 : 1,
        duration: 0.6,
        ease: "power2.out",
      });
    });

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
      fruits.forEach((f) => {
        f.vy += g * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.rot += f.vr * dt;
      });
      fruits = fruits.filter((f) => !(f.y > h + f.r * 2 && f.vy > 0));
      halves.forEach((p) => {
        p.vy += g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
      });
      halves = halves.filter((p) => p.y < h + p.r * 2);
      drops.forEach((d) => {
        d.vy += g * 0.7 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.life -= dt * 1.1;
      });
      drops = drops.filter((d) => d.life > 0);
    };

    const draw = (now) => {
      ctx.clearRect(0, 0, w, h);
      fruits.forEach((f) => {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        drawEmoji(f.emoji, f.r);
        ctx.restore();
      });
      halves.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        if (p.side < 0) ctx.rect(-p.r * 1.3, -p.r * 1.3, p.r * 1.3, p.r * 2.6);
        else ctx.rect(0, -p.r * 1.3, p.r * 1.3, p.r * 2.6);
        ctx.clip();
        drawEmoji(p.emoji, p.r);
        ctx.restore();
      });
      drops.forEach((d) => {
        ctx.globalAlpha = Math.max(d.life, 0);
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, 6.283);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      // slash trail
      trail = trail.filter((p) => now - p.t < 260);
      if (trail.length > 1) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < trail.length; i++) {
          const age = 1 - (now - trail[i].t) / 260;
          ctx.strokeStyle = `rgba(239,250,241,${Math.max(age, 0)})`;
          ctx.lineWidth = 2 + age * 8;
          ctx.beginPath();
          ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
          ctx.lineTo(trail[i].x, trail[i].y);
          ctx.stroke();
        }
      }
    };

    const loop = (now) => {
      if (!running) return;
      requestAnimationFrame(loop);
      const real = Math.min((now - last) / 1000, 0.033);
      last = now;
      step(real * time.ts);
      draw(now);
    };

    ScrollTrigger.create({
      trigger: zone,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => {
        running = self.isActive;
        if (running) {
          last = performance.now();
          requestAnimationFrame(loop);
        }
      },
    });
  }
  initSliceGame();

  /* ---------- refresh once lazy images have settled the layout ---------- */
  window.addEventListener("load", () => ScrollTrigger.refresh());
});
