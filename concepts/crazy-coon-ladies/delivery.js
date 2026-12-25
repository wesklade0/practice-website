// Delivery section: the ZIP checker with its map, and the hand-over sheet.
// Everything on the map is placed from business.home_lat, home_lng and delivery_miles in content.json.
// data/map.json holds the drawn map plus its projection numbers. data/zips.json is only loaded when someone starts typing.

// [town, state, lat, lng, label side, smallest map width that shows it]
const TOWNS = [
  ['Wausau', 'WI', 44.959, -89.63, 's', 0],
  ['Green Bay', 'WI', 44.519, -88.02, 'e', 0],
  ['Madison', 'WI', 43.073, -89.401, 'w', 360],
  ['Milwaukee', 'WI', 43.039, -87.906, 'w', 0],
  ['Eau Claire', 'WI', 44.811, -91.498, 'w', 0],
  ['La Crosse', 'WI', 43.801, -91.239, 'e', 0],
  ['Superior', 'WI', 46.721, -92.104, 'e', 0],
  ['Rhinelander', 'WI', 45.637, -89.412, 'e', 0],
  ['Stevens Point', 'WI', 44.524, -89.574, 'e', 360],
  ['Appleton', 'WI', 44.262, -88.415, 'e', 560],
  ['Marshfield', 'WI', 44.669, -90.172, 'w', 560],
  ['Antigo', 'WI', 45.14, -89.152, 'e', 560],
  ['Oshkosh', 'WI', 44.025, -88.543, 'e', 900],
  ['Sturgeon Bay', 'WI', 44.834, -87.377, 'e', 900],
  ['Ashland', 'WI', 46.592, -90.884, 's', 560],
  ['Minneapolis', 'MN', 44.978, -93.265, 's', 900],
  ['Iron Mountain', 'MI', 45.82, -88.066, 'e', 700],
];
const STATE_BY_PREFIX = { 53: 'WI', 54: 'WI', 55: 'MN', 56: 'MN', 48: 'MI', 49: 'MI', 50: 'IA', 51: 'IA', 52: 'IA', 60: 'IL', 61: 'IL', 62: 'IL' };
const RAD = Math.PI / 180;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function milesBetween(a, b) {
  const h = Math.sin((b.lat - a.lat) * RAD / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin((b.lng - a.lng) * RAD / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}
// A point `miles` away from `a` in compass direction `deg`.
function offset(a, miles, deg) {
  const d = miles / 3958.8, la = a.lat * RAD, t = deg * RAD;
  const lat = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(t));
  return { lat: lat / RAD, lng: a.lng + Math.atan2(Math.sin(t) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(lat)) / RAD };
}

const KITTEN = `<path d="M-9-3-8-13-3-9a12 12 0 0 1 6 0L8-13 9-3A9.5 9 0 1 1-9-3Z" fill="#fff"/><path d="m-6.5-6 .3-3.5 2.6 1.900zM6.5-6l-.3-3.5-2.6 1.900z" fill="#f0508c"/><g fill="#241029"><ellipse cx="-3.7" cy="0" rx="1.5" ry="1.9"/><ellipse cx="3.7" cy="0" rx="1.5" ry="1.9"/><path d="M-1.3 3h2.600L0 4.500z"/></g>`;
// Side view, facing right, standing on (0,0).
const CAR = `
  <path d="M-46-9v-21l5-19q1-4 5-4H8q4 0 6 3l12 18 17 4q5 1 5 7v12Z" fill="#f58220" stroke="#241029" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M-39-28l4-17q1-3 3-3H-6v20Z" fill="#fff"/><path d="M0-48h6q2 0 4 2l11 18H0Z" fill="#fff" stroke="#241029" stroke-width="1.5"/>
  <path d="M-39-28l4-17q1-3 3-3H-6v20Z" fill="#8a5bd8" stroke="#241029" stroke-width="1.5"/>
  <g transform="translate(-20.5-34)scale(.86)" class="dl-kit">${KITTEN}</g>
  <path d="M-29-47v19M-12-47v19" stroke="#241029" stroke-width="1.4"/>
  <path d="M-46-19H48" stroke="#241029" stroke-width="1.5"/><path d="M43-26h5v5h-5z" fill="#fff" stroke="#241029" stroke-width="1.5"/>
  <g fill="#241029"><circle cx="-26" cy="-8" r="9"/><circle cx="27" cy="-8" r="9"/></g><g fill="#fff"><circle cx="-26" cy="-8" r="3.5"/><circle cx="27" cy="-8" r="3.5"/></g>`;

export function delivery(el, data) {
  const { business: b, terms } = data;
  const home = { lat: +b.home_lat, lng: +b.home_lng };
  const reach = +b.delivery_miles;
  const homeName = b.home_town.split(',')[0];

  const goods = [
    ['One kitten', 'In the carrier, probably singing.'],
    ['Vaccination and vet records', 'Every shot and check-up so far, with dates, ready for your own vet.'],
    ['Registration papers', 'Who the parents are, on paper.'],
    ['Signed contract', 'It includes the health guarantee. We go through it together before you sign.'],
    ['A bag of the food they already eat', 'New house, same dinner. It is easier on a small stomach.'],
    ['A blanket that smells like mom', 'For the first few nights. Please do not wash it yet.'],
  ];

  el.innerHTML = `
  <div class="wrap dl-top">
    <h2 class="title dl-title">Crazy enough to drive a cat to your house</h2>
    <p class="lede">When your kitten is ready, we put it in our car and bring it to you. No shipping, no airport cargo, no meeting a stranger in a parking lot. Just a knock on your door and a passenger with opinions about the trip.</p>
  </div>
  <div class="dl-stage">
    <div class="wrap dl-over">
      <div class="dl-panel">
        <h3 class="h3">Can you bring one to me?</h3>
        <form class="dl-form" novalidate>
          <label for="dl-zip">Your ZIP code</label>
          <div class="dl-row">
            <input id="dl-zip" name="zip" class="dl-plate" type="text" inputmode="numeric" pattern="[0-9]{5}" maxlength="5" autocomplete="postal-code" enterkeyhint="go" aria-describedby="dl-answer">
            <button class="dl-go" type="submit">Check</button>
          </div>
        </form>
        <div class="dl-answer" id="dl-answer" role="status">
          <p>We start in ${esc(homeName)} and go up to ${reach} miles in any direction. On the map, that is the dark circle.</p>
        </div>
      </div>
    </div>
    <div class="dl-map"></div>
  </div>
  <div class="wrap dl-hand">
    <figure class="dl-door">
      <svg viewBox="0 0 300 200" aria-hidden="true"><g fill="none" stroke="#d9c9ea" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="M126 66q0-18 24-18t24 18"/><path d="M92 82q0-16 16-16h84q16 0 16 16v66q0 10-10 10H102q-10 0-10-10Z"/><rect x="112" y="82" width="76" height="60" rx="10"/></g><g transform="translate(150 118)scale(2.3)">${KITTEN}</g><path d="M124 83v58M134 83v58M166 83v58M176 83v58" stroke="#d9c9ea" stroke-width="2.5"/><path d="M52 158h196" stroke="#d9c9ea" stroke-width="2.5" stroke-linecap="round"/></svg>
      <img src="img/door.webp" width="1200" height="800" loading="lazy" decoding="async" alt="A Maine Coon kitten looking out of its carrier on a snowy doorstep">
    </figure>
    <div class="dl-sheet">
      <h3 class="h3">What comes in the car</h3>
      <p class="dl-sheet-note">We tick these off with you at the door.</p>
      <ul>${goods.map(([t, d], i) => `
        <li><svg viewBox="0 0 34 30" aria-hidden="true"><rect x="2" y="6" width="21" height="21" rx="3"/><path d="${['M7 15q4 3 6 8 5-13 17-20', 'M6 14q5 4 7 9 4-11 15-19', 'M8 16q3 2 5 7 6-14 18-19'][i % 3]}"/></svg>
          <div><strong>${t}</strong><span>${d}</span></div></li>`).join('')}
      </ul>
      <div class="dl-sign" aria-hidden="true"><div><svg viewBox="0 0 150 44"><path d="M6 32C16 8 28 2 27 14S12 38 20 36s14-20 20-20-6 18 1 18 9-14 14-14-2 13 4 13 8-19 13-27 7 4 1 14-6 15 1 13 9-13 14-13 0 12 6 11 6-9 12-10 14 2 34-4"/></svg><span>Us</span></div><div><span>You</span></div></div>
      <p class="sample">Example terms. This list is a stand-in until the breeder confirms what she sends home.</p>
    </div>
  </div>`;

  const door = el.querySelector('.dl-door img');
  door.addEventListener('error', () => { door.style.opacity = 0; });

  const stage = el.querySelector('.dl-stage');
  const mapBox = el.querySelector('.dl-map');
  const panel = el.querySelector('.dl-panel');
  const form = el.querySelector('.dl-form');
  const input = form.elements.zip;
  const answer = el.querySelector('.dl-answer');
  const map = makeMap(mapBox, panel, { home, reach, homeName });

  // ZIP list: "City:" then 8 characters per ZIP (4 for the ZIP, 2 latitude, 2 longitude, all base 36).
  let zips;
  const loadZips = () => (zips ??= fetch('data/zips.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((all) => {
      const out = new Map();
      for (const state in all) for (const row of all[state].split('|')) {
        const [city, packed] = row.split(':');
        for (let i = 0; i < packed.length; i += 8) {
          const n = (from, to) => parseInt(packed.slice(i + from, i + to), 36);
          out.set(String(n(0, 4)), { city, state, lat: 36 + n(4, 6) * 0.0125, lng: -98 + n(6, 8) * 0.0125 });
        }
      }
      return out;
    }).catch((e) => { zips = null; throw e; }));
  input.addEventListener('focus', () => loadZips().catch(() => {}), { once: true });
  input.addEventListener('input', () => { const v = input.value.replace(/\D/g, ''); if (v !== input.value) input.value = v; input.removeAttribute('aria-invalid'); });

  const say = (kind, big, text, link) => {
    answer.dataset.kind = kind;
    answer.innerHTML = `${big ? `<p class="dl-big">${esc(big)}</p>` : ''}<p>${esc(text)}</p>${link ? `<a class="${kind === 'yes' ? 'btn' : 'link'}" href="#apply">${esc(link)}</a>` : ''}`;
  };
  const fix = (big, text) => { map.reset(); say('fix', big, text); input.setAttribute('aria-invalid', 'true'); input.focus(); input.select(); };

  let turn = 0;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const mine = ++turn;
    const zip = input.value.trim();
    if (zip.length < 5) return fix(zip ? 'Keep going' : 'Type your ZIP first', zip ? `That is ${zip.length} ${zip.length === 1 ? 'digit' : 'digits'}. A ZIP code has five, like 54481.` : 'Five digits, like 54481. The car is waiting.');
    if (+zip < 501) return fix('Check that ZIP', `No town uses ${zip}. Look at the digits and try again.`);
    let list;
    try { list = await loadZips(); } catch {
      if (mine === turn) { map.reset(); say('fix', 'The ZIP list did not load', 'Check your connection and press Check again. Or skip this and ask us directly.', 'Ask us about delivery'); }
      return;
    }
    if (mine !== turn) return;
    input.removeAttribute('aria-invalid');
    const to = list.get(zip);
    const weeks = terms?.ready_weeks ? `A ${terms.ready_weeks}-week-old kitten` : 'A kitten';
    const why = `We don't ship. ${weeks} does not belong in a cargo hold, and we want to put yours in your arms ourselves.`;

    if (!to) {
      const st = STATE_BY_PREFIX[zip.slice(0, 2)];
      if (st) return fix('We can\'t find that one', `${zip} is not on our list for ${st}. Check the digits, or try the ZIP of the next town over.`);
      map.reset();
      return say('no', 'Too far, if that ZIP is right', `${zip} is not in Wisconsin or a state next door. ${why} If you live closer than that, check the digits.`);
    }

    if (matchMedia('(pointer: coarse)').matches) input.blur();
    if (matchMedia('(max-width: 899px)').matches && mapBox.getBoundingClientRect().bottom > innerHeight + 40) {
      stage.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    const miles = milesBetween(home, to);
    const kind = miles <= reach ? 'yes' : miles <= reach * 1.6 ? 'ask' : 'no';
    say('go', '', `Driving toward ${to.city}…`);
    await map.drive(to, kind);
    if (mine !== turn) return;

    const about = kind === 'yes' ? Math.max(1, Math.floor(miles)) : Math.ceil(miles);
    const crow = `roughly ${about.toLocaleString('en-US')} ${about === 1 ? 'mile' : 'miles'} from us in a straight line`;
    if (kind === 'yes') {
      say('yes', `Yes, we'll bring your kitten to ${to.city}`, miles < 6 ? `You are ${crow}. That makes us neighbors. Sorry about the meowing.` : `You are ${crow}. The road is longer, and so is the meowing.`, 'Ask about a kitten');
    } else if (kind === 'ask') {
      say('ask', 'That\'s a bit far. Ask us.', `${to.city} is ${crow}, and we normally stop at ${reach}. Tell us where you are and we'll give you a straight answer.`, 'Ask us about the drive');
    } else {
      say('no', `No, ${to.city} is too far`, `It is ${crow}. ${why} A good breeder closer to you is the better plan.`);
    }
    if (kind !== 'no') {
      const town = `${to.city}, ${to.state} ${zip}`;
      try { sessionStorage.setItem('ccl-town', town); } catch { /* private mode: the event below still fills the form */ }
      dispatchEvent(new CustomEvent('ccl:town', { detail: town }));
    }
  });
}

