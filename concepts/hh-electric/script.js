// H&H Electric concept: live Merrill clock, "what's wrong" helper, scroll reveals.
(function () {
  // ---- Live clock in Wisconsin time ----
  var clock = document.getElementById("clock");
  var msg = document.getElementById("clock-msg");
  function tick() {
    var now = new Date();
    clock.textContent = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", minute: "2-digit" }).format(now);
    var h = parseInt(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", hour12: false }).format(now), 10) % 24;
    if (h >= 22 || h < 5) msg.textContent = "Late? The line is still open.";
    else if (h < 8) msg.textContent = "Early? The line is already open.";
    else msg.textContent = "The line is open.";
  }
  tick();
  setInterval(tick, 15000);

  // ---- What's wrong helper ----
  var CALL = "tel:+17159665169";
  var data = {
    spark: {
      lvl: 5, color: "#ff4d3d", level: "Call right now",
      safety: "If it's safe, shut off that breaker (or the main). Don't touch a hot outlet or cover. If you see flames, call 911 first.",
      say: "I have sparking or a burning smell at an outlet. I shut off the breaker. My address is ..."
    },
    out: {
      lvl: 4, color: "#ff9a1f", level: "Call now",
      safety: "Check if the neighbors are dark too. If they are, it's likely the utility. If it's only you, check the main breaker before you call.",
      say: "My whole house lost power. The neighbors still have power. The main breaker is ..."
    },
    trip: {
      lvl: 3, color: "#ffd400", level: "Call today",
      safety: "Note what was running when it tripped. Unplug space heaters and big loads from that circuit. Don't tape or hold a breaker on.",
      say: "A breaker keeps tripping. It's the circuit for the ... and it trips when ..."
    },
    flicker: {
      lvl: 3, color: "#ffd400", level: "Call today",
      safety: "One lamp flickering is often the bulb. Many lights dimming at once, or when a big appliance starts, can mean a loose connection.",
      say: "Lights flicker in more than one room, mostly when the ... turns on."
    },
    farm: {
      lvl: 4, color: "#ff9a1f", level: "Call now",
      safety: "Livestock water and heat can't wait in a Wisconsin winter. Check the breaker for that building, then call. Keep animals away from any downed wire.",
      say: "My barn (or well pump, or tank heater) has no power. The breaker for it is ..."
    },
    plan: {
      lvl: 1, color: "#48d17a", level: "Schedule a visit",
      safety: "No rush. Have a rough idea of what you want and photos of your panel ready. It makes the estimate faster.",
      say: "I'm planning a project: a new ... at my place on ... I'd like an estimate."
    }
  };
  var chips = document.querySelectorAll(".chip");
  var readout = document.getElementById("readout");
  var bars = readout.querySelectorAll(".meter span");
  var levelEl = document.getElementById("r-level");
  var safetyEl = document.getElementById("r-safety");
  var sayWrap = document.getElementById("r-say-wrap");
  var sayEl = document.getElementById("r-say");
  var callEl = document.getElementById("r-call");
  chips.forEach(function (c) { c.setAttribute("aria-pressed", "false"); });

  function pick(key) {
    var d = data[key];
    chips.forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.key === key ? "true" : "false"); });
    readout.style.setProperty("--c", d.color);
    bars.forEach(function (b, i) { b.classList.toggle("on", i < d.lvl); });
    levelEl.textContent = d.level;
    safetyEl.textContent = d.safety;
    sayEl.textContent = "\u201C" + d.say + "\u201D";
    sayWrap.hidden = false;
    callEl.href = CALL;
    callEl.textContent = d.lvl >= 4 ? "Call now: (715) 966-5169" : "Call (715) 966-5169";
    readout.classList.remove("flash");
    void readout.offsetWidth;
    readout.classList.add("flash");
  }
  chips.forEach(function (c) { c.addEventListener("click", function () { pick(c.dataset.key); }); });

  // ---- Reveal on scroll ----
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  items.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 80 + "ms"; io.observe(el); });
})();
