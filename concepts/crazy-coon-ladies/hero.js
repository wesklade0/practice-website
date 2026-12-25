// The hero: a wall of real-time fur you can pet. Falls back to a still picture without WebGL.
import { createFur } from './fur.js';

const COATS = [
  ['brown-tabby', 'Brown tabby', '#8a6238'],
  ['silver-tabby', 'Silver tabby', '#c9ccd1'],
  ['red-tabby', 'Red tabby', '#d9793a'],
  ['torbie', 'Torbie', 'linear-gradient(120deg,#7a5832 50%,#dd7a3c 50%)'],
  ['black-smoke', 'Black smoke', '#2b2930'],
  ['blue', 'Blue', '#79849a'],
];

// A purr made from filtered noise pulsing about 25 times a second, in and out like breathing.
function makePurr() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();
  const noise = ctx.createBufferSource();
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0, last = 0; i < d.length; i++) { last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04; d[i] = last * 9; }
  noise.buffer = buf; noise.loop = true;
  const low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 420;
  const pulse = ctx.createGain(); pulse.gain.value = 0.5;
  const rate = ctx.createOscillator(); rate.type = 'sawtooth'; rate.frequency.value = 25;
  const depth = ctx.createGain(); depth.gain.value = 0.45;
  const breath = ctx.createOscillator(); breath.frequency.value = 0.42;
  const breathDepth = ctx.createGain(); breathDepth.gain.value = 3;
  const out = ctx.createGain(); out.gain.value = 0;
  rate.connect(depth).connect(pulse.gain);
  breath.connect(breathDepth).connect(rate.frequency);
  noise.connect(low).connect(pulse).connect(out).connect(ctx.destination);
  noise.start(); rate.start(); breath.start();
  return { set: (v) => out.gain.setTargetAtTime(v * 0.9, ctx.currentTime, v ? 0.25 : 0.6), resume: () => ctx.resume(), stop: () => ctx.suspend() };
}

export function hero(el, data) {
  const { business: b, hero: h } = data;
  el.innerHTML = `
    <canvas class="hero-fur" aria-hidden="true"></canvas>
    <div class="hero-shade" aria-hidden="true"></div>
    <div class="hero-copy wrap">
      <h1 class="hero-h1">${h.h1}</h1>
      <p class="hero-name">${b.name.split(' ').map((w) => `<span>${w}</span>`).join(' ')}</p>
      <p class="hero-line">${h.line}</p>
      <div class="hero-go">
        <a class="btn" href="#kittens">Meet the kittens</a>
        <a class="link" href="#delivery">Do you deliver to me?</a>
      </div>
    </div>
    <img class="hero-cat" src="${h.photo}" srcset="${h.photo.replace('.webp', '-s.webp')} 640w, ${h.photo} 900w" sizes="(max-width: 760px) 80vw, 52vw" width="900" height="967" alt="A big brown tabby Maine Coon with its paws over the ledge, mouth open, mid-opinion" fetchpriority="high">
    <p class="hero-say" aria-live="polite">Go ahead, pet it.</p>
    <div class="hero-pet">
      <div class="hero-pet-in wrap">
        <div class="coats" role="group" aria-label="Change the coat">
          ${COATS.map(([id, label, bg], i) => `<button type="button" data-coat="${id}" aria-pressed="${!i}" aria-label="${label}" title="${label}"><i style="background:${bg}"></i></button>`).join('')}
        </div>
        <button type="button" class="purr" aria-pressed="false">Purr sound: off</button>
      </div>
    </div>`;

  const say = el.querySelector('.hero-say');
  const purrBtn = el.querySelector('.purr');
  const buttons = [...el.querySelectorAll('[data-coat]')];
  let purr = null, on = false, love = 0, last = 0, visible = true, coatName = '';

  const speak = (t) => { if (say.textContent !== t) say.textContent = t; };
  const fur = createFur(el.querySelector('.hero-fur'), {
    coat: COATS[0][0],
    onPet: (v) => { if (visible) { love = Math.min(1, love + 0.006 + v * 0.012); last = performance.now(); } },
  });
  if (!fur) el.classList.add('no-fur');

  // Petting builds up; leaving it alone lets it fade.
  setInterval(() => {
    if (!visible) return;
    const idle = performance.now() - last;
    if (idle > 700) love = Math.max(0, love - 0.05);
    if (on && purr) purr.set(idle < 1200 ? Math.max(0.25, love) : 0);
    if (love > 0.75) speak('That’s the spot. You live here now.');
    else if (love > 0.3) speak('It’s purring.');
    else if (idle > 4000) speak(coatName ? `${coatName}. Go ahead, pet it.` : 'Go ahead, pet it.');
  }, 200);

  buttons.forEach((btn, i) => btn.addEventListener('click', () => {
    buttons.forEach((x) => x.setAttribute('aria-pressed', x === btn));
    coatName = COATS[i][1];
    fur?.setCoat(COATS[i][0]);
    last = performance.now(); love = 0;
    speak(`${coatName}.`);
  }));

  purrBtn.addEventListener('click', () => {
    on = !on;
    if (on) { purr ||= makePurr(); purr?.resume(); } else purr?.stop();
    purrBtn.setAttribute('aria-pressed', on);
    purrBtn.textContent = `Purr sound: ${on ? 'on' : 'off'}`;
  });

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    fur?.setRunning(visible);
    if (!visible) purr?.set(0);
  }).observe(el);
}
