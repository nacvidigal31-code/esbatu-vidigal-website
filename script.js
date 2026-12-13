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

  // 6. Current year in the footer
  document.getElementById("year").textContent = new Date().getFullYear();
})();
