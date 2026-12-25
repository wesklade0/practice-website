// Loads content.json once, then hands it to each section.
import { hero } from './hero.js';
import { kittens, parents, home, footer } from './cats.js';
import { growth } from './growth.js';
import { delivery } from './delivery.js';
import { questions, apply } from './apply.js';

const data = await fetch('content.json', { cache: 'no-cache' }).then((r) => r.json());
const $ = (id) => document.getElementById(id);

hero($('hero'), data);
kittens($('kittens'), data);
parents($('parents'), data);
growth($('size'), data);
delivery($('delivery'), data);
home($('home'), data);
questions($('questions'), data);
apply($('apply'), data);
footer($('foot'), data);

const btn = document.querySelector('.menu-btn');
const nav = $('nav');
const setMenu = (open) => { btn.setAttribute('aria-expanded', open); nav.classList.toggle('open', open); btn.textContent = open ? 'Close' : 'Menu'; };
btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// The sections are drawn after load, so a link like #delivery needs one more nudge.
if (location.hash && $(location.hash.slice(1))) requestAnimationFrame(() => $(location.hash.slice(1)).scrollIntoView());

// On phones the bottom bar waits until the hero (which has its own buttons) is out of the way.
const bar = document.querySelector('.bar');
new IntersectionObserver(([e]) => bar.classList.toggle('away', e.isIntersecting), { threshold: 0.35 }).observe($('hero'));
