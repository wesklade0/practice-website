// Behnke Excavating concept: scroll reveals + "how deep is my job" soil slider.
(function () {
  // Phone menu: opens under the header, closes on tap, Escape, outside tap or resize
  var hdr = document.getElementById('top'), menuBtn = document.getElementById('menu-btn');
  function setMenu(open) {
    hdr.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
  }
  if (hdr && menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(!hdr.classList.contains('menu-open')); });
    hdr.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (!hdr.contains(e.target)) setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) setMenu(false); });
  }

  // Fade sections in as they scroll into view
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Depth slider: what kind of work happens at each depth (general guide only)
  var jobs = [
    { max: 0,  title: 'Surface work',            text: 'Brush and stump clearing, scraping, and getting the site ready to look at.', tip: 'Tip: walk the lot with us before anything gets dug.' },
    { max: 1,  title: 'Topsoil & landscaping',   text: 'Strip and stockpile topsoil, rough grade yards and shape lawns.',            tip: 'Tip: save good topsoil to spread back when the job is done.' },
    { max: 2,  title: 'Driveways & grading',     text: 'Cut in a driveway or pad and build up a solid gravel base.',                tip: 'Tip: good drainage matters more than thick gravel.' },
    { max: 3,  title: 'Shop & pole shed pads',   text: 'Pads and post holes for garages, shops and pole buildings.',               tip: 'Tip: ask about drainage around the building before the slab goes in.' },
    { max: 5,  title: 'Footings & water lines',  text: 'In Wisconsin, footings and water lines usually go below the frost line, about 4 ft or more.', tip: 'Tip: your town or county sets the exact depth. Ask before you build.' },
    { max: 6,  title: 'Trenches & drain tile',   text: 'Utility trenches, drain tile and culverts dug to depth and backfilled tight.', tip: 'Tip: call 811 at least 3 working days before any dig.' },
    { max: 9,  title: 'Basements',               text: 'Full basements dug square and level, with room to work around the walls.',  tip: 'Tip: plan where the dirt pile goes. A basement makes a lot of it.' },
    { max: 12, title: 'Deep digs & ponds',       text: 'Ponds, deep utility work and big cuts through sand and glacial stone.',    tip: 'Tip: deep digs may need a permit. We can help you find out.' }
  ];

  var range = document.getElementById('depthRange');
  if (!range) return;
  var ft = document.getElementById('depthFt');
  var title = document.getElementById('depthTitle');
  var text = document.getElementById('depthText');
  var tip = document.getElementById('depthTip');
  var bucket = document.getElementById('bucket');
  var hole = document.getElementById('soilHole');
  var soil = document.querySelector('.soil');
  var GROUND = 70; // px of sky above ground in the soil picture

  function update() {
    var d = Number(range.value);
    var job = jobs.find(function (j) { return d <= j.max; }) || jobs[jobs.length - 1];
    ft.textContent = d;
    title.textContent = job.title;
    text.textContent = job.text;
    tip.textContent = job.tip;
    var pxPerFt = (soil.clientHeight - GROUND) / 12;
    var y = d * pxPerFt;
    hole.style.height = Math.max(0, y) + 'px';
    bucket.style.transform = 'translateY(' + (y - 58) + 'px)';
    range.setAttribute('aria-valuetext', d + ' feet: ' + job.title);
  }
  range.addEventListener('input', update);
  window.addEventListener('resize', update);
  update();

  // Nudge the bucket once when the section first shows, so people see it moves
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var shown = false;
    new IntersectionObserver(function (entries, obs) {
      if (entries[0].isIntersecting && !shown) {
        shown = true; obs.disconnect();
        var start = Number(range.value), steps = [4, 7, start], i = 0;
        var t = setInterval(function () {
          range.value = steps[i++]; update();
          if (i >= steps.length) clearInterval(t);
        }, 650);
      }
    }, { threshold: 0.5 }).observe(soil);
  }
})();
