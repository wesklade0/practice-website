// Xena's Village Inn concept: scroll reveals, gentle snowfall, review counter, Google reviews slider.
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Fade sections in as they scroll into view.
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Soft snowfall over the hero photo.
  var canvas = document.querySelector(".snow");
  if (canvas && !reduce) {
    var ctx = canvas.getContext("2d");
    var flakes = [], w, h, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() {
      w = canvas.offsetWidth; h = canvas.offsetHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(w * h / 9000);
      flakes = [];
      for (var i = 0; i < n; i++) flakes.push(newFlake(true));
    }
    function newFlake(anywhere) {
      return { x: Math.random() * w, y: anywhere ? Math.random() * h : -6, r: Math.random() * 2.2 + .6, s: Math.random() * .6 + .25, d: Math.random() * Math.PI * 2, o: Math.random() * .5 + .35 };
    }
    var running = true;
    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.d += .01; f.y += f.s; f.x += Math.sin(f.d) * .35;
        if (f.y > h + 5) flakes[i] = newFlake(false);
        ctx.beginPath();
        ctx.fillStyle = "rgba(255,250,235," + f.o + ")";
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    size();
    window.addEventListener("resize", size);
    // Pause the snow when the hero is off screen.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) {
        var vis = e[0].isIntersecting;
        if (vis && !running) { running = true; requestAnimationFrame(frame); }
        else if (!vis) running = false;
      }).observe(canvas);
    }
    requestAnimationFrame(frame);
  }

  // Count up the review number when it shows up.
  var tally = document.querySelector(".tally-num");
  if (tally && "IntersectionObserver" in window && !reduce) {
    var target = +tally.dataset.count;
    tally.textContent = "0";
    var tio = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      tio.disconnect();
      var start = performance.now();
      (function step(t) {
        var p = Math.min((t - start) / 1400, 1);
        tally.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(start);
    }, { threshold: .6 });
    tio.observe(tally);
  }

  // Google reviews slider: tabs, arrows, swipe and a slide bar all move the same track.
  var reviews = (window.XENA_REVIEWS || []).slice();
  var track = document.getElementById("rev-track");
  var tabs = document.getElementById("rev-tabs");
  var range = document.getElementById("rev-range");
  var count = document.getElementById("rev-count");
  if (track && reviews.length) {
    var cur = 0;
    reviews.forEach(function (r, i) {
      var card = document.createElement("figure");
      card.className = "rev";
      card.setAttribute("role", "group");
      card.setAttribute("aria-label", "Review " + (i + 1) + " of " + reviews.length);
      var q = document.createElement("blockquote");
      var qp = document.createElement("p");
      qp.textContent = "\u201C" + r.text + "\u201D";
      q.appendChild(qp);
      var cap = document.createElement("figcaption");
      if (r.stars) { var st = document.createElement("span"); st.className = "rev-stars"; st.setAttribute("aria-label", r.stars + " out of 5 stars"); st.textContent = "\u2605\u2605\u2605\u2605\u2605".slice(0, r.stars); cap.appendChild(st); }
      cap.appendChild(document.createTextNode((r.who || "Google review") + (r.when ? " \u00B7 " + r.when : "")));
      card.appendChild(q); card.appendChild(cap);
      track.appendChild(card);

      var tab = document.createElement("button");
      tab.type = "button"; tab.setAttribute("role", "tab");
      tab.textContent = i + 1;
      tab.setAttribute("aria-label", "Review " + (i + 1));
      tab.addEventListener("click", function () { go(i, true); });
      tabs.appendChild(tab);
    });
    range.max = reviews.length - 1;

    function paint() {
      var tabEls = tabs.children;
      for (var i = 0; i < tabEls.length; i++) tabEls[i].setAttribute("aria-selected", i === cur ? "true" : "false");
      range.value = cur;
      count.textContent = (cur + 1) + " of " + reviews.length;
    }
    // While we scroll the track ourselves, wait until it has left the start and settled on a card.
    var busy = false, startLeft = 0, busyT;
    function targetLeft(i) { return track.children[i].offsetLeft - track.children[0].offsetLeft; }
    function nearest() {
      var x = track.scrollLeft, best = 0, bestD = Infinity;
      for (var i = 0; i < track.children.length; i++) {
        var d = Math.abs(targetLeft(i) - x);
        if (d < bestD) { bestD = d; best = i; }
      }
      return { i: best, d: bestD };
    }
    function settle() {
      var n = nearest();
      if (n.d > 6) return;                 // still gliding between cards
      busy = false; clearTimeout(busyT);
      if (n.i !== cur) { cur = n.i; paint(); }
    }
    function go(i, scroll) {
      cur = (i + reviews.length) % reviews.length;
      if (scroll !== false) {
        busy = true; startLeft = track.scrollLeft; clearTimeout(busyT);
        busyT = setTimeout(function () { busy = false; settle(); }, 1500);
        track.scrollTo({ left: targetLeft(cur), behavior: reduce ? "auto" : "smooth" });
      }
      paint();
    }
    document.getElementById("rev-prev").addEventListener("click", function () { go(cur - 1); });
    document.getElementById("rev-next").addEventListener("click", function () { go(cur + 1); });
    range.addEventListener("input", function () { go(+range.value); });
    // Swiping (native scroll-snap) updates the tabs and bar.
    var t;
    track.addEventListener("scroll", function () {
      clearTimeout(t);
      t = setTimeout(function () {
        if (busy && Math.abs(track.scrollLeft - startLeft) < 6) return;   // hasn't left yet
        settle();
      }, 100);
    });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    });
    track.tabIndex = 0;
    paint();
  }
})();
