// Coachlight concept: day-by-day specials picker, open/closed badge, scroll reveals.

// What's on each night. Thursday and Friday come from public listings; the rest are placeholders
// for the owner to fill in.
const SPECIALS = {
  0: { name: "Sunday Broasted Chicken", desc: "12-piece chicken to share, plus the game on every TV. (Sunday special is a placeholder for the owner to confirm.)", img: "img/chicken.webp", alt: "Trays of crispy fried chicken" },
  1: { name: "Call for Monday Hours", desc: "Monday hours aren't in the public listings yet. Give the bar a call before you head over.", img: "img/table-lamp.webp", alt: "A small lamp glowing on a dark bar table" },
  2: { name: "Burger Night", desc: "Mushroom & Swiss or the Western, with a cold one. (Tuesday special is a placeholder.)", img: "img/bulbs.webp", alt: "A long bar lit by hanging filament bulbs" },
  3: { name: "Midweek at the Bar", desc: "Pool table, bar games and Wisconsin sports. (Wednesday special is a placeholder.)", img: "img/lamps.webp", alt: "A row of brass lamps glowing along a bar" },
  4: { name: "All-You-Can-Eat Wings", desc: "Thursday is wing night. Regulars say the Jamaican Jerk wings are the ones to get.", img: "img/wings.webp", alt: "A plate of saucy chicken wings" },
  5: { name: "Friday Fish Fry", desc: "Cod, haddock or lake perch, fried golden. The Wisconsin Friday tradition.", img: "img/fish.webp", alt: "Golden fried fish with fries and a lemon wedge" },
  6: { name: "Saturday Night", desc: "Doors open at 11 am. Lunch, the game, and a brandy old fashioned when the lamps come on. (Saturday special is a placeholder.)", img: "img/old-fashioned.webp", alt: "A brandy old fashioned with an orange slice" },
};
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// Open hours from public listings, in minutes after midnight (closing past midnight runs into the next day).
const HOURS = { 0: [660, 1560], 1: null, 2: [780, 1560], 3: [780, 1560], 4: [780, 1560], 5: [780, 1590], 6: [660, 1590] };
const fmt = (m) => { m %= 1440; const h = Math.floor(m / 60), mm = m % 60; return `${h % 12 || 12}${mm ? ":" + String(mm).padStart(2, "0") : ""} ${h < 12 ? "am" : "pm"}`; };

// Time in Shawano (Central time), whatever the visitor's time zone.
function shawanoNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), mins: (+p.hour % 24) * 60 + +p.minute };
}

const now = shawanoNow();
const card = document.getElementById("special");
const buttons = [...document.querySelectorAll(".days button")];

function show(day, animate = true) {
  const s = SPECIALS[day];
  buttons.forEach((b) => b.setAttribute("aria-selected", String(+b.dataset.day === day)));
  const apply = () => {
    document.getElementById("special-tag").textContent = DAY_NAMES[day] + (day === now.day ? " · tonight" : "");
    document.getElementById("special-name").textContent = s.name;
    document.getElementById("special-desc").textContent = s.desc;
    const img = document.getElementById("special-img");
    img.src = s.img; img.alt = s.alt;
    const h = HOURS[day];
    document.getElementById("special-hours").textContent = h ? `Open ${fmt(h[0])} – ${fmt(h[1])}` : "Hours to be confirmed";
    card.classList.remove("swap");
  };
  if (!animate) return apply();
  card.classList.add("swap");
  setTimeout(apply, 260);
}
buttons.forEach((b) => {
  if (+b.dataset.day === now.day) b.classList.add("today");
  b.addEventListener("click", () => show(+b.dataset.day));
});
show(now.day, false);

// Highlight today in the hours table.
document.querySelector(`#hours tr[data-day="${now.day}"]`)?.classList.add("today");

// "Open now" badge. Checks today's hours and last night's hours that run past midnight.
(function openBadge() {
  const el = document.getElementById("open-status");
  const dot = document.querySelector(".hero .dot");
  const today = HOURS[now.day];
  const y = HOURS[(now.day + 6) % 7];
  let open = false, closes;
  if (today && now.mins >= today[0] && now.mins < today[1]) { open = true; closes = today[1]; }
  else if (y && now.mins + 1440 < y[1]) { open = true; closes = y[1]; }
  if (open) el.textContent = `Open now · until ${fmt(closes)}`;
  else { el.textContent = today && now.mins < today[0] ? `Opens today at ${fmt(today[0])}` : "On Lake Drive, by Shawano Lake"; dot.classList.add("closed"); }
})();

// Fade sections in, and light each section's little lamp, as they scroll into view.
const io = "IntersectionObserver" in window && new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("lit"); io.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("lit")));
