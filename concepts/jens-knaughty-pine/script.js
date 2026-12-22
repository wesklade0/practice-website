// Jen's Knaughty Pine concept: menu tabs, combo basket builder, scroll reveals, gentle parallax.
(function () {
  // Sides come from the public menu. Used by the Sides tab and the basket builder.
  var SIDES = [
    ["Cheese Curds", "$5.00"], ["Brew City Fries", "$3.50"], ["Crinkle Fries", "$3.50"],
    ["Waffle Fries", "$3.50"], ["Onion Rings", "$4.75"], ["Jalapeño Poppers", "$4.75"],
    ["Chicken Wings", "$5.00"], ["Chicken Strips", "$5.00"], ["Popcorn Chicken", "$5.00"],
    ["Mini Mozzarella Sticks", "$5.00"], ["Mac & Cheese Bites", "$4.75"], ["Broccoli Cheddar Bites", "$4.75"],
    ["Onion-Battered Green Beans", "$4.75"], ["Portabella Mushrooms", "$4.75"], ["Southwest Cheese Taters", "$4.75"],
    ["Sweet Potato Wedges", "$3.50"], ["Ranch Potato Wedges", "$3.50"], ["Kettle Chips", "$3.50"]
  ];
  var PRICE = { 3: "$9.50", 4: "$10.50" };

  // ----- Sides tab list -----
  var sidesList = document.getElementById("sides-list");
  SIDES.forEach(function (s) {
    var li = document.createElement("li");
    var name = document.createElement("span"); name.textContent = s[0];
    var price = document.createElement("b"); price.textContent = s[1];
    li.appendChild(name); li.appendChild(price);
    sidesList.appendChild(li);
  });

  // ----- Menu tabs -----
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

  // ----- Combo basket builder -----
  var chips = document.getElementById("chips");
  var picksEl = document.getElementById("basket-picks");
  var label = document.getElementById("basket-label");
  var priceEl = document.getElementById("basket-price");
  var call = document.getElementById("basket-call");
  var picks = [];

  SIDES.forEach(function (s) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = s[0];
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () {
      var i = picks.indexOf(s[0]);
      if (i > -1) picks.splice(i, 1); else if (picks.length < 4) picks.push(s[0]);
      render();
    });
    chips.appendChild(b);
  });

  function render() {
    picksEl.innerHTML = "";
    if (!picks.length) {
      picksEl.innerHTML = '<li class="empty">Your basket is empty</li>';
    }
    picks.forEach(function (p) {
      var li = document.createElement("li"); li.textContent = p; picksEl.appendChild(li);
    });
    Array.prototype.forEach.call(chips.children, function (c) {
      var on = picks.indexOf(c.textContent) > -1;
      c.setAttribute("aria-pressed", on);
      c.disabled = !on && picks.length >= 4;
    });
    var n = picks.length;
    if (n < 3) {
      label.textContent = n === 0 ? "Pick 3 or 4 sides" : "Pick " + (3 - n) + " more";
      priceEl.innerHTML = "&nbsp;";
      call.classList.add("is-off"); call.setAttribute("aria-disabled", "true");
    } else {
      label.textContent = n + "-side combo basket";
      priceEl.textContent = PRICE[n];
      call.classList.remove("is-off"); call.removeAttribute("aria-disabled");
      call.textContent = "Call it in · " + PRICE[n];
    }
    if (n < 3) call.textContent = "Call it in";
  }
  document.getElementById("basket-clear").addEventListener("click", function () { picks = []; render(); });

  // ----- Phone menu -----
  var hdr = document.getElementById("top-bar");
  var menuBtn = document.getElementById("menu-btn");
  function setMenu(open) {
    hdr.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
  }
  menuBtn.addEventListener("click", function () { setMenu(!hdr.classList.contains("menu-open")); });
  hdr.querySelectorAll(".links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && hdr.classList.contains("menu-open")) { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener("click", function (e) { if (!hdr.contains(e.target)) setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth > 900) setMenu(false); });

  // ----- Scroll reveals -----
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 80 + "ms"; io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }

  // ----- Gentle parallax on the treeline layers -----
  var layers = document.querySelectorAll(".visit-bg svg");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (layers.length && !reduce) {
    var sec = document.querySelector(".visit"), ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var r = sec.getBoundingClientRect();
        var p = Math.max(0, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
        layers.forEach(function (l) { l.style.transform = "translateY(" + (p * l.dataset.depth).toFixed(1) + "px)"; });
        ticking = false;
      });
    }, { passive: true });
  }
})();
