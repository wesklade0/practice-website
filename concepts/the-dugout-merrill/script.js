// The Dugout concept: scoreboard of hours + specials, one column per day.
// SAMPLE DATA: no public hours were found. The owner would replace these.
(function () {
  var days = [
    { key: "SUN", name: "Sunday",    open: "11:00", close: "22:00", special: "Football Sunday: pails of beer + wing baskets" },
    { key: "MON", name: "Monday",    open: "15:00", close: "23:00", special: "Burger night" },
    { key: "TUE", name: "Tuesday",   open: "15:00", close: "23:00", special: "Taco Tuesday" },
    { key: "WED", name: "Wednesday", open: "15:00", close: "23:00", special: "Wing night" },
    { key: "THU", name: "Thursday",  open: "15:00", close: "24:00", special: "Pint night + bar dice" },
    { key: "FRI", name: "Friday",    open: "11:00", close: "26:00", special: "Fish fry, lunch and dinner" },
    { key: "SAT", name: "Saturday",  open: "11:00", close: "26:00", special: "Game day: whatever's on, it's on here" }
  ];

  var grid = document.getElementById("sbGrid");
  if (!grid) return;

  function mins(t) { var p = t.split(":"); return (+p[0]) * 60 + (+p[1]); }
  function fmt(t) {
    var m = mins(t) % 1440, h = Math.floor(m / 60), mm = m % 60;
    var ap = h >= 12 ? "pm" : "am"; h = h % 12 || 12;
    return h + (mm ? ":" + String(mm).padStart(2, "0") : "") + ap;
  }
  function hoursText(d) { return fmt(d.open) + " - " + (mins(d.close) >= 1440 && mins(d.close) % 1440 === 0 ? "midnight" : fmt(d.close)); }

  // Order the board Monday first, like a week reads.
  var order = [1, 2, 3, 4, 5, 6, 0];
  var buttons = [];
  order.forEach(function (i) {
    var d = days[i];
    var b = document.createElement("button");
    b.type = "button";
    b.className = "sb-day";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", d.name);
    b.dataset.i = i;
    b.innerHTML = '<span class="k">' + d.key + '</span><span class="n">' + fmt(d.open).replace(/(am|pm)/, "<small>$1</small>") + "</span>";
    b.addEventListener("click", function () { select(i, true); });
    grid.appendChild(b);
    buttons.push(b);
  });

  var dDay = document.getElementById("dDay"),
      dHours = document.getElementById("dHours"),
      dSpecial = document.getElementById("dSpecial");

  function select(i, user) {
    var d = days[i];
    buttons.forEach(function (b) {
      var on = +b.dataset.i === i;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    [dDay, dHours, dSpecial].forEach(function (el) { el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip"); });
    dDay.textContent = d.name + (i === new Date().getDay() ? " (today)" : "");
    dHours.textContent = hoursText(d);
    dSpecial.textContent = d.special;
  }

  // Open-now check, including after-midnight closing from the night before.
  function openNow() {
    var now = new Date(), t = now.getHours() * 60 + now.getMinutes(), today = now.getDay();
    var d = days[today];
    if (t >= mins(d.open) && t < mins(d.close)) return { open: true, until: d.close };
    var y = days[(today + 6) % 7];
    if (mins(y.close) > 1440 && t < mins(y.close) - 1440) return { open: true, until: y.close };
    return { open: false, next: d.open, today: t < mins(d.open) };
  }

  var st = document.getElementById("sbStatus"), stText = document.getElementById("sbStatusText");
  function status() {
    var s = openNow();
    st.classList.toggle("open", s.open);
    stText.textContent = s.open ? "Open now · till " + fmt(s.until) : (s.today ? "Opens " + fmt(s.next) + " today" : "Closed · see you tomorrow");
  }

  select(new Date().getDay(), false);
  status();
  setInterval(status, 60000);
})();

// Draw the chalk lines once the hero is on screen (CSS handles the motion).
document.documentElement.classList.add("js");
