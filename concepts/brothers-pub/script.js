// Brothers' Pub concept: menu tabs, today's hours, fish-fry countdown, scroll reveal.
(function () {
  // Menu tabs (keyboard: left/right arrows)
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  function select(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const next = tabs[(i + d + tabs.length) % tabs.length];
      select(next); next.focus();
    });
  });
  // On Fridays, open straight to the fish menu
  const now = new Date();
  if (now.getDay() === 5) select(document.getElementById('t-fish'));

  // Highlight today in the hours table
  const row = document.querySelector('#hoursTable tr[data-day="' + now.getDay() + '"]');
  if (row) row.classList.add('today');

  // Fish fry countdown
  const cd = document.getElementById('fishCountdown');
  if (cd) {
    const days = (5 - now.getDay() + 7) % 7;
    cd.textContent = days === 0 ? 'Fish fry is TONIGHT.'
      : days === 1 ? 'Fish fry is tomorrow. Plan accordingly.'
      : 'Next fish fry: ' + days + ' days out.';
  }

  // Phone menu
  const hdr = document.querySelector('.top');
  const menuBtn = document.getElementById('menu-btn');
  function setMenu(open) {
    hdr.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
  }
  menuBtn.addEventListener('click', () => setMenu(!hdr.classList.contains('menu-open')));
  hdr.querySelectorAll('.links a').forEach((l) => l.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', (e) => { if (!hdr.contains(e.target)) setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 860) setMenu(false); });

  // Reveal on scroll
  const els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.15 });
    els.forEach((el) => io.observe(el));
  } else els.forEach((el) => el.classList.add('in'));
})();
