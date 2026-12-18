// Philthee's concept: open-status badge, tonight highlight, round picker, scroll reveals.
(function () {
  // Current time in Wisconsin (Central Time), whatever the visitor's own time zone.
  function centralNow() {
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hour12: false
    }).formatToParts(new Date());
    var get = function (t) { return (parts.find(function (p) { return p.type === t; }) || {}).value; };
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[get("weekday")], hour: Number(get("hour")) % 24, minute: Number(get("minute")) };
  }

  // Status: public listing says doors open at 4 PM. Closing time is unknown,
  // so this assumes "open from 4 PM until late" (placeholder: 2 AM).
  var OPEN_HOUR = 16;
  var dot = document.getElementById("statusDot");
  var text = document.getElementById("statusText");
  function updateStatus() {
    var now = centralNow();
    var mins = now.hour * 60 + now.minute;
    var open = mins >= OPEN_HOUR * 60 || mins < 2 * 60;
    dot.classList.toggle("open", open);
    if (open) {
      text.textContent = "Open now · come on in";
    } else {
      var left = OPEN_HOUR * 60 - mins;
      var h = Math.floor(left / 60), m = left % 60;
      text.textContent = "Doors open in " + (h ? h + "h " : "") + m + "m";
    }
  }
  updateStatus();
  setInterval(updateStatus, 30000);

  // Highlight tonight's card (after midnight still counts as the night before).
  var cn = centralNow();
  var night = cn.hour < 4 ? (cn.day + 6) % 7 : cn.day;
  var card = document.querySelector('.night[data-day="' + night + '"]');
  if (card) card.classList.add("today");

  // Who's buying the next round?
  var crew = ["Jake", "Becca", "Big Mike"];
  var list = document.getElementById("crew");
  var form = document.getElementById("roundForm");
  var input = document.getElementById("nameInput");
  var screen = document.getElementById("screenName");
  var spinBtn = document.getElementById("spinBtn");

  function render(hit) {
    list.innerHTML = "";
    crew.forEach(function (name, i) {
      var li = document.createElement("li");
      if (i === hit) li.className = "hit";
      li.appendChild(document.createTextNode(name));
      var x = document.createElement("button");
      x.type = "button";
      x.setAttribute("aria-label", "Remove " + name);
      x.textContent = "×";
      x.addEventListener("click", function () { crew.splice(i, 1); render(); });
      li.appendChild(x);
      list.appendChild(li);
    });
  }
  render();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = input.value.trim();
    if (!name || crew.length >= 12) return;
    crew.push(name);
    input.value = "";
    render();
  });

  spinBtn.addEventListener("click", function () {
    if (crew.length < 2) {
      screen.classList.remove("win");
      screen.textContent = "Add 2+ names";
      return;
    }
    spinBtn.disabled = true;
    screen.classList.remove("win");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var pick = Math.floor(Math.random() * crew.length);
    var steps = reduce ? 0 : 18 + pick, i = 0, delay = 50;
    (function tick() {
      if (i >= steps) {
        screen.textContent = crew[pick];
        void screen.offsetWidth;
        screen.classList.add("win");
        render(pick);
        spinBtn.disabled = false;
        spinBtn.textContent = "Run it back";
        return;
      }
      var idx = i % crew.length;
      screen.textContent = crew[idx];
      render(idx);
      i++;
      delay *= 1.1;
      setTimeout(tick, delay);
    })();
  });

  // Phone call bar slides up once the hero buttons scroll away.
  var bar = document.querySelector(".callbar");
  function onScroll() { bar.classList.toggle("show", window.scrollY > window.innerHeight * 0.6); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveal sections as they scroll into view.
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }
})();
