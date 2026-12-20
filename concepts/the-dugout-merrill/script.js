// The Dugout concept. All content comes from content.json, which the owner edits
// in Pages CMS (app.pagescms.org). Times there are plain, like "11 AM" or "2:30 AM".
document.documentElement.classList.add("js");
fetch("content.json", { cache: "no-cache" })
  .then(function (r) { return r.json(); })
  .then(start)
  .catch(function (e) { console.error("Could not load content.json", e); });

function start(D) {
  // Turn "11 AM" / "2:30 am" / "11:00" into minutes after midnight.
  function toMin(t) {
    var m = String(t || "").trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm|a|p)?/);
    if (!m) return null;
    var h = +m[1] % 12, mm = +(m[2] || 0), ap = m[3];
    if (!ap) h = +m[1];
    else if (ap[0] === "p") h += 12;
    return h * 60 + mm;
  }
  D.hours.forEach(function (d) {
    var o = toMin(d.open), c = toMin(d.close);
    if (d.closed || o == null || c == null) { d.closed = true; return; }
    if (c <= o) c += 1440; // closes after midnight
    d.o = o; d.c = c;
    d.key = d.day.slice(0, 3).toUpperCase();
  });
  D.sauces = D.sauces.map(function (s) { return typeof s === "string" ? s : s.name; });

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- Hours helpers (Merrill is Central time) ---------- */
  function fmt(t) {
    var m = t % 1440, h = Math.floor(m / 60), mm = m % 60;
    if (m === 0) return "midnight";
    var ap = h >= 12 ? " PM" : " AM"; h = h % 12 || 12;
    return h + (mm ? ":" + String(mm).padStart(2, "0") : "") + ap;
  }
  function hoursText(d) { return d.closed ? "Closed" : fmt(d.o) + " to " + fmt(d.c); }

  // Current time in Wisconsin, whatever the visitor's own time zone is.
  function wiNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday);
      return { day: day, t: (+o.hour % 24) * 60 + (+o.minute) };
    } catch (e) {
      var n = new Date(); return { day: n.getDay(), t: n.getHours() * 60 + n.getMinutes() };
    }
  }

  function openState() {
    var n = wiNow(), today = D.hours[n.day], y = D.hours[(n.day + 6) % 7];
    if (!y.closed && y.c > 1440 && n.t < y.c - 1440) return { open: true, until: y.c };
    if (!today.closed && n.t >= today.o && n.t < today.c) return { open: true, until: today.c };
    if (!today.closed && n.t < today.o) return { open: false, msg: "Opens today at " + fmt(today.o) };
    for (var i = 1; i <= 7; i++) {
      var d = D.hours[(n.day + i) % 7];
      if (!d.closed) return { open: false, msg: "Closed now \u00b7 opens " + (i === 1 ? "tomorrow" : d.day) + " at " + fmt(d.o) };
    }
    return { open: false, msg: "Closed" };
  }

  function paintStatus() {
    var s = openState();
    var text = s.open ? "Open now \u00b7 till " + fmt(s.until) : s.msg;
    [["liveBadge", "liveText"], ["sbStatus", "sbStatusText"]].forEach(function (ids) {
      var box = $(ids[0]); if (!box) return;
      box.classList.toggle("open", s.open);
      $(ids[1]).textContent = text;
    });
  }

  /* ---------- Scoreboard ---------- */
  var grid = $("sbGrid"), dayBtns = [];
  if (grid) {
    [1, 2, 3, 4, 5, 6, 0].forEach(function (i) {
      var d = D.hours[i];
      var b = el("button", "sb-day");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", d.day);
      b.dataset.i = i;
      b.appendChild(el("span", "k", d.key));
      b.appendChild(el("span", "n", d.closed ? "OFF" : fmt(d.o).replace(" ", "")));
      b.addEventListener("click", function () { pickDay(i); });
      grid.appendChild(b);
      dayBtns.push(b);
    });
  }
  function pickDay(i) {
    var d = D.hours[i], today = wiNow().day;
    dayBtns.forEach(function (b) {
      var on = +b.dataset.i === i;
      b.classList.toggle("on", on);
      b.classList.toggle("today", +b.dataset.i === today);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    ["dDay", "dHours", "dSpecial"].forEach(function (id) { var e = $(id); e.classList.remove("flip"); void e.offsetWidth; e.classList.add("flip"); });
    $("dDay").textContent = d.day + (i === today ? " (today)" : "");
    $("dHours").textContent = hoursText(d);
    $("dSpecial").textContent = d.special + (d.sample ? " (sample)" : "");
  }
  if (grid) pickDay(wiNow().day);

  /* ---------- Hours table ---------- */
  var ht = $("hoursTable");
  if (ht) {
    var today = wiNow().day;
    [1, 2, 3, 4, 5, 6, 0].forEach(function (i) {
      var d = D.hours[i], tr = el("tr");
      if (i === today) tr.className = "is-today";
      tr.appendChild(el("th", null, d.day));
      tr.appendChild(el("td", null, hoursText(d)));
      ht.appendChild(tr);
    });
  }

  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- Menu tabs ---------- */
  var tabs = $("menuTabs"), panel = $("menuPanel"), tabBtns = [];
  function showMenu(k) {
    var sec = D.menu[k];
    tabBtns.forEach(function (b, j) { b.setAttribute("aria-selected", j === k ? "true" : "false"); b.tabIndex = j === k ? 0 : -1; });
    panel.innerHTML = "";
    if (sec.note) panel.appendChild(el("p", "menu-note", sec.note));
    var ul = el("ul", "menu-list");
    sec.items.forEach(function (it) {
      var li = el("li", "mi" + (it.fav ? " fav" : ""));
      var top = el("div", "mi-top");
      var nm = el("h3", "mi-name", it.name);
      top.appendChild(nm);
      top.appendChild(el("span", "mi-dots"));
      top.appendChild(el("span", "mi-price", it.price || "Ask"));
      li.appendChild(top);
      if (it.fav) li.appendChild(el("span", "mi-fav", "Fan favorite"));
      if (it.desc) li.appendChild(el("p", "mi-desc", it.desc));
      ul.appendChild(li);
    });
    panel.appendChild(ul);
  }
  if (tabs) {
    D.menu.forEach(function (sec, k) {
      var b = el("button", "tab", sec.tab);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.addEventListener("click", function () { showMenu(k); });
      b.addEventListener("keydown", function (e) {
        var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!n) return;
        var t = (k + n + D.menu.length) % D.menu.length; showMenu(t); tabBtns[t].focus();
      });
      tabs.appendChild(b);
      tabBtns.push(b);
    });
    showMenu(0);
  }

  /* ---------- Baseball cards (starting lineup) ---------- */
  var cardsEl = $("cards");
  if (cardsEl) (D.lineup || []).forEach(function (c) {
    var li = el("li"), b = el("button", "bcard");
    b.type = "button"; b.setAttribute("aria-pressed", "false");
    var f = el("span", "bcard-front");
    if (c.photo) { var img = el("img"); img.src = c.photo; img.alt = ""; img.loading = "lazy"; f.appendChild(img); }
    f.appendChild(el("span", "bcard-pos", c.spot));
    f.appendChild(el("span", "bcard-name", c.name));
    var bk = el("span", "bcard-back");
    bk.appendChild(el("span", "bcard-pos", "Stats"));
    bk.appendChild(el("span", "bcard-name", c.name));
    if (c.stats) bk.appendChild(el("span", "bcard-line", c.stats));
    if (c.price) bk.appendChild(el("span", "bcard-price", c.price));
    if (c.note) bk.appendChild(el("span", "bcard-note", c.note));
    b.appendChild(f); b.appendChild(bk); li.appendChild(b); cardsEl.appendChild(li);
  });
  document.querySelectorAll(".bcard").forEach(function (c) {
    c.addEventListener("click", function () {
      var on = c.getAttribute("aria-pressed") !== "true";
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });
  });

  /* ---------- Wing heat meter ---------- */
  var calls = ["Tee-ball", "Tee-ball", "Change-up", "Change-up", "Fastball", "Fastball", "Heater", "Heater", "Chin music", "Chin music", "Grand slam heat"];
  var lines = [
    "Sweet and easy. A walk to first.",
    "Buttery, garlicky, zero sweat.",
    "The classic. Smoky and sticky.",
    "Sweet first, a little kick on the way out.",
    "Now we're playing ball. A real pop of heat.",
    "Creamy, smoky, sneaky warm.",
    "Sweet up front, a sting at the end. Hence the name.",
    "Honey to start, sriracha to finish.",
    "Deep, savory heat that builds every bite.",
    "Old-school buffalo. Get the blue cheese.",
    "Fruit first, then the fire. Order a pitcher."
  ];
  var heat = $("heat"), N = D.sauces.length;
  function pick(arr, i) { return arr[Math.round(i / Math.max(1, N - 1) * (arr.length - 1))]; }
  function paintHeat() {
    var v = +heat.value, i = v - 1, pct = (v - 1) / Math.max(1, N - 1);
    $("sauceCount").textContent = v + " of " + N;
    $("sauceName").textContent = D.sauces[i];
    $("sauceCall").textContent = N === 11 ? calls[i] : pick(calls, i);
    $("sauceLine").textContent = N === 11 ? lines[i] : "";
    heat.style.setProperty("--p", (pct * 100) + "%");
    heat.setAttribute("aria-valuetext", D.sauces[i] + ", " + v + " of " + N);
    $("thermoFill").style.height = (12 + pct * 88) + "%";
    $("flames").dataset.level = pct < .25 ? 1 : pct < .55 ? 2 : pct < .85 ? 3 : 4;
    $("wingCall").textContent = "Call in " + D.sauces[i] + " wings";
  }
  if (heat && N) { heat.max = N; heat.value = Math.min(5, N); heat.addEventListener("input", paintHeat); paintHeat(); }

  /* ---------- Reviews slider ---------- */
  var track = $("rvTrack"), rvTabs = $("rvTabs"), rvBtns = [], cur = 0, n = D.reviews.length;
  function goRv(k) {
    cur = (k + n) % n;
    track.style.transform = "translateX(" + (-100 * cur) + "%)";
    rvBtns.forEach(function (b, j) { b.setAttribute("aria-selected", j === cur ? "true" : "false"); });
    [].forEach.call(track.children, function (li, j) { li.setAttribute("aria-hidden", j === cur ? "false" : "true"); });
    $("rvBar").style.width = ((cur + 1) / n * 100) + "%";
  }
  if (track) {
    D.reviews.forEach(function (r, j) {
      var li = el("li", "rv-slide");
      var q = el("blockquote");
      q.appendChild(el("p", "rv-text", "\u201c" + r.text + "\u201d"));
      q.appendChild(el("footer", "rv-from", r.from));
      li.appendChild(q);
      track.appendChild(li);
      var b = el("button", "rv-tab", String(j + 1));
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", "Review " + (j + 1));
      b.addEventListener("click", function () { goRv(j); });
      rvTabs.appendChild(b);
      rvBtns.push(b);
    });
    $("rvPrev").addEventListener("click", function () { goRv(cur - 1); });
    $("rvNext").addEventListener("click", function () { goRv(cur + 1); });
    var x0 = null;
    track.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) goRv(cur + (dx < 0 ? 1 : -1));
    });
    goRv(0);
  }

  /* ---------- Events ---------- */
  var ev = $("eventsList");
  if (ev) D.events.forEach(function (e) {
    var li = el("li", "ev");
    li.appendChild(el("span", "ev-when", e.when));
    li.appendChild(el("h3", "ev-title", e.title));
    li.appendChild(el("p", "ev-text", e.text + (e.sample ? " (sample)" : "")));
    ev.appendChild(li);
  });

  /* ---------- Owner demo: notice bar ---------- */
  var KEY = "dugout-owner-note";
  function readNote() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function paintNote() {
    var s = readNote(), bar = $("notice");
    if (!s.msg && D.note && D.note.show && D.note.text) s = { msg: D.note.text, on: true };
    if (s.on && s.msg) { $("noticeText").textContent = s.msg; bar.hidden = false; }
    else bar.hidden = true;
  }
  var form = $("ownerForm");
  if (form) {
    var s0 = readNote();
    $("ownerMsg").value = s0.msg || "";
    $("ownerOn").checked = !!s0.on;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var s = { msg: $("ownerMsg").value.trim(), on: $("ownerOn").checked };
      try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (err) {}
      paintNote();
      $("ownerDone").textContent = s.on && s.msg ? "Saved. Scroll up: it's at the top of the site now." : "Saved. The note is hidden.";
    });
    $("ownerClear").addEventListener("click", function () {
      try { localStorage.removeItem(KEY); } catch (err) {}
      $("ownerMsg").value = ""; $("ownerOn").checked = false;
      paintNote();
      $("ownerDone").textContent = "Cleared.";
    });
  }
  paintNote();
}

/* Phone and tablet menu: works even if content.json fails to load */
(function () {
  var hdr = document.getElementById("top"), btn = document.getElementById("menuBtn");
  if (!hdr || !btn) return;
  function setMenu(open) {
    hdr.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
  }
  btn.addEventListener("click", function () { setMenu(!hdr.classList.contains("menu-open")); });
  hdr.querySelectorAll(".nav a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && hdr.classList.contains("menu-open")) { setMenu(false); btn.focus(); } });
  document.addEventListener("click", function (e) { if (!hdr.contains(e.target)) setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth > 980) setMenu(false); });
})();
