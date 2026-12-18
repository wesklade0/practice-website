// Harmony Hills concept: packing checklist, hill parallax, scroll reveal.

// 1. "What to bring" checklist. Ticks are saved in this browser (localStorage).
var LISTS = {
  dog: [
    ["Food for every day of the stay", "Pre-portioned bags make mealtime easy and keep tummies happy."],
    ["Medications with written directions", "In the original bottle, with dose and time."],
    ["Current vaccination records", "Rabies, distemper and bordetella (placeholder: confirm required shots)."],
    ["Collar or harness with ID tags", "Plus the leash you will take home."],
    ["A familiar bed or blanket", "Something that smells like home helps them settle in."],
    ["A favorite toy or chew", "Label it with your pet's name."],
    ["Your phone number while away", "And a backup contact and your vet's name."]
  ],
  cat: [
    ["Food for every day of the stay", "Plus any treats they can't live without."],
    ["Medications with written directions", "In the original bottle, with dose and time."],
    ["Current vaccination records", "Rabies and FVRCP (placeholder: confirm required shots)."],
    ["A secure carrier", "Labeled with your cat's name."],
    ["A blanket or bed from home", "A familiar scent goes a long way for cats."],
    ["Your phone number while away", "And a backup contact and your vet's name."]
  ]
};
var KEY = "hh-packing-v1";
var saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { saved = {}; }
var pet = "dog";
var listEl = document.getElementById("checklist");
var fill = document.getElementById("meter-fill");
var label = document.getElementById("meter-label");

function save() { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} }

function render() {
  var items = LISTS[pet];
  var ticks = saved[pet] || [];
  listEl.innerHTML = "";
  items.forEach(function (item, i) {
    var li = document.createElement("li");
    var lab = document.createElement("label");
    var box = document.createElement("input");
    box.type = "checkbox";
    box.checked = ticks.indexOf(i) > -1;
    var text = document.createElement("span");
    text.innerHTML = "<strong></strong><small></small>";
    text.firstChild.textContent = item[0];
    text.lastChild.textContent = item[1];
    lab.appendChild(box);
    lab.appendChild(text);
    lab.classList.toggle("is-checked", box.checked);
    box.addEventListener("change", function () {
      var t = saved[pet] || [];
      if (box.checked) { if (t.indexOf(i) < 0) t.push(i); } else { t = t.filter(function (n) { return n !== i; }); }
      saved[pet] = t;
      lab.classList.toggle("is-checked", box.checked);
      save();
      update();
    });
    li.appendChild(lab);
    listEl.appendChild(li);
  });
  update();
}

function update() {
  var total = LISTS[pet].length;
  var done = (saved[pet] || []).length;
  fill.style.width = (done / total * 100) + "%";
  label.textContent = done === total ? "All packed! See you at check-in." : done + " of " + total + " packed";
  label.classList.toggle("done", done === total);
}

document.querySelectorAll(".pet-switch button").forEach(function (btn) {
  btn.addEventListener("click", function () {
    pet = btn.getAttribute("data-pet");
    document.querySelectorAll(".pet-switch button").forEach(function (b) {
      b.setAttribute("aria-selected", b === btn ? "true" : "false");
    });
    render();
  });
});
document.getElementById("reset").addEventListener("click", function () {
  saved[pet] = [];
  save();
  render();
});
render();

// 2. Hills drift at slightly different speeds as you scroll.
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var layers = document.querySelectorAll(".hills [data-depth]");
if (!reduce && layers.length) {
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = Math.min(window.scrollY, 900);
      layers.forEach(function (l) {
        l.style.transform = "translateY(" + (y * parseFloat(l.getAttribute("data-depth"))) + "px)";
      });
      ticking = false;
    });
  }, { passive: true });
}

// 3. Fade sections in as they scroll into view.
var items = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduce) {
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  items.forEach(function (el) { io.observe(el); });
} else {
  items.forEach(function (el) { el.classList.add("in"); });
}
