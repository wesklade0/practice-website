// Starter kit build: turns content/site.json (what the owner edits in Pages CMS)
// into a fast, finished website.
//
//   node build.js                                   -> content/site.json into dist/
//   node build.js content/examples/trades.json out  -> any content file into any folder
//   add --concept                                   -> adds the demo ribbon and noindex (for concept sites)
//
// What it does for you, so every site gets it without extra work:
//  - Only shows a section when its content exists (no menu = no menu section).
//  - Resizes every photo the owner uploads into small WebP copies (480/960/1600 wide),
//    so a 6 MB phone photo turns into a ~60 KB image on phones.
//  - Downloads the Google Fonts once and serves them from the site itself (no render-blocking request).
//  - Writes Google's business info (JSON-LD), Open Graph tags for Facebook previews,
//    an "open now" badge, a sticky call bar for phones, sitemap.xml and robots.txt.
const fs = require("fs");
const path = require("path");
const https = require("https");

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const [contentFile = "content/site.json", outDir = "dist"] = args.filter((a) => !a.startsWith("--"));
const CONCEPT = flags.has("--concept");
const ROOT = __dirname;
const SITE_URL = (process.env.SITE_URL || "").replace(/\/$/, "");

const site = JSON.parse(fs.readFileSync(path.resolve(contentFile), "utf8"));
const b = site.business || {};
const c = site.contact || {};
const t = site.theme || {};
const isTrades = b.type === "trades";

// ---------- small helpers ----------
const esc = (v) => String(v ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const slugify = (v) => String(v || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const has = (list) => Array.isArray(list) && list.length > 0;
const digits = (s) => String(s || "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
const telHref = c.phone ? `tel:+1${digits(c.phone)}` : "";
const smsHref = c.phone ? `sms:+1${digits(c.phone)}` : "";
const address = [c.street, c.city_state_zip].filter(Boolean).join(", ");
// "no_map": home businesses that send the pickup spot by message
const mapHref = c.no_map ? "" : c.map_link || (address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.name + " " + address)}` : "");
const where = [b.town, b.state].filter(Boolean).join(", ");
const today = new Date().toISOString().slice(0, 10);
const notExpired = (until) => !until || String(until) >= today;

// "11 AM", "11:30am", "23:00", "noon", "midnight" -> minutes after midnight
function toMinutes(s) {
  s = String(s || "").trim().toLowerCase();
  if (!s) return null;
  if (s === "noon") return 720;
  if (s === "midnight") return 0;
  const m = s.match(/^(\d{1,2})(?::(\d{2}))?\s*(a|p)?\.?m?\.?$/);
  if (!m) return null;
  let h = +m[1] % 12;
  if (!m[3] && +m[1] >= 12) h = +m[1];
  if (m[3] === "p") h += 12;
  return h * 60 + (+m[2] || 0);
}
const hhmm = (min) => `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

// ---------- images ----------
// Owner uploads go to images/. Every photo used gets resized copies in <out>/images/_r/.
const WIDTHS = [480, 960, 1600];
// Sizes to make for a photo of this width (skips a size that is almost the same as the biggest one).
function widthsFor(w) {
  const top = Math.min(w, WIDTHS[WIDTHS.length - 1]);
  return WIDTHS.filter((x) => x < top * 0.85).concat(top);
}
let sharp = null;
try { sharp = require("sharp"); } catch { console.warn("sharp not installed: photos are copied as-is (run npm install for small WebP copies)."); }
const imageJobs = new Map(); // src path -> {file, base}
const local = (src) => String(src || "").replace(/^\/+/, ""); // "/images/a.jpg" -> "images/a.jpg" (relative works in subfolders too)

function img(src, alt, { sizes = "100vw", cls = "", eager = false, ratio = "" } = {}) {
  if (!src) return "";
  if (/^https?:/.test(src)) {
    return `<img src="${esc(src)}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ""} loading="${eager ? "eager" : "lazy"}" decoding="async">`;
  }
  const rel = local(src);
  const file = path.join(path.dirname(path.resolve(contentFile)), "..", rel);
  const fallbackFile = path.join(ROOT, rel);
  const real = fs.existsSync(file) ? file : fallbackFile;
  if (!fs.existsSync(real)) { console.warn("Missing image:", src); return ""; }
  const base = path.basename(rel).replace(/\.[^.]+$/, "").replace(/[^a-z0-9-_]/gi, "-");
  imageJobs.set(rel, { file: real, base });
  const meta = imageMeta.get(real);
  const style = ratio ? ` style="aspect-ratio:${ratio}"` : "";
  const common = `alt="${esc(alt)}"${cls ? ` class="${cls}"` : ""}${style} ${eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async"`;
  if (!sharp || !meta) return `<img src="${esc(rel)}" ${common}>`;
  const uniq = widthsFor(meta.width);
  const srcset = uniq.map((w) => `images/_r/${base}-${w}.webp ${w}w`).join(", ");
  const mid = uniq[Math.min(1, uniq.length - 1)];
  const h = Math.round((meta.height / meta.width) * mid);
  return `<img src="images/_r/${base}-${mid}.webp" srcset="${srcset}" sizes="${sizes}" width="${mid}" height="${h}" ${common}>`;
}

// Read sizes of every image up front (sharp is async, the HTML is built after).
const imageMeta = new Map();
async function scanImages() {
  if (!sharp) return;
  const found = new Set();
  JSON.stringify(site).replace(/"(\/?images\/[^"]+\.(?:jpe?g|png|webp|avif|heic|gif))"/gi, (m, p) => found.add(p));
  for (const p of found) {
    const rel = local(p);
    const candidates = [path.join(path.dirname(path.resolve(contentFile)), "..", rel), path.join(ROOT, rel)];
    const real = candidates.find((f) => fs.existsSync(f));
    if (!real) continue;
    try { const m = await sharp(real).rotate().metadata(); 
      const swap = m.orientation && m.orientation >= 5; // phone photos stored sideways
      imageMeta.set(real, { width: swap ? m.height : m.width, height: swap ? m.width : m.height }); } catch {}
  }
}

async function writeImages(out) {
  const dir = path.join(out, "images", "_r");
  fs.mkdirSync(dir, { recursive: true });
  for (const [rel, { file, base }] of imageJobs) {
    const meta = imageMeta.get(file);
    if (!sharp || !meta) { fs.mkdirSync(path.join(out, path.dirname(rel)), { recursive: true }); fs.copyFileSync(file, path.join(out, rel)); continue; }
    const ws = widthsFor(meta.width);
    for (const w of ws) {
      const target = path.join(dir, `${base}-${w}.webp`);
      if (fs.existsSync(target) && fs.statSync(target).mtimeMs > fs.statSync(file).mtimeMs) continue;
      await sharp(file).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: w > 1000 ? 58 : w > 500 ? 64 : 70, effort: 5 }).toFile(target);
    }
  }
}

