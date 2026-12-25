// "How big will this thing actually get?" The cat, measured in gallons of milk, then the litter's first fourteen weeks.

const LB_PER_GALLON = 8.6;
const FULL = 24; // inches to the ear tips for a grown boy, sitting

// One entry per tick on the slider. Weights in lb [low, high], heights in inches.
const STAGES = [
  { weeks: 8,   tick: '8 wk',  girl: [2, 3],   boy: [3, 4],   h: [8.5, 9],   line: 'Fits in a soup pot. Has checked.' },
  { weeks: 12,  tick: '12 wk', girl: [3, 5],   boy: [4, 6],   h: [10.5, 11], line: 'Can climb anything in the house, including your bare leg.' },
  { weeks: 26,  tick: '6 mo',  girl: [7, 10],  boy: [9, 12],  h: [15.5, 17], line: 'All legs and tail. The counter is within reach now, and so is your sandwich.' },
  { weeks: 39,  tick: '9 mo',  girl: [9, 12],  boy: [12, 16], h: [18, 19.5], line: 'Drinks with one paw in the water bowl. You own a second mop.' },
  { weeks: 52,  tick: '1 yr',  girl: [10, 14], boy: [14, 18], h: [19.5, 21.5], line: 'Most cats are done growing at this point. This one is asking about lunch.' },
  { weeks: 104, tick: '2 yr',  girl: [12, 15], boy: [18, 22], h: [21, 23.5], line: 'Your lap seats one. There will be cat left over on both sides.' },
  { weeks: 156, tick: '3 yr',  girl: [12, 15], boy: [18, 22], h: [21.5, 24], line: 'Takes the middle of the couch. You may have an armrest.' },
  { weeks: 208, tick: '4 yr',  girl: [12, 15], boy: [18, 22], h: [21.5, 24], line: { boy: 'Full size, probably. The couch is his. You are visiting.', girl: 'Full size, probably. The couch is hers. You are visiting.' } },
];

const WORDS = ['zero', 'one', 'two', 'three'];
const mix = (a, b, f) => a + (b - a) * f;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

function at(t, sex) {
  const i = Math.min(Math.floor(t), STAGES.length - 2);
  const f = t - i, a = STAGES[i], b = STAGES[i + 1], s = sex === 'boy' ? 1 : 0;
  const lo = mix(a[sex][0], b[sex][0], f), hi = mix(a[sex][1], b[sex][1], f);
  const line = STAGES[Math.round(t)].line;
  return {
    weeks: mix(a.weeks, b.weeks, f), lo: Math.round(lo), hi: Math.round(hi),
    gallons: (lo + hi) / 2 / LB_PER_GALLON, inches: mix(a.h[s], b.h[s], f), line: line[sex] || line,
  };
}

function ageWords(weeks) {
  if (weeks < 14) return `${Math.round(weeks)} weeks old`;
  const months = Math.round(weeks / 4.345);
  if (months < 12) return `${months} months old`;
  const halves = Math.round(weeks / 26), years = Math.floor(halves / 2);
  if (halves % 2) return `${years} and a half years old`;
  return years === 1 ? '1 year old' : `${years} years old`;
}

function gallonWords(g) {
  const q = Math.max(1, Math.round(g * 4)), whole = Math.floor(q / 4), part = q % 4;
  if (!whole) return ['', 'a quarter gallon', 'half a gallon', 'three quarters of a gallon'][part];
  if (!part) return whole === 1 ? 'one gallon' : `${WORDS[whole]} gallons`;
  return `${WORDS[whole]} and ${['', 'a quarter', 'a half', 'three quarter'][part]} gallons`;
}

const OUTLINE = 'M42 22 V32 C42 42 8 62 8 94 V182 Q8 197 23 197 H97 Q112 197 112 182 V74 C112 48 98 36 78 34 V22 Z';
const HOLE = 'M83 53 C93 54 98 62 98 74 V89 Q98 95 92 94 C84 92 79 84 79 76 V57 Q79 53 83 53 Z';

