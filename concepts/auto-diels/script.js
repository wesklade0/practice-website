// Auto Diels concept: scroll reveals + "What's that noise?" symptom checker.
(function () {
  // Phone menu
  var hdr = document.querySelector(".top");
  var menuBtn = document.getElementById("menu-btn");
  function setMenu(open) {
    hdr.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
  }
  menuBtn.addEventListener("click", function () { setMenu(!hdr.classList.contains("menu-open")); });
  hdr.querySelectorAll(".links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && hdr.classList.contains("menu-open")) { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener("click", function (e) { if (!hdr.contains(e.target)) setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth > 720) setMenu(false); });

  // Reveal sections as they scroll into view
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Symptom checker. level: 1 = can wait a bit, 2 = soon, 3 = right away
  var info = {
    rumble: { level: 2, title: "Likely a hole in the muffler or pipe.", text: "A deep rumble that gets louder with the gas usually means the muffler or a pipe has rusted through. Not an emergency, but it only gets louder, and a leak can let fumes in." },
    rattle: { level: 1, title: "Often a loose heat shield or broken hanger.", text: "A tinny rattle under the car, especially at idle or over bumps, is usually a heat shield or exhaust hanger. Quick fix if you catch it before something drags." },
    squeal: { level: 2, title: "Brake pads are probably getting thin.", text: "Most pads have a little metal tab that squeals when they are worn down. Get them looked at soon, before it turns into grinding." },
    grind: { level: 3, title: "Metal on metal. Bring it in now.", text: "Grinding usually means the pads are gone and the rotor is getting chewed up. Every mile makes the repair bigger, and stopping gets worse." },
    smell: { level: 3, title: "Possible exhaust leak. Don't wait.", text: "Exhaust smell in the cabin can mean a leak near the front of the system. Exhaust contains carbon monoxide. Keep windows cracked and get it checked right away." },
    pedal: { level: 3, title: "Could be air, a leak or worn parts.", text: "A soft or sinking pedal can mean low brake fluid, a leak, or air in the lines. Brakes are not something to gamble on. Call us before you drive far." }
  };
  var labels = { 1: "Can wait a little", 2: "Get it in soon", 3: "Bring it in now" };
  var colors = { 1: "#d9a319", 2: "#e0701c", 3: "#c4281c" };

  var buttons = document.querySelectorAll(".noise-picks button");
  var card = document.querySelector(".noise-card");
  var fill = document.querySelector(".gauge-fill");
  var needle = document.querySelector(".gauge-needle");
  var lvl = document.getElementById("noise-level");
  var title = document.getElementById("noise-title");
  var text = document.getElementById("noise-text");

  function pick(btn) {
    var d = info[btn.dataset.key];
    buttons.forEach(function (b) { b.setAttribute("aria-checked", b === btn ? "true" : "false"); });
    lvl.textContent = labels[d.level];
    lvl.style.color = colors[d.level];
    title.textContent = d.title;
    text.textContent = d.text;
    var frac = d.level / 3;
    fill.style.strokeDashoffset = String(157 * (1 - frac));
    fill.style.stroke = colors[d.level];
    needle.style.transform = "rotate(" + (-90 + 180 * frac * 0.92) + "deg)";
    card.classList.remove("flash"); void card.offsetWidth; card.classList.add("flash");
  }

  buttons.forEach(function (btn, i) {
    btn.addEventListener("click", function () { pick(btn); });
    btn.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") next = buttons[(i + 1) % buttons.length];
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = buttons[(i - 1 + buttons.length) % buttons.length];
      if (next) { e.preventDefault(); next.focus(); pick(next); }
    });
  });
})();
