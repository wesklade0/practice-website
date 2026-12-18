// Images Hair & Spa concept: tabs, visit builder, scroll reveal.
(function () {
  // Header shadow once you scroll
  var bar = document.getElementById("top-bar");
  window.addEventListener("scroll", function () {
    bar.classList.toggle("scrolled", window.scrollY > 10);
  }, { passive: true });

  // Fade sections in as they scroll into view
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Tabs (Hair / Color / Spa), with arrow-key support
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      var next = tabs[(i + d + tabs.length) % tabs.length];
      select(next); next.focus();
    });
  });

  // Visit builder: add services, total up time and price
  var picked = [];
  var list = document.getElementById("picked");
  var tTime = document.getElementById("t-time");
  var tPrice = document.getElementById("t-price");
  var copyBtn = document.getElementById("copy");

  function fmtTime(min) {
    if (min < 60) return min + " min";
    var h = Math.floor(min / 60), m = min % 60;
    return h + " hr" + (m ? " " + m + " min" : "");
  }

  function render() {
    list.innerHTML = "";
    if (!picked.length) {
      list.innerHTML = '<li class="empty">Nothing picked yet. Tap a <b>+</b> to start.</li>';
    }
    picked.forEach(function (li) {
      var row = document.createElement("li");
      var name = document.createElement("span");
      name.textContent = li.dataset.name;
      var right = document.createElement("span");
      right.textContent = "$" + li.dataset.price;
      var x = document.createElement("button");
      x.type = "button";
      x.setAttribute("aria-label", "Remove " + li.dataset.name);
      x.textContent = "\u00d7";
      x.addEventListener("click", function () { toggle(li); });
      right.appendChild(x);
      row.appendChild(name); row.appendChild(right);
      list.appendChild(row);
    });
    var min = picked.reduce(function (s, li) { return s + +li.dataset.min; }, 0);
    var price = picked.reduce(function (s, li) { return s + +li.dataset.price; }, 0);
    tTime.textContent = fmtTime(min);
    tPrice.textContent = "$" + price;
    copyBtn.disabled = !picked.length;
  }

  function toggle(li) {
    var i = picked.indexOf(li);
    if (i > -1) picked.splice(i, 1); else picked.push(li);
    li.classList.toggle("on", i === -1);
    li.querySelector(".add").setAttribute("aria-pressed", i === -1);
    render();
  }

  document.querySelectorAll(".services li").forEach(function (li) {
    li.querySelector(".add").addEventListener("click", function () { toggle(li); });
  });

  copyBtn.addEventListener("click", function () {
    var text = "I'd like to book: " + picked.map(function (li) { return li.dataset.name; }).join(", ") +
      " (about " + tTime.textContent + ")";
    var done = function () {
      copyBtn.textContent = "Copied!";
      setTimeout(function () { copyBtn.textContent = "Copy my list"; }, 1800);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done); else done();
  });
})();
