// Muttley Crew concept: live "groom ticket" for the booking request form,
// plus scroll-reveal. Front-end only: the form never sends anything.
(function () {
  const form = document.getElementById("book-form");
  const $ = (id) => document.getElementById(id);
  const ticket = document.querySelector(".ticket");

  const SIZE = { small: ["Small", 1], medium: ["Medium", 1.5], large: ["Large", 2], xl: ["Extra large", 2.5] };
  const COAT = { short: ["Short & smooth", 0.8], double: ["Thick double coat", 1.2], curly: ["Curly or doodle", 1.3], long: ["Long & silky", 1.15] };
  const SERVICE = { full: ["The Full Groom", 1], bath: ["Bath & Brush-Out", 0.6], puppy: ["Puppy's First Groom", 0], nails: ["Nails & Tidy-Ups", 0] };

  // Round to the nearest half hour and print it like "2½ hours".
  function fmt(h) {
    const r = Math.max(0.5, Math.round(h * 2) / 2);
    const whole = Math.floor(r);
    const half = r % 1 ? "½" : "";
    if (whole === 0) return "30 minutes";
    return whole + half;
  }

  function estimate(size, coat, service) {
    if (service === "nails") return { text: "15–30 minutes", pct: 10 };
    if (service === "puppy") return { text: "About 1 hour", pct: 25 };
    const base = SIZE[size][1] * COAT[coat][1] * SERVICE[service][1];
    const lo = fmt(base);
    const hi = fmt(base + 0.5);
    return { text: lo + "–" + hi + " hours", pct: Math.min(100, (base / 3.5) * 100) };
  }

  function val(name) {
    const el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : null;
  }

  function update() {
    const dog = $("f-dog").value.trim();
    const breed = $("f-breed").value.trim();
    const size = val("size") || "medium";
    const coat = val("coat") || "curly";
    const service = $("f-service").value;
    const days = Array.from(form.querySelectorAll('input[name="days"]:checked')).map((d) => d.value);

    $("t-name").textContent = dog || "Your pup";
    $("t-breed").textContent = breed ? breed : "Breed: tell us above";
    $("t-size").textContent = SIZE[size][0];
    $("t-coat").textContent = COAT[coat][0];
    $("t-service").textContent = SERVICE[service][0];
    $("t-days").textContent = days.length ? days.join(", ") : "Any day";
    const est = estimate(size, coat, service);
    $("t-time").textContent = est.text;
    $("t-meter").style.width = est.pct + "%";

    ticket.classList.remove("bump");
    void ticket.offsetWidth; // restart the little bounce
    ticket.classList.add("bump");
  }

  form.addEventListener("input", update);
  form.addEventListener("change", update);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const required = [$("f-dog"), $("f-owner"), $("f-phone")];
    let missing = [];
    required.forEach((el) => {
      const bad = !el.value.trim();
      el.classList.toggle("invalid", bad);
      if (bad) missing.push(el.closest("label").firstChild.textContent.trim());
    });
    const phoneDigits = $("f-phone").value.replace(/\D/g, "");
    if ($("f-phone").value.trim() && phoneDigits.length < 10) {
      $("f-phone").classList.add("invalid");
      missing.push("a 10-digit phone number");
    }
    const err = $("form-error");
    if (missing.length) {
      err.textContent = "Please add: " + missing.join(", ") + ".";
      err.hidden = false;
      return;
    }
    err.hidden = true;
    $("done-title").textContent = "Request ready for " + $("f-dog").value.trim() + "!";
    $("ticket-done").hidden = false;
    if (window.matchMedia("(max-width: 960px)").matches) ticket.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  $("done-reset").addEventListener("click", () => { $("ticket-done").hidden = true; });

  update();

  // Phone menu
  const header = document.querySelector(".top");
  const menuBtn = $("menu-btn");
  function setMenu(open) {
    header.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
  }
  menuBtn.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
  header.querySelectorAll(".links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", (e) => { if (!header.contains(e.target)) setMenu(false); });
  window.addEventListener("resize", () => { if (window.innerWidth > 760) setMenu(false); });

  // Fade sections in as they scroll into view.
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    items.forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + "ms"; io.observe(el); });
  } else {
    items.forEach((el) => el.classList.add("in"));
  }
})();