function makeMap(box, panel, { home, reach, homeName }) {
  let geo, view, W = 0, H = 0, trip = null, frame = 0;
  box.innerHTML = `<svg role="img" aria-label="Map of Wisconsin with a circle showing ${reach} miles around ${esc(homeName)}">
    <g class="dl-geo"></g><g class="dl-names"></g><g class="dl-route"></g><g class="dl-pins"></g><g class="dl-car">${CAR}</g></svg>`;
  const svg = box.firstElementChild;
  const layer = (n) => svg.querySelector('.dl-' + n);
  const car = layer('car');

  // Lambert conic, same numbers the map file was drawn with.
  const units = (p) => {
    const q = geo.proj, r = q.f / Math.tan(Math.PI / 4 + p.lat * RAD / 2) ** q.n, a = q.n * (p.lng - q.lon0) * RAD;
    return [q.x + q.k * r * Math.sin(a), q.y + q.k * r * Math.cos(a)];
  };
  const place = (p) => { const [x, y] = units(p); return [x * view.s + view.x, y * view.s + view.y]; };
  const putCar = (x, y, flip, tilt = 0) => car.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})rotate(${tilt.toFixed(1)})scale(${flip ? -view.car : view.car} ${view.car})`);

  function draw() {
    W = box.clientWidth; H = box.clientHeight;
    if (!geo || !W) return;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const ring = Array.from({ length: 73 }, (_, i) => offset(home, reach, 200 + i * 5));
    const ringU = ring.map(units);
    // Fit Wisconsin and the whole circle into the part of the map the panel does not cover.
    const xs = ringU.map((p) => p[0]), ys = ringU.map((p) => p[1]), [x0, y0, x1, y1] = geo.wiBox;
    const fit = [Math.min(x0, ...xs), Math.min(y0, ...ys), Math.max(x1, ...xs), Math.max(y1, ...ys)];
    const wide = matchMedia('(min-width: 900px)').matches;
    const pr = panel.getBoundingClientRect(), br = box.getBoundingClientRect();
    const left = wide ? pr.right - br.left + 24 : 14, pad = wide ? 34 : 16;
    const s = Math.min((W - left - pad) / (fit[2] - fit[0]), (H - pad * 2) / (fit[3] - fit[1]));
    const room = W - left - pad - (fit[2] - fit[0]) * s;
    view = { s, x: left + room * 0.45 - fit[0] * s, y: (H - (fit[1] + fit[3]) * s) / 2, car: W < 560 ? 0.72 : W < 1000 ? 0.95 : 1.1 };

    const line = (d, c) => `<path class="${c}" d="${d}"/>`;
    const ringD = 'M' + ringU.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z';
    layer('geo').innerHTML = `<g transform="translate(${view.x} ${view.y})scale(${s})">
      ${line(geo.land, 'dl-land')}${line(geo.outer, 'dl-outer')}${line(geo.states, 'dl-states')}${line(geo.wi, 'dl-wi')}
      ${line(ringD, 'dl-ring')}${line(geo.counties, 'dl-counties')}${line(geo.wi, 'dl-wi-edge')}</g>
      <path id="dl-arc" fill="none" d="M${ring.map((_, i) => place(offset(home, reach * 1.045, 200 + i * 5)).map((v) => v.toFixed(1)).join(' ')).join('L')}"/>`;
    layer('names').innerHTML = names(wide);
    if (trip) finish(); else idle();
  }

  function names() {
    const dest = trip && place(trip.to);
    const text = (x, y, t, c, a = 'middle') => `<text class="${c}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}">${esc(t)}</text>`;
    const area = (lat, lng, t, c) => { const [x, y] = place({ lat, lng }); return text(x, y, t, c); };
    let out = `<text class="dl-arc-text"><textPath href="#dl-arc" startOffset="${W < 560 ? 27 : 26}%" text-anchor="middle">${reach} miles from home</textPath></text>`;
    out += W >= 560 ? area(43.75, -87.0, 'Lake Michigan', 'dl-water') + area(47.0, -89.9, 'Lake Superior', 'dl-water') : '';
    if (W >= 700) out += area(42.75, -92.3, 'Iowa', 'dl-state') + area(46.3, -87.6, 'Michigan', 'dl-state') + area(44.1, -92.9, 'Minnesota', 'dl-state');
    for (const [name, st, lat, lng, side, min] of TOWNS) {
      const far = milesBetween(home, { lat, lng });
      if (W < min || far < 8) continue;
      const [x, y] = place({ lat, lng });
      if (dest && (trip.to.city === name || Math.abs(dest[0] - x) < 62 && Math.abs(dest[1] - y) < 46)) continue;
      const c = far < reach ? 'dl-town dl-in' : st === 'WI' && name !== 'Sturgeon Bay' && name !== 'Green Bay' ? 'dl-town' : 'dl-town dl-out';
      const [dx, dy, a] = { s: [0, 19, 'middle'], e: [9, 5, 'start'], w: [-9, 5, 'end'] }[side];
      out += `<circle class="${c}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${W < 560 ? 3 : 3.5}"/>` + text(x + dx, y + dy, name, c, a);
    }
    return out;
  }

  function homePin(above) {
    const [x, y] = place(home);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path class="dl-house" d="M-11 8V-3L0-13 11-3V8Z"/><path d="M-3.5 8V0h7v8z" fill="#241029"/><text class="dl-home" y="${above ? -20 : W < 560 ? 23 : 26}" text-anchor="middle">${esc(homeName)}</text></g>`;
  }
  function idle() {
    layer('route').innerHTML = '';
    layer('pins').innerHTML = homePin();
    const [x, y] = place(home);
    // Small maps have more room on the right of the house.
    putCar(x + (W < 560 ? 1 : -1) * (15 + 48 * view.car), y + 8, false);
    unclutter();
  }

  // Works out the road and where on it the car stops. Pixel positions, so it is redone after a resize.
  function plan() {
    const [ax, ay] = place(home), [bx, by] = place(trip.to);
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1, side = dx >= 0 ? -1 : 1;
    const nx = -dy / len * side, ny = dx / len * side;
    const loop = len < 22, close = len < 40 * view.car + 60;
    const at = (t, o) => `${(ax + dx * t + nx * len * o).toFixed(1)} ${(ay + dy * t + ny * len * o).toFixed(1)}`;
    const R = 62 * view.car;
    const d = loop ? `M${ax} ${ay}C${ax + R * 1.7} ${ay - R * 1.5} ${ax - R * 1.7} ${ay - R * 1.5} ${bx} ${by}`
      : `M${ax} ${ay}C${at(0.3, 0.34)} ${at(0.62, -0.2)} ${bx} ${by}`;
    layer('route').innerHTML = `<path class="dl-road" d="${d}"/><path class="dl-ahead" d="${d}"/><path class="dl-done" d="${d}"/>`;
    const road = layer('route').lastElementChild, total = road.getTotalLength();
    let stop = total;
    const [ex] = place(offset(home, reach, 90));
    if (trip.kind !== 'yes') {
      // Not going the whole way: stop at the edge of the circle.
      for (let i = 0; i <= total; i += 2) { const p = road.getPointAtLength(i); if (Math.hypot(p.x - ax, p.y - ay) > ex - ax) { stop = i; break; } }
    }
    if (!close) stop = Math.min(stop, total - 40 * view.car - 14);
    return { road, total, stop, loop, close, bx, by, flip: dx < 0, up: dy < 0 };
  }
  function at(p, dist, moving) {
    const a = p.road.getPointAtLength(Math.max(0, dist - 3)), b = p.road.getPointAtLength(Math.min(p.total, dist + 3));
    const flip = Math.abs(b.x - a.x) < 0.6 ? p.flip : b.x < a.x;
    let tilt = Math.atan2(b.y - a.y, Math.abs(b.x - a.x)) / RAD;
    tilt = Math.max(-24, Math.min(24, tilt)) * (flip ? -1 : 1);
    let { x, y } = p.road.getPointAtLength(dist);
    // Short trips end with the car parked beside the pin, so ease it over on the way.
    const park = p.close ? (dist / p.stop) ** 3 : 0;
    x += park * (15 + 50 * view.car); y += park * (p.up ? 18 : 5); tilt *= 1 - park;
    putCar(x, y + 5 - (moving ? Math.abs(Math.sin(dist / 9)) * 1.6 : 0), p.close && park > 0.5 ? false : flip, tilt);
    p.road.style.strokeDasharray = `${dist} ${p.total + 9}`;
  }
  function pins(p) {
        const inside = p.bx > 4 && p.bx < W - 4 && p.by > 4 && p.by < H - 4;
    layer('pins').innerHTML = homePin(p.close && !p.loop && !p.up);
    if (!inside || p.loop) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'dl-dest');
    g.innerHTML = `<circle cx="${p.bx}" cy="${p.by}" r="7"/><rect rx="4"/><text text-anchor="middle">${esc(trip.to.city)}</text>`;
    layer('pins').append(g);
    const t = g.lastElementChild, w = t.getComputedTextLength() + 18, r = g.children[1];
    // The label goes on the far side of the pin, out of the car's way.
    const x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, p.bx)), y = p.by + 46 > H || (p.up && p.by > 46) ? p.by - 41 : p.by + 14;
    t.setAttribute('x', x); t.setAttribute('y', y + 19);
    for (const [k, v] of Object.entries({ x: x - w / 2, y, width: w, height: 27 })) r.setAttribute(k, v);
  }
  function finish() { const p = plan(); pins(p); at(p, p.stop, false); unclutter(); }
  // Hide town names that would sit half under the parked car or the destination label.
  function unclutter() {
    const over = [car, layer('dest rect')].filter(Boolean).map((n) => n.getBoundingClientRect());
    svg.querySelectorAll('text.dl-town').forEach((t) => {
      const a = t.getBoundingClientRect();
      const hit = over.some((o) => a.left < o.right && a.right > o.left && a.top < o.bottom && a.bottom > o.top);
      t.style.visibility = t.previousElementSibling.style.visibility = hit ? 'hidden' : '';
    });
  }

  function drive(to, kind) {
    cancelAnimationFrame(frame);
    trip = { to, kind };
    if (!view) return Promise.resolve();
    layer('names').innerHTML = names();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return Promise.resolve(); }
    const mine = trip;
    return new Promise((done) => {
      const p = plan(); pins(p);
      const ms = Math.min(2100, 1000 + p.stop * 3);
      let t0;
      const step = (now) => {
        if (trip !== mine) return done();
        t0 ??= now;
        const t = Math.min(1, (now - t0) / ms), e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
        // A resize mid-drive redraws the road, so stop animating the old one.
        if (t === 1 || !p.road.isConnected) { finish(); return done(); }
        at(p, p.stop * e, true);
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
  }
  function reset() { cancelAnimationFrame(frame); if (!trip) return; trip = null; if (view) { layer('names').innerHTML = names(); idle(); } }

  fetch('data/map.json').then((r) => r.json()).then((g) => {
    geo = g;
    new ResizeObserver(() => { if (box.clientWidth !== W || box.clientHeight !== H) draw(); }).observe(box);
    draw();
  }).catch(() => box.classList.add('dl-nomap'));
  return { drive, reset };
}
