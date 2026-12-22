// Krueger's Septic & Sewer concept: scroll reveal + "when is my tank due?" estimator.

// 1) Fade sections in as they scroll into view.
(function () {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  els.forEach((e) => io.observe(e));
})();

// 2) Pump-out estimator.
// Years between pumpings by tank size (gallons) and people in the house.
// Rough figures from the widely used household septic table (Penn State Extension).
const TABLE = {
  750:  [9.1, 4.2, 2.6, 1.8, 1.3, 1.0, 0.8, 0.7],
  1000: [12.4, 5.9, 3.7, 2.6, 2.0, 1.5, 1.2, 1.0],
  1250: [15.6, 7.5, 4.8, 3.4, 2.6, 2.0, 1.7, 1.4],
  1500: [18.9, 9.1, 5.9, 4.2, 3.3, 2.6, 2.2, 1.8],
};
const STATE_MAX = 3; // Wisconsin: inspect (and pump if needed) at least every 3 years.

const $ = (id) => document.getElementById(id);
const people = $("people"), last = $("last");
const now = new Date();
const thisYear = now.getFullYear();

// Fill the "last pumped" list: this year back 10 years, plus "not sure".
for (let y = thisYear; y >= thisYear - 10; y--) {
  const o = document.createElement("option");
  o.value = y; o.textContent = y === thisYear ? `This year (${y})` : String(y);
  if (y === thisYear - 2) o.selected = true;
  last.appendChild(o);
}
const unsure = document.createElement("option");
unsure.value = "unsure"; unsure.textContent = "Can't remember";
last.appendChild(unsure);

const fmtYears = (n) => {
  const r = Math.round(n * 2) / 2;
  return r === 1 ? "1 year" : (r < 1 ? "Every year" : `${r} years`);
};

function update() {
  const p = Number(people.value);
  const tank = Number(document.querySelector('input[name="tank"]:checked').value);
  $("peopleOut").textContent = p === 8 ? "8+" : p;
  people.style.setProperty("--p", ((p - 1) / 7) * 100 + "%");

  const fillYears = TABLE[tank][p - 1];
  const interval = Math.min(fillYears, STATE_MAX);
  $("interval").textContent = interval < 1 ? "Yearly" : fmtYears(interval);

  let fill, due;
  if (last.value === "unsure") {
    fill = 100; due = null;
  } else {
    // Assume it was pumped mid-year.
    const pumped = new Date(Number(last.value), 6, 1);
    const yearsSince = Math.max(0, (now - pumped) / (365.25 * 864e5));
    fill = Math.round((yearsSince / fillYears) * 100);
    due = new Date(pumped.getTime() + interval * 365.25 * 864e5);
  }

  const shown = Math.min(fill, 100);
  $("fillPct").textContent = fill > 100 ? "100+" : shown;

  const status = $("status");
  status.className = "r-status";
  if (due === null) {
    $("dueDate").textContent = "Now";
    status.textContent = "If nobody remembers, it's time for a look. We'll tell you where it stands.";
    status.classList.add("over");
  } else if (due <= now) {
    $("dueDate").textContent = "Now";
    status.textContent = "Overdue. Give us a call before it backs up.";
    status.classList.add("over");
  } else {
    const mo = due.toLocaleString("en-US", { month: "short" });
    $("dueDate").textContent = `${mo} ${due.getFullYear()}`;
    const monthsLeft = (due - now) / (30.4 * 864e5);
    if (monthsLeft < 9) { status.textContent = "Coming up soon. Good time to get on the schedule."; status.classList.add("warn"); }
    else status.textContent = "You're in good shape for now.";
  }

  // Draw the tank: sludge settles on the bottom, scum floats on top.
  const H = 130, top = 40;
  const sludgeH = Math.min(shown / 100, 1) * H * 0.62;
  const scumH = Math.min(shown / 100, 1) * H * 0.22;
  const s = $("sludge");
  s.setAttribute("y", top + H - sludgeH);
  s.setAttribute("height", sludgeH);
  $("scum").setAttribute("height", scumH);
}

people.addEventListener("input", update);
last.addEventListener("change", update);
document.querySelectorAll('input[name="tank"]').forEach((r) => r.addEventListener("change", update));
update();

// 3) Phone menu: opens the section links, closes on tap, Escape, outside tap or resize.
(function () {
  const nav = document.querySelector(".nav");
  const btn = document.getElementById("menu-btn");
  if (!nav || !btn) return;
  const setMenu = (open) => {
    nav.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
  };
  btn.addEventListener("click", () => setMenu(!nav.classList.contains("menu-open")));
  nav.querySelectorAll(".nav-links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", (e) => { if (!nav.contains(e.target)) setMenu(false); });
  window.addEventListener("resize", () => { if (window.innerWidth > 720) setMenu(false); });
})();
