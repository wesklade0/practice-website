// Red Granite Bar & Grill concept: specials board, scroll reveals, count-up numbers.

// 1) Specials board. Opens on today's day. From the bar's public Facebook posts,
//    December 2026. Edit the text here when the lineup changes.
const specials = {
  1: { title: "$5 burger & fries", desc: "Local Burger Monday: beef from Granite Ridge Farm, Schroeder Bros potatoes, buns from County Market.", price: "$5" },
  2: { title: "Broasted chicken buckets", desc: "8 to 28 pieces, served 11 AM to 9 PM.", price: "8 piece $17 / 28 piece $50" },
  3: { title: "Panini, soup & salad bar", desc: "Chicken Parm, Italian Club, The Frisco, Turkey Bacon or Wagyu Philly. Runs all week.", price: "$14" },
  4: { title: "The Italian", desc: "Thin sliced Italian beef dipped in gravy, smoked gouda and giardiniera. Runs all week.", price: "$15" },
  5: { title: "Friday fish fry", desc: "Haddock, walleye, blue gill, perch, halibut, shrimp and fish tacos, 11 AM to 9 PM. Potato, slaw and rye included.", price: "From $10" },
  6: { title: "Slow roasted prime rib", desc: "4 to 9 PM, with soup and salad bar, potato and garlic bread. Breakfast 8 to 11 AM.", price: "Queen $28 / King $30" },
  0: { title: "Breakfast, then chicken", desc: "Breakfast 8 to 11 AM, then broasted chicken dinners and buckets until 9 PM.", price: "Buckets from $17" },
};
const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const today = new Date().getDay();

const tabs = document.querySelectorAll(".day-tabs button");
const chalk = document.querySelector(".chalk");
const els = {
  day: document.getElementById("chalkDay"),
  title: document.getElementById("chalkTitle"),
  desc: document.getElementById("chalkDesc"),
  price: document.getElementById("chalkPrice"),
  flag: document.getElementById("todayFlag"),
  word: document.getElementById("dayWord"),
};

function showDay(d, animate) {
  const s = specials[d];
  tabs.forEach((t) => {
    const on = Number(t.dataset.day) === d;
    t.setAttribute("aria-selected", on ? "true" : "false");
    t.tabIndex = on ? 0 : -1;
  });
  els.day.textContent = dayNames[d];
  els.title.textContent = s.title;
  els.desc.textContent = s.desc;
  els.price.textContent = s.price;
  els.flag.hidden = d !== today;
  els.word.textContent = d === today ? "today" : "on " + dayNames[d];
  if (animate) {
    chalk.classList.remove("swap");
    void chalk.offsetWidth; // restart the animation
    chalk.classList.add("swap");
  }
}

tabs.forEach((t, i) => {
  if (Number(t.dataset.day) === today) t.classList.add("is-today");
  t.addEventListener("click", () => showDay(Number(t.dataset.day), true));
  t.addEventListener("keydown", (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    next.focus();
    next.click();
  });
});
showDay(today, false);

// 2) Fade things in as they scroll into view.
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("in"));
}

// 3) Count the review numbers up when the strip comes into view.
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const counters = document.querySelectorAll("[data-count]");
if (!reduce && "IntersectionObserver" in window) {
  const co = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const end = parseFloat(el.dataset.count);
      const decimals = el.dataset.count.includes(".") ? 1 : 0;
      const start = performance.now();
      const run = (now) => {
        const p = Math.min((now - start) / 1200, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (end * eased).toFixed(decimals);
        if (p < 1) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
      co.unobserve(el);
    });
  }, { threshold: 0.6 });
  counters.forEach((el) => co.observe(el));
}

// 4) Phone menu: opens from the header button, closes on tap, Escape or outside click.
const header = document.getElementById("top");
const menuBtn = document.getElementById("menu-btn");
function setMenu(open) {
  header.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
}
menuBtn.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
header.querySelectorAll("nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
document.addEventListener("click", (e) => { if (!header.contains(e.target)) setMenu(false); });
window.addEventListener("resize", () => { if (window.innerWidth > 760) setMenu(false); });