// ---------- fonts (self-hosted) ----------
function get(url, headers = {}) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers }, (res) => {
      if (res.statusCode >= 300 && res.headers.location) return resolve(get(res.headers.location, headers));
      if (res.statusCode !== 200) return reject(new Error(url + " " + res.statusCode));
      const chunks = []; res.on("data", (d) => chunks.push(d)); res.on("end", () => resolve(Buffer.concat(chunks)));
    }).on("error", reject);
  });
}
async function fonts(out) {
  const fams = [[t.display_font, "400;600;700;800;900"], [t.body_font, "400;600;700"]].filter(([f]) => f);
  if (!fams.length) return { css: "", head: "" };
  const cssUrl = (list) => `https://fonts.googleapis.com/css2?${list.map(([f, w]) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}${w ? ":wght@" + w : ""}`).join("&")}&display=swap`;
  const url = cssUrl(fams.map(([f]) => [f, ""]));
  const cacheDir = path.join(ROOT, ".cache", "fonts");
  try {
    const ua = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36" };
    // Google answers with an error when a font doesn't come in every weight we ask for,
    // so ask for fewer weights until it says yes.
    let css = "";
    for (const [f, w] of fams) {
      for (const weights of [w, "400;700", ""]) {
        try { css += (await get(cssUrl([[f, weights]]), ua)).toString(); break; } catch (e) { if (!weights) throw e; }
      }
    }
    // keep latin + latin-ext only
    css = css.replace(/\/\*\s*([a-z-]+)\s*\*\/\s*@font-face\s*{[^}]*}/g, (blk, sub) => (["latin", "latin-ext"].includes(sub) ? blk : ""));
    fs.mkdirSync(path.join(out, "fonts"), { recursive: true });
    fs.mkdirSync(cacheDir, { recursive: true });
    const urls = [...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)]+\.woff2/g) || [])];
    let firstLatin = "";
    for (const u of urls) {
      const name = u.split("/").slice(-2).join("-");
      const cached = path.join(cacheDir, name);
      if (!fs.existsSync(cached)) fs.writeFileSync(cached, await get(u));
      fs.copyFileSync(cached, path.join(out, "fonts", name));
      css = css.split(u).join(`fonts/${name}`);
    }
    const m = css.match(/\/\*\s*latin\s*\*\/\s*@font-face\s*{[^}]*url\((fonts\/[^)]+)\)/);
    if (m) firstLatin = m[1];
    return { css, head: firstLatin ? `<link rel="preload" href="${firstLatin}" as="font" type="font/woff2" crossorigin>` : "" };
  } catch (e) {
    console.warn("Fonts not self-hosted (" + e.message + "), using Google Fonts link instead.");
    return { css: "", head: `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${url}">` };
  }
}

