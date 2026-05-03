// ===============================
// Menu mobile
// ===============================
const navToggle = document.querySelector(".navbar__toggle");
const navMenu = document.querySelector(".navbar__menu");

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.addEventListener("click", (event) => {
    const target = event.target;
    if (target instanceof HTMLElement && target.tagName === "A") {
      navMenu.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
}

// ===============================
// Navbar effet au scroll + bouton top
// ===============================
const header = document.querySelector(".site-header");
const scrollTopBtn = document.querySelector(".scroll-top");

function handleScroll() {
  const y = window.scrollY || document.documentElement.scrollTop;
  if (header) {
    header.classList.toggle("site-header--scrolled", y > 10);
  }
  if (scrollTopBtn) {
    scrollTopBtn.classList.toggle("scroll-top--visible", y > 350);
  }
}

window.addEventListener("scroll", handleScroll);

if (scrollTopBtn) {
  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// ===============================
// Animations au scroll
// ===============================
const animatedElements = document.querySelectorAll("[data-animate]");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  animatedElements.forEach((el) => observer.observe(el));
} else {
  animatedElements.forEach((el) => el.classList.add("is-visible"));
}

// ===============================
// Barres de compétences
// ===============================
const skillBars = document.querySelectorAll(".skill__bar");

function animateSkillBars() {
  skillBars.forEach((bar) => {
    const progress = bar.querySelector(".skill__progress");
    const value = bar.getAttribute("data-skill");
    if (progress && value) {
      progress.style.width = value + "%";
    }
  });
}

if (skillBars.length) {
  const firstBar = skillBars[0];
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateSkillBars();
          obs.disconnect();
        }
      });
    },
    { threshold: 0.3 }
  );
  observer.observe(firstBar);
}

// ===============================
// Thème clair / sombre (data-theme + localStorage)
// ===============================
const themeSwitch = document.querySelector(".theme-switch");
const THEME_KEY = "portfolio-theme";

function setTheme(theme) {
  const root = document.documentElement;
  if (theme !== "light" && theme !== "dark") {
    theme = "dark";
  }
  root.setAttribute("data-theme", theme);
  window.localStorage.setItem(THEME_KEY, theme);
}

(function initTheme() {
  const stored = window.localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  if (stored === "light" || stored === "dark") {
    setTheme(stored);
  } else {
    setTheme(prefersDark ? "dark" : "light");
  }
})();

if (themeSwitch) {
  themeSwitch.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    setTheme(next);
  });
}

// ===============================
// Bouton voir plus projets
// ===============================
const projectsSection = document.getElementById("projets");
const projectsGrid = document.getElementById("projects-grid");
const projectsToggle = document.querySelector(".projects__toggle");

if (projectsSection && projectsGrid && projectsToggle) {
  const visibleProjectsCount = 3;
  const projectCards = Array.from(projectsGrid.querySelectorAll(".project"));
  const extraCards = projectCards.slice(visibleProjectsCount);
  const toggleIcon = projectsToggle.querySelector(".projects__toggle-icon");
  const toggleLabel = projectsToggle.querySelector(".projects__toggle-label");

  function setExtraProjectsVisibility(expanded) {
    extraCards.forEach((card) => {
      card.hidden = !expanded;
    });
  }

  function syncProjectsToggleUI(expanded) {
    projectsToggle.setAttribute("aria-expanded", String(expanded));
    if (toggleLabel) {
      toggleLabel.textContent = expanded ? "Voir moins" : "Voir plus";
    }
    if (toggleIcon) {
      toggleIcon.className = expanded
        ? "fa-solid fa-chevron-up projects__toggle-icon"
        : "fa-solid fa-folder-open projects__toggle-icon";
    }
  }

  if (projectCards.length <= visibleProjectsCount) {
    projectsToggle.hidden = true;
  } else {
    let expanded = false;
    setExtraProjectsVisibility(expanded);
    syncProjectsToggleUI(expanded);

    projectsToggle.addEventListener("click", () => {
      expanded = !expanded;
      setExtraProjectsVisibility(expanded);
      syncProjectsToggleUI(expanded);

      if (!expanded) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const root = document.documentElement;
            const maxScroll = Math.max(0, root.scrollHeight - window.innerHeight);
            if (window.scrollY > maxScroll) {
              window.scrollTo({ top: maxScroll, left: 0, behavior: "auto" });
            }
            projectsSection.scrollIntoView({ block: "nearest", behavior: "auto" });
          });
        });
      }
    });
  }
}

// ===============================
// Validation formulaire contact
// ===============================
const contactForm = document.getElementById("contact-form");

if (contactForm) {
  const nameInput = contactForm.querySelector("#name");
  const emailInput = contactForm.querySelector("#email");
  const messageInput = contactForm.querySelector("#message");
  const successElement = document.getElementById("form-success");

  function setError(input, message) {
    if (!input) return;
    const group = input.parentElement;
    const errorElement = group && group.querySelector(".form-error");
    if (errorElement) {
      errorElement.textContent = message;
    }
  }

  function clearErrors() {
    contactForm.querySelectorAll(".form-error").forEach((el) => {
      el.textContent = "";
    });
    if (successElement) {
      successElement.textContent = "";
    }
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();

    let hasError = false;

    if (!nameInput || nameInput.value.trim().length < 3) {
      setError(nameInput, "Veuillez indiquer un nom complet (au moins 3 caractères).");
      hasError = true;
    }

    if (!emailInput || !isValidEmail(emailInput.value.trim())) {
      setError(emailInput, "Veuillez renseigner une adresse email valide.");
      hasError = true;
    }

    if (!messageInput || messageInput.value.trim().length < 10) {
      setError(messageInput, "Le message doit contenir au moins 10 caractères.");
      hasError = true;
    }

    if (!hasError && successElement) {
      successElement.textContent =
        "Votre message a bien été validé. L’envoi réel pourra être branché sur un service (PHP, API, etc.).";
      contactForm.reset();
    }
  });
}

// ===============================
// Hero : tilt 3D sur la carte photo (scène multi-couches)
// ===============================
(function initHeroSceneTilt() {
  const scene = document.querySelector("[data-hero-scene]");
  const wrap = scene && scene.querySelector(".hero__avatar-wrap");
  if (!scene || !wrap) return;

  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const maxDegY = 14;
  const maxDegX = 11;

  scene.addEventListener("pointermove", (e) => {
    const r = scene.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    wrap.style.transform = `rotateY(${nx * maxDegY * 2}deg) rotateX(${-ny * maxDegX * 2}deg) translateZ(6px)`;
  });

  scene.addEventListener("pointerleave", () => {
    wrap.style.transform = "";
  });
})();
