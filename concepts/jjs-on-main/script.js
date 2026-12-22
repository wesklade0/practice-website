// JJ's on Main concept: small, dependency-free interactions.

// 1) Reveal sections as they scroll into view
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// 2) Open-now badge + highlight today's hours (uses Wisconsin time).
//    Hours from public listings: [open, close] in 24h. Monday not listed, so treated as closed.
const HOURS = { 0: [11, 20], 1: null, 2: [11, 21], 3: [11, 21], 4: [11, 21], 5: [11, 22], 6: [11, 22] };
(function openNow() {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Chicago" }));
  const day = now.getDay();
  const hr = now.getHours() + now.getMinutes() / 60;
  const row = document.querySelector(`#hours tr[data-day="${day}"]`);
  if (row) row.classList.add("today");
  const today = HOURS[day];
  const dot = document.querySelector("#open-badge .dot");
  const text = document.getElementById("open-text");
  const fmt = (h) => (h > 12 ? h - 12 : h) + (h >= 12 ? " PM" : " AM");
  if (today && hr >= today[0] && hr < today[1]) {
    dot.classList.add("open");
    text.textContent = `Open now until ${fmt(today[1])}`;
  } else {
    dot.classList.add("closed");
    // find the next opening day
    for (let i = 0; i < 7; i++) {
      const d = (day + i) % 7;
      const h = HOURS[d];
      if (!h) continue;
      if (i === 0 && hr >= h[0]) continue;
      const name = i === 0 ? "today" : i === 1 ? "tomorrow" : ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][d];
      text.textContent = `Closed now, opens ${name} at ${fmt(h[0])}`;
      break;
    }
  }
})();

// 3) Menu tabs
const tabs = document.querySelectorAll('.tabs [role="tab"]');
tabs.forEach((tab) => tab.addEventListener("click", () => {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
}));

// Phone menu
const hdr = document.querySelector(".top");
const menuBtn = document.getElementById("menu-btn");
function setMenu(open) {
  hdr.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
}
menuBtn.addEventListener("click", () => setMenu(!hdr.classList.contains("menu-open")));
hdr.querySelectorAll(".links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
document.addEventListener("click", (e) => { if (!hdr.contains(e.target)) setMenu(false); });
window.addEventListener("resize", () => { if (window.innerWidth > 860) setMenu(false); });

// 4) Catering pan planner: rough amounts per guest (sample math, owner would tune it)
const FOOD = {
  chicken:  { label: "Broasted chicken", per: 2,    unit: "pieces" },
  pork:     { label: "Pulled pork",      per: 0.33, unit: "lb" },
  potatoes: { label: "Mashed potatoes",  per: 1/25, unit: "half pans", ceil: true },
  pasta:    { label: "Pasta salad",      per: 1/30, unit: "half pans", ceil: true },
  beans:    { label: "Green beans",      per: 1/30, unit: "half pans", ceil: true },
  rolls:    { label: "Rolls & butter",   per: 1.5,  unit: "rolls" },
};
const slider = document.getElementById("guests");
const out = document.getElementById("guest-out");
const list = document.getElementById("estimate");
function plan() {
  const g = +slider.value;
  out.textContent = g;
  const picked = [...document.querySelectorAll(".picks input:checked")].map((i) => i.value);
  list.innerHTML = picked.length ? "" : "<li>Pick something for the table</li>";
  picked.forEach((k) => {
    const f = FOOD[k];
    const n = f.ceil ? Math.max(1, Math.ceil(g * f.per)) : Math.ceil(g * f.per);
    const li = document.createElement("li");
    li.innerHTML = `<span>${f.label}</span><b>${n} ${f.unit}</b>`;
    list.appendChild(li);
  });
}
slider.addEventListener("input", plan);
document.querySelectorAll(".picks input").forEach((i) => i.addEventListener("change", plan));
plan();

// 5) Request form: demo only, shows a friendly summary instead of sending
const form = document.getElementById("request");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const name = (d.get("name") || "").toString().split(" ")[0];
  const date = d.get("date") ? new Date(d.get("date") + "T12:00").toLocaleDateString("en-US", { month: "long", day: "numeric" }) : "your date";
  document.getElementById("thanks-text").textContent =
    `${name}, on the real site this would send JJ's your ${d.get("type").toLowerCase()} request for ${slider.value} guests on ${date}. In a hurry? Give them a call.`;
  form.hidden = true;
  document.getElementById("thanks").hidden = false;
});

// 6) Default the event date picker to no earlier than today
const dateInput = form.querySelector('input[type="date"]');
dateInput.min = new Date().toISOString().slice(0, 10);