const jug = (n, cap) => `
<svg class="gr-jug" viewBox="0 0 120 200" aria-hidden="true">
  <defs>
    <clipPath id="gr-c${n}"><path clip-rule="evenodd" d="${OUTLINE} ${HOLE}"/></clipPath>
    <linearGradient id="gr-m${n}" x1="0" x2="1"><stop offset="0" stop-color="#e9e0f1"/><stop offset=".22" stop-color="#fff"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#ded1ea"/></linearGradient>
  </defs>
  <g clip-path="url(#gr-c${n})">
    <rect width="120" height="200" fill="#fff" opacity=".3"/>
    <g class="gr-milk"><rect x="-60" y="0" width="240" height="260" fill="url(#gr-m${n})"/><rect x="-60" y="0" width="240" height="3" fill="#e6dcf0"/></g>
    <path d="M8 94 C30 101 90 101 112 94" fill="none" stroke="#4a2857" stroke-opacity=".16" stroke-width="2"/>
    <path d="M17 104 V178" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>
    <path d="M46 40 C40 50 24 60 19 78" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
    <path d="M104 100 V186" stroke="#4a2857" stroke-width="10" opacity=".06"/>
  </g>
  <path fill="none" stroke="#5b3a69" stroke-width="2.4" stroke-linejoin="round" d="${OUTLINE} ${HOLE}"/>
  <path d="M38 6 Q38 2 42 2 H78 Q82 2 82 6 V21 Q82 24 79 24 H41 Q38 24 38 21 Z" fill="${cap}"/>
  <path d="M46 7 V20 M53 7 V20 M60 7 V20 M67 7 V20 M74 7 V20" stroke="#241029" stroke-opacity=".22" stroke-width="2"/>
  <text x="60" y="143" text-anchor="middle" class="gr-jug-a">1 gallon</text>
  <text x="60" y="163" text-anchor="middle" class="gr-jug-b">8.6 lb</text>
</svg>`;

// Where the milk line sits for a jug that is f full. The top fifth of the milk lives in the narrow shoulders.
const levelY = (f) => (f <= 0 ? 204 : f < 0.82 ? 196 - (f / 0.82) * 104 : 92 - ((f - 0.82) / 0.18) * 48);

// Cutouts come with uneven empty margins. Find the real cat so its feet touch the floor and its ears hit the height line.
function measure(img) {
  const w = 120, h = Math.round((w * img.naturalHeight) / img.naturalWidth);
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const px = ctx.getImageData(0, 0, w, h).data;
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 90) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
  }
  if (x1 <= x0) return { l: 0, r: 0, b: 0, tall: 1, ratio: w / h };
  return { l: x0 / w, r: 1 - x1 / w, b: 1 - y1 / h, tall: (y1 - y0) / h, ratio: (x1 - x0) / (y1 - y0) };
}

