// Tavern Front concept: open/closed status, "what's on" day board, scroll reveals.
(function () {
  // ---- Sample hours (placeholders). Opening hour per weekday (0 = Sunday), 24h clock.
  // Everyone closes at 2 AM (2:30 AM after Friday and Saturday, Wisconsin bar time).
  var OPEN_HOUR = { 0: 11, 1: 15, 2: 15, 3: 15, 4: 15, 5: 11, 6: 11 };
  var DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  // Current time in Wittenberg (Central time), whatever the visitor's time zone.
  function wittenbergNow() {
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hour12: false
    }).formatToParts(new Date());
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var dayIdx = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(map.weekday);
    var hour = parseInt(map.hour, 10) % 24;
    return { day: dayIdx, minutes: hour * 60 + parseInt(map.minute, 10) };
  }

  function closeMinutesAfterMidnight(openDay) {
    return (openDay === 5 || openDay === 6) ? 150 : 120; // 2:30 or 2:00 AM
  }

  function fmtHour(h) {
    var suffix = h >= 12 ? "PM" : "AM";
    var x = h % 12 || 12;
    return x + " " + suffix;
  }

  function status() {
    var now = wittenbergNow();
    var yesterday = (now.day + 6) % 7;
    // Still open from last night?
    if (now.minutes < closeMinutesAfterMidnight(yesterday)) {
      return { open: true, text: "Open now, last call around " + (yesterday === 5 || yesterday === 6 ? "2:30" : "2") + " AM" };
    }
    var openAt = OPEN_HOUR[now.day] * 60;
    if (now.minutes >= openAt) {
      return { open: true, text: "Open now, until close" };
    }
    return { open: false, text: "Closed now, opens today at " + fmtHour(OPEN_HOUR[now.day]) };
  }

  var statusEl = document.getElementById("status");
  function paintStatus() {
    if (!statusEl) return;
    var s = status();
    statusEl.classList.toggle("is-open", s.open);
    statusEl.classList.toggle("is-closed", !s.open);
    statusEl.querySelector(".status-text").textContent = s.text + " (sample hours)";
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  // Highlight today's row in the hours table.
  var today = wittenbergNow().day;
  document.querySelectorAll("#hours tr").forEach(function (tr) {
    if (Number(tr.getAttribute("data-day")) === today) tr.classList.add("today");
  });

  // ---- What's on board (placeholder specials for the owner to replace).
  var WEEK = {
    1: { title: "Pool league night", detail: "Rack 'em up. Teams and walk-ins welcome.", extra: "Sample special: $1 off domestic taps" },
    2: { title: "Burger night", detail: "Grill's hot. House burger and a basket of fries.", extra: "Sample special: burger + fries deal" },
    3: { title: "Wing Wednesday", detail: "Wings by the pound, your sauce.", extra: "Sample special: wings by the pound" },
    4: { title: "Thirsty Thursday", detail: "Rail drinks and a few friends.", extra: "Sample special: rail drink pricing" },
    5: { title: "Friday fish fry", detail: "The Wisconsin tradition. Cod or perch, slaw, rye bread.", extra: "Sample special: fish fry from 4 PM" },
    6: { title: "Saturday night out", detail: "Bring the crew. Music on, kitchen open.", extra: "Sample special: bucket of bottles" },
    0: { title: "Game day", detail: "Packers on every TV. Bloody Marys with a beer chaser.", extra: "Sample special: Bloody Mary + chaser" }
  };

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".days button"));
  var board = document.getElementById("board");
  var bDay = document.getElementById("board-day");
  var bTitle = document.getElementById("board-title");
  var bDetail = document.getElementById("board-detail");
  var bExtra = document.getElementById("board-extra");

  function showDay(d, animate) {
    var info = WEEK[d];
    tabs.forEach(function (t) {
      var on = Number(t.getAttribute("data-day")) === d;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      t.classList.toggle("is-today", Number(t.getAttribute("data-day")) === today);
    });
    bDay.textContent = d === today ? "Tonight, " + DAY_NAMES[d] : DAY_NAMES[d];
    bTitle.textContent = info.title;
    bDetail.textContent = info.detail;
    bExtra.textContent = info.extra;
    if (animate) {
      board.classList.remove("flick");
      void board.offsetWidth; // restart the animation
      board.classList.add("flick");
    }
  }

  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { showDay(Number(t.getAttribute("data-day")), true); });
    t.addEventListener("keydown", function (e) {
      var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      var next = tabs[(i + dir + tabs.length) % tabs.length];
      next.focus();
      next.click();
    });
  });
  showDay(today, false);

  // ---- Reveal on scroll.
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    reveals.forEach(function (el) { el.classList.add("pre"); io.observe(el); });
  }
})();
