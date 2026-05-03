/**
 * Présentations de projets : révélations au scroll, cartes inclinables,
 * toile Three.js (projet ML), particules légères (météo), respect du reduced-motion.
 */
(function () {
  const root = document.querySelector(".project-pres[data-project-pres]");
  if (!root) return;

  /* Même effet que html:has(.project-pres-body) { scroll-behavior: auto } — secours si :has() absent */
  document.documentElement.style.scrollBehavior = "auto";

  const kind = root.getAttribute("data-project-pres");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Révélation au scroll ---------- */
  function initReveal() {
    const els = document.querySelectorAll("[data-reveal]");
    if (!els.length || reduceMotion) {
      els.forEach((el) => el.classList.add("is-inview"));
      return;
    }
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = el.getAttribute("data-reveal-delay");
          if (delay) {
            el.style.transitionDelay = `${parseInt(delay, 10)}ms`;
          }
          el.classList.add("is-inview");
          obs.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    els.forEach((el) => io.observe(el));
  }

  /* ---------- Inclinaison 3D des cartes ---------- */
  function initTiltCards() {
    const cards = document.querySelectorAll(".project-pres__tilt-card");
    if (!cards.length || reduceMotion) return;

    cards.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const px = (x / r.width - 0.5) * 2;
        const py = (y / r.height - 0.5) * 2;
        const max = 8;
        card.style.setProperty("--tilt-x", `${(-py * max).toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${(px * max).toFixed(2)}deg`);
      });
      card.addEventListener("mouseleave", () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      });
    });
  }

  /* ---------- Parallax léger sur les blobs du hero ---------- */
  function initHeroParallax() {
    const hero = document.querySelector(".project-pres__hero");
    const blobs = document.querySelectorAll(".project-pres__blob");
    if (!hero || !blobs.length || reduceMotion) return;

    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      blobs.forEach((blob, i) => {
        const f = (i + 1) * 12;
        blob.style.transform = `translate(${nx * f}px, ${ny * f}px)`;
      });
    });
    hero.addEventListener("mouseleave", () => {
      blobs.forEach((b) => {
        b.style.transform = "";
      });
    });
  }

  /* ---------- Pluie canvas (météo) ---------- */
  function initMeteoParticles() {
    const canvas = document.getElementById("project-pres-weather-canvas");
    if (!canvas || kind !== "meteo" || reduceMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 300;
    let h = 160;
    const drops = [];

    function resize() {
      const r = canvas.getBoundingClientRect();
      w = Math.max(40, Math.floor(r.width));
      h = Math.max(40, Math.floor(r.height));
      canvas.width = w;
      canvas.height = h;
      drops.length = 0;
      const count = Math.min(120, Math.floor((w * h) / 2200));
      for (let i = 0; i < count; i++) {
        drops.push({
          x: Math.random() * w,
          y: Math.random() * h,
          len: 6 + Math.random() * 14,
          speed: 5 + Math.random() * 9,
          drift: -0.8 + Math.random() * 0.5,
          o: 0.12 + Math.random() * 0.38,
        });
      }
    }

    resize();

    function tick() {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1.1;
      drops.forEach((d) => {
        d.y += d.speed;
        d.x += d.drift;
        if (d.y > h + d.len) {
          d.y = -d.len;
          d.x = Math.random() * w;
        }
        if (d.x < -5) d.x = w + 5;
        if (d.x > w + 5) d.x = -5;
        ctx.strokeStyle = `rgba(186, 230, 253, ${d.o})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.drift * 1.2, d.y + d.len);
        ctx.stroke();
      });
      requestAnimationFrame(tick);
    }
    tick();
    window.addEventListener("resize", resize);
  }

  /* ---------- Three.js — réseau / forme IA (ML uniquement) ---------- */
  function initThreeML() {
    const host = document.getElementById("project-pres-three");
    if (!host || kind !== "ml" || reduceMotion) return;
    if (typeof THREE === "undefined") return;

    const scene = new THREE.Scene();
    let w = host.clientWidth;
    let h = host.clientHeight;
    if (w < 48 || h < 48) {
      w = 320;
      h = 276;
    }
    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 100);
    camera.position.z = 4.2;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const group = new THREE.Group();
    const geo = new THREE.IcosahedronGeometry(1.15, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      wireframe: true,
      emissive: 0x1e40af,
      emissiveIntensity: 0.4,
      metalness: 0.25,
      roughness: 0.35,
    });
    const mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);

    const inner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.55, 0),
      new THREE.MeshBasicMaterial({
        color: 0x2563eb,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      })
    );
    group.add(inner);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.02, 8, 64),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
    );
    ring.rotation.x = Math.PI / 2.4;
    group.add(ring);

    scene.add(group);

    const amb = new THREE.AmbientLight(0xffffff, 0.55);
    const dir = new THREE.DirectionalLight(0x7dd3fc, 1.1);
    dir.position.set(3, 2.5, 4);
    scene.add(amb, dir);

    function animate() {
      requestAnimationFrame(animate);
      mesh.rotation.x += 0.004;
      mesh.rotation.y += 0.0065;
      inner.rotation.x -= 0.006;
      inner.rotation.y += 0.01;
      ring.rotation.z += 0.003;
      renderer.render(scene, camera);
    }
    animate();

    function onResize() {
      const nw = host.clientWidth;
      const nh = host.clientHeight;
      if (nw < 48 || nh < 48) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    }
    window.addEventListener("resize", onResize);
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(onResize);
      ro.observe(host);
    }
  }

  /* ---------- Ligne décorative animée (option) ---------- */
  function initSectionLines() {
    if (reduceMotion) return;
    const lines = document.querySelectorAll(".project-pres__section-line");
    lines.forEach((line) => {
      line.style.transformOrigin = "left center";
    });
  }

  /** Sous-navigation : lien actif selon la section visible */
  function initTocSpy() {
    const toc = document.querySelector(".project-pres__toc");
    if (!toc) return;
    const links = Array.from(toc.querySelectorAll('a[href^="#"]'));
    const pairs = links
      .map((a) => {
        const href = a.getAttribute("href");
        if (!href || href.length < 2) return null;
        const id = href.slice(1);
        const section = document.getElementById(id);
        return section ? { a, section } : null;
      })
      .filter(Boolean);
    if (!pairs.length) return;

    let ticking = false;
    function update() {
      ticking = false;
      const marker = window.scrollY + window.innerHeight * 0.32;
      let active = pairs[0];
      for (const p of pairs) {
        const top = p.section.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) active = p;
      }
      pairs.forEach((p) => p.a.classList.toggle("is-active", p === active));
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  /* ---------- Démo ML alternative : nuage de points + seuil ---------- */
  function initMLSimulator() {
    if (kind !== "ml") return;
    const rootEl = document.querySelector("[data-ml-sim]");
    const canvas = document.getElementById("ml-sim-canvas");
    const thresholdInput = document.getElementById("ml-threshold");
    const thresholdValue = document.getElementById("ml-threshold-value");
    const statsEl = document.getElementById("ml-sim-stats");
    const regenBtn = document.getElementById("ml-regenerate");
    if (!rootEl || !canvas || !thresholdInput || !thresholdValue || !statsEl || !regenBtn) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const points = [];
    const baseCount = 160;

    function clamp(v, min, max) {
      return Math.min(max, Math.max(min, v));
    }

    function rndNormal(mean, sigma) {
      let u = 0;
      let v = 0;
      while (u === 0) u = Math.random();
      while (v === 0) v = Math.random();
      return mean + sigma * Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    }

    function makeDataset() {
      points.length = 0;
      for (let i = 0; i < baseCount; i++) {
        const clusterA = i < baseCount / 2;
        const x = clusterA ? rndNormal(0.34, 0.11) : rndNormal(0.68, 0.11);
        const y = clusterA ? rndNormal(0.62, 0.12) : rndNormal(0.38, 0.12);
        points.push({
          x: clamp(x, 0.04, 0.96),
          y: clamp(y, 0.06, 0.94),
        });
      }
    }

    function scoreOf(p) {
      const z = 6.2 * (p.x - 0.5) - 2.4 * (p.y - 0.5);
      return 1 / (1 + Math.exp(-z));
    }

    function draw() {
      const w = canvas.width;
      const h = canvas.height;
      const threshold = parseFloat(thresholdInput.value);
      const margin = 28;
      const cw = w - margin * 2;
      const ch = h - margin * 2;
      const splitX = margin + cw * threshold;

      ctx.clearRect(0, 0, w, h);

      // Fond et zone d'incertitude autour du seuil
      ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
      ctx.fillRect(margin, margin, splitX - margin, ch);
      ctx.fillStyle = "rgba(244, 114, 182, 0.08)";
      ctx.fillRect(splitX, margin, w - margin - splitX, ch);
      ctx.fillStyle = "rgba(251, 191, 36, 0.14)";
      ctx.fillRect(splitX - 18, margin, 36, ch);

      // Grille
      ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
      for (let i = 0; i <= 6; i++) {
        const gy = margin + (ch / 6) * i;
        ctx.beginPath();
        ctx.moveTo(margin, gy);
        ctx.lineTo(w - margin, gy);
        ctx.stroke();
      }
      for (let i = 0; i <= 8; i++) {
        const gx = margin + (cw / 8) * i;
        ctx.beginPath();
        ctx.moveTo(gx, margin);
        ctx.lineTo(gx, h - margin);
        ctx.stroke();
      }

      // Seuil
      ctx.strokeStyle = "rgba(251, 191, 36, 0.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(splitX, margin - 3);
      ctx.lineTo(splitX, h - margin + 3);
      ctx.stroke();
      ctx.lineWidth = 1;

      let countA = 0;
      let countB = 0;
      let countU = 0;

      points.forEach((p) => {
        const s = scoreOf(p);
        const px = margin + p.x * cw;
        const py = margin + p.y * ch;
        let fill = "rgba(251, 191, 36, 0.9)";

        if (Math.abs(s - threshold) <= 0.06) {
          countU += 1;
          fill = "rgba(251, 191, 36, 0.9)";
        } else if (s < threshold) {
          countA += 1;
          fill = "rgba(56, 189, 248, 0.9)";
        } else {
          countB += 1;
          fill = "rgba(244, 114, 182, 0.9)";
        }

        ctx.beginPath();
        ctx.fillStyle = "rgba(2, 6, 23, 0.55)";
        ctx.arc(px + 0.8, py + 0.8, 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = fill;
        ctx.arc(px, py, 4.2, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = "rgba(226, 232, 240, 0.9)";
      ctx.font = "600 12px Inter, system-ui, sans-serif";
      ctx.fillText("Classe A", margin + 8, margin + 16);
      ctx.fillText("Classe B", w - margin - 56, margin + 16);
      ctx.fillText(`Seuil ${threshold.toFixed(2)}`, splitX + 8, margin + 34);

      thresholdValue.textContent = threshold.toFixed(2);
      statsEl.textContent = `A: ${countA} · B: ${countB} · Incertains: ${countU}`;
    }

    makeDataset();
    draw();
    thresholdInput.addEventListener("input", draw);
    regenBtn.addEventListener("click", () => {
      makeDataset();
      draw();
    });
  }

  /* ---------- Compteurs chiffres (stats) ---------- */
  function initCounters() {
    const nums = document.querySelectorAll(".project-pres__stat-num[data-count-to]");
    if (!nums.length) return;
    if (reduceMotion) {
      nums.forEach((el) => {
        const end = el.getAttribute("data-count-to");
        const suf = el.getAttribute("data-count-suffix") || "";
        if (end != null) el.textContent = `${end}${suf}`;
      });
      return;
    }
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const raw = el.getAttribute("data-count-to");
          const suffix = el.getAttribute("data-count-suffix") || "";
          const end = parseFloat(raw);
          if (Number.isNaN(end)) {
            obs.unobserve(el);
            return;
          }
          const duration = 900;
          const t0 = performance.now();
          function frame(t) {
            const p = Math.min((t - t0) / duration, 1);
            const eased = 1 - (1 - p) * (1 - p) * (1 - p);
            const val = Math.round(eased * end);
            el.textContent = `${val}${suffix}`;
            if (p < 1) requestAnimationFrame(frame);
            else el.textContent = `${Math.round(end)}${suffix}`;
          }
          requestAnimationFrame(frame);
          obs.unobserve(el);
        });
      },
      { threshold: 0.25 }
    );
    nums.forEach((el) => io.observe(el));
  }

  initReveal();
  initTiltCards();
  initHeroParallax();
  initMeteoParticles();
  initSectionLines();
  initTocSpy();
  initCounters();
  initMLSimulator();

  if (kind === "ml") {
    requestAnimationFrame(() => {
      requestAnimationFrame(initThreeML);
    });
  }
})();

/**
 * Coloration syntaxique type VS Code (thèmes Highlight.js vs2015 / vs selon data-theme).
 */
(function initPresentationCodeHighlight() {
  if (!document.querySelector(".project-code pre, pre.project-pres__terminal")) return;

  function hljsThemeHref() {
    return document.documentElement.getAttribute("data-theme") === "light"
      ? "https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/vs.min.css"
      : "https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/vs2015.min.css";
  }

  function applyHljsTheme() {
    let link = document.getElementById("hljs-theme-presentation");
    if (!link) {
      link = document.createElement("link");
      link.id = "hljs-theme-presentation";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    link.href = hljsThemeHref();
  }

  applyHljsTheme();
  new MutationObserver(applyHljsTheme).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  function normalizeProjectCodeBlocks() {
    document.querySelectorAll(".project-code").forEach((box) => {
      const lang = box.getAttribute("data-code-lang") || "javascript";
      const pre = box.querySelector(":scope > pre");
      if (!pre) return;

      let code = pre.querySelector(":scope > code");
      if (code && code.classList.contains("project-code__syntax")) {
        const raw = code.innerText;
        code.className = "hljs";
        code.classList.add(`language-${lang}`);
        code.textContent = raw;
        return;
      }
      if (code) {
        if (!code.className.includes("language-")) {
          code.classList.add(`language-${lang}`);
        }
        code.classList.add("hljs");
        return;
      }

      code = document.createElement("code");
      code.textContent = pre.textContent;
      code.className = `hljs language-${lang}`;
      pre.textContent = "";
      pre.appendChild(code);
    });

    document.querySelectorAll("pre.project-pres__terminal").forEach((pre) => {
      if (pre.querySelector("code")) return;
      const code = document.createElement("code");
      code.textContent = pre.textContent;
      code.className = "hljs language-bash";
      pre.textContent = "";
      pre.appendChild(code);
    });
  }

  function loadHljs() {
    return new Promise((resolve, reject) => {
      if (window.hljs) {
        resolve(window.hljs);
        return;
      }
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js";
      s.async = true;
      s.onload = () => resolve(window.hljs);
      s.onerror = () => reject(new Error("highlight.js load failed"));
      document.head.appendChild(s);
    });
  }

  normalizeProjectCodeBlocks();

  loadHljs()
    .then((hljs) => {
      document.querySelectorAll("pre code.hljs").forEach((el) => {
        try {
          hljs.highlightElement(el);
        } catch (e) {
          console.warn("[highlight.js]", e);
        }
      });
    })
    .catch(() => {});
})();