export function growth(el, data) {
  const parent = (n) => data.parents.find((p) => p.name === n);
  const dad = parent(data.litter.king), mom = parent(data.litter.queen);
  const clue = dad && mom ? ` The best clue for this litter is the parents: ${dad.name} is ${dad.weight} and ${mom.name} is ${mom.weight}.` : '';

  el.innerHTML = `
  <div class="wrap gr-head">
    <h2 class="title">How big will this thing actually get?</h2>
    <p class="lede">This is Wisconsin, so we measure in milk. One gallon weighs about 8.6 pounds, and you already know what that does to your arm. Drag the slider. The shadow on the wall is what you are signing up for.</p>
  </div>
  <div class="gr-stage">
    <div class="gr-wall">
      <div class="gr-wall-in">
        <div class="gr-read">
          <p class="gr-lb"><span class="gr-num"></span> <span class="gr-unit">lb</span></p>
          <p class="gr-gal"></p>
          <p class="gr-line"></p>
        </div>
        <div class="gr-scene">
          <div class="gr-cat">
            <p class="gr-mark"><span></span></p>
            <img class="gr-ghost" src="img/cat-adult.webp" alt="" hidden>
            <img class="gr-adult" src="img/cat-adult.webp" alt="" hidden>
            <img class="gr-kitten" src="img/cat-kitten.webp" alt="" hidden>
          </div>
          <div class="gr-jugs">${jug(1, '#4fb0e8')}${jug(2, '#f0508c')}${jug(3, '#129c90')}</div>
        </div>
      </div>
    </div>
    <div class="gr-floor">
      <div class="wrap">
        <div class="gr-row">
          <p class="gr-age" id="gr-age"></p>
          <fieldset class="gr-sex">
            <legend class="vh">Boy or girl</legend>
            <label><input type="radio" name="gr-sex" value="boy" checked><span>Boy</span></label>
            <label><input type="radio" name="gr-sex" value="girl"><span>Girl</span></label>
          </fieldset>
        </div>
        <input class="gr-range" type="range" min="0" max="${STAGES.length - 1}" step="0.05" value="0" aria-label="Age of the cat">
        <div class="gr-ticks" aria-hidden="true">${STAGES.map((s) => `<span>${s.tick}</span>`).join('')}</div>
        <p class="vh" aria-live="polite" id="gr-say"></p>
      </div>
    </div>
  </div>
  <div class="wrap">
    <p class="gr-note">Drawn roughly to scale: a gallon jug is about 10 inches tall. These are typical ranges, not promises, and Maine Coons keep growing until they are 3 to 5 years old.${clue}</p>
    ${weeksHtml(data.litter)}
  </div>`;

  const $ = (s) => el.querySelector(s);
  const range = $('.gr-range'), scene = $('.gr-scene');
  const kitten = $('.gr-kitten'), adult = $('.gr-adult'), ghost = $('.gr-ghost');
  const mark = $('.gr-mark'), markText = $('.gr-mark span');
  const jugs = [...el.querySelectorAll('.gr-jug')], milks = jugs.map((j) => j.querySelector('.gr-milk'));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let goal, now, frame = 0, last = 0;

  function fit(img) {
    const go = () => {
      const m = measure(img);
      img.style.height = `calc(var(--in) * ${FULL / m.tall})`;
      img.style.right = `calc(var(--in) * ${(-m.r * FULL * img.naturalWidth) / img.naturalHeight / m.tall})`;
      img.style.bottom = `calc(var(--in) * ${(-m.b * FULL) / m.tall})`;
      img.style.transformOrigin = `${(1 - m.r) * 100}% ${(1 - m.b) * 100}%`;
      if (img === adult) scene.style.setProperty('--cat', clamp(m.ratio * FULL, 12, 19).toFixed(2));
      img.hidden = false;
    };
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
  }
  [kitten, adult, ghost].forEach(fit);

  function paint(slosh) {
    const s = now.inches / FULL;
    // The kitten hands over to the grown cat at about five months. The adult arrives first, so nothing goes see-through.
    kitten.style.transform = adult.style.transform = `scale(${s})`;
    adult.style.opacity = clamp(now.grown * 2, 0, 1);
    kitten.style.opacity = clamp(2 - now.grown * 2, 0, 1);
    ghost.style.transform = `scale(${now.full / FULL})`;
    ghost.style.opacity = 0.13 * clamp((now.full - now.inches) / 3, 0, 1);
    mark.style.bottom = `calc(var(--in) * ${now.inches})`;
    markText.textContent = `${Math.round(now.inches)} in tall`;
    jugs[2].style.opacity = now.third;
    milks.forEach((m, i) => {
      const f = clamp(now.gallons - i, 0, 1);
      m.setAttribute('transform', `translate(0 ${levelY(f).toFixed(2)}) rotate(${f > 0 && f < 1 ? slosh.toFixed(2) : 0} 60 0)`);
    });
  }

  function step(time) {
    const k = 1 - Math.exp(-Math.min(50, time - last || 16) / 85);
    last = time;
    let moving = false;
    const slosh = clamp((goal.gallons - now.gallons) * 26, -9, 9);
    for (const key in goal) {
      const d = goal[key] - now[key];
      if (Math.abs(d) < 0.002) now[key] = goal[key]; else { now[key] += d * k; moving = true; }
    }
    paint(moving ? slosh : 0);
    frame = moving ? requestAnimationFrame(step) : 0;
  }

  function update() {
    const t = +range.value, sex = $('.gr-sex input:checked').value, c = at(t, sex);
    const age = ageWords(c.weeks), milk = `about ${gallonWords(c.gallons)} of milk`;
    $('.gr-num').textContent = `${c.lo} to ${c.hi}`;
    $('.gr-gal').textContent = `${milk[0].toUpperCase()}${milk.slice(1)}`;
    $('.gr-line').textContent = c.line;
    $('.gr-age').textContent = age[0].toUpperCase() + age.slice(1);
    const spoken = `${age}, ${sex}, ${c.lo} to ${c.hi} pounds, ${milk}`;
    range.setAttribute('aria-valuetext', spoken);
    range.style.setProperty('--p', t / (STAGES.length - 1));
    goal = { grown: t >= 1.6 ? 1 : 0, gallons: c.gallons, inches: c.inches, full: sex === 'boy' ? 24 : 21.5, third: sex === 'boy' ? 1 : 0 };
    if (!now || calm.matches) { now = { ...goal }; paint(0); } else if (!frame) { last = 0; frame = requestAnimationFrame(step); }
    return spoken;
  }

  range.addEventListener('input', update);
  // Arrow keys move a quarter of a stage, so the whole range is a reasonable number of presses.
  range.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 0.25, ArrowUp: 0.25, ArrowLeft: -0.25, ArrowDown: -0.25, PageUp: 1, PageDown: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    range.value = +range.value + d;
    update();
  });
  $('.gr-sex').addEventListener('change', () => { $('#gr-say').textContent = update(); });
  update();
}

