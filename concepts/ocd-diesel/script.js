// OCD Diesel concept: scroll reveals, counting stats, work-order text builder, phone call bar.
(function () {
  var SHOP_SMS = "+17155361835";

  // Fade sections in as they scroll into view.
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  // Count the hero numbers up once on load.
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-count]").forEach(function (el) {
    if (still) return;
    var end = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0), t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1400, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = (0).toFixed(dec);
    setTimeout(function () { requestAnimationFrame(step); }, 500);
  });

  // Work order: turn taps into a text message for the shop.
  var form = document.getElementById("ticket-form");
  var out = document.getElementById("ticket-text");
  var send = document.getElementById("ticket-send");
  document.getElementById("ticket-no").textContent = "#" + String(Math.floor(1000 + Math.random() * 9000));

  function build() {
    var f = new FormData(form);
    var kind = f.get("kind");
    var issues = f.getAll("issue");
    var unit = (f.get("unit") || "").trim();
    var name = (f.get("name") || "").trim();
    var notes = (f.get("notes") || "").trim();
    if (!kind && !issues.length && !unit && !notes) {
      out.textContent = "Pick what you're bringing in to start.";
      send.classList.add("is-empty");
      send.href = "sms:" + SHOP_SMS;
      return;
    }
    var lines = ["Hi, " + (name ? "this is " + name + ". " : "") + "I'd like to get something looked at."];
    if (kind || unit) lines.push("Vehicle: " + [unit, kind ? "(" + kind + ")" : ""].filter(Boolean).join(" "));
    if (issues.length) lines.push("Problem: " + issues.join(", "));
    if (notes) lines.push("Notes: " + notes);
    lines.push("When can you fit it in?");
    var msg = lines.join("\n");
    out.textContent = msg;
    send.classList.remove("is-empty");
    // "?&body=" works on both iPhone and Android.
    send.href = "sms:" + SHOP_SMS + "?&body=" + encodeURIComponent(msg);
  }
  form.addEventListener("input", build);
  form.addEventListener("change", build);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  build();

  // Phone call bar: slides up once the hero (with its own call button) scrolls away.
  var bar = document.querySelector(".mobile-call");
  var hero = document.querySelector(".hero");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle("show", !entries[0].isIntersecting);
    }, { rootMargin: "0px 0px -30% 0px" }).observe(hero);
  } else {
    bar.classList.add("show");
  }
})();
