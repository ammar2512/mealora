(function () {
  // Mealora's WhatsApp number in international format, digits only (e.g. 393401234567).
  var WHATSAPP_NUMBER = "";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  document.getElementById("year").textContent = new Date().getFullYear();

  // Header style + scroll progress + parallax
  var header = document.getElementById("header");
  var bar = document.getElementById("progress-bar");
  var parallax = document.querySelectorAll("[data-parallax]");
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("scrolled", y > 40);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    if (!reduced) {
      parallax.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        el.style.transform = "translate3d(0," + (r.top * -parseFloat(el.dataset.parallax)) + "px,0)";
      });
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  // Mobile menu
  var toggle = document.getElementById("menu-toggle");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Chiudi il menu" : "Apri il menu");
    nav.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });

  // Reveal on scroll + counters
  function countUp(el) {
    var target = parseInt(el.dataset.count, 10);
    var suffix = el.dataset.suffix || "";
    if (reduced) { el.textContent = target + suffix; return; }
    var start = null, dur = 1600;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        var n = e.target.querySelector("[data-count]");
        if (n) countUp(n);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    document.querySelectorAll("[data-count]").forEach(function (el) { el.textContent = el.dataset.count + (el.dataset.suffix || ""); });
  }

  // Falling herbs and spices in the hero
  if (!reduced) {
    var box = document.getElementById("particles");
    var colors = ["#5E9E4A", "#3F7D3A", "#C9A27A", "#B8452F", "#E2C9A6"];
    var count = window.innerWidth < 700 ? 14 : 26;
    for (var i = 0; i < count; i++) {
      var p = document.createElement("span");
      var leaf = Math.random() > 0.45;
      var size = leaf ? 8 + Math.random() * 10 : 4 + Math.random() * 5;
      p.className = "particle" + (leaf ? " leaf" : "");
      p.style.left = Math.random() * 100 + "%";
      p.style.width = size + "px";
      p.style.height = (leaf ? size * 0.6 : size) + "px";
      p.style.background = colors[(Math.random() * colors.length) | 0];
      p.style.animationDuration = 9 + Math.random() * 12 + "s";
      p.style.animationDelay = -Math.random() * 20 + "s";
      p.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
      p.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
      box.appendChild(p);
    }
  }

  // Hero art follows the pointer a little
  var art = document.querySelector(".hero-art");
  if (finePointer && !reduced && art) {
    document.querySelector(".hero").addEventListener("mousemove", function (e) {
      var x = e.clientX / window.innerWidth - 0.5;
      var y = e.clientY / window.innerHeight - 0.5;
      art.style.transform = "translate3d(" + x * -24 + "px," + y * -18 + "px,0)";
    });
  }

  // 3D tilt on dish cards
  if (finePointer && !reduced) {
    document.querySelectorAll(".tilt").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "rotateY(" + x * 12 + "deg) rotateX(" + y * -12 + "deg) translateY(-6px)";
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });

    // Magnetic buttons
    document.querySelectorAll(".magnetic").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = "translate(" + x * 0.18 + "px," + y * 0.3 + "px)";
      });
      btn.addEventListener("mouseleave", function () { btn.style.transform = ""; });
    });
  }

  // Plan buttons preselect the order form
  document.querySelectorAll("[data-plan]").forEach(function (link) {
    link.addEventListener("click", function () { document.getElementById("ordine").value = link.dataset.plan; });
  });

  // Order form -> WhatsApp
  var status = document.getElementById("form-status");
  document.getElementById("order-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target;
    var text = "Ciao Mealora! Vorrei ordinare:\n" +
      "Ordine: " + f.ordine.value + "\n" +
      "Modalità: " + f.modo.value + "\n" +
      "Nome: " + f.nome.value + "\n" +
      "Telefono: " + f.telefono.value +
      (f.note.value.trim() ? "\nNote: " + f.note.value.trim() : "");
    if (!WHATSAPP_NUMBER) {
      status.textContent = "Gli ordini online aprono a breve. Grazie per la pazienza!";
      return;
    }
    status.textContent = "Ti stiamo portando su WhatsApp…";
    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  });
})();
