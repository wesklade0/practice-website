// Pike Lake Resort concept: small touches only. Works without any library.

// Header gets a shadow once you scroll
const bar = document.getElementById("top-bar");
addEventListener("scroll", () => bar.classList.toggle("scrolled", scrollY > 20), { passive: true });

// Phone and tablet menu
const menuBtn = document.getElementById("menu-btn");
function setMenu(open) {
  bar.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
}
menuBtn.addEventListener("click", () => setMenu(!bar.classList.contains("menu-open")));
bar.querySelectorAll(".links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
document.addEventListener("click", (e) => { if (!bar.contains(e.target)) setMenu(false); });
addEventListener("resize", () => { if (innerWidth > 900) setMenu(false); });

// Fade sections in as they scroll into view
const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, { threshold: 0.15 }) : null;
document.querySelectorAll(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

// ---- Plan your stay: builds a short note to read off when you call ----
const arrive = document.getElementById("arrive");
const nightsOut = document.getElementById("nights");
const guestsOut = document.getElementById("guests");
const summary = document.getElementById("summary");
let nights = 2, guests = 4;

// Default arrival: the next Friday
const d = new Date();
d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7));
arrive.value = d.toISOString().slice(0, 10);

const fmt = (date) => date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

function render() {
  nightsOut.textContent = nights;
  guestsOut.textContent = guests;
  const start = arrive.value ? new Date(arrive.value + "T12:00:00") : null;
  const extras = [...document.querySelectorAll(".chips input:checked")].map((c) => c.value);
  let when = "Pick an arrival date";
  if (start && !isNaN(start)) {
    const end = new Date(start); end.setDate(end.getDate() + nights);
    when = `${fmt(start)} to ${fmt(end)}`;
  }
  const stay = nights >= 7 ? "a weeklong stay" : nights >= 2 ? "a weekend-style stay" : "one night";
  summary.innerHTML =
    `<span class="script">Your call, ready to go</span>` +
    `<strong>${when}</strong>, ${nights} night${nights > 1 ? "s" : ""} (${stay}) for ${guests} guest${guests > 1 ? "s" : ""}.` +
    (extras.length ? ` Ask about ${extras.join(", ").replace(/, ([^,]*)$/, " and $1")}.` : "");
}

document.querySelectorAll("[data-step]").forEach((b) => b.addEventListener("click", () => {
  nights = Math.min(14, Math.max(1, nights + Number(b.dataset.step))); render();
}));
document.querySelectorAll("[data-gstep]").forEach((b) => b.addEventListener("click", () => {
  guests = Math.min(16, Math.max(1, guests + Number(b.dataset.gstep))); render();
}));
arrive.addEventListener("change", render);
document.querySelectorAll(".chips input").forEach((c) => c.addEventListener("change", render));
document.getElementById("planner").addEventListener("submit", (e) => e.preventDefault());
render();

// ---- Seasons switcher ----
const seasons = {
  summer: {
    img: "img/cheers.webp", alt: "Two friends clinking beer bottles at sunset",
    title: "Long days on the water",
    items: ["Swim off the dock and take a loaner boat out", "Fish the largest lake in Marathon County", "Cold drinks at the bar as the sun goes down"],
  },
  fall: {
    img: "img/cabin.webp", alt: "A small cabin among pine trees at sunset",
    title: "Quiet weekends, warm cabins",
    items: ["Cooler nights and a quieter lake", "Steak and a cold one at the grill after a day outside", "Color along the shoreline and back roads"],
  },
  winter: {
    img: "img/winter.webp", alt: "A cabin with lit windows beside a snowy lake and pines",
    title: "Sleds, skis and a warm bar",
    items: ["Ride right in: the resort sits on a major snowmobile trail", "Granite Peak ski hill is about 18 miles away", "A cabin to warm up in and supper when you get back"],
  },
};
const img = document.getElementById("season-img");
const title = document.getElementById("season-title");
const list = document.getElementById("season-list");
const tabs = document.querySelectorAll(".season-tabs button");

tabs.forEach((t) => t.addEventListener("click", () => {
  const s = seasons[t.dataset.season];
  tabs.forEach((x) => x.setAttribute("aria-selected", String(x === t)));
  img.classList.add("swap");
  setTimeout(() => {
    img.src = s.img; img.alt = s.alt;
    img.onload = () => img.classList.remove("swap");
    if (img.complete) img.classList.remove("swap");
  }, 200);
  title.textContent = s.title;
  list.innerHTML = s.items.map((i) => `<li>${i}</li>`).join("");
  title.parentElement.classList.remove("fade-in"); void title.parentElement.offsetWidth; title.parentElement.classList.add("fade-in");
}));
// Preload the other season photos so switching is instant
["img/cabin.webp", "img/winter.webp"].forEach((src) => { const i = new Image(); i.src = src; });
