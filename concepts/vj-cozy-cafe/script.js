// V & J's Cozy Cafe concept: live "is the coffee on?" status, menu tabs, scroll reveal.

// SAMPLE HOURS: only the 5:30 AM opening comes from public listings.
// Closing time (2 PM) and Sunday are placeholders until the owners confirm.
const HOURS = { open: 5 * 60 + 30, close: 14 * 60, days: [1, 2, 3, 4, 5, 6, 0] };

function fmt(mins) {
  const h = Math.floor(mins / 60), m = mins % 60;
  if (h === 0) return m + " min";
  return h + " hr" + (h > 1 ? "s" : "") + (m ? " " + m + " min" : "");
}

function updateStatus() {
  // Use Wisconsin time no matter where the visitor is.
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Chicago" }));
  const mins = now.getHours() * 60 + now.getMinutes();
  const day = now.getDay();
  const dot = document.getElementById("statusDot");
  const main = document.getElementById("statusMain");
  const sub = document.getElementById("statusSub");
  const openToday = HOURS.days.includes(day);

  dot.className = "status-dot";
  if (openToday && mins >= HOURS.open && mins < HOURS.close) {
    dot.classList.add("open");
    main.textContent = "Open now. The coffee's been on for " + fmt(mins - HOURS.open) + ".";
  } else if (openToday && mins < HOURS.open) {
    dot.classList.add("soon");
    main.textContent = "Doors open in " + fmt(HOURS.open - mins) + ". Coffee's on at 5:30 AM.";
  } else {
    dot.classList.add("closed");
    main.textContent = "Closed for the day. See you at 5:30 AM.";
  }
  sub.textContent = "Wisconsin time. Uses sample closing hours. Call to confirm.";

  document.querySelectorAll("#hoursTable tr").forEach(function (tr) {
    tr.classList.toggle("today", Number(tr.dataset.day) === day);
  });
}
updateStatus();
setInterval(updateStatus, 30000);

// Menu tabs, with arrow-key support and a photo that swaps per tab
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const img = document.getElementById("menuImg");
function select(tab) {
  tabs.forEach(function (t) {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(t.getAttribute("aria-controls"));
    panel.hidden = !on;
    if (on) {
      img.classList.add("swap");
      setTimeout(function () {
        img.src = panel.dataset.img;
        img.alt = panel.dataset.alt;
        img.classList.remove("swap");
      }, 250);
    }
  });
}
tabs.forEach(function (t, i) {
  t.addEventListener("click", function () { select(t); });
  t.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      select(next);
    }
  });
});

// Phone menu
const hdr = document.querySelector(".top");
const menuBtn = document.getElementById("menu-btn");
function setMenu(open) {
  hdr.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
}
if (menuBtn) {
  menuBtn.addEventListener("click", function () { setMenu(!hdr.classList.contains("menu-open")); });
  hdr.querySelectorAll(".links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", function (e) { if (!hdr.contains(e.target)) setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth > 860) setMenu(false); });
}

// Fade sections in as they scroll into view
const io = new IntersectionObserver(function (entries) {
  entries.forEach(function (e) {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
