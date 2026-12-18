// Xena's Village Inn concept: scroll reveals, gentle snowfall, review counter, drive-time picker.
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

  // "How far is Xena's?" drive picker.
  var buttons = document.querySelectorAll(".towns button");
  var out = document.querySelector(".drive-text");
  var car = document.querySelector(".car");
  function pick(btn) {
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
    var town = btn.dataset.town, mi = +btn.dataset.mi, min = +btn.dataset.min;
    car.style.left = "0%";
    // restart the drive animation from the start of the road
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { car.style.left = "calc(100% - 22px)"; });
    });
    if (mi === 0) {
      out.innerHTML = "You're practically here. <strong>Walk on over.</strong>";
    } else {
      var line = mi <= 15 ? "Closer than you think." : mi <= 35 ? "A quick drive for a good night." : "Worth the trip. Bring a designated driver.";
      out.innerHTML = "From " + town + ": about <strong>" + min + " min</strong> (" + mi + " miles). " + line;
    }
  }
  buttons.forEach(function (b) {
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () { pick(b); });
  });
})();
