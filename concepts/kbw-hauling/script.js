// KBW Hauling & Excavation concept: small, dependency-free scripts.
(function () {
  var PHONE = "+12089691055";
  var EMAIL = "kbwhauling@gmail.com";
  var body = document.body;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Season switch (defaults to snow Nov–Mar) ---------- */
  var seasonBtns = document.querySelectorAll(".season button");
  function setSeason(s) {
    body.classList.remove("dirt", "snow");
    body.classList.add(s);
    seasonBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.season === s ? "true" : "false"); });
    if (s === "snow") startSnow(); else stopSnow();
  }
  seasonBtns.forEach(function (b) { b.addEventListener("click", function () { setSeason(b.dataset.season); }); });

  /* ---------- Snowfall canvas ---------- */
  var canvas = document.querySelector(".snowfall");
  var ctx = canvas.getContext("2d");
  var flakes = [], raf = null;
  function sizeCanvas() { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; }
  function startSnow() {
    if (reduce || raf) return;
    sizeCanvas();
    flakes = [];
    var n = Math.min(140, Math.floor(canvas.width / 9));
    for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: 1 + Math.random() * 2.6, s: .4 + Math.random() * 1.2, d: Math.random() * 6 });
    (function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(255,255,255,.85)";
      flakes.forEach(function (f) {
        f.y += f.s; f.d += .01; f.x += Math.sin(f.d) * .5;
        if (f.y > canvas.height) { f.y = -5; f.x = Math.random() * canvas.width; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      });
      raf = requestAnimationFrame(loop);
    })();
  }
  function stopSnow() { if (raf) cancelAnimationFrame(raf); raf = null; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  window.addEventListener("resize", function () { if (raf) sizeCanvas(); });
  // Digging and hauling is the main show all year; snow season is an optional switch.
  setSeason("dirt");

  /* ---------- Reveal on scroll ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* ---------- Gravel calculator ---------- */
  var len = document.getElementById("len"), wid = document.getElementById("wid"), dep = document.getElementById("dep");
  var out = { yd: document.getElementById("rYd"), ton: document.getElementById("rTon"), load: document.getElementById("rLoad") };
  var strip = document.querySelector(".strip"), fill = document.querySelector(".fill"), labels = document.querySelector(".strip-labels");
  var sendCalc = document.getElementById("sendCalc");
  function setNum(el, v) { if (el.textContent !== v) { el.textContent = v; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); } }
  function calc() {
    var L = +len.value, W = +wid.value, D = +dep.value;
    var mat = document.querySelector("input[name=mat]:checked");
    var yd = L * W * (D / 12) / 27;
    var tons = yd * parseFloat(mat.value);
    var loads = Math.max(1, Math.ceil(tons / 7));
    document.getElementById("oLen").textContent = L;
    document.getElementById("oWid").textContent = W;
    document.getElementById("oDep").textContent = D;
    setNum(out.yd, yd.toFixed(1)); setNum(out.ton, tons.toFixed(1)); setNum(out.load, String(loads));
    var pct = 30 + (L - 10) / 590 * 70;
    strip.style.width = pct + "%"; labels.style.width = pct + "%";
    strip.style.height = (60 + W * 1.6) + "px";
    fill.style.height = (D / 12 * 100) + "%";
    labels.querySelector(".lbl-len").textContent = L + " ft";
    labels.querySelector(".lbl-w").textContent = W + " ft wide, " + D + " in deep";
    var msg = "Hi KBW, I'm looking at about " + yd.toFixed(1) + " cubic yards (~" + tons.toFixed(1) + " tons) of " + mat.dataset.name + " for a " + L + " x " + W + " ft area, " + D + " in deep. Can you give me a quote?";
    sendCalc.href = "sms:" + PHONE + "?&body=" + encodeURIComponent(msg);
  }
  document.getElementById("calcForm").addEventListener("input", calc);
  calc();

  /* ---------- Snow route planner ---------- */
  var planForm = document.getElementById("planForm");
  var level = document.querySelector(".snow-level"), gtxt = document.querySelector(".gauge-txt");
  function plan() {
    var trig = planForm.querySelector("input[name=trig]:checked").value;
    var prop = planForm.querySelector("input[name=prop]:checked").value;
    var freq = planForm.querySelector("input[name=freq]:checked").value;
    var adds = [].map.call(planForm.querySelectorAll("input[name=add]:checked"), function (i) { return i.value; });
    var inches = parseInt(trig, 10);
    level.style.height = (inches / 5 * 100) + "%";
    gtxt.textContent = inches + "\u2033";
    var s = prop + ", plowed automatically once " + trig + " falls" + (adds.length ? ", plus " + adds.join(", ") : "") + ", as " + freq + ".";
    document.getElementById("planSummary").textContent = s;
    var msg = "Hi KBW, I'd like a spot on your snow route: " + s + " Can you send me pricing?";
    document.getElementById("planSend").href = "sms:" + PHONE + "?&body=" + encodeURIComponent(msg);
  }
  planForm.addEventListener("input", plan);
  plan();

  /* ---------- Gallery filter + lightbox ---------- */
  var gBtns = document.querySelectorAll(".g-filters button"), gItems = document.querySelectorAll(".g-item");
  gBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      gBtns.forEach(function (x) { x.classList.toggle("on", x === b); });
      gItems.forEach(function (it) { it.classList.toggle("hide", b.dataset.f !== "all" && it.dataset.c !== b.dataset.f); });
    });
  });
  var lb = document.getElementById("lightbox");
  gItems.forEach(function (it) {
    it.addEventListener("click", function () {
      var url = it.style.backgroundImage.slice(5, -2).replace(/"/g, "");
      lb.querySelector("img").src = url;
      lb.querySelector("img").alt = it.textContent;
      lb.querySelector("p").textContent = it.textContent + " (stock photo; KBW's own job photo goes here)";
      if (lb.showModal) lb.showModal();
    });
  });
  lb.querySelector(".lb-close").addEventListener("click", function () { lb.close(); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });

  /* ---------- Review sliders ---------- */
  document.querySelectorAll("[data-slider]").forEach(function (sl) {
    var track = sl.querySelector(".track"), slides = sl.querySelectorAll(".slide");
    var scrub = sl.querySelector(".scrub"), dotsWrap = sl.querySelector(".dots");
    var i = 0, n = slides.length, timer = null;
    for (var k = 0; k < n; k++) {
      var d = document.createElement("button");
      d.type = "button"; d.setAttribute("aria-label", "Review " + (k + 1));
      d.addEventListener("click", (function (k) { return function () { go(k); }; })(k));
      dotsWrap.appendChild(d);
    }
    var dots = dotsWrap.querySelectorAll("button");
    function go(k) {
      i = (k + n) % n;
      track.style.transform = "translateX(" + (-i * 100) + "%)";
      scrub.value = i;
      dots.forEach(function (d, j) { d.classList.toggle("on", j === i); });
      slides.forEach(function (s, j) { s.setAttribute("aria-hidden", j === i ? "false" : "true"); });
    }
    sl.querySelector(".prev").addEventListener("click", function () { go(i - 1); stop(); });
    sl.querySelector(".next").addEventListener("click", function () { go(i + 1); stop(); });
    scrub.addEventListener("input", function () { go(+scrub.value); stop(); });
    // swipe
    var x0 = null;
    track.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    track.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    function stop() { clearInterval(timer); timer = null; }
    if (!reduce) timer = setInterval(function () { if (!sl.closest("[hidden]")) go(i + 1); }, 7000);
    go(0);
  });

  /* ---------- Review tabs ---------- */
  var tabs = document.querySelectorAll(".rv-tabs [role=tab]");
  function selectTab(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute("aria-selected", on ? "true" : "false");
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach(function (t, idx) {
    t.addEventListener("click", function () { selectTab(t); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var nx = tabs[(idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
        selectTab(nx); nx.focus();
      }
    });
  });

  /* ---------- Estimate form -> pre-filled email ---------- */
  document.getElementById("estForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var needs = [].map.call(this.querySelectorAll(".chips input:checked"), function (i) { return i.value; });
    var name = document.getElementById("eName").value.trim();
    var town = document.getElementById("eTown").value.trim();
    var msg = document.getElementById("eMsg").value.trim();
    var subject = "Free estimate request" + (needs.length ? ": " + needs.join(", ") : "");
    var text = "Hi KBW,\n\nI'd like a free estimate.\n\nWhat I need: " + (needs.join(", ") || "not sure yet") +
      "\nName: " + (name || "") + "\nTown: " + (town || "") + "\n\nDetails:\n" + (msg || "") + "\n";
    window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
  });
})();