// ---------- sections ----------
const sections = []; // [id, navLabel]
function section(id, label, html) { if (!html) return ""; if (label) sections.push([id, label]); return html; }

function hero() {
  const primary = primaryAction();
  const second = isTrades
    ? (telHref ? `<a class="btn ghost" href="${telHref}">Call ${esc(c.phone)}</a>` : "")
    : (has(site.menu) ? `<a class="btn ghost" href="#menu">${site.menu_title ? esc(site.menu_title) : "See the menu"}</a>` : "");
  return `<header class="hero" id="top">
  <div class="hero-media">${img(b.hero_image, b.hero_alt, { eager: true, cls: "hero-img" })}</div>
  <div class="hero-copy wrap">
    <h1 class="seo-line">${esc(b.kind)} in ${esc(where)}</h1>
    <p class="display">${esc(b.name)}</p>
    <p class="tagline">${esc(b.tagline)}</p>
    ${has(site.hours) ? `<p class="status" data-open-status hidden></p>` : ""}
    <div class="actions">${primary}${second}</div>
  </div>
</header>`;
}

function primaryAction() {
  const a = b.primary_action;
  if (a === "order" && c.order_link) return `<a class="btn" href="${esc(c.order_link)}">Order online</a>`;
  if (a === "quote") return `<a class="btn" href="#quote">Get a free quote</a>`;
  if (telHref) return `<a class="btn" href="${telHref}">Call ${esc(c.phone)}</a>`;
  return mapHref ? `<a class="btn" href="${esc(mapHref)}">Get directions</a>` : "";
}

function notice() {
  const n = site.notice;
  if (!n || !n.show || !n.title || !notExpired(n.until)) return "";
  return `<aside class="notice"${n.until ? ` data-until="${esc(n.until)}"` : ""}><div class="wrap"><strong>${esc(n.title)}</strong> <span>${esc(n.text)}</span></div></aside>`;
}

function intro() {
  if (!b.intro) return "";
  const facts = [
    b.founded ? `<li><b>Since ${esc(b.founded)}</b><span>${isTrades ? "family-owned, local crew" : "in " + esc(b.town)}</span></li>` : "",
    isTrades && b.licensed ? `<li><b>Licensed</b><span>and fully insured</span></li>` : "",
    isTrades && b.warranty ? `<li><b>${esc(b.warranty)}</b><span>workmanship warranty</span></li>` : "",
  ].join("");
  return `<section class="intro wrap"><p class="lead">${esc(b.intro)}</p>${facts ? `<ul class="facts">${facts}</ul>` : ""}</section>`;
}

