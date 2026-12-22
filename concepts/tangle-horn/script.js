// Tangle Horn concept: scroll reveals, deer-season countdown, "this week" board.
(function () {
  "use strict";

  // ---------- Reveal on scroll ----------
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // ---------- Phone menu ----------
  var hdr = document.getElementById("top-bar");
  var menuBtn = document.getElementById("menu-btn");
  function setMenu(open) {
    hdr.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
  }
  if (hdr && menuBtn) {
    menuBtn.addEventListener("click", function () { setMenu(!hdr.classList.contains("menu-open")); });
    hdr.querySelectorAll(".links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && hdr.classList.contains("menu-open")) { setMenu(false); menuBtn.focus(); }
    });
    document.addEventListener("click", function (e) { if (!hdr.contains(e.target)) setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 900) setMenu(false); });
  }

  // ---------- Time in Wisconsin (Central) ----------
  function centralParts(date) {
    var f = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago", year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", second: "numeric", hour12: false, weekday: "short"
    });
    var p = {};
    f.formatToParts(date).forEach(function (x) { p[x.type] = x.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday];
    return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, min: +p.minute, s: +p.second, wd: wd };
  }

  // ---------- Deer season countdown ----------
  // Wisconsin's 9-day gun deer season opens the Saturday before Thanksgiving
  // (Thanksgiving = 4th Thursday of November). Opener = Thanksgiving minus 5 days.
  function openerDay(year) {
    var nov1 = new Date(Date.UTC(year, 10, 1)).getUTCDay();
    var firstThu = 1 + ((4 - nov1 + 7) % 7);
    var thanksgiving = firstThu + 21;
    return thanksgiving - 5; // day of November
  }
  // "Wall clock" minutes in Central time, as a plain number we can subtract.
  function stamp(y, m, d, h, mi, s) { return Date.UTC(y, m - 1, d, h, mi, s || 0); }

  var el = {
    days: document.getElementById("cd-days"), hours: document.getElementById("cd-hours"),
    mins: document.getElementById("cd-mins"), secs: document.getElementById("cd-secs"),
    date: document.getElementById("cd-date"), title: document.getElementById("season-title"),
    sub: document.getElementById("season-sub")
  };
  var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function tick() {
    var c = centralParts(new Date());
    var now = stamp(c.y, c.m, c.d, c.h, c.min, c.s);
    var year = c.y;
    var open = stamp(year, 11, openerDay(year), 0, 0, 0);
    var close = open + 9 * 86400000; // end of the 9th day
    if (now >= close) { year += 1; open = stamp(year, 11, openerDay(year), 0, 0, 0); close = open + 9 * 86400000; }

    if (now >= open && now < close) {
      var day = Math.floor((now - open) / 86400000) + 1;
      el.title.textContent = "It's deer season. Day " + day + " of 9.";
      el.sub.textContent = "Good luck out there. When the sun goes down, the pizza's hot and the stories get bigger.";
      el.days.textContent = day; el.hours.textContent = "of"; el.mins.textContent = "9"; el.secs.textContent = "🦌";
      el.date.textContent = "Season runs through Sunday, " + months[10] + " " + (openerDay(year) + 8) + ".";
      return;
    }
    var diff = Math.max(0, open - now);
    var d = Math.floor(diff / 86400000);
    var h = Math.floor(diff / 3600000) % 24;
    var m = Math.floor(diff / 60000) % 60;
    var s = Math.floor(diff / 1000) % 60;
    el.days.textContent = d; el.hours.textContent = pad(h); el.mins.textContent = pad(m); el.secs.textContent = pad(s);
    el.date.textContent = "Opening day: Saturday, November " + openerDay(year) + ", " + year + ".";
  }
  // On/off: settings.js sets the default; the footer demo button lets the owner
  // flip it in this browser (saved in localStorage) to see both versions.
  var KEY = "tangle-countdown-demo";
  var cdBox = document.getElementById("countdown");
  var timer = null;
  var defaultTitle = el.title ? el.title.textContent : "";
  var defaultSub = el.sub ? el.sub.textContent : "";
  function countdownOn() {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved === "on") return true;
    if (saved === "off") return false;
    return !!(window.TANGLE_SETTINGS && window.TANGLE_SETTINGS.showDeerCountdown);
  }
  function applyCountdown() {
    if (!el.days) return;
    var on = countdownOn();
    cdBox.hidden = !on; el.date.hidden = !on;
    if (on) {
      el.title.textContent = "Countdown to opening morning";
      tick(); if (!timer) timer = setInterval(tick, 1000);
    } else {
      if (timer) { clearInterval(timer); timer = null; }
      el.title.textContent = defaultTitle; el.sub.textContent = defaultSub;
    }
  }
  applyCountdown();
  var toggle = document.getElementById("cd-toggle");
  if (toggle) toggle.addEventListener("click", function () {
    try { localStorage.setItem(KEY, countdownOn() ? "off" : "on"); } catch (e) {}
    applyCountdown();
    document.getElementById("season").scrollIntoView({ behavior: "smooth" });
  });

  // ---------- This week board ----------
  // Monday sheepshead comes from public reviews. Everything else is a sample for the owners to replace.
  var week = {
    1: { t: "Sheepshead night", x: "Monday evenings the card players take over, usually two tables going. Pull up a chair, learn the game or just heckle.", tag: "" },
    2: { t: "Pool tournament", x: "Sign up at the bar, two tables, bragging rights on the line.", tag: "Sample event" },
    3: { t: "Pizza night", x: "Grab a pie and a pitcher. Call ahead and it'll be ready when you walk in.", tag: "Sample special" },
    4: { t: "Horseshoe league", x: "Out back by the bleachers when the weather's right. Spectators welcome, ringers celebrated.", tag: "Sample event" },
    5: { t: "Friday fish fry", x: "The Wisconsin tradition. Rye bread, coleslaw and a cold one.", tag: "Sample special" },
    6: { t: "Game day", x: "Packers on every screen, specials when they score.", tag: "Sample special" },
    0: { t: "Sunday Funday", x: "Football, Bloody Marys with a beer chaser and a lazy afternoon.", tag: "Sample special" }
  };
  var dayNames = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  var tabs = document.querySelectorAll(".day-tabs button");
  var panel = document.querySelector(".day-panel");
  var today = centralParts(new Date()).wd;

  function show(day, focus) {
    var w = week[day];
    tabs.forEach(function (b) {
      var on = +b.dataset.day === day;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    document.getElementById("day-today").textContent = day === today ? "Tonight · " + dayNames[day] : dayNames[day];
    document.getElementById("day-title").textContent = w.t;
    document.getElementById("day-text").textContent = w.x;
    var tag = document.getElementById("day-tag");
    tag.textContent = w.tag; tag.style.display = w.tag ? "" : "none";
    panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap");
  }
  tabs.forEach(function (b, i) {
    if (+b.dataset.day === today) b.classList.add("is-today");
    b.addEventListener("click", function () { show(+b.dataset.day); });
    b.addEventListener("keydown", function (e) {
      var k = e.key, n = tabs.length, j = i;
      if (k === "ArrowRight") j = (i + 1) % n; else if (k === "ArrowLeft") j = (i - 1 + n) % n; else return;
      e.preventDefault(); show(+tabs[j].dataset.day, true);
    });
  });
  if (panel) show(today);
})();
