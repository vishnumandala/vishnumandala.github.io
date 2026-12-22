/**
 * Smoothly scroll to the About section.
 */
function scrollToAbout() {
  const aboutSection = document.getElementById("about");
  if (aboutSection) {
    window.scrollTo({
      top: aboutSection.offsetTop - 20,
      behavior: "smooth",
    });
  }
}

/**
 * Toggle theme between dark and light.
 */
function toggleTheme() {
  const themeIcon = document.getElementById("theme-icon");
  const currentTheme = document.documentElement.getAttribute("data-theme");

  if (currentTheme === "dark") {
    document.documentElement.setAttribute("data-theme", "light");
    if (themeIcon) {
      themeIcon.classList.remove("fa-sun");
      themeIcon.classList.add("fa-moon");
    }
    localStorage.setItem("theme", "light");
  } else {
    document.documentElement.setAttribute("data-theme", "dark");
    if (themeIcon) {
      themeIcon.classList.remove("fa-moon");
      themeIcon.classList.add("fa-sun");
    }
    localStorage.setItem("theme", "dark");
  }
}

/**
 * Initialize theme on page load based on localStorage.
 */
function initTheme() {
  const themeIcon = document.getElementById("theme-icon");
  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    if (themeIcon) {
      themeIcon.classList.remove("fa-moon");
      themeIcon.classList.add("fa-sun");
    }
  } else {
    document.documentElement.setAttribute("data-theme", "light");
    if (themeIcon) {
      themeIcon.classList.remove("fa-sun");
      themeIcon.classList.add("fa-moon");
    }
  }
}

/**
 * Hide scroll arrow once the user scrolls past the hero.
 */
function initScrollArrow(scrollArrow) {
  if (!scrollArrow) return;

  function updateArrow() {
    if (window.scrollY > 120) {
      scrollArrow.classList.add("hidden");
    } else {
      scrollArrow.classList.remove("hidden");
    }
  }

  updateArrow();
  window.addEventListener("scroll", updateArrow, { passive: true });
}

/**
 * Reliable, jank-free scroll reveal using IntersectionObserver.
 * Reveals elements immediately if already in/above the viewport (safe on refresh).
 */
function initScrollReveal() {
  const targets = document.querySelectorAll(
    ".ct-item, .tech-category, .project-grid-item, #featured-projects .col-md-4, .activity-card, .project-content > h2, .project-content > p, .project-content > ul, .project-content > ol, .project-content > img, .project-content > pre, .pager-card"
  );
  if (!targets.length) return;

  // Respect reduced motion preferences
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
  );

  targets.forEach((el, idx) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      // Already visible on load/refresh — show immediately without flashing
      el.classList.add("reveal-visible");
    } else {
      el.classList.add("reveal-item");
      el.style.transitionDelay = `${Math.min((idx % 4) * 65, 220)}ms`;
      observer.observe(el);
    }
  });
}

/**
 * Handle avatar 3D tilt and shadow trail on hover.
 */
function initAvatarHoverEffects(avatar) {
  if (!avatar) return;

  const shadowTrail = document.createElement("div");
  shadowTrail.classList.add("shadow-trail");
  avatar.parentNode.appendChild(shadowTrail);

  avatar.addEventListener("mousemove", (e) => {
    const { offsetX, offsetY, target } = e;
    const { offsetWidth, offsetHeight } = target;
    const xRotation = ((offsetY - offsetHeight / 2) / offsetHeight) * 10;
    const yRotation = ((offsetX - offsetWidth / 2) / offsetWidth) * 10;

    target.style.transform = `rotateX(${xRotation}deg) rotateY(${yRotation}deg) scale(1.05)`;
    shadowTrail.style.opacity = "1";
    shadowTrail.style.animation = "shadowTrail 0.8s ease-out forwards";
  });

  avatar.addEventListener("mouseleave", () => {
    avatar.style.transform = "rotateX(0) rotateY(0) scale(1)";
    shadowTrail.style.opacity = "0";
  });
}

/**
 * Reading progress bar on project detail pages.
 */
function initReadingProgress() {
  const bar = document.getElementById("readingProgressBar");
  if (!bar) return;

  function updateProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    bar.style.width = `${pct}%`;
  }

  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
}

/**
 * Main entry point.
 */
document.addEventListener("DOMContentLoaded", function () {
  const scrollArrow = document.getElementById("scrollArrow");
  const avatar = document.querySelector(".avatar-container img");
  const themeToggle = document.getElementById("theme-toggle");

  initTheme();

  if (themeToggle) {
    themeToggle.addEventListener("click", function (e) {
      e.preventDefault();
      toggleTheme();
    });
  }

  initScrollArrow(scrollArrow);
  initAvatarHoverEffects(avatar);
  initScrollReveal();
  initReadingProgress();

  // Smooth fade-out only for internal HTML page links (never PDFs, external links, or anchors)
  const links = document.querySelectorAll("a[href]");
  links.forEach((link) => {
    link.addEventListener("click", function (e) {
      const target = this.getAttribute("href");
      if (
        this.target !== "_blank" &&
        !target.startsWith("http") &&
        !target.startsWith("mailto:") &&
        !target.startsWith("#") &&
        !target.startsWith("javascript:") &&
        !target.toLowerCase().endsWith(".pdf")
      ) {
        e.preventDefault();
        document.body.classList.add("fade-out");
        setTimeout(() => {
          window.location.href = this.href;
        }, 220);
      }
    });
  });
});
