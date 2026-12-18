// Mama's Place concept: weekday specials board + gentle reveal-on-scroll.
(function () {
  // SAMPLE specials. The real owner would fill these in.
  var specials = {
    0: { day: "Sunday", title: "Sunday Supper", desc: "Slow-roasted pot roast with mashed potatoes, gravy and buttered carrots.", time: "Kitchen noon to 8 pm" },
    1: { day: "Monday", title: "Burger Night", desc: "Half-pound burger with your choice of cheese and a basket of fries.", time: "Kitchen 4 to 9 pm" },
    2: { day: "Tuesday", title: "Taco Tuesday", desc: "Seasoned beef tacos, chips and salsa. Add a pitcher for the table.", time: "Kitchen 4 to 9 pm" },
    3: { day: "Wednesday", title: "Wing Night", desc: "Bone-in wings tossed in mild, hot or garlic parmesan, with ranch or blue cheese.", time: "Kitchen 4 to 9 pm" },
    4: { day: "Thursday", title: "Mama's Meatloaf", desc: "A thick slice of homemade meatloaf, mashed potatoes and green beans.", time: "Kitchen 4 to 9 pm" },
    5: { day: "Friday", title: "Friday Fish Fry", desc: "Beer-battered cod, coleslaw, rye bread and your pick of fries or potato pancakes.", time: "Kitchen 4 to 9 pm" },
    6: { day: "Saturday", title: "Broasted Chicken", desc: "Four-piece broasted chicken dinner with coleslaw and a dinner roll.", time: "Kitchen 4 to 9 pm" }
  };

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".days button"));
  var card = document.querySelector(".board .card");
  var els = {
    day: document.getElementById("card-day"),
    title: document.getElementById("card-title"),
    desc: document.getElementById("card-desc"),
    time: document.getElementById("card-time")
  };

  function show(d) {
    var s = specials[d];
    tabs.forEach(function (t) {
      var on = Number(t.dataset.day) === d;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    card.classList.remove("flip");
    void card.offsetWidth; // restart the little card animation
    card.classList.add("flip");
    els.day.textContent = s.day + (d === new Date().getDay() ? " (today)" : "");
    els.title.textContent = s.title;
    els.desc.textContent = s.desc;
    els.time.textContent = s.time;
  }

  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(Number(t.dataset.day)); });
    t.addEventListener("keydown", function (e) {
      var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!n) return;
      var next = tabs[(i + n + tabs.length) % tabs.length];
      next.focus();
      show(Number(next.dataset.day));
    });
  });
  show(new Date().getDay());

  // Reveal sections as they scroll into view.
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach(function (el) { el.classList.add("in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  items.forEach(function (el) { io.observe(el); });
})();
