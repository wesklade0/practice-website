// Kittens, their parents, the house, and the footer.
const day = (iso, opts = { month: 'long', day: 'numeric' }) => new Date(iso + 'T12:00').toLocaleDateString('en-US', opts);
const slug = (n) => n.toLowerCase().replace(/\W+/g, '-');

export function ask(name) {
  try { sessionStorage.setItem('ccl-kitten', name); } catch {}
  window.dispatchEvent(new CustomEvent('ccl:kitten', { detail: name }));
}

// Weekly weigh-ins: this kitten in its collar color, littermates in grey.
function chart(all, k) {
  const W = 420, H = 190, L = 34, B = 26, T = 14, n = k.weights.length, max = 5;
  const x = (i) => L + (i / (n - 1)) * (W - L - 62), y = (v) => H - B - (v / max) * (H - B - T);
  const line = (w) => w.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  const lastV = k.weights[n - 1];
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${k.name}'s weight, from ${k.weights[0]} pounds at birth to ${lastV} pounds at ${n - 1} weeks">
    ${[0, 1, 2, 3, 4, 5].map((v) => `<line x1="${L}" x2="${W - 62}" y1="${y(v)}" y2="${y(v)}" stroke="#e2d9ec"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    ${all.filter((o) => o !== k).map((o) => `<path d="${line(o.weights)}" fill="none" stroke="#c4b6d1" stroke-width="1.5"/>`).join('')}
    <path d="${line(k.weights)}" fill="none" stroke="${k.hex}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${x(n - 1)}" cy="${y(lastV)}" r="6" fill="${k.hex}"/>
    <text class="now" x="${x(n - 1) + 11}" y="${y(lastV) + 5}">${lastV} lb</text>
    <text x="${L}" y="${H - 6}">Birth</text><text x="${x(n - 1)}" y="${H - 6}" text-anchor="end">Week ${n - 1}</text>
  </svg>`;
}

export function kittens(el, data) {
  const { litter: l, kittens: ks, parents: ps, business: b } = data;
  const parent = (n) => ps.find((p) => p.name === n);
  const free = ks.filter((k) => k.status === 'Available').length;
  el.innerHTML = `
    <div class="wrap kt-head">
      <h2 class="title">Meet ${l.name.toLowerCase()}</h2>
      <p class="lede">${l.note} Born ${day(l.born)}. Ready to ride home ${day(l.ready)}. ${['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][free] ?? free} still looking for a family as of ${b.updated}.</p>
    </div>
    <div class="lineup" role="tablist" aria-label="Kittens in this litter">
      ${ks.map((k, i) => `
        <button class="kit" role="tab" id="kit-${slug(k.name)}" aria-controls="kit-panel" aria-selected="${!i}" tabindex="${i ? -1 : 0}" style="--c:${k.hex};--at:${k.focus ?? 50}%">
          <img src="${k.photo}" width="895" height="1120" alt="${k.name}, a ${k.color.toLowerCase()} kitten in a ${k.collar.toLowerCase()} collar" loading="lazy">
          <span class="kit-name">${k.name}</span>
          <span class="kit-status">${k.status}</span>
        </button>`).join('')}
    </div>
    <div class="wrap kit-panel" id="kit-panel" role="tabpanel" tabindex="0"></div>`;

  const tabs = [...el.querySelectorAll('.kit')];
  const panel = el.querySelector('.kit-panel');
  const show = (i, focus) => {
    const k = ks[i];
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; });
    if (focus) tabs[i].focus({ preventScroll: true });
    const strip = tabs[0].parentElement;
    if (strip.scrollWidth > strip.clientWidth + 4) strip.scrollTo({ left: tabs[i].offsetLeft - (strip.clientWidth - tabs[i].offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    panel.setAttribute('aria-labelledby', tabs[i].id);
    panel.style.setProperty('--c', k.hex);
    const open = k.status === 'Available';
    panel.innerHTML = `
      <div class="kp-say">
        <h3 class="kp-line">${k.line}</h3>
        <p>${k.temper}</p>
        <div class="kp-go">
          ${open ? `<a class="btn" href="#apply" data-ask>Ask about ${k.name}</a>` : `<p><strong>${k.name} has a family.</strong> <a class="link" href="#apply" data-next>Ask about the next litter</a></p>`}
        </div>
      </div>
      <dl class="kp-facts">
        <div><dt>Sex</dt><dd>${k.sex}</dd></div>
        <div><dt>Coat</dt><dd>${k.color}</dd></div>
        <div><dt>Collar</dt><dd><i style="background:${k.hex}"></i>${k.collar}</dd></div>
        <div><dt>Price</dt><dd>${k.price}, delivered</dd></div>
      </dl>
      <div class="kp-chart"><h4>Weekly weigh-ins, in pounds</h4>${chart(ks, k)}</div>
      <div class="kp-folks">
        ${[l.king, l.queen].map(parent).map((p) => `<a href="#p-${slug(p.name)}"><img src="${p.photo}" width="895" height="1120" alt="" loading="lazy"><span><b>${p.name}</b>${p.role === 'King' ? 'Dad' : 'Mom'}, ${p.weight}</span></a>`).join('')}
      </div>`;
    panel.querySelector('[data-ask]')?.addEventListener('click', () => ask(k.name));
    panel.querySelector('[data-next]')?.addEventListener('click', () => ask('Next litter'));
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: ks.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); show((to + ks.length) % ks.length, true);
    });
  });
  show(0);
}

