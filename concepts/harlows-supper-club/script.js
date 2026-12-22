// Harlow's Supper Club concept: tonight's whiteboard, open/closed status, the crew's board editor, phone menu.
(function () {
  const $ = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  // Opening hours in Bonduel time. Index 0 is Sunday; null means closed.
  const HOURS = [[9, 14], null, [16, 20], null, [16, 20], [16, 21], [16, 20]];

  const parts = {};
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
    .formatToParts(new Date()).forEach((p) => { parts[p.type] = p.value; });
  const day = DAYS.indexOf(parts.weekday), time = +parts.hour + parts.minute / 60;
  const clock = (h) => (h > 12 ? h - 12 + ' pm' : h + ' am');

  // The next day the kitchen is open, counting today until closing time.
  let ahead = 0;
  while (!HOURS[(day + ahead) % 7] || (ahead === 0 && time >= HOURS[day][1])) ahead++;
  const next = (day + ahead) % 7, open = ahead === 0 && time >= HOURS[day][0];
  const status = $('#status');
  status.textContent = open ? 'Open now until ' + clock(HOURS[day][1])
    : ahead === 0 ? 'Open today at ' + clock(HOURS[day][0])
      : 'Closed now, open ' + (ahead === 1 ? 'tomorrow' : DAYS[next]) + ' at ' + clock(HOURS[next][0]);
  status.classList.toggle('is-open', open);
  const row = $('#hours tr[data-day="' + day + '"]');
  row.className = 'today';
  row.setAttribute('aria-current', 'date');
  $('.nights li[data-day="' + next + '"]').classList.add('on');

  // The whiteboard. Each night's specials write themselves on, line by line.
  const tabs = all('.magnets [role="tab"]'), sheets = all('.sheet');
  function pick(d) {
    tabs.forEach((t) => {
      const on = t.id === 't' + d;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    sheets.forEach((s) => {
      const on = s.id === 'b' + d;
      s.hidden = !on;
      s.classList.remove('writing');
      if (!on) return;
      s.querySelectorAll('h2, li, p').forEach((el, i) => el.style.setProperty('--i', i));
      void s.offsetWidth; // restart the animation
      s.classList.add('writing');
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t.id.slice(1)));
    t.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const n = tabs[(i + step + tabs.length) % tabs.length];
      pick(n.id.slice(1));
      n.focus();
    });
  });
  all('[data-pick]').forEach((a) => a.addEventListener('click', () => pick(a.dataset.pick)));

  // Crew editor (demo): saved in this browser only.
  const KEY = 'harlows-board-', text = $('#cText'), sel = $('#cDay'), msg = $('#cMsg');
  const store = { get: (d) => { try { return localStorage.getItem(KEY + d); } catch (e) { return null; } },
    set: (d, v) => { try { v === null ? localStorage.removeItem(KEY + d) : localStorage.setItem(KEY + d, v); } catch (e) { /* private window */ } } };
  const listOf = (d) => $('#b' + d + ' ul');
  const toText = (d) => [...listOf(d).children].map((li) => [...li.children].map((c) => c.textContent).filter(Boolean).join('  ')).join('\n');
  const original = {};
  sheets.forEach((s) => { original[s.dataset.day] = toText(s.dataset.day); });
  function write(d, value) {
    const lines = value.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 9);
    listOf(d).replaceChildren(...lines.map((l) => {
      // The price is whatever follows two spaces, or a dollar amount at the end.
      const m = l.match(/^(.*?)\s{2,}(.+)$/) || l.match(/^(.*?)[\s,-]+(\$?\d+(?:\.\d\d)?)$/) || [0, l, ''];
      const li = document.createElement('li'), name = document.createElement('span'), price = document.createElement('b');
      name.textContent = m[1];
      price.textContent = /^\d/.test(m[2]) ? '$' + m[2] : m[2];
      li.append(name, ' ', price);
      return li;
    }));
  }
  sheets.forEach((s) => { const v = store.get(s.dataset.day); if (v) write(s.dataset.day, v); });
  const load = () => { text.value = toText(sel.value); msg.textContent = ''; };
  sel.value = String(next);
  load();
  sel.addEventListener('change', load);
  $('#crewForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!text.value.trim()) { msg.textContent = 'Type at least one special first.'; text.focus(); return; }
    write(sel.value, text.value);
    store.set(sel.value, text.value);
    msg.textContent = DAYS[sel.value] + '’s board is up.';
    $('#board').scrollIntoView();
    pick(sel.value);
  });
  $('#cReset').addEventListener('click', () => {
    write(sel.value, original[sel.value]);
    store.set(sel.value, null);
    load();
    pick(sel.value);
    msg.textContent = 'The old board is back.';
  });
  pick(next);

  // Phone menu
  const top = $('.top'), btn = $('#menuBtn');
  function setMenu(on) {
    top.classList.toggle('menu-open', on);
    btn.setAttribute('aria-expanded', on);
    btn.textContent = on ? 'Close' : 'Menu';
  }
  btn.addEventListener('click', () => setMenu(!top.classList.contains('menu-open')));
  all('#links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && top.classList.contains('menu-open')) { setMenu(false); btn.focus(); } });
  document.addEventListener('click', (e) => { if (!top.contains(e.target)) setMenu(false); });
})();