// ---- The first fourteen weeks ----

const localDay = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const days = (a, b) => Math.round((b - a) / 864e5);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function weeksHtml(litter) {
  const born = localDay(litter.born), ready = localDay(litter.ready), d = new Date();
  const today = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const total = days(born, ready), age = days(born, today), left = total - age;
  const date = (x, year) => x.toLocaleDateString('en-US', { month: 'long', day: 'numeric', ...(year && { year: 'numeric' }) });
  const old = age < 7 ? plural(age, 'day') : [plural(Math.floor(age / 7), 'week'), age % 7 && plural(age % 7, 'day')].filter(Boolean).join(' and ');

  const steps = [
    { day: 0, name: 'Born', when: date(born), text: 'Eyes shut, ears flat, about a quarter pound each.' },
    { day: 7, name: 'Eyes open', when: '1 to 2 weeks', text: 'They can see now. They are not impressed.' },
    { day: 28, name: 'Walking and eating', when: 'About 4 weeks', text: 'First real food. Half goes in, half gets worn.' },
    { day: 35, name: 'Learning the house', when: '5 to 7 weeks', text: 'Litter box, kids, and the noise of the vacuum.' },
    { day: 42, name: 'First shots', when: '6 to 8 weeks', text: 'Then boosters every 3 to 4 weeks.' },
    { day: 84, name: 'Vet check', when: 'About 12 weeks', text: 'Nose to tail exam, and a microchip.' },
    { day: total, name: 'Delivery day', when: date(ready), text: 'We drive. You get the couch ready.' },
  ];

  // Steps are evenly spaced so each has room to be read; today sits proportionally between its two neighbors.
  const a = clamp(age, 0, total);
  let i = steps.findLastIndex((s) => s.day <= a);
  const pos = i >= steps.length - 1 ? steps.length - 1 : i + (a - steps[i].day) / (steps[i + 1].day - steps[i].day);
  i = Math.min(i, steps.length - 1);

  const state = age < 0 ? 'before' : left <= 0 ? 'after' : 'now';
  const intro = {
    before: `${litter.name} is due around ${date(born, true)}. Here is what happens before a kitten leaves our house.`,
    now: `${litter.name} was born ${date(born, true)}. ${left === 1 ? 'One more day' : `${left} more days`} and they start going home.`,
    after: `${litter.name} was born ${date(born, true)} and has been old enough to go home since ${date(ready, true)}.`,
  }[state];
  const tag = { before: ['Today', 'Not born yet'], now: ['Today', age ? `${old} old` : 'Born today'], after: ['Today', 'Ready to go home'] }[state];

  const todayLi = `<li class="gr-today${pos > 5 ? ' is-late' : ''}" aria-current="date"><strong>${tag[0]}</strong> <span>${tag[1]}</span></li>`;
  const items = steps.map((s, n) => {
    const done = state !== 'before' && s.day <= a;
    return `<li class="gr-step${done ? ' is-done' : ''}"><h4>${s.name}</h4><p class="gr-when">${s.when}</p><p>${s.text}</p></li>${n === i ? todayLi : ''}`;
  }).join('');

  return `<div class="gr-weeks">
    <h3 class="h3 gr-weeks-h">The first fourteen weeks</h3>
    <p class="gr-weeks-p">${intro}</p>
    <ol class="gr-collar" style="--pos:${pos.toFixed(3)}">${items}</ol>
  </div>`;
}
