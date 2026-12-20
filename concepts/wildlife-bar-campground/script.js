// Wildlife Bar & Campground concept: embers, scroll reveals, stay planner, season tabs, Jackpine Jamboree
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Floating campfire embers in the hero */
  var canvas = document.querySelector('.embers');
  if (canvas && canvas.getContext && !reduce) {
    var ctx = canvas.getContext('2d');
    var sparks = [];
    var w, h, dpr;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn() {
      return {
        x: w * (0.1 + Math.random() * 0.8),
        y: h + 10,
        r: 0.8 + Math.random() * 2.2,
        vy: 0.4 + Math.random() * 1.1,
        sway: Math.random() * Math.PI * 2,
        life: 0,
        max: 260 + Math.random() * 260
      };
    }
    size();
    window.addEventListener('resize', size);
    var count = w < 640 ? 35 : 70;
    for (var i = 0; i < count; i++) { var s = spawn(); s.y = Math.random() * h; s.life = Math.random() * s.max; sparks.push(s); }
    var running = true;
    new IntersectionObserver(function (e) { running = e[0].isIntersecting; if (running) requestAnimationFrame(tick); }).observe(canvas);
    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < sparks.length; i++) {
        var p = sparks[i];
        p.life++; p.y -= p.vy; p.sway += 0.03; p.x += Math.sin(p.sway) * 0.5;
        var t = p.life / p.max;
        if (t >= 1 || p.y < -10) { sparks[i] = spawn(); continue; }
        var a = t < 0.1 ? t * 10 : 1 - t;
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, 'rgba(255,210,120,' + a + ')');
        g.addColorStop(0.4, 'rgba(255,122,47,' + a * 0.6 + ')');
        g.addColorStop(1, 'rgba(255,80,20,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* Phone menu */
  var hdr = document.getElementById('top'), menuBtn = document.getElementById('menu-btn');
  function setMenu(open) {
    if (!hdr || !menuBtn) return;
    hdr.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(!hdr.classList.contains('menu-open')); });
    hdr.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (!hdr.contains(e.target)) setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 980) setMenu(false); });
  }

  /* Reveal sections as they scroll in */
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  /* Jackpine Jamboree: the Thursday-to-Sunday before Labor Day (first Monday of September). */
  function laborDay(y) {
    var d = new Date(y, 8, 1, 12);
    d.setDate(1 + ((8 - d.getDay()) % 7));
    return d;
  }
  function jamWindow(y) {
    var ld = laborDay(y), mk = function (off) { var x = new Date(ld); x.setDate(ld.getDate() + off); return x; };
    return { wed: mk(-5), thu: mk(-4), sun: mk(-1) };
  }
  var JAM = window.JAMBOREE || {};
  var jamSec = document.getElementById('jamboree');
  if (jamSec) {
    if (JAM.show === false) {
      jamSec.hidden = true;
      document.querySelectorAll('[data-jam-link]').forEach(function (a) { a.hidden = true; });
    } else {
      var now = JAM.today ? new Date(JAM.today + 'T12:00:00') : new Date();
      var fest = jamWindow(now.getFullYear());
      if (now > fest.sun) fest = jamWindow(now.getFullYear() + 1);
      var mo = function (dt) { return dt.toLocaleDateString('en-US', { month: 'short' }); };
      var datesEl = document.getElementById('jam-dates');
      var sameMonth = fest.thu.getMonth() === fest.sun.getMonth();
      datesEl.textContent = JAM.dates || (mo(fest.thu) + ' ' + fest.thu.getDate() + '\u2013' + (sameMonth ? '' : mo(fest.sun) + ' ') + fest.sun.getDate() + ', ' + fest.sun.getFullYear());
      if (JAM.showCountdown !== false) {
        var box = document.getElementById('jam-count');
        var days = Math.ceil((fest.thu - now) / 86400000);
        var num = document.getElementById('jam-days'), lbl = document.getElementById('jam-days-label');
        if (days > 0) { num.textContent = days; lbl.textContent = days === 1 ? 'day to go' : 'days to go'; }
        else { num.textContent = '\u266B'; lbl.textContent = 'it\'s Jamboree weekend'; }
        box.hidden = false;
      }
      if (JAM.infoUrl) document.getElementById('jam-info').href = JAM.infoUrl;
      if (JAM.facebookUrl) document.getElementById('jam-fb').href = JAM.facebookUrl;
      var ul = document.getElementById('jam-lineup');
      (JAM.lineup || []).forEach(function (name, i) {
        var li = document.createElement('li');
        li.textContent = name;
        if (i === 0) li.className = 'headliner';
        ul.appendChild(li);
      });
    }
  }

  /* Stay planner */
  var arrive = document.getElementById('arrive');
  var nightsOut = document.getElementById('nights');
  var guestsOut = document.getElementById('guests');
  var summary = document.getElementById('summary');
  var seasonNote = document.getElementById('seasonNote');
  var copyBtn = document.getElementById('copyBtn');
  var nights = 2, guests = 4;
  var noteText = '';

  // Default arrival: the coming Friday
  var d = new Date();
  d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7));
  arrive.value = d.toISOString().slice(0, 10);

  function fmt(date) {
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }
  function seasonFor(m) {
    if (m === 11 || m <= 1) return 'Winter trip: bring the sleds. Snowmobilers are welcome at the bar all season.';
    if (m <= 4) return 'Spring trip: quiet woods, early fishing and the first fires of the year.';
    if (m <= 7) return 'Summer trip: lake swimming by day, campfires by night. Weekends fill up, so call early.';
    return 'Fall trip: color in the pines and the best fire weather of the year.';
  }
  function update() {
    nightsOut.textContent = nights;
    guestsOut.textContent = guests;
    var site = document.querySelector('input[name="site"]:checked').value;
    var extras = Array.prototype.map.call(document.querySelectorAll('.extras input:checked'), function (i) { return i.value; });
    if (!arrive.value) { summary.textContent = 'Pick a date to start.'; seasonNote.textContent = ''; return; }
    var a = new Date(arrive.value + 'T12:00:00');
    var b = new Date(a); b.setDate(b.getDate() + nights);
    var line = site + ' for ' + guests + (guests === 1 ? ' camper' : ' campers') + ', ' +
      fmt(a) + ' to ' + fmt(b) + ' (' + nights + (nights === 1 ? ' night' : ' nights') + ')';
    if (extras.length) line += ', plus ' + extras.join(', ').replace(/, ([^,]*)$/, ' and $1');
    summary.textContent = line + '.';
    var jw = jamWindow(a.getFullYear());
    seasonNote.textContent = (a >= jw.wed && a <= jw.sun)
      ? 'That\'s Jackpine Jamboree weekend. You need a festival ticket for the days you camp, and water/electric sites go fast, so call early.'
      : seasonFor(a.getMonth());
    noteText = 'Hi! I\'d like to reserve: ' + line + '.';
  }
  document.querySelectorAll('[data-step]').forEach(function (btn) {
    btn.addEventListener('click', function () { nights = Math.max(1, Math.min(14, nights + Number(btn.dataset.step))); update(); });
  });
  document.querySelectorAll('[data-guests]').forEach(function (btn) {
    btn.addEventListener('click', function () { guests = Math.max(1, Math.min(12, guests + Number(btn.dataset.guests))); update(); });
  });
  document.getElementById('planner').addEventListener('change', update);
  copyBtn.addEventListener('click', function () {
    var done = function () { copyBtn.textContent = 'Copied!'; setTimeout(function () { copyBtn.textContent = 'Copy trip note'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(noteText).then(done, done); else done();
  });
  update();

  /* Season tabs */
  var seasons = {
    summer: ['Lake days, fire nights', 'Swim off the shore of Mayflower Lake, cast for panfish at dusk, then trade the beach towel for a hoodie and a seat by the fire.'],
    fall: ['Color in the pines', 'Crisp mornings, bright leaves and the best campfire weather of the year. Grab a flannel and a cold one at the bar.'],
    winter: ['Sleds and a warm bar', 'The campground stays open all year. Ride the trails, then thaw out at the bar with the rest of the snowmobile crowd.'],
    spring: ['First fire of the year', 'Quiet woods, early fishing and the first marshmallows of the season. The wildlife is waking up too.']
  };
  var panel = document.getElementById('seasonPanel');
  var title = document.getElementById('seasonTitle');
  var text = document.getElementById('seasonText');
  document.querySelectorAll('.season-tabs button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.season-tabs button').forEach(function (b) { b.setAttribute('aria-selected', b === btn); });
      panel.classList.add('fade');
      setTimeout(function () {
        title.textContent = seasons[btn.dataset.season][0];
        text.textContent = seasons[btn.dataset.season][1];
        panel.classList.remove('fade');
      }, 250);
    });
  });
})();
