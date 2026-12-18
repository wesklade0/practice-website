// Sister Golden Hair concept: scroll reveals, "Find your golden" picker, open-now badge.
(function () {
  // Fade sections in as they scroll into view
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  // ---------- Find your golden ----------
  var box = document.querySelector('.finder-box');
  if (box) {
    var qs = box.querySelectorAll('.q');
    var result = box.querySelector('.result');
    var answers = [null, null, null];

    // Suggestions are samples for the concept; the salon would set its own.
    var looks = {
      bright: { name: 'Sunlit highlights', why: 'Soft, hand-placed brightness around the face so your hair catches the light.', time: '~2 to 2.5 hrs' },
      fresh:  { name: 'Cut & reshape', why: 'A new shape built around how you actually wear your hair day to day.', time: '~45 min to 1 hr' },
      big:    { name: 'Volume blowout', why: 'Round-brush lift and bounce that lasts. Ask about a body wave for longer-lasting volume.', time: '~45 min' },
      event:  { name: 'Special-occasion style', why: 'An updo or polished waves for weddings, proms and nights out. Bring a photo!', time: '~1 hr' }
    };
    var extras = {
      dull: ' Add a shine gloss to wake up the color.',
      long: ' We will take some weight out so it moves again.',
      flat: ' A few layers will help it hold the lift.',
      good: ' Easy maintenance: we keep what is working.'
    };
    var upkeep = {
      low: 'Wash-and-go friendly.',
      mid: 'A few minutes with a dryer is all it needs.',
      high: 'We will show you how to style it at home.'
    };

    function update() {
      qs.forEach(function (q, i) {
        q.classList.toggle('locked', i > 0 && answers[i - 1] === null);
      });
      if (answers.every(function (a) { return a !== null; })) {
        var look = looks[answers[1]];
        result.querySelector('.result-name').textContent = look.name;
        result.querySelector('.result-why').textContent = look.why + extras[answers[0]] + ' ' + upkeep[answers[2]];
        result.querySelector('.result-time').textContent = 'Plan for ' + look.time + ' (sample)';
        result.hidden = false;
        result.style.animation = 'none'; void result.offsetWidth; result.style.animation = '';
      } else {
        result.hidden = true;
      }
    }

    qs.forEach(function (q, i) {
      q.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          q.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true');
          answers[i] = b.dataset.v;
          update();
        });
      });
    });
    box.querySelector('.restart').addEventListener('click', function () {
      answers = [null, null, null];
      box.querySelectorAll('.chips button').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      update();
    });
    box.querySelectorAll('.chips button').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
    update();
  }

  // ---------- Open now (Merrill is on Central time) ----------
  // Placeholder hours: opens 9 AM is public; closing times are samples.
  var hours = { 0: null, 1: [9, 17], 2: [9, 19], 3: [9, 17], 4: [9, 19], 5: [9, 16], 6: null };
  var badge = document.getElementById('open-now');
  if (badge) {
    var now;
    try {
      now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' }));
    } catch (e) { now = new Date(); }
    var day = now.getDay();
    var h = now.getHours() + now.getMinutes() / 60;
    var row = document.querySelector('#hours tr[data-day="' + day + '"]');
    if (row) row.classList.add('today');
    var span = badge.querySelector('span');
    var today = hours[day];
    if (today && h >= today[0] && h < today[1]) {
      badge.classList.add('is-open');
      span.textContent = 'Open now (sample hours)';
    } else {
      badge.classList.add('is-closed');
      span.textContent = (today && h < today[0]) ? 'Opens today at 9 AM' : 'Closed now. Opens 9 AM on the next business day';
    }
  }
})();
