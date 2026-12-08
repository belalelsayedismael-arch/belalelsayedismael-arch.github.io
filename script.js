(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- scroll reveals ---- */
  var revealables = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
    );
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---- header state ---- */
  var header = document.querySelector(".site-header");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
    if (window.scrollY < 120) {
      navLinks.forEach(function (link) { link.classList.remove("is-active"); });
    }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---- current section in the nav ---- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var sections = links
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (section) { navObserver.observe(section); });
  }

  /* ---- copy email ---- */
  var copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    var original = copyBtn.textContent;
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "";
      var done = function () {
        copyBtn.textContent = "Copied";
        window.setTimeout(function () { copyBtn.textContent = original; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, function () { copyBtn.textContent = email; });
      } else {
        copyBtn.textContent = email;
      }
    });
  }

  /* ---- portrait drift, a few pixels, pointer only ---- */
  var portrait = document.querySelector(".hero-portrait img");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (portrait && fine && !reduceMotion) {
    window.addEventListener("pointermove", function (event) {
      var x = (event.clientX / window.innerWidth - 0.5) * 2;
      var y = (event.clientY / window.innerHeight - 0.5) * 2;
      portrait.style.setProperty("--mx", x.toFixed(3));
      portrait.style.setProperty("--my", y.toFixed(3));
    }, { passive: true });
  }

  /* ---- keep the hero figure clear of the name at every width ---- */
  var hero = document.querySelector(".hero");
  var heroHead = document.querySelector(".hero-head");
  var heroStage = document.querySelector(".hero-stage");
  var heroBubble = heroStage ? heroStage.querySelector(".bubble") : null;

  function fitHeroStage() {
    if (!hero || !heroHead || !heroStage) return;
    if (!window.matchMedia("(min-width: 861px)").matches) {
      heroStage.style.top = "";
      heroStage.style.bottom = "";
      heroStage.style.height = "";
      if (heroBubble) heroBubble.style.top = "";
      return;
    }
    var wrapEl = heroStage.offsetParent || hero;
    var wrapRect = wrapEl.getBoundingClientRect();
    var anchorEl = hero.querySelector(".hero-sub") || heroHead;
    var top = Math.round(anchorEl.getBoundingClientRect().bottom - wrapRect.top + 14);
    var bleed = Math.max(24, Math.round(window.innerHeight * 0.05));
    var height = Math.max(280, Math.round(window.innerHeight + bleed - wrapRect.top - top));
    heroStage.style.top = top + "px";
    heroStage.style.bottom = "auto";
    heroStage.style.height = height + "px";
    if (heroBubble) {
      heroBubble.style.top = Math.round(Math.min(56, Math.max(12, height * 0.09))) + "px";
    }
  }

  fitHeroStage();
  window.addEventListener("resize", fitHeroStage);
  window.addEventListener("load", fitHeroStage);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeroStage);

  /* ---- footer year ---- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