// "menu_title" lets a shop that sells plants or parts rename the menu ("What we grow").
const menuTitle = site.menu_title || "Menu";
function menu() {
  if (!has(site.menu)) return "";
  const chips = site.menu.map((g, i) => `<a href="#m${i}">${esc(g.category)}</a>`).join("");
  const groups = site.menu.map((g, i) => `<div class="menu-group" id="m${i}">
      <h3>${esc(g.category)}</h3>
      ${(g.items || []).map((it) => `<div class="dish${it.photo ? " has-photo" : ""}">
        ${it.photo ? img(it.photo, it.name, { sizes: "(min-width: 800px) 160px, 96px", cls: "dish-photo" }) : ""}
        <div class="dish-text"><p class="dish-line"><span class="dish-name">${esc(it.name)}</span>${it.tag ? ` <em class="tag">${esc(it.tag)}</em>` : ""}${it.price ? `<span class="dots"></span><span class="price">$${esc(String(it.price).replace(/^\$/, ""))}</span>` : ""}</p>
        ${it.description ? `<p class="dish-desc">${esc(it.description)}</p>` : ""}</div>
      </div>`).join("")}
    </div>`).join("");
  return `<section class="menu" id="menu"><div class="wrap">
    <h2>${esc(menuTitle)}</h2>
    ${site.menu_note ? `<p class="section-note">${esc(site.menu_note)}</p>` : ""}
    <nav class="chips" aria-label="Menu sections">${chips}</nav>
    <div class="menu-cols">${groups}</div>
  </div></section>`;
}

function services() {
  if (!has(site.services)) return "";
  return `<section class="services" id="services"><div class="wrap">
    <h2>What we do</h2>
    <div class="service-list">${site.services.map((s) => `<article class="service">
      ${s.photo ? img(s.photo, s.name, { sizes: "(min-width: 900px) 33vw, 100vw", ratio: "4/3" }) : ""}
      <h3><a href="services/${slugify(s.name)}/">${esc(s.name)}</a></h3><p>${esc(s.description)}</p>${s.price_from ? `<p class="from">${esc(s.price_from)}</p>` : ""}<p><a class="more" href="services/${slugify(s.name)}/">More about ${esc(s.name.toLowerCase())}</a></p>
    </article>`).join("")}</div>
  </div></section>`;
}

function processSteps() {
  if (!has(site.process)) return "";
  return `<section class="process wrap" id="process"><h2>How it works</h2>
    <ol>${site.process.map((p) => `<li><h3>${esc(p.step)}</h3><p>${esc(p.text)}</p></li>`).join("")}</ol></section>`;
}

function projects() {
  if (!has(site.projects)) return "";
  return `<section class="projects" id="work"><div class="wrap"><h2>Recent work</h2>
    <div class="project-grid">${site.projects.map((p) => `<figure class="project">
      ${img((p.photos || [])[0], p.title, { sizes: "(min-width: 900px) 50vw, 100vw", ratio: "4/3" })}
      <figcaption><b>${esc(p.title)}</b><span>${esc([p.town, p.kind].filter(Boolean).join(", "))}</span>${p.text ? `<p>${esc(p.text)}</p>` : ""}</figcaption>
    </figure>`).join("")}</div></div></section>`;
}

function events() {
  const list = (site.events || []).filter((e) => e.title && (!e.date || e.date >= today)).sort((a, z) => String(a.date).localeCompare(String(z.date)));
  if (!list.length) return "";
  const fmt = (d) => { const x = new Date(d + "T12:00:00"); return isNaN(x) ? { m: "", d: "" } : { m: x.toLocaleString("en-US", { month: "short" }), d: x.getDate(), w: x.toLocaleString("en-US", { weekday: "long" }) }; };
  return `<section class="events wrap" id="events"><h2>Coming up</h2><ul>${list.map((e) => { const f = fmt(e.date); return `<li data-date="${esc(e.date)}">
      <time datetime="${esc(e.date)}"><span>${esc(f.m)}</span><b>${esc(f.d)}</b></time>
      <div><h3>${esc(e.title)}</h3><p class="when">${esc([f.w, e.time].filter(Boolean).join(", "))}</p>${e.text ? `<p>${esc(e.text)}</p>` : ""}</div></li>`; }).join("")}</ul></section>`;
}

function gallery() {
  if (!has(site.gallery)) return "";
  return `<section class="gallery" id="photos"><div class="wrap"><h2>${esc(site.gallery_title || (isTrades ? "Job photos" : "Inside"))}</h2></div>
    <div class="strip">${site.gallery.map((g, i) => `<figure><button class="zoom" data-full="${i}" aria-label="Open photo: ${esc(g.caption || "photo " + (i + 1))}">${img(g.image, g.caption || "", { sizes: "(min-width: 900px) 30vw, 80vw" })}</button>${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}</figure>`).join("")}</div>
    <dialog class="lightbox"><form method="dialog"><button class="close" aria-label="Close photo">Close</button></form><img alt=""><p></p></dialog>
  </section>`;
}

