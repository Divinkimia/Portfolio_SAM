/**
 * Animations légères — pages BTS 1re / 2e année
 * Dévoile en cascade les enfants de [data-bts-stagger] au scroll.
 */
(function initBtsStagger() {
  const roots = document.querySelectorAll("[data-bts-stagger]");
  if (!roots.length) return;

  const reduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function reveal(el) {
    el.classList.add("bts-stagger--visible");
  }

  if (reduced || !("IntersectionObserver" in window)) {
    roots.forEach(reveal);
    return;
  }

  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          reveal(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
  );

  roots.forEach((el) => io.observe(el));
})();
