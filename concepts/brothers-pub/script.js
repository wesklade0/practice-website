// Brothers' Pub concept: garage doors, open/closed status, menu tabs, tap wall, phone menu.
(function () {
  const $ = (s) => document.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Garage doors: closed for a beat while the sign lights up, then they roll up.
  const front = $('#front'), doorBtn = $('#doorBtn');
  function doors(open) {
    front.classList.toggle('open', open);
    doorBtn.textContent = open ? 'Close the garage door' : 'Open the garage door';
  }
  if (calm) doors(true); else setTimeout(() => doors(true), 900);
  doorBtn.addEventListener('click', () => doors(!front.classList.contains('open')));

  // Opening hours in Shawano time. Index 0 is Sunday; hours on a 24-hour clock.
  const HOURS = [[11, 20], [11, 20], [11, 22], [11, 20], [11, 21], [11, 21], [12, 20]];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const parts = {};
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
    .formatToParts(new Date()).forEach((p) => { parts[p.type] = p.value; });
  const day = DAYS.indexOf(parts.weekday), time = +parts.hour + parts.minute / 60;
  const clock = (h) => (h === 12 ? 'noon' : (h > 12 ? h - 12 + ' pm' : h + ' am'));
  const today = HOURS[day], open = time >= today[0] && time < today[1];
  const text = open ? 'Open now until ' + clock(today[1])
    : time < today[0] ? 'Closed now, opens at ' + clock(today[0])
      : 'Closed now, opens tomorrow at ' + clock(HOURS[(day + 1) % 7][0]);
  ['#status', '#status2'].forEach((s) => { $(s).textContent = text; $(s).classList.toggle('is-open', open); });
  const row = $('#hours tr[data-day="' + day + '"]');
  if (row) { row.className = 'today'; row.setAttribute('aria-current', 'date'); }

  // "Next fish fry" and "next chicken" lines
  document.querySelectorAll('.when').forEach((el) => {
    const d = +el.dataset.next, over = day === d && time >= HOURS[d][1];
    const n = over ? 7 : (d - day + 7) % 7;
    el.textContent = n === 0 ? el.dataset.what + ' is on today, until ' + clock(HOURS[d][1])
      : n === 1 ? el.dataset.what + ' is on tomorrow at ' + clock(HOURS[d][0])
        : el.dataset.what + ' is ' + n + ' days away';
  });

  // Menu tabs. Opens to fish on Fridays.
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  function pick(tab, scroll) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    const list = tab.parentElement;
    if (scroll) list.scrollTo({ left: tab.offsetLeft - 24, behavior: calm ? 'auto' : 'smooth' });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t, true));
    t.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      pick(next, true); next.focus({ preventScroll: true });
    });
  });
  if (day === 5) pick($('#t-fish'));

  // Tap wall: the glass slides under the tap you pull, then fills with that beer.
  const taps = [...document.querySelectorAll('.tap')];
  const rowEl = $('#tapRow'), glass = $('#glass'), stream = $('#stream');
  let current = taps[0], timer;
  function place() {
    rowEl.style.setProperty('--x', current.offsetLeft + current.offsetWidth / 2 + 'px');
  }
  function pull(tap) {
    clearTimeout(timer);
    current = tap;
    taps.forEach((t) => { t.setAttribute('aria-pressed', t === tap); t.classList.remove('pouring'); });
    const d = tap.dataset;
    rowEl.classList.add('empty');
    rowEl.classList.remove('pour');
    place();
    $('#beerName').textContent = d.name;
    $('#beerStyle').textContent = d.style + ', from $' + d.price;
    const box = $('#tapScroll');
    box.scrollTo({ left: tap.offsetLeft - box.clientWidth / 2 + tap.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' });
    timer = setTimeout(() => {
      $('#beer').setAttribute('fill', d.beer);
      stream.style.background = d.beer;
      rowEl.classList.remove('empty');
      rowEl.classList.add('pour');
      tap.classList.add('pouring');
      timer = setTimeout(() => { rowEl.classList.remove('pour'); tap.classList.remove('pouring'); }, calm ? 0 : 1500);
    }, calm ? 0 : 420);
  }
  taps.forEach((t) => t.addEventListener('click', () => pull(t)));
  taps[0].setAttribute('aria-pressed', 'true');
  place();
  window.addEventListener('resize', place);

  // Phone menu
  const top = $('.top'), btn = $('#menuBtn');
  function setMenu(on) {
    top.classList.toggle('menu-open', on);
    btn.setAttribute('aria-expanded', on);
    btn.textContent = on ? 'Close' : 'Menu';
  }
  btn.addEventListener('click', () => setMenu(!top.classList.contains('menu-open')));
  document.querySelectorAll('#links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && top.classList.contains('menu-open')) { setMenu(false); btn.focus(); } });
  document.addEventListener('click', (e) => { if (!top.contains(e.target)) setMenu(false); });
  window.addEventListener('resize', () => { if (innerWidth > 900) setMenu(false); });
})();