function reviews() {
  if (!has(site.reviews)) return "";
  return `<section class="reviews" id="reviews"><div class="wrap"><h2>What people say</h2>
    <div class="quotes">${site.reviews.map((r) => `<blockquote><p>${esc(r.quote)}</p><footer>${esc(r.name)}${r.source ? `, on ${esc(r.source)}` : ""}</footer></blockquote>`).join("")}</div></div></section>`;
}

function faq() {
  if (!has(site.faq)) return "";
  return `<section class="faq wrap" id="faq"><h2>Questions</h2>${site.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</section>`;
}

function quote() {
  if (!isTrades) return "";
  const byText = c.text_ok !== false || !c.email; // text_ok: false = landline, so offer email only
  const services = (site.services || []).map((s) => `<option>${esc(s.name)}</option>`).join("");
  return `<section class="quote" id="quote"><div class="wrap">
    <h2>Get a free quote</h2>
    <p class="section-note">Fill this in and ${byText ? "your phone opens a text" : "it opens an email"} to us with it already written. Add photos of the job if you can.</p>
    <form class="quote-form" data-phone="${esc(digits(c.phone))}" data-email="${esc(c.email)}">
      <label>Your name<input name="name" autocomplete="name" required></label>
      <label>Town<input name="town" autocomplete="address-level2"></label>
      ${services ? `<label>What do you need?<select name="service">${services}<option>Something else</option></select></label>` : ""}
      <label class="wide">Tell us about the job<textarea name="details" rows="3"></textarea></label>
      <div class="wide actions">${byText ? `<button class="btn" type="submit" name="via" value="sms">Text it to us</button>` : ""}${c.email ? `<button class="btn${byText ? " ghost-dark" : ""}" type="submit" name="via" value="email">${byText ? "Email it instead" : "Email it to us"}</button>` : ""}</div>
    </form>
  </div></section>`;
}

function visit() {
  const rows = (site.hours || []).map((h) => `<tr data-day="${esc(h.day)}"><th scope="row">${esc(h.day)}</th><td>${h.closed ? "Closed" : h.break ? `${esc(h.open)} to ${esc(h.break[0])}, ${esc(h.break[1])} to ${esc(h.close)}` : `${esc(h.open)} to ${esc(h.close)}`}${h.note ? `<small>${esc(h.note)}</small>` : ""}</td></tr>`).join("");
  const area = has(site.service_area) ? `<p class="area"><b>We work in:</b> ${site.service_area.map((a) => esc(a.town || a)).join(", ")}${b.radius ? `, and anywhere within ${esc(b.radius)}` : ""}.</p>` : "";
  if (!rows && !address) return "";
  return `<section class="visit" id="visit"><div class="wrap visit-grid">
    ${rows ? `<div><h2>Hours</h2><table class="hours">${rows}</table>${site.hours_note ? `<p class="section-note">${esc(site.hours_note)}</p>` : ""}${closuresHtml()}</div>` : ""}
    <div><h2>${isTrades ? "Find us" : "Visit"}</h2>
      ${address ? `<p class="addr">${esc(c.street)}<br>${esc(c.city_state_zip)}</p>` : ""}
      ${c.parking ? `<p>${esc(c.parking)}</p>` : ""}${area}
      <p class="actions">${mapHref ? `<a class="btn" href="${esc(mapHref)}">Open in Maps</a>` : ""}${telHref ? `<a class="btn ghost-dark" href="${telHref}">${esc(c.phone)}</a>` : ""}</p>
      ${c.gift_card_link ? `<p><a href="${esc(c.gift_card_link)}">Buy a gift card</a></p>` : ""}
    </div></div></section>`;
}

function closuresHtml() {
  const list = (site.closures || []).filter((x) => x.from && (x.to || x.from) >= today);
  if (!list.length) return "";
  const d = (iso) => new Date(iso + "T12:00:00").toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return `<ul class="closures">${list.map((x) => `<li data-until="${esc(x.to || x.from)}"><b>${esc(x.from === (x.to || x.from) ? d(x.from) : d(x.from) + " to " + d(x.to))}</b> ${esc(x.note || "Closed")}</li>`).join("")}</ul>`;
}

