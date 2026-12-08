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

  /* ---- the figure answers the cursor, gently ---- */
  var stageImg = heroStage ? heroStage.querySelector("img") : null;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (stageImg && !reduceMotion) {
    var bubbleEl = heroStage.querySelector(".bubble");
    var idleTimer = 0, idlePending = 0;

    var idleStyle = document.createElement("style");
    idleStyle.textContent =
      "@keyframes heroIdle{0%,100%{transform:perspective(1000px) translate3d(0,0,0) rotateY(0deg) rotateX(0deg)}" +
      "35%{transform:perspective(1000px) translate3d(2px,-2.5px,0) rotateY(0.6deg) rotateX(-0.2deg)}" +
      "70%{transform:perspective(1000px) translate3d(-2px,-1px,0) rotateY(-0.6deg) rotateX(0.2deg)}}" +
      ".hero-stage.is-idle img{animation:heroIdle 9s ease-in-out infinite}";
    document.head.appendChild(idleStyle);

    stageImg.style.transformOrigin = "50% 100%";
    stageImg.style.willChange = "transform";
    stageImg.style.transition = "transform .65s cubic-bezier(.22,.61,.36,1)";

    function neutralLook() {
      stageImg.style.transform =
        "perspective(1000px) translate3d(0px, 0px, 0) rotateY(0deg) rotateX(0deg)";
    }

    function applyLook(clientX, clientY) {
      var nx = (clientX / window.innerWidth - 0.5) * 2;
      var ny = (clientY / window.innerHeight - 0.5) * 2;
      if (nx > 1) nx = 1;
      if (nx < -1) nx = -1;
      if (ny > 1) ny = 1;
      if (ny < -1) ny = -1;
      stageImg.style.transform =
        "perspective(1000px) translate3d(" + (nx * 7).toFixed(2) + "px, " + (ny * 5).toFixed(2) + "px, 0)" +
        " rotateY(" + (nx * 1.3).toFixed(2) + "deg) rotateX(" + (-ny * 0.9).toFixed(2) + "deg)";
    }

    function wakeFigure() {
      heroStage.classList.remove("is-idle");
      window.clearTimeout(idlePending);
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(function () {
        neutralLook();
        idlePending = window.setTimeout(function () {
          heroStage.classList.add("is-idle");
        }, 720);
      }, 2600);
    }

    window.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      applyLook(event.clientX, event.clientY);
      wakeFigure();
    }, { passive: true });

    heroStage.addEventListener("pointerdown", function (event) {
      applyLook(event.clientX, event.clientY);
      wakeFigure();
    }, { passive: true });

    if (bubbleEl) {
      bubbleEl.style.transition = "transform .5s cubic-bezier(.22,.61,.36,1), box-shadow .5s ease";
      heroStage.addEventListener("pointerenter", function () {
        bubbleEl.style.transform = "translateY(-4px)";
        bubbleEl.style.boxShadow = "0 12px 26px -20px rgba(20,18,15,.6)";
      });
      heroStage.addEventListener("pointerleave", function () {
        bubbleEl.style.transform = "";
        bubbleEl.style.boxShadow = "";
      });
    }

    wakeFigure();
  }

  /* ---- footer year ---- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
