// The Rock concept: "This week" board + scroll reveal.
// Every event below is SAMPLE text. The owner would replace it with the real schedule.
(function () {
  var week = [
    { day: "Sunday",    items: [["Noon", "Football on every screen", "Sample: game-day specials"], ["4 pm", "Sunday wind-down", "Sample: placeholder"]] },
    { day: "Monday",    items: [["Open", "Quiet night, cold beer", "Sample: placeholder"]] },
    { day: "Tuesday",   items: [["7 pm", "Pool league", "Sample: placeholder"]] },
    { day: "Wednesday", items: [["7 pm", "Bar bingo", "Sample: placeholder"]] },
    { day: "Thursday",  items: [["8 pm", "Open jam", "Sample: bring your guitar"]] },
    { day: "Friday",    items: [["5 pm", "Happy hour", "Sample: placeholder"], ["9 pm", "Live band", "Sample: band name goes here"]] },
    { day: "Saturday",  items: [["2 pm", "Afternoon on the patio", "Sample: placeholder"], ["9 pm", "Live country", "Sample: band name goes here"]] }
  ];

  var buttons = Array.prototype.slice.call(document.querySelectorAll(".days button"));
  var dayEl = document.getElementById("slate-day");
  var listEl = document.getElementById("slate-list");
  var todayEl = document.getElementById("slate-today");

  // Today's day of week in Wisconsin time, whatever the visitor's clock says.
  var today;
  try {
    var name = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "America/Chicago" }).format(new Date());
    today = week.findIndex(function (d) { return d.day === name; });
  } catch (e) { today = new Date().getDay(); }
  if (today < 0) today = new Date().getDay();

  function show(i, focus) {
    buttons.forEach(function (b, j) {
      b.setAttribute("aria-selected", j === i ? "true" : "false");
      b.tabIndex = j === i ? 0 : -1;
    });
    if (focus) buttons[i].focus();
    dayEl.textContent = week[i].day;
    todayEl.hidden = i !== today;
    listEl.innerHTML = "";
    week[i].items.forEach(function (it) {
      var li = document.createElement("li");
      var t = document.createElement("time"); t.textContent = it[0];
      var div = document.createElement("div");
      var b = document.createElement("b"); b.textContent = it[1];
      var s = document.createElement("small"); s.textContent = it[2];
      div.appendChild(b); div.appendChild(s);
      li.appendChild(t); li.appendChild(div);
      listEl.appendChild(li);
    });
  }

  buttons.forEach(function (b, i) {
    b.addEventListener("click", function () { show(i); });
    b.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowDown" || k === "ArrowRight") { e.preventDefault(); show((i + 1) % 7, true); }
      if (k === "ArrowUp" || k === "ArrowLeft") { e.preventDefault(); show((i + 6) % 7, true); }
    });
  });
  show(today);

  // Fade sections in as they scroll into view.
  var els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.15 });
  els.forEach(function (el) { io.observe(el); });

  // River photo eases out of a slow zoom when it comes into view.
  var water = document.querySelector(".water");
  if (water) {
    var wio = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { water.classList.add("in-view"); wio.disconnect(); }
    }, { threshold: 0.2 });
    wio.observe(water);
  }
})();
