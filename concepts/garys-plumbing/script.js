// Gary's Plumbing concept: quick-help picker, scroll reveals, sticky header shadow, quote form.

// 1) Quick help: what to do while you wait. General, safe tips only.
const ISSUES = {
  leak: {
    urgency: "Call now", level: "hot", title: "Water is leaking",
    steps: [
      "Shut off the water. Look for the small valve under the sink or behind the toilet. For a big leak, use the main shutoff where the water line comes into the basement.",
      "If water is near outlets or cords, keep clear and switch off that circuit at the breaker.",
      "Put down towels and a bucket, and snap a photo of where it's coming from to show Gary.",
    ],
  },
  frozen: {
    urgency: "Call today", level: "hot", title: "A pipe froze",
    steps: [
      "Open the faucet that pipe feeds, so water can flow as it thaws.",
      "Warm the pipe gently with a hair dryer or space heater. Never use an open flame.",
      "If you see a split or bulge, shut off the main water before it thaws and call Gary.",
    ],
  },
  clog: {
    urgency: "Can usually wait", level: "calm", title: "A drain is clogged",
    steps: [
      "Stop running water into it so it doesn't overflow.",
      "Try a plunger for a minute or two. Skip the chemical drain cleaners: they're hard on pipes.",
      "If several drains back up at once, it's likely the main line. Call Gary.",
    ],
  },
  hot: {
    urgency: "Call today", level: "warm", title: "No hot water",
    steps: [
      "Gas heater: check whether the pilot light is out. Follow the relight steps on the tank label.",
      "Electric heater: check the breaker for the water heater.",
      "Water around the base of the tank? Turn off its power or gas and the cold water valve on top.",
    ],
  },
  sump: {
    urgency: "Call now", level: "hot", title: "Water in the basement",
    steps: [
      "Stay out of standing water if anything electrical is near it.",
      "Check that the sump pump is plugged in and the float isn't stuck.",
      "Move valuables up off the floor, then call Gary about the pump or backup.",
    ],
  },
};

const card = document.getElementById("triage-card");
const tabs = document.querySelectorAll(".triage-picks button");
function showIssue(key) {
  const d = ISSUES[key];
  document.getElementById("t-urgency").textContent = d.urgency;
  document.getElementById("t-title").textContent = d.title;
  document.getElementById("t-steps").innerHTML = d.steps.map((s) => `<li>${s}</li>`).join("");
  card.dataset.level = d.level;
  card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap");
  tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.issue === key)));
}
tabs.forEach((t) => t.addEventListener("click", () => showIssue(t.dataset.issue)));
showIssue("leak");

// 2) Reveal sections as they scroll into view.
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 70}ms`;
  io.observe(el);
});

// 3) Header gets a shadow once you scroll.
const header = document.querySelector(".top");
addEventListener("scroll", () => header.classList.toggle("scrolled", scrollY > 10), { passive: true });

// 4) Phone menu: opens under the header, closes on link tap, Escape, outside tap or resize.
const menuBtn = document.getElementById("menu-btn");
function setMenu(open) {
  header.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
}
menuBtn.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
header.querySelectorAll(".links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
document.addEventListener("click", (e) => { if (!header.contains(e.target)) setMenu(false); });
addEventListener("resize", () => { if (innerWidth > 900) setMenu(false); });

// 5) Concept form: build a text message with what the visitor typed.
document.getElementById("quote-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = `Hi Gary, this is ${f.get("name")} (${f.get("phone")}). ${f.get("msg") || ""}`.trim();
  location.href = `sms:+17155848464?&body=${encodeURIComponent(body)}`;
});
