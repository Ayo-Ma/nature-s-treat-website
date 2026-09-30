/**
 * Nature's Treat — Botanical Tree Loader & Circular Flood Transition
 * Preloads all page images and assets before gracefully unveiling the site.
 */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const loader = document.getElementById("loader");
  const flood = document.getElementById("flood");
  const gB = document.getElementById("branches");
  const gL = document.getElementById("leaves");
  const gF = document.getElementById("fruit");
  const gG = document.getElementById("ground");

  if (!loader || !flood || !gB || !gL || !gF || !gG) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    loader.style.display = "none";
    flood.style.display = "none";
    document.documentElement.classList.remove("is-loading");
    document.body && document.body.classList.remove("is-loading");
    window.__loaderDone = true;
    window.dispatchEvent(new CustomEvent("loaderComplete"));
    return;
  }

  // Minimum duration to ensure the organic tree growth is appreciated
  const MIN = 2200;
  const MAXD = 5;
  let seed = 11;

  function R() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  function el(n, a, p) {
    const e = document.createElementNS(NS, n);
    for (const k in a) e.setAttribute(k, a[k]);
    p.appendChild(e);
    return e;
  }

  const branches = [];
  const leaves = [];
  const fruits = [];
  const COLORS = ["#c9d63e", "#93c75a", "#62ac4c"];

  // Ground line
  el(
    "path",
    {
      d: "M55 228Q100 232 145 228",
      stroke: "#eef3dc",
      "stroke-opacity": "0.35",
      "stroke-width": "1",
      fill: "none",
      "stroke-linecap": "round",
    },
    gG,
  );

  // Recursive tree branch builder
  function grow(x, y, a, l, d) {
    const bend = (R() - 0.5) * 12;
    const ex = x + Math.cos(a) * l;
    const ey = y + Math.sin(a) * l;
    const mx = (x + ex) / 2 + Math.cos(a + 1.5708) * bend;
    const my = (y + ey) / 2 + Math.sin(a + 1.5708) * bend;
    const s = d * 11 + (d ? R() * 4 : 0);
    const e = s + (d ? 13 : 16);

    const p = el(
      "path",
      {
        d:
          "M" +
          x.toFixed(1) +
          " " +
          y.toFixed(1) +
          "Q" +
          mx.toFixed(1) +
          " " +
          my.toFixed(1) +
          " " +
          ex.toFixed(1) +
          " " +
          ey.toFixed(1),
        "stroke-width": Math.max(0.8, 4 - d * 0.7).toFixed(2),
        pathLength: "1",
        "stroke-dasharray": "1",
        "stroke-dashoffset": "1",
      },
      gB,
    );
    branches.push({ p, s, e });

    if (d >= 4) {
      const n = d === MAXD ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const la = (R() - 0.5) * 3.4 - 1.57;
        const sc = 0.75 + R() * 0.7;
        const t = e + R() * 10;
        const lf = el(
          "path",
          {
            d: "M0 0C3.4-3 3.4-8 0-12C-3.4-8-3.4-3 0 0Z",
            fill: COLORS[Math.floor(R() * 3)],
          },
          gL,
        );
        leaves.push({ e: lf, x: ex, y: ey, r: la * 57.3 + 90, sc, t });
      }
      if (d === MAXD && R() > 0.93) {
        fruits.push({
          e: el("circle", { cx: ex, cy: ey + 3, r: "0", fill: "#e8f06a" }, gF),
          r: 2.6,
        });
      }
    }

    if (d < MAXD) {
      const k = d === 0 ? 3 : 2;
      const spread = d === 0 ? 0.55 : 0.5;
      for (let j = 0; j < k; j++) {
        const off = k === 3 ? (j - 1) * spread : (j ? 1 : -1) * spread * 0.9;
        grow(ex, ey, a + off + (R() - 0.5) * 0.28, l * 0.73, d + 1);
      }
    }
  }

  grow(100, 228, -1.5708, 52, 0);

  function cl(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function render(p) {
    for (let i = 0; i < branches.length; i++) {
      const b = branches[i];
      b.p.setAttribute(
        "stroke-dashoffset",
        (1 - cl((p - b.s) / (b.e - b.s))).toFixed(3),
      );
    }
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i];
      const k = cl((p - l.t) / 12);
      l.e.setAttribute(
        "transform",
        "translate(" +
          l.x.toFixed(1) +
          " " +
          l.y.toFixed(1) +
          ") rotate(" +
          l.r.toFixed(0) +
          ") scale(" +
          (l.sc * k).toFixed(2) +
          ")",
      );
      l.e.setAttribute("opacity", k);
    }
    const fk = cl((p - 94) / 6);
    for (let i = 0; i < fruits.length; i++) {
      const f = fruits[i];
      f.e.setAttribute("r", (f.r * fk).toFixed(2));
    }
  }

  // -------------------------------------------------------------
  // PRELOAD ALL IMAGES & ASSETS
  // -------------------------------------------------------------
  let imagesLoaded = false;
  let pageLoaded = document.readyState === "complete";

  function preloadImages() {
    const urls = new Set();

    // Query all <img> tags in document
    document.querySelectorAll("img").forEach((img) => {
      const src = img.getAttribute("src");
      if (src) urls.add(src);
      const srcset = img.getAttribute("srcset");
      if (srcset) {
        srcset.split(",").forEach((item) => {
          const u = item.trim().split(" ")[0];
          if (u) urls.add(u);
        });
      }
    });

    const list = Array.from(urls);
    if (list.length === 0) {
      imagesLoaded = true;
      return;
    }

    let loadedCount = 0;
    const total = list.length;

    // Safety timeout: 7 seconds fallback so the site never hangs
    const timeout = setTimeout(() => {
      imagesLoaded = true;
    }, 7000);

    const onImageDone = () => {
      loadedCount++;
      if (loadedCount >= total) {
        clearTimeout(timeout);
        imagesLoaded = true;
      }
    };

    list.forEach((url) => {
      const img = new Image();
      img.onload = onImageDone;
      img.onerror = onImageDone;
      img.src = url;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", preloadImages);
  } else {
    preloadImages();
  }

  if (!pageLoaded) {
    window.addEventListener(
      "load",
      () => {
        pageLoaded = true;
      },
      { once: true },
    );
  }

  let fontsReady = !("fonts" in document);
  if (!fontsReady) {
    document.fonts.ready
      .then(() => {
        fontsReady = true;
      })
      .catch(() => {
        fontsReady = true;
      });
  }

  // -------------------------------------------------------------
  // ANIMATION LOOP & CIRCULAR FLOOD TRANSITION
  // -------------------------------------------------------------
  let start = 0;
  let shown = 0;
  let done = false;

  function tick(t) {
    if (!start) start = t;
    const elapsed = t - start;
    const allReady = pageLoaded && imagesLoaded && fontsReady;

    // While assets are loading, smoothly grow up to ~88%
    // Once images and assets are fully loaded and MIN time has elapsed, complete to 100%
    const target =
      allReady && elapsed > MIN ? 100 : Math.min(88, (elapsed / MIN) * 88);

    shown += (target - shown) * 0.08;
    if (target === 100 && shown > 99.4) shown = 100;

    render(shown);

    if (shown < 100) {
      requestAnimationFrame(tick);
    } else {
      finish();
    }
  }

  function finish() {
    if (done) return;
    done = true;

    const r = Math.hypot(window.innerWidth, window.innerHeight);

    // Expand the vibrant chartreuse circular wipe from the center of the tree
    flood.style.transition = "clip-path 0.9s cubic-bezier(0.65, 0, 0.35, 1)";
    requestAnimationFrame(() => {
      flood.style.clipPath = "circle(" + r + "px at 50% 45%)";
    });

    // When the flood circle fully covers the screen:
    setTimeout(() => {
      loader.style.display = "none";
      window.__loaderDone = true;
      window.dispatchEvent(new CustomEvent("loaderComplete"));

      // Fade out the flood layer to reveal the fully loaded website underneath
      flood.style.transition = "opacity 0.5s ease-out";
      flood.style.opacity = "0";

      setTimeout(() => {
        flood.style.display = "none";
        document.documentElement.classList.remove("is-loading");
        document.body && document.body.classList.remove("is-loading");
      }, 500);
    }, 800);
  }

  requestAnimationFrame(tick);
})();
