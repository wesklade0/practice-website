// Tavern Front concept: door sign, WTF flipper, today's hours, scroll reveals.
(function () {
  // Hours in Wisconsin time. Minutes after midnight; a close past 24*60 runs into the next morning.
  // From public listings, the owners should confirm. day: 0 = Sunday.
  var HOURS = {
    0: [11 * 60, 24 * 60],        // Sun 11 AM - midnight
    1: null,                      // Mon closed
    2: null,                      // Tue closed
    3: [15 * 60, 24 * 60],        // Wed 3 PM - midnight
    4: [15 * 60, 24 * 60],        // Thu 3 PM - midnight
    5: [11 * 60, 26 * 60 + 30],   // Fri 11 AM - 2:30 AM
    6: [11 * 60, 26 * 60 + 30]    // Sat 11 AM - 2:30 AM
  };
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  function wisconsinNow() {
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hour12: false
    }).formatToParts(new Date());
    var get = function (t) { return (parts.find(function (p) { return p.type === t; }) || {}).value; };
    var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    var h = parseInt(get("hour"), 10) % 24;
    return { day: day, min: h * 60 + parseInt(get("minute"), 10) };
  }

  function fmt(min) {
    min = min % (24 * 60);
    if (min === 0) return "midnight";
    var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return h + (m ? ":" + String(m).padStart(2, "0") : "") + " " + ap;
  }

  function status() {
    var now = wisconsinNow();
    var today = HOURS[now.day];
    var y = HOURS[(now.day + 6) % 7];
    // Still open from last night?
    if (y && y[1] > 24 * 60 && now.min < y[1] - 24 * 60) {
      return { open: true, text: "Open now, last call around " + fmt(y[1]) };
    }
    if (today && now.min >= today[0] && now.min < today[1]) {
      return { open: true, text: "Open now until " + fmt(today[1]) };
    }
    if (today && now.min < today[0]) {
      return { open: false, text: "Closed right now. Doors open at " + fmt(today[0]) + " today" };
    }
    for (var i = 1; i <= 7; i++) {
      var d = (now.day + i) % 7;
      if (HOURS[d]) {
        return { open: false, text: "Closed right now. Back " + (i === 1 ? "tomorrow" : DAYS[d]) + " at " + fmt(HOURS[d][0]) };
      }
    }
    return { open: false, text: "Call for hours" };
  }

  var sign = document.getElementById("door-sign");
  var statusEl = document.getElementById("status");
  var statusText = document.getElementById("status-text");
  var realOpen = true;

  function paint() {
    var s = status();
    realOpen = s.open;
    statusEl.classList.toggle("open", s.open);
    statusEl.classList.toggle("closed", !s.open);
    statusText.textContent = s.text;
    sign.classList.toggle("is-closed", !s.open);
    sign.setAttribute("aria-label", s.open ? "Door sign: we're open. Tap to flip." : "Door sign: we're closed. Tap to flip.");
  }
  paint();
  setInterval(paint, 60 * 1000);

  // Tap the sign to flip it for fun; it flips back to the truth after a few seconds.
  var backTimer;
  sign.addEventListener("click", function () {
    sign.classList.toggle("is-closed");
    clearTimeout(backTimer);
    backTimer = setTimeout(function () { sign.classList.toggle("is-closed", !realOpen); }, 2500);
  });

  // Highlight today's row in the hours card
  var todayRow = document.querySelector('#hours-table tr[data-day="' + wisconsinNow().day + '"]');
  if (todayRow) todayRow.classList.add("today");

  // WTF flipper
  var answers = [
    "Wittenberg Tavern Front",
    "Wings, Tenders, Fries",
    "Where's The Fish fry? (Friday.)",
    "Way Too Full",
    "Welcome To Friday",
    "Wait, That's Fantastic broasted chicken",
    "Want Two Fries?",
    "We're Totally Friendly",
    "Wittenberg Tavern Front. Obviously."
  ];
  var i = 0;
  var ans = document.getElementById("wtf-answer");
  var tiles = document.getElementById("wtf-letters");
  document.getElementById("wtf-btn").addEventListener("click", function () {
    i = (i + 1) % answers.length;
    tiles.classList.remove("flipping");
    void tiles.offsetWidth;
    tiles.classList.add("flipping");
    ans.classList.remove("flip");
    void ans.offsetWidth;
    ans.textContent = answers[i];
    ans.classList.add("flip");
  });

  // Rating counts up when the page loads
  var num = document.querySelector(".rating-num");
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (num && !calm) {
    var target = 4.6, t0 = null;
    num.textContent = "0.0";
    setTimeout(function () {
      requestAnimationFrame(function step(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / 1200, 1), e = 1 - Math.pow(1 - p, 3);
        num.textContent = (target * e).toFixed(1);
        if (p < 1) requestAnimationFrame(step);
      });
    }, 1100);
  }

  // Stagger groups so they come in one after another
  function stagger(sel, step) {
    document.querySelectorAll(sel).forEach(function (el, n) { el.style.transitionDelay = (n * step) + "ms"; });
  }
  stagger(".flyers .flyer", 120);
  stagger(".quotes .quote", 140);
  stagger(".chalk-list li", 110);

  // Scroll reveals
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var el = e.target;
          el.classList.add("in"); io.unobserve(el);
          setTimeout(function () { el.style.transitionDelay = ""; }, 1800);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }
})();
