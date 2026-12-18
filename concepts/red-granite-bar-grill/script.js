// Red Granite Bar & Grill concept: specials board, scroll reveals, count-up numbers.

// 1) Specials board. Opens on today's day. These are SAMPLE specials for the concept;
//    the owner would replace them with the real weekly lineup.
const specials = {
  1: { title: "Burger night", desc: "Sample special: the Red Granite Burger with fries.", price: "Price TBD" },
  2: { title: "Wing Tuesday", desc: "Sample special: wings by the pound, pick your sauce.", price: "Price TBD" },
  3: { title: "Broasted chicken", desc: "Sample special: 3-piece broasted chicken with the salad bar.", price: "Price TBD" },
  4: { title: "Poppers & pints", desc: "Sample special: poblano poppers and a domestic tap.", price: "Price TBD" },
  5: { title: "Friday fish fry", desc: "Sample special: a Wisconsin Friday classic with coleslaw, rye and fries.", price: "Price TBD" },
  6: { title: "Steak & salad bar", desc: "Sample special: a Saturday night plate with the salad bar.", price: "Price TBD" },
  0: { title: "Sunday chicken dinner", desc: "Sample special: broasted chicken, potatoes and the game on.", price: "Price TBD" },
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
  els.word.textContent = d === today ? "tonight" : "on " + dayNames[d];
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
