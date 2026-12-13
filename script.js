// Es Batu Vidigal Shop: small vanilla JS helpers
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  // Replace with the shop's WhatsApp number, digits only, with country code (670 for Timor-Leste).
  var WHATSAPP_NUMBER = "67000000000";

  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav__toggle");
  var links = document.getElementById("nav-links");

  // 1. Navbar gets a solid background once the page scrolls
  function onScroll() {
    nav.classList.toggle("is-stuck", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. Mobile menu
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".sr-only").textContent = open ? "Close menu" : "Open menu";
    links.classList.toggle("is-open", open);
    nav.classList.toggle("menu-open", open);
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  links.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });

  // 3. Highlight the nav link of the section on screen
  var navLinks = Array.prototype.slice.call(links.querySelectorAll("a"));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          var active = a.getAttribute("href") === "#" + entry.target.id;
          a.classList.toggle("is-active", active);
          if (active) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { if (s) spy.observe(s); });

    // 4. Fade sections up as they enter
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          reveal.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll(".reveal").forEach(function (el) { reveal.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
  }

  // 5. Order form opens WhatsApp with the message filled in
  var form = document.getElementById("order-form");
  function showError(input, message) {
    var box = document.getElementById(input.id + "-error");
    box.textContent = message;
    if (message) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.elements.name;
    var qty = form.elements.qty;
    var ok = true;

    if (!name.value.trim()) { showError(name, "Please write your name."); ok = false; } else showError(name, "");
    var n = parseInt(qty.value, 10);
    if (!n || n < 1) { showError(qty, "Please enter 1 or more."); ok = false; } else showError(qty, "");
    if (!ok) { form.querySelector('[aria-invalid="true"]').focus(); return; }

    var text = "Hello Es Batu Vidigal, my name is " + name.value.trim() + ". " +
      "I would like to order " + n + " x " + form.elements.product.value + ".";
    var note = form.elements.note.value.trim();
    if (note) text += " Note: " + note;

    var url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
    var result = document.getElementById("order-result");
    var link = document.getElementById("order-link");
    link.href = url;
    result.hidden = false;
    link.focus();
    try { window.open(url, "_blank", "noopener"); } catch (err) { /* the link above still works */ }
  });


  // ---------- Motion extras ----------
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hero = document.querySelector(".hero");
  var heroCubes = document.querySelector(".hero__cubes");
  var fab = document.querySelector(".fab");
  var contact = document.getElementById("contact");

  // 7. Scroll progress line, hero parallax and the floating order button
  var mouseX = 0, mouseY = 0, ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    nav.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : 0);

    if (!reduceMotion && y < hero.offsetHeight) {
      heroCubes.style.setProperty("--py", (y * 0.35 + mouseY).toFixed(1) + "px");
      heroCubes.style.setProperty("--px", mouseX.toFixed(1) + "px");
    }

    var pastHero = y > hero.offsetHeight * 0.7;
    var atContact = contact.getBoundingClientRect().top < window.innerHeight * 0.8;
    fab.classList.toggle("is-shown", pastHero && !atContact);
  }
  function requestFrame() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(frame); }
  }
  window.addEventListener("scroll", requestFrame, { passive: true });
  window.addEventListener("resize", requestFrame);
  frame();

  if (!reduceMotion && finePointer) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      mouseX = ((e.clientX - r.left) / r.width - 0.5) * -30;
      mouseY = ((e.clientY - r.top) / r.height - 0.5) * -20;
      requestFrame();
    });
    hero.addEventListener("pointerleave", function () { mouseX = 0; mouseY = 0; requestFrame(); });

    // 8. Product cards tilt toward the pointer
    document.querySelectorAll(".card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
        card.style.setProperty("--rx", (y * -10).toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--rx", "0deg");
      });
    });
  }

  // Once a card has faded in, let the tilt respond without the fade delay
  document.querySelectorAll(".card").forEach(function (card) {
    card.addEventListener("transitionend", function (e) {
      if (e.propertyName === "opacity" && card.classList.contains("is-visible")) card.classList.add("tilt-ready");
    });
  });

  // 9. Frost sparkles in the hero
  if (!reduceMotion) {
    var frost = document.querySelector(".frost");
    var count = window.innerWidth < 720 ? 14 : 28;
    var html = "";
    for (var i = 0; i < count; i++) {
      html += '<i style="left:' + (Math.random() * 100).toFixed(1) + "%;" +
        "--s:" + (2 + Math.random() * 4).toFixed(1) + "px;" +
        "--t:" + (7 + Math.random() * 8).toFixed(1) + "s;" +
        "--w:" + (-Math.random() * 15).toFixed(1) + "s;" +
        "--x:" + (Math.random() * 80 - 40).toFixed(0) + 'px"></i>';
    }
    frost.innerHTML = html;
  }

  // 10. Products watermark slides in when the section shows
  var products = document.getElementById("products");
  if ("IntersectionObserver" in window) {
    var wm = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { products.classList.add("is-visible"); wm.disconnect(); }
    }, { threshold: 0.2 });
    wm.observe(products);
  } else {
    products.classList.add("is-visible");
  }

  // 6. Current year in the footer
  document.getElementById("year").textContent = new Date().getFullYear();
})();
