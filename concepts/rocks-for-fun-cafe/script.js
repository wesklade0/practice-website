// Rocks For Fun Cafe concept: open sign, pasty filter + call-in list, googly eyes.
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Open now? (Central time, closed Tuesdays, 8 AM to 5 PM) ---------- */
  var OPEN = 8, CLOSE = 17, CLOSED_DAY = 2;
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function centralNow() {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var get = function (t) { return (parts.find(function (p) { return p.type === t; }) || {}).value; };
    var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    return { day: day, mins: (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10) };
  }
  function nextOpenDay(from) {
    for (var i = 1; i <= 7; i++) { var d = (from + i) % 7; if (d !== CLOSED_DAY) return i === 1 ? "tomorrow" : DAYS[d]; }
  }
  function updateOpen() {
    var sign = document.querySelector(".open-sign"), text = document.getElementById("open-text");
    if (!sign || !text) return;
    var n = centralNow();
    var openToday = n.day !== CLOSED_DAY;
    sign.classList.remove("is-open", "is-closed");
    if (openToday && n.mins >= OPEN * 60 && n.mins < CLOSE * 60) {
      sign.classList.add("is-open");
      var left = CLOSE * 60 - n.mins;
      text.textContent = left <= 60 ? "Open now, closing at 5 PM. Hurry!" : "Open now until 5 PM";
    } else if (openToday && n.mins < OPEN * 60) {
      sign.classList.add("is-closed");
      text.textContent = "Opens today at 8 AM";
    } else {
      sign.classList.add("is-closed");
      text.textContent = "Closed now. Opens " + nextOpenDay(n.day) + " at 8 AM";
    }
    var row = document.querySelector('#hours tr[data-day="' + n.day + '"]');
    if (row) row.classList.add("today");
  }
  updateOpen();
  setInterval(updateOpen, 60000);

  /* ---------- Phone menu ---------- */
  var header = document.querySelector(".top"), menuBtn = document.getElementById("menu-btn");
  function setMenu(open) {
    header.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
  }
  menuBtn.addEventListener("click", function () { setMenu(!header.classList.contains("menu-open")); });
  header.querySelectorAll(".links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", function (e) { if (!header.contains(e.target)) setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth > 760) setMenu(false); });

  /* ---------- Count-up numbers ---------- */
  function countUp(el) {
    var end = parseInt(el.getAttribute("data-count"), 10), suffix = el.getAttribute("data-suffix") || "";
    if (reduce) { el.textContent = end + suffix; return; }
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 1400, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- Reveal on scroll ---------- */
  var revealTargets = document.querySelectorAll(".sec-head, .pasty, .steps li, .rock-card, .story-text, .story-photo, .timeline li, .review, .visit-card, .hours-card, .menu-photo, .bake-photo");
  if ("IntersectionObserver" in window) {
    revealTargets.forEach(function (el, i) { el.classList.add("reveal"); el.style.transitionDelay = (i % 4) * 70 + "ms"; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    revealTargets.forEach(function (el) { io.observe(el); });
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); countIO.unobserve(e.target); } });
    }, { threshold: 0.6 });
    document.querySelectorAll("[data-count]").forEach(function (el) { countIO.observe(el); });
  }

  /* ---------- Pasty filter ---------- */
  var chips = document.querySelectorAll(".chip");
  var pasties = document.querySelectorAll(".pasty");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.getAttribute("data-filter");
      chips.forEach(function (c) { var on = c === chip; c.classList.toggle("is-on", on); c.setAttribute("aria-pressed", on); });
      pasties.forEach(function (p) {
        var show = f === "all" || p.getAttribute("data-tags").split(" ").indexOf(f) > -1;
        p.classList.toggle("is-hidden", !show);
        if (show) p.classList.add("in");
      });
    });
  });

  /* ---------- Call-in list ---------- */
  var order = {}; // name -> qty
  var list = document.getElementById("order-list"), empty = document.getElementById("order-empty"),
      foot = document.getElementById("order-foot"), totalEl = document.getElementById("order-total"),
      tip = document.getElementById("order-tip");
  function render() {
    var names = Object.keys(order), total = 0;
    list.innerHTML = "";
    names.forEach(function (name) {
      total += order[name];
      var li = document.createElement("li");
      var label = document.createElement("span"); label.textContent = name;
      var q = document.createElement("span"); q.className = "qty";
      var minus = document.createElement("button"); minus.type = "button"; minus.textContent = "\u2212"; minus.setAttribute("aria-label", "One less " + name);
      var n = document.createElement("b"); n.textContent = order[name];
      var plus = document.createElement("button"); plus.type = "button"; plus.textContent = "+"; plus.setAttribute("aria-label", "One more " + name);
      minus.addEventListener("click", function () { order[name]--; if (order[name] <= 0) delete order[name]; render(); });
      plus.addEventListener("click", function () { order[name]++; render(); });
      q.appendChild(minus); q.appendChild(n); q.appendChild(plus);
      li.appendChild(label); li.appendChild(q); list.appendChild(li);
    });
    empty.hidden = names.length > 0;
    foot.hidden = names.length === 0;
    totalEl.textContent = total;
    if (total >= 12) tip.textContent = "That's a freezer full! Bigger bags get the best per-pasty price.";
    else if (total >= 6) tip.textContent = "Nice haul. The price per pasty drops the more you take home.";
    else tip.textContent = "Buy more, save more: the price per pasty drops the more you take home.";
  }
  document.querySelectorAll("button.add").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var name = btn.getAttribute("data-name");
      order[name] = (order[name] || 0) + 1;
      btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
      render();
    });
  });
  var clearBtn = document.getElementById("order-clear");
  if (clearBtn) clearBtn.addEventListener("click", function () { order = {}; render(); });

  /* ---------- Googly eyes follow you ---------- */
  var pupils = Array.prototype.slice.call(document.querySelectorAll(".rock .pupil"));
  var homes = pupils.map(function (p) { return { cx: +p.getAttribute("cx"), cy: +p.getAttribute("cy") }; });
  function lookAt(x, y) {
    pupils.forEach(function (p, i) {
      var svg = p.ownerSVGElement, box = svg.getBoundingClientRect();
      var scale = box.width / svg.viewBox.baseVal.width;
      var ex = box.left + homes[i].cx * scale, ey = box.top + homes[i].cy * scale;
      var dx = x - ex, dy = y - ey, dist = Math.hypot(dx, dy) || 1;
      var reach = Math.min(6, dist / 20);
      p.setAttribute("cx", (homes[i].cx + dx / dist * reach).toFixed(2));
      p.setAttribute("cy", (homes[i].cy + dy / dist * reach).toFixed(2));
    });
  }
  var ticking = false, lastX = 0, lastY = 0;
  window.addEventListener("pointermove", function (e) {
    lastX = e.clientX; lastY = e.clientY;
    if (!ticking) { ticking = true; requestAnimationFrame(function () { lookAt(lastX, lastY); ticking = false; }); }
  }, { passive: true });
  // On phones there is no mouse: let the eyes wander on their own.
  if (!reduce && window.matchMedia("(hover: none)").matches) {
    var t = 0;
    setInterval(function () {
      t += 1;
      lookAt(window.innerWidth * (0.5 + 0.45 * Math.cos(t * 0.9)), window.innerHeight * (0.4 + 0.3 * Math.sin(t * 1.3)));
    }, 1400);
  }
  // Tap a rock: it blinks and jiggles.
  document.querySelectorAll(".rock-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var svg = btn.querySelector(".rock");
      svg.classList.remove("blink", "jiggle"); void svg.getBoundingClientRect();
      svg.classList.add("blink", "jiggle");
    });
  });
  // Random blinks keep the wall feeling alive.
  if (!reduce) {
    setInterval(function () {
      var rocks = document.querySelectorAll(".rock");
      var r = rocks[Math.floor(Math.random() * rocks.length)];
      if (!r) return;
      r.classList.remove("blink"); void r.getBoundingClientRect(); r.classList.add("blink");
    }, 1800);
  }
})();
