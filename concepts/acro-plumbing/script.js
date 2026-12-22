// Acro Plumbing concept: header shadow, scroll reveals, counters, urgency gauge.
(function () {
  var bar = document.getElementById('top-bar');
  function onScroll() { bar.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Phone menu
  var menuBtn = document.getElementById('menu-btn');
  function setMenu(open) {
    bar.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
  }
  menuBtn.addEventListener('click', function () { setMenu(!bar.classList.contains('menu-open')); });
  bar.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', function (e) { if (!bar.contains(e.target)) setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 720) setMenu(false); });

  // Count-up numbers (4.7 rating)
  function countUp(el) {
    var end = parseFloat(el.dataset.count), dec = +el.dataset.decimals || 0, start = null;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / 1100, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Reveal on scroll
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        en.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
    document.querySelectorAll('.hero-card [data-count]').forEach(countUp);
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Before 7 AM Wausau time, say so. Closing time is unknown, so otherwise "Call to check".
  try {
    var hour = +new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Chicago' }).format(new Date());
    if (hour >= 4 && hour < 7) document.getElementById('open-status').textContent = 'Opens soon';
  } catch (e) {}

  // Urgency triage
  var issues = {
    burst: { level: 'now', label: 'Call right now', angle: 72, title: 'Shut the water off first.',
      steps: ['Turn off the main shutoff valve (usually where the water line enters the basement).', 'If water is near outlets or the panel, stay clear and shut off power to that area.', 'Call Acro and move valuables off the floor while you wait.'] },
    sewer: { level: 'now', label: 'Call right now', angle: 64, title: 'Stop using water in the house.',
      steps: ['No flushing, showers, laundry or dishwasher until it is cleared.', 'Keep kids and pets away from the backup.', 'Call Acro. A main line clog needs a pro.'] },
    frozen: { level: 'now', label: 'Call today, soon', angle: 50, title: 'Thaw slowly, never with a flame.',
      steps: ['Open the faucet so melting water can move.', 'Warm the pipe with a hair dryer or space heater, never a torch.', 'If a pipe has split, shut off the main and call right away.'] },
    heater: { level: 'today', label: 'Call today', angle: 10, title: 'Check the simple stuff first.',
      steps: ['Gas heater: see if the pilot light is out. Electric: check the breaker.', 'Water pooling around the tank? Shut its cold supply valve.', 'Still nothing? Call and we will get it back on.'] },
    clog: { level: 'today', label: 'Today or tomorrow', angle: -12, title: 'Skip the harsh chemicals.',
      steps: ['Try a plunger. Store drain cleaner can damage older pipes.', 'If more than one drain is slow, it may be the main line. Call.', 'Note which fixtures back up so we can find it faster.'] },
    drip: { level: 'wait', label: 'Can wait a few days', angle: -55, title: 'Not urgent, but it adds up.',
      steps: ['A running toilet can waste a lot of water a day. Close its shutoff valve under the tank if it bugs you.', 'Book a visit at a time that suits you.', 'Got a few small jobs? Save them up for one trip.'] },
    remodel: { level: 'wait', label: 'Plan ahead', angle: -75, title: "Let's talk before the walls open.",
      steps: ['Sketch where you want fixtures to go, even roughly.', 'Call to set up a walkthrough.', 'We plan the plumbing so tile and drywall go in once.'] }
  };
  var buttons = document.querySelectorAll('.triage-options button');
  var needle = document.getElementById('needle');
  var levelEl = document.getElementById('t-level');
  var titleEl = document.getElementById('t-title');
  var stepsEl = document.getElementById('t-steps');
  var textBox = document.querySelector('.triage-text');

  function pick(btn) {
    var d = issues[btn.dataset.issue];
    buttons.forEach(function (b) { b.setAttribute('aria-checked', b === btn ? 'true' : 'false'); b.tabIndex = b === btn ? 0 : -1; });
    needle.style.transform = 'rotate(' + d.angle + 'deg)';
    levelEl.textContent = d.label;
    levelEl.className = 'triage-level ' + d.level;
    titleEl.textContent = d.title;
    stepsEl.innerHTML = '';
    d.steps.forEach(function (s) { var li = document.createElement('li'); li.textContent = s; stepsEl.appendChild(li); });
    textBox.classList.remove('swap'); void textBox.offsetWidth; textBox.classList.add('swap');
  }
  buttons.forEach(function (b, i) {
    b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener('click', function () { pick(b); });
    b.addEventListener('keydown', function (e) {
      var dir = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      var next = buttons[(i + dir + buttons.length) % buttons.length];
      next.focus(); pick(next);
    });
  });

  // Gentle idle sweep of the needle until someone picks
  var idle = setInterval(function () {
    if (document.querySelector('.triage-options [aria-checked="true"]')) return clearInterval(idle);
    needle.style.transform = 'rotate(' + (Math.random() * 150 - 75).toFixed(0) + 'deg)';
  }, 1800);
})();