function actionBar() {
  const items = [
    telHref && `<a href="${telHref}">Call</a>`,
    mapHref && `<a href="${esc(mapHref)}">Directions</a>`,
    isTrades ? `<a href="#quote" class="hot">Free quote</a>` : (c.order_link ? `<a href="${esc(c.order_link)}" class="hot">Order</a>` : (has(site.menu) ? `<a href="#menu" class="hot">${esc(menuTitle)}</a>` : "")),
  ].filter(Boolean);
  return items.length ? `<nav class="action-bar" aria-label="Quick actions">${items.join("")}</nav>` : "";
}

function schema() {
  const days = { monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday" };
  const hours = (site.hours || []).filter((h) => !h.closed && toMinutes(h.open) != null && toMinutes(h.close) != null)
    .flatMap((h) => (h.break ? [[h.open, h.break[0]], [h.break[1], h.close]] : [[h.open, h.close]]) // "break": closed for part of the day
      .map(([o, x]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: days[String(h.day).toLowerCase()] || h.day, opens: hhmm(toMinutes(o)), closes: hhmm(toMinutes(x)) })));
  const data = {
    "@context": "https://schema.org",
    "@type": b.schema_type || (isTrades ? "HomeAndConstructionBusiness" : "Restaurant"),
    name: b.name,
    description: b.intro || b.tagline,
    telephone: c.phone || undefined,
    email: c.email || undefined,
    priceRange: b.price_range || undefined,
    servesCuisine: !isTrades && b.cuisine ? b.cuisine : undefined,
    foundingDate: b.founded || undefined,
    address: c.street ? { "@type": "PostalAddress", streetAddress: c.street, addressLocality: b.town, addressRegion: b.state, postalCode: (String(c.city_state_zip).match(/\d{5}/) || [])[0], addressCountry: "US" } : undefined,
    areaServed: has(site.service_area) ? site.service_area.map((a) => a.town || a) : undefined,
    openingHoursSpecification: hours.length ? hours : undefined,
    hasMenu: has(site.menu) ? (SITE_URL ? SITE_URL + "/#menu" : "#menu") : undefined,
    sameAs: [c.facebook, c.instagram].filter((u) => u && u.replace(/\/$/, "").split("/").length > 3),
    url: SITE_URL || undefined,
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

// ---------- theme check ----------
// Most contrast failures on our hand-built concepts were bright accent colors used as text on light
// backgrounds. This warns at build time so a bad pair never ships.
function contrast(a, b2) {
  const lum = (hex) => { const h = String(hex).replace("#", ""); const v = (h.length === 3 ? h.split("").map((x) => x + x).join("") : h).match(/../g).map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  try { const [x, y] = [lum(a), lum(b2)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); } catch { return 21; }
}
function checkTheme() {
  const pairs = [
    ["ink", "paper", "body text"], ["brand", "paper", "headings"], ["second", "paper", "highlights and prices"],
    ["accent_ink", "accent", "button text"], ["#ffffff", "brand", "top bar and dark sections"], ["#ffffff", "second", "reviews section"],
  ];
  for (const [fg, bg, what] of pairs) {
    const f = fg.startsWith("#") ? fg : t[fg], g = t[bg];
    if (!f || !g) continue;
    const r = contrast(f, g);
    if (r < 4.5) console.warn(`Theme warning: ${what} (${fg} ${f} on ${bg} ${g}) has contrast ${r.toFixed(2)}, needs 4.5. Pick a darker or lighter color.`);
  }
}

// ---------- page ----------
async function main() {
  const out = path.resolve(outDir);
  fs.rmSync(path.join(out, "index.html"), { force: true });
  fs.mkdirSync(out, { recursive: true });
  await scanImages();
  checkTheme();

  // Signature sections: hand-made HTML for the one thing only this business has
  // (a scoreboard, a river map, a plow planner). "extras" in the content file lists them:
  //   "extras": { "css": "clients/dugout/extra.css", "sections": [ { "after": "intro", "file": "clients/dugout/scoreboard.html", "nav": "Scores" } ] }
  // Paths are relative to the content file. "after" is a section id: intro, menu, services, work, process,
  // events, photos, reviews, quote, faq, visit (or "hero" for right under the hero).
  const ex = site.extras || {};
  const base = path.dirname(path.resolve(contentFile));
  const extrasAfter = (id) => (ex.sections || []).filter((x) => x.after === id).map((x) => {
    const html = fs.readFileSync(path.resolve(base, x.file), "utf8");
    const m = html.match(/id="([^"]+)"/);
    if (x.nav && m) sections.push([m[1], x.nav]);
    return html;
  }).join("\n");
  const parts = [
    ["hero", "", hero], ["intro", "", intro],
    ["menu", menuTitle, menu], ["services", "Services", services], ["work", "Our work", projects],
    ["process", "", processSteps], ["events", "Events", events], ["photos", "Photos", gallery],
    ["reviews", "Reviews", reviews], ["quote", "", quote], ["faq", "", faq],
    ["visit", isTrades ? "Contact" : "Hours & directions", visit],
  ];
  const chunks = [notice()];
  for (const [id, label, fn] of parts) {
    if (id === "hero") { chunks.push(fn(), "<main>", extrasAfter("hero")); continue; }
    chunks.push(id === "intro" ? fn() : section(id, label, fn()), extrasAfter(id));
  }
  chunks.push("</main>");
  const body = chunks.filter(Boolean).join("\n");
  const extraCss = ex.css ? fs.readFileSync(path.resolve(base, ex.css), "utf8") : "";

  const nav = sections.map(([id, label]) => `<a href="#${id}">${esc(label)}</a>`).join("");
  const f = await fonts(out);
  const css = fs.readFileSync(path.join(ROOT, "src", "style.css"), "utf8");
  const js = fs.readFileSync(path.join(ROOT, "src", "site.js"), "utf8");
  const vars = `:root{--ink:${t.ink || "#1b1b1b"};--paper:${t.paper || "#f6f6f4"};--brand:${t.brand || "#223"};--accent:${t.accent || "#e0a020"};--accent-ink:${t.accent_ink || "#1b1200"};--second:${t.second || t.brand || "#335"};--display:"${t.display_font || "Georgia"}",Impact,"Arial Narrow",sans-serif;--display-weight:${t.display_weight || 800};--body:"${t.body_font || "system-ui"}",-apple-system,"Segoe UI",Roboto,sans-serif;--radius:${t.radius || "6px"}}`;
  const ogImage = b.hero_image && imageMeta.size ? `images/_r/${path.basename(local(b.hero_image)).replace(/\.[^.]+$/, "").replace(/[^a-z0-9-_]/gi, "-")}-960.webp` : "";
  const title = `${b.name} | ${b.kind} in ${where}`;
  const desc = b.intro || b.tagline || "";
  const hoursJson = JSON.stringify((site.hours || []).map((h) => ({ d: String(h.day).slice(0, 3).toLowerCase(), c: !!h.closed, o: toMinutes(h.open), x: toMinutes(h.close), n: h.note || "", b: h.break ? h.break.map(toMinutes) : undefined })));

  const page = ({ title, desc, body, self = "", image = ogImage }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${CONCEPT ? '<meta name="robots" content="noindex, nofollow">' : ""}
<meta name="theme-color" content="${esc(t.brand || "#222")}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
${self ? `<base href="${"../".repeat(self.split("/").filter(Boolean).length)}">` : ""}
${image ? `<meta property="og:image" content="${SITE_URL ? SITE_URL + "/" : ""}${image}">` : ""}
${SITE_URL ? `<link rel="canonical" href="${SITE_URL}/${self}">` : ""}
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='12' fill='${t.brand || "#222"}'/><text x='32' y='45' font-family='Arial' font-weight='bold' font-size='38' text-anchor='middle' fill='${t.accent || "#fc0"}'>${esc(String(b.name || "?").trim()[0])}</text></svg>`)}">
${f.head}
<style>${f.css}\n${vars}\n${css}\n${extraCss}</style>
${self ? "" : schema()}
</head>
<body${isTrades ? ' class="trades"' : ""}>
<a class="skip" href="${self}#main-content">Skip to content</a>
${CONCEPT ? `<div class="demo-ribbon">Sample website made for ${esc(b.name)}. Not their official site yet.</div>` : ""}
<div class="topbar"><div class="wrap topbar-inner">
  <a class="brand" href="${self ? "./" : "#top"}">${esc(b.name)}</a>
  <nav class="nav" id="site-nav" aria-label="Sections">${nav}</nav>
  ${telHref ? `<a class="top-call" href="${telHref}">${esc(c.phone)}</a>` : ""}
  ${nav ? `<button class="nav-btn" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>` : ""}
</div></div>
<div id="main-content"></div>
${body}
<footer class="foot"><div class="wrap">
  <p class="foot-name">${esc(b.name)}</p>
  <p>${esc(address)}${c.phone ? `<br><a href="${telHref}">${esc(c.phone)}</a>` : ""}${c.email ? `<br><a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ""}</p>
  <p class="social">${c.facebook ? `<a href="${esc(c.facebook)}">Facebook</a>` : ""}${c.instagram ? `<a href="${esc(c.instagram)}">Instagram</a>` : ""}</p>
  ${site.credits ? `<p class="credits">${esc(site.credits)}</p>` : ""}
</div></footer>
${actionBar()}
<script>window.HOURS=${hoursJson.replace(/</g, "\\u003c")};window.CLOSURES=${JSON.stringify((site.closures || []).filter((x) => x.from && (x.to || x.from) >= today)).replace(/</g, "\\u003c")};</script>
<script>${js}</script>
</body>
</html>
`;
    const html = page({ title, desc, body });
  fs.writeFileSync(path.join(out, "index.html"), html.replace(/\n{2,}/g, "\n"));
  // One page per service: Google's #1 on-site local ranking factor is "a dedicated page for each service".
  const servicePages = [];
  for (const sv of (isTrades ? site.services || [] : [])) {
    const slug = slugify(sv.name);
    const self = `services/${slug}/`;
    servicePages.push(self);
    const svTitle = `${sv.name} in ${where} | ${b.name}`;
    const paras = String(sv.details || "").split(/\n\s*\n/).filter((x) => x.trim()).map((x) => `<p>${esc(x.trim())}</p>`).join("");
    const jobs = (site.projects || []).filter((p) => p.service === sv.name);
    const others = (site.services || []).filter((o) => o !== sv).map((o) => `<a href="services/${slugify(o.name)}/">${esc(o.name)}</a>`).join("");
    const svBody = `<header class="sub-hero"><div class="wrap">
      <p class="crumbs"><a href="./">${esc(b.name)}</a> / Services</p>
      <h1>${esc(sv.name)} in ${esc(where)}</h1>
      <p class="tagline">${esc(sv.description)}</p>
      ${sv.price_from ? `<p class="from">${esc(sv.price_from)}</p>` : ""}
      <div class="actions"><a class="btn" href="./#quote">Get a free quote</a>${telHref ? `<a class="btn ghost-dark" href="${telHref}">Call ${esc(c.phone)}</a>` : ""}</div>
    </div></header>
    <main class="sub-main wrap">
      ${sv.photo ? img(sv.photo, sv.name, { sizes: "(min-width: 900px) 1100px, 100vw", cls: "sub-photo", eager: true }) : ""}
      <div class="sub-text">${paras || `<p>${esc(sv.description)}</p>`}
      ${has(site.service_area) ? `<p class="area"><b>We do ${esc(sv.name.toLowerCase())} in:</b> ${site.service_area.map((a) => esc(a.town || a)).join(", ")}${b.radius ? `, and anywhere within ${esc(b.radius)}` : ""}.</p>` : ""}</div>
      ${jobs.length ? `<h2>Recent ${esc(sv.name.toLowerCase())} jobs</h2><div class="project-grid light">${jobs.map((p) => `<figure class="project">${img((p.photos || [])[0], p.title, { sizes: "(min-width: 900px) 50vw, 100vw", ratio: "4/3" })}<figcaption><b>${esc(p.title)}</b><span>${esc([p.town, p.kind].filter(Boolean).join(", "))}</span>${p.text ? `<p>${esc(p.text)}</p>` : ""}</figcaption></figure>`).join("")}</div>` : ""}
      ${others ? `<p class="other-services"><b>Other services:</b> ${others}</p>` : ""}
    </main>
    ${reviews()}`;
    const dir = path.join(out, self);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), page({ title: svTitle, desc: sv.description, body: svBody, self }).replace(/\n{2,}/g, "\n"));
  }
  await writeImages(out);
  if (!CONCEPT && SITE_URL) {
    fs.writeFileSync(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["", ...servicePages].map((u) => `<url><loc>${SITE_URL}/${u}</loc><lastmod>${today}</lastmod></url>`).join("")}</urlset>\n`);
    fs.writeFileSync(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  }
  console.log(`Built ${path.relative(process.cwd(), out) || "."}/index.html (${imageJobs.size} photos, ${sections.length} sections)`);
}

main().catch((e) => { console.error(e); process.exit(1); });
