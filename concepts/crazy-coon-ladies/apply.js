// Two sections: "questions" (how to check on us, plus the FAQ) and "apply" (the ask-about-a-kitten form).
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function questions(el, data) {
  const { terms, litter } = data;

  // [ what you ask, what we say, what a scam says, why that is a bad sign ]
  const checks = [
    ['Can we video call, with the kitten and its mom in the same shot?',
      `Yes, live. You’ll see the kitten and ${litter.queen} together. Ask us to wave.`,
      'My camera’s broken. Here are some more photos.',
      'Photos are easy to steal. A live call with mom is hard to fake.'],
    ['Can we come see the house?',
      'Yes, please do. Pick a day. The cats will act like they own it, because they do.',
      'We only ship. She can be on a plane tonight.',
      'Anyone who only ships never has to show you a cat.'],
    ['Can I see the parents’ heart scans and DNA results?',
      'Yes. The actual reports, for both parents, with the cat’s name and the date on them.',
      'Don’t worry, they’re vet checked.',
      '“Vet checked” with no paperwork means nothing.'],
    ['Who is your vet?',
      'We’ll give you the clinic’s name. Look up the number yourself, call, and ask about us.',
      'Why, don’t you trust me?',
      'You just met. You’re not supposed to yet.'],
    ['How do I pay?',
      `Nothing until you’ve met us. Then a ${terms.deposit} deposit holds your kitten.`,
      'Gift card, wire or crypto. Today, or she goes to someone else.',
      'Never pay that way. The money is close to impossible to get back, and the rush is there so you don’t think.'],
    ['Why does it cost that much?',
      `Kittens start at ${terms.price_from}. Heart scans, DNA tests and ${terms.ready_weeks} weeks of food aren’t cheap. You haven’t seen them eat.`,
      'Purebred Maine Coon, $400. You just cover the shipping.',
      'A price that’s far too low is the bait. The “shipping” fees are the hook.'],
  ];

  const faq = [
    ['What does a kitten cost, and how does the deposit work?',
      `<p>Kittens start at ${esc(terms.price_from)}. A ${esc(terms.deposit)} deposit holds the one you pick and comes off the price. You pay the rest when we hand you the kitten.</p><p class="ap-example">These are example terms for this demo.</p>`],
    ['What does “health tested” mean here?',
      `<p>It means the parents were tested, and you can read the results.</p>
       <p>The big worry in Maine Coons is HCM, a disease that thickens the heart muscle. There’s a DNA test for it, and “N/N” means the cat has no copies of the gene change it looks for. That’s good news, but <strong>it does not guarantee a healthy heart</strong>. The test checks one known change, and cats without it can still get HCM.</p>
       <p>So the parents also get a heart ultrasound, where a vet looks at the heart itself. A scan shows how the heart looks that day, so check the date on it.</p>
       <p>They’re DNA tested for SMA (a muscle disease) and PK deficiency (a cause of anemia) too. <a href="#parents">See each parent’s results</a>.</p>`],
    [`Why do kittens leave at ${terms.ready_weeks} weeks and not 8?`,
      `<p>At 8 weeks a kitten can eat by itself, and that’s about the end of its skills. The next weeks are when mom and the littermates teach it how hard is too hard to bite, and when to quit.</p><p>It also leaves time for kitten shots and a vet check before the car ride. You get a kitten with some manners. Some.</p>`],
    ['How much brushing are we talking about?',
      `<p>Once a week, up to a few times a week when they’re shedding. Use a metal comb and check the armpits, belly and back legs, because that’s where mats start. Start while they’re small and it’s just a thing that happens. Start when they’re 18 pounds and it’s a negotiation.</p>`],
    ['Are they good with dogs and kids?',
      `<p>Usually, if everyone gets a slow introduction. Give the kitten its own room for the first few days, keep the dog on a leash for the first meetings, and teach kids to let the kitten come to them.</p><p>Each kitten is different. Tell us who lives at your house and we’ll tell you who fits, even if the answer is none of them.</p>`],
    ['Do they shed? What if I have allergies?',
      `<p>Yes, they shed. There’s a lot of cat, and all of it has hair on it.</p><p>No cat is allergy-free, and that includes Maine Coons. If you’re allergic, come sit with ours for an hour before you decide anything. Better to find out on our couch than on yours.</p>`],
    ['Do I have to spay or neuter?',
      `<p>Yes. Our kittens go home as pets, and you sign an agreement to have yours fixed. Your vet can help pick the right time.</p><p class="ap-example">This is an example term for this demo.</p>`],
    ['What if it doesn’t work out?',
      `<p>The kitten always comes back to us. Not a shelter, not a stranger online. It doesn’t matter if it’s been two weeks or ten years, and we won’t give you a hard time about it.</p><p class="ap-example">This is an example term for this demo.</p>`],
    ['How long do they live?',
      `<p>We won’t give you a number. It depends on genes, weight, care and luck, and anyone who promises you one is guessing. What we can do is show you the parents’ test results.</p>`],
  ];

  el.innerHTML = `
    <div class="wrap">
      <h2 class="title">Make sure we’re real</h2>
      <p class="lede">Kitten scams are common, and a good one looks a lot like this page. So ask these six things. Ask us, then ask everyone else you’re talking to.</p>
      <div class="ap-checks">
        <div class="ap-heads" aria-hidden="true"><p>You ask</p><p>We say</p><p>Walk away from anyone who says</p></div>
        <ul role="list">
          ${checks.map(([ask, us, them, why]) => `
          <li class="ap-check">
            <h3 class="h3">${esc(ask)}</h3>
            <div class="ap-say ap-us"><p class="ap-who">Us</p><p class="ap-quote">${esc(us)}</p></div>
            <div class="ap-say ap-them"><p class="ap-who">Walk away</p><p class="ap-quote">“${esc(them)}”</p><p class="ap-why">${esc(why)}</p></div>
          </li>`).join('')}
        </ul>
        <p class="sample ap-terms">Our price and deposit are example terms for this demo.</p>
      </div>
      <div class="ap-faq">
        <h2 class="title">Things people ask us</h2>
        <div class="ap-list">
          ${faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${esc(q)}</summary><div class="ap-answer">${a}</div></details>`).join('')}
        </div>
      </div>
    </div>`;
}

/* A ribbon collar seen from slightly above, with a name tag. */
const collar = (hex, tag, kind = '') => `
  <svg class="ap-collar ${kind}" style="--c:${esc(hex)}" viewBox="0 0 96 80" aria-hidden="true" focusable="false">
    <path class="ap-back" d="M8 24A40 18 0 0 1 88 24V37A40 18 0 0 0 8 37Z"/>
    <path class="ap-front" d="M8 24A40 18 0 0 0 88 24V37A40 18 0 0 1 8 37Z"/>
    <path class="ap-stitch" d="M10 33A39 17 0 0 0 86 33"/>
    <g class="ap-tag"><circle cx="48" cy="64" r="14"/><text x="48" y="69.5" text-anchor="middle">${esc(tag)}</text><path d="M41.5 64.5l4.6 4.6 8.6-9.6"/></g>
  </svg>`;

const NEXT = 'Next litter';
const UNSURE = 'Not sure yet';

export function apply(el, data) {
  const { business, kittens, next_litter: next, terms } = data;
  const options = [
    ...kittens.map((k) => ({ value: k.name, art: collar(k.hex, k.name[0]), off: k.status !== 'Available', status: k.status,
      line: `${k.name}: ${k.color.toLowerCase()} ${k.sex.toLowerCase()}, ${k.price}. ${k.line}` })),
    { value: NEXT, art: collar('#d9c9ea', '+', 'ap-dashed'), line: `${next.name}: ${next.king} and ${next.queen}. ${next.when}.` },
    { value: UNSURE, art: collar('#d9c9ea', '?'), line: 'That’s fine. Tell us about your house and we’ll suggest someone.' },
  ];

  el.innerHTML = `
    <div class="wrap ap-apply">
      <div class="ap-intro">
        <h2 class="title">Ask about a kitten</h2>
        <p class="lede">No cart and no payment. Tell us who you like and where they’d be living.</p>
        ${business.phone ? `<p class="ap-phone">Rather talk? <a class="link" href="tel:${esc(business.phone.replace(/[^\d+]/g, ''))}">${esc(business.phone)}</a></p>` : ''}
      </div>
      <div class="ap-main">
        <form class="ap-form" novalidate>
          <fieldset class="ap-pick" aria-describedby="ap-kitten-err">
            <legend>Which kitten?</legend>
            <div class="ap-options">
              ${options.map((o) => `
              <label class="ap-opt${o.off ? ' ap-off' : ''}">
                <input type="radio" name="kitten" value="${esc(o.value)}" aria-describedby="ap-kitten-err"${o.off ? ' disabled' : ''}>
                ${o.art}<span class="ap-name">${esc(o.value)}</span>${o.off ? `<span class="ap-status">${esc(o.status)}</span>` : ''}
              </label>`).join('')}
            </div>
            <p class="ap-picked" aria-live="polite"></p>
            <p class="ap-err" id="ap-kitten-err"></p>
          </fieldset>
          <div class="ap-field">
            <label for="ap-name">Your name</label>
            <input id="ap-name" name="name" type="text" autocomplete="name" required aria-describedby="ap-name-err">
            <p class="ap-err" id="ap-name-err"></p>
          </div>
          <div class="ap-field">
            <label for="ap-contact">Phone or email</label>
            <input id="ap-contact" name="contact" type="text" autocomplete="email" autocapitalize="none" spellcheck="false" required aria-describedby="ap-contact-err">
            <p class="ap-err" id="ap-contact-err"></p>
          </div>
          <div class="ap-field">
            <label for="ap-town">Town or ZIP</label>
            <input id="ap-town" name="town" type="text" autocomplete="postal-code" required aria-describedby="ap-town-err">
            <p class="ap-err" id="ap-town-err"></p>
          </div>
          <fieldset class="ap-field ap-home">
            <legend>Who lives at home?</legend>
            <div class="ap-ticks">
              ${['Kids', 'Dogs', 'Other cats'].map((h) => `<label><input type="checkbox" name="home" value="${h}"><span>${h}</span></label>`).join('')}
            </div>
          </fieldset>
          <div class="ap-field ap-wide">
            <label for="ap-house">Tell us about your house <span class="ap-opt-word">(optional)</span></label>
            <p class="ap-hint" id="ap-house-hint">Loud, quiet, stairs, a dog with opinions. Whatever a kitten should know.</p>
            <textarea id="ap-house" name="house" rows="3" aria-describedby="ap-house-hint"></textarea>
          </div>
          <div class="ap-wide ap-send">
            <button class="btn" type="submit">${business.email ? 'Write the email' : 'Ask about a kitten'}</button>
            <p class="sample">${business.email ? 'This opens your email app with the message filled in. You press send.' : 'This is a demo, so nothing you type gets sent.'}</p>
          </div>
        </form>
        <div class="ap-result" hidden></div>
      </div>
      <div class="ap-next">
        <h3 class="h3">What happens next</h3>
        <ol role="list">
          <li><strong>We call you back.</strong> You ask us things, we ask you things.</li>
          <li><strong>You meet the kitten.</strong> On a video call or at our house.</li>
          <li><strong>A deposit holds it.</strong> ${esc(terms.deposit)}, as an example term.</li>
          <li><strong>We drive it to you.</strong> Once it’s ${esc(terms.ready_weeks)} weeks old.</li>
        </ol>
      </div>
    </div>`;

  const form = el.querySelector('form');
  const result = el.querySelector('.ap-result');
  const picked = el.querySelector('.ap-picked');
  const radios = [...form.querySelectorAll('[name=kitten]')];

  const setErr = (name, msg) => {
    form.querySelector(`#ap-${name}-err`).textContent = msg;
    const target = name === 'kitten' ? form.querySelector('.ap-pick') : form.elements[name];
    target.classList.toggle('ap-bad', !!msg);
    if (name !== 'kitten') target.setAttribute('aria-invalid', !!msg);
  };
  const showPicked = () => {
    const on = radios.find((r) => r.checked);
    picked.textContent = on ? options.find((o) => o.value === on.value).line : '';
    if (on) setErr('kitten', '');
  };
  const backToForm = () => { result.hidden = true; form.hidden = false; };

  const checks = {
    kitten: (v) => v ? '' : `Pick a kitten, or pick “${UNSURE}”.`,
    name: (v) => v ? '' : 'Add your name so we know who to ask for.',
    contact: (v) => {
      if (!v) return 'Add a phone number or an email so we can reach you.';
      if (/[@a-z]/i.test(v)) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'That email looks incomplete. It should look like name@example.com.';
      return v.replace(/\D/g, '').length >= 10 ? '' : 'That phone number looks short. Include the area code.';
    },
    town: (v) => {
      if (!v) return 'Add your town or ZIP so we can plan the drive.';
      return /^\d+$/.test(v) && v.length !== 5 ? 'A ZIP code has 5 digits. You can type your town instead.' : '';
    },
  };
  const value = (name) => (form.elements[name].value || '').trim();

  // Other sections can say which kitten or town the visitor was looking at.
  const pickKitten = (name) => {
    const want = [next.name, NEXT].includes(name) ? NEXT : name;
    const radio = radios.find((r) => r.value === want && !r.disabled);
    if (!radio) return;
    backToForm();
    radio.checked = true;
    showPicked();
  };
  const setTown = (town) => {
    if (!town) return;
    form.elements.town.value = town;
    setErr('town', '');
  };
  const saved = (key) => { try { return sessionStorage.getItem(key); } catch { return null; } };
  pickKitten(saved('ccl-kitten'));
  setTown(saved('ccl-town'));
  window.addEventListener('ccl:kitten', (e) => pickKitten(e.detail));
  window.addEventListener('ccl:town', (e) => setTown(e.detail));

  form.addEventListener('change', (e) => { if (e.target.name === 'kitten') showPicked(); });
  form.addEventListener('input', (e) => {
    const { name } = e.target;
    // Once a field has been flagged, clear the message as soon as it is fixed.
    if (name !== 'kitten' && checks[name] && e.target.classList.contains('ap-bad')) setErr(name, checks[name](value(name)));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    for (const name of Object.keys(checks)) {
      const msg = checks[name](value(name));
      setErr(name, msg);
      if (msg && !first) first = name === 'kitten' ? radios.find((r) => !r.disabled) : form.elements[name];
    }
    if (first) { first.focus(); return; }

    const kitten = value('kitten');
    const at = [...form.querySelectorAll('[name=home]:checked')].map((c) => c.value.toLowerCase());
    const about = kitten === UNSURE ? 'I’m not sure which kitten yet and could use a suggestion.'
      : kitten === NEXT ? `I’d like to hear about the next litter (${next.name}).`
      : `I’d like to ask about ${kitten}.`;
    const subject = kitten === UNSURE ? 'Asking about a kitten' : `Asking about ${kitten === NEXT ? 'the next litter' : kitten}`;
    const body = [
      `Hi, I’m ${value('name')}. ${about}`,
      `Town or ZIP: ${value('town')}\nAt home: ${at.length ? at.join(', ') : 'nothing ticked'}`,
      value('house') && `About the house: ${value('house')}`,
      `You can reach me at ${value('contact')}.`,
    ].filter(Boolean).join('\n\n');

    const live = !!business.email;
    if (live) location.href = `mailto:${business.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;

    result.innerHTML = `
      <h3 class="h3" tabindex="-1">${live ? 'Now press send in your email app' : 'This is a demo. Nothing was sent.'}</h3>
      <p class="ap-lead">${live ? `We filled in the message for you, but it isn’t sent until you send it. If nothing opened, copy this and email it to ${esc(business.email)}.` : 'On the real site, this is the message the breeder would get:'}</p>
      <div class="ap-note">
        ${options.find((o) => o.value === kitten).art}
        <p class="ap-subject"></p>
        <p class="ap-body"></p>
      </div>
      <button class="link" type="button">Change something</button>`;
    result.querySelector('.ap-subject').textContent = subject;
    result.querySelector('.ap-body').textContent = body;
    result.querySelector('button').addEventListener('click', () => { backToForm(); (radios.find((r) => r.checked) || radios[0]).focus(); });
    form.hidden = true;
    result.hidden = false;
    result.querySelector('h3').focus({ preventScroll: true });
    result.scrollIntoView({ block: 'center' });
  });
}