export function parents(el, data) {
  const { parents: ps, litter: l, next_litter: nx } = data;
  const by = (n) => ps.find((p) => p.name === n);
  const cat = (p) => `
    <article class="par" id="p-${slug(p.name)}">
      <img src="${p.photo}" width="895" height="1120" alt="${p.name}, an adult ${p.color.toLowerCase()} Maine Coon" loading="lazy">
      <div class="par-text">
        <h4>${p.name}</h4>
        <p class="par-what">${p.role === 'King' ? 'Dad' : 'Mom'}. ${p.color}, ${p.weight}, born ${p.born}.</p>
        <p>${p.about}</p>
        <details><summary>${p.name}’s health tests</summary>
          <table><thead class="vh"><tr><th>Test</th><th>Result</th><th>When</th></tr></thead><tbody>
          ${p.tests.map((t) => `<tr><th scope="row">${t.test}</th><td>${t.result}</td><td>${t.when}</td></tr>`).join('')}
          </tbody></table>
          <p class="sample">Example results. Hers go here, with the paperwork to match.</p>
        </details>
      </div>
    </article>`;
  const pair = (king, queen, head, text, link) => `
    <div class="pair">
      <div class="pair-head"><h3 class="pair-title">${king} and ${queen}</h3><p>${head} ${text}</p>${link}</div>
      <div class="pair-cats">${cat(by(king))}${cat(by(queen))}</div>
    </div>`;
  el.innerHTML = `
    <div class="wrap">
      <h2 class="title">Meet the parents</h2>
      <p class="lede">You are buying a small version of these four. Look at them, ask to see them on video, and read their test results before you fall for a kitten.</p>
      ${pair(l.king, l.queen, `Parents of ${l.name.toLowerCase()}.`, 'A smoky dad and a patchwork mom, which is how you get five kittens who look like they came from five houses.', '<a class="link" href="#kittens">See their kittens</a>')}
      ${pair(nx.king, nx.queen, `${nx.when}: ${nx.name.toLowerCase()}.`, nx.note, '<a class="link" href="#apply" data-next>Get on the list</a>')}
    </div>`;
  el.querySelector('[data-next]').addEventListener('click', () => ask('Next litter'));
}

export function home(el) {
  el.innerHTML = `
    <img src="img/home.webp" width="1248" height="832" alt="A Maine Coon mother on a sofa with five kittens climbing over her" loading="lazy">
    <div class="home-text">
      <h2 class="title">Raised on the couch, not in a cage</h2>
      <p>Our kittens grow up with the TV on, the vacuum running and somebody always underfoot. By the time you meet yours, a doorbell is old news.</p>
      <p>We keep it to a few litters so we know every one of them by voice. Yes, they all have different voices. That is how we got the name.</p>
      <p class="sample">Stand-in story. The ladies’ own words and photo go here.</p>
    </div>`;
}

export function footer(el, data) {
  const b = data.business;
  el.innerHTML = `
    <div class="wrap">
      <p class="foot-name">Crazy Coon Ladies</p>
      <p>${b.suffix} raised at home in ${b.area}. Delivered by hand, never shipped.</p>
      <p>${[b.phone && `<a class="link" href="tel:${b.phone.replace(/[^\d+]/g, '')}">${b.phone}</a>`, b.email && `<a class="link" href="mailto:${b.email}">${b.email}</a>`, b.facebook && `<a class="link" href="${b.facebook}">Facebook</a>`].filter(Boolean).join(' ') || 'Phone, email and Facebook links go here.'}</p>
    </div>`;
}
