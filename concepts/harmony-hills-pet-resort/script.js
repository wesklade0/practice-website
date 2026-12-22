// Harmony Hills concept: packing checklist, hill parallax, scroll reveal.

// 1. "What to bring" checklist. Ticks are saved in this browser (localStorage).
var LISTS = {
  dog: [
    ["Food for every day of the stay", "Pre-portioned bags make mealtime easy and keep tummies happy."],
    ["Medications with written directions", "In the original bottle, with dose and time."],
    ["Current vaccination records", "Rabies, distemper and bordetella (placeholder: confirm required shots)."],
    ["Collar or harness with ID tags", "Plus the leash you will take home."],
    ["A familiar bed or blanket", "Something that smells like home helps them settle in."],
    ["A favorite toy or chew", "Label it with your pet's name."],
    ["Your phone number while away", "And a backup contact and your vet's name."]
  ],
  cat: [
    ["Food for every day of the stay", "Plus any treats they can't live without."],
    ["Medications with written directions", "In the original bottle, with dose and time."],
    ["Current vaccination records", "Rabies and FVRCP (placeholder: confirm required shots)."],
    ["A secure carrier", "Labeled with your cat's name."],
    ["A blanket or bed from home", "A familiar scent goes a long way for cats."],
    ["Your phone number while away", "And a backup contact and your vet's name."]
  ]
};
var KEY = "hh-packing-v1";
var saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { saved = {}; }
var pet = "dog";
var listEl = document.getElementById("checklist");
var fill = document.getElementById("meter-fill");
var label = document.getElementById("meter-label");

function save() { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} }

function render() {
  var items = LISTS[pet];
  var ticks = saved[pet] || [];
  listEl.innerHTML = "";
  items.forEach(function (item, i) {
    var li = document.createElement("li");
    var lab = document.createElement("label");
    var box = document.createElement("input");
    box.type = "checkbox";
    box.checked = ticks.indexOf(i) > -1;
    var text = document.createElement("span");
    text.innerHTML = "<strong></strong><small></small>";
    text.firstChild.textContent = item[0];
    text.lastChild.textContent = item[1];
    lab.appendChild(box);
    lab.appendChild(text);
    lab.classList.toggle("is-checked", box.checked);
    box.addEventListener("change", function () {
      var t = saved[pet] || [];
      if (box.checked) { if (t.indexOf(i) < 0) t.push(i); } else { t = t.filter(function (n) { return n !== i; }); }
      saved[pet] = t;
      lab.classList.toggle("is-checked", box.checked);
      save();
      update();
    });
    li.appendChild(lab);
    listEl.appendChild(li);
  });
  update();
}

function update() {
  var total = LISTS[pet].length;
  var done = (saved[pet] || []).length;
  fill.style.width = (done / total * 100) + "%";
  label.textContent = done === total ? "All packed! See you at check-in." : done + " of " + total + " packed";
  label.classList.toggle("done", done === total);
}

document.querySelectorAll(".pet-switch button").forEach(function (btn) {
  btn.addEventListener("click", function () {
    pet = btn.getAttribute("data-pet");
    document.querySelectorAll(".pet-switch button").forEach(function (b) {
      b.setAttribute("aria-selected", b === btn ? "true" : "false");
    });
    render();
  });
});
document.getElementById("reset").addEventListener("click", function () {
  saved[pet] = [];
  save();
  render();
});
render();

// 2. Hills drift at slightly different speeds as you scroll.
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var layers = document.querySelectorAll(".hills [data-depth]");
if (!reduce && layers.length) {
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = Math.min(window.scrollY, 900);
      layers.forEach(function (l) {
        l.style.transform = "translateY(" + (y * parseFloat(l.getAttribute("data-depth"))) + "px)";
      });
      ticking = false;
    });
  }, { passive: true });
}

// 3. Fade sections in as they scroll into view.
var items = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduce) {
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  items.forEach(function (el) { io.observe(el); });
} else {
  items.forEach(function (el) { el.classList.add("in"); });
}

// 4. Phone menu.
var hdr = document.querySelector(".top");
var menuBtn = document.getElementById("menu-btn");
function setMenu(open) {
  hdr.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
}
menuBtn.addEventListener("click", function () { setMenu(!hdr.classList.contains("menu-open")); });
hdr.querySelectorAll(".links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
document.addEventListener("click", function (e) { if (!hdr.contains(e.target)) setMenu(false); });
window.addEventListener("resize", function () { if (window.innerWidth > 900) setMenu(false); });

// 5. "Open for drop-off now?" line and the holiday card, both driven by hours.js (Wisconsin time).
function wisconsinNow() {
  var p = {};
  new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
  return { date: p.year + "-" + p.month + "-" + p.day, hour: Number(p.hour) + Number(p.minute) / 60 };
}
function windowsFor(date) {
  if (HOURS.special[date]) return HOURS.special[date];
  return HOURS.week[new Date(date + "T12:00:00Z").getUTCDay()];
}
function addDays(date, n) {
  var d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function clock(h) { return (h % 12 || 12) + (h < 12 ? " AM" : " PM"); }
function showStatus() {
  var now = wisconsinNow();
  var text = "";
  var open = false;
  windowsFor(now.date).forEach(function (w) {
    if (text) return;
    if (now.hour >= w[0] && now.hour < w[1]) { open = true; text = "Open for drop-off and pickup until " + clock(w[1]); }
    else if (now.hour < w[0]) text = "Next drop-off and pickup: today at " + clock(w[0]);
  });
  for (var i = 1; !text && i < 8; i++) {
    var day = addDays(now.date, i);
    var next = windowsFor(day)[0];
    if (next) {
      var name = i === 1 ? "tomorrow" : new Date(day + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
      text = "Next drop-off and pickup: " + name + " at " + clock(next[0]);
    }
  }
  document.getElementById("status-text").textContent = text;
  document.getElementById("status").classList.toggle("is-open", open);

  var h = HOURS.holiday;
  var show = now.date >= h.showFrom && now.date <= h.showUntil;
  document.getElementById("holiday").hidden = !show;
}
document.getElementById("holiday-title").textContent = HOURS.holiday.title;
document.getElementById("holiday-note").textContent = HOURS.holiday.note;
HOURS.holiday.rows.forEach(function (row) {
  var li = document.createElement("li");
  li.innerHTML = "<span></span><strong></strong>";
  li.firstChild.textContent = row[0];
  li.lastChild.textContent = row[1];
  document.getElementById("holiday-list").appendChild(li);
});
showStatus();
setInterval(showStatus, 60000);
