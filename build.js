// build.js: turns the template (src/index.html) and the content (content/site.json)
// into the finished website in the dist/ folder. Vercel runs this on every push.
// The owner never touches this file: they edit content/site.json through Pages CMS.
const fs = require("fs");
const path = require("path");

const site = JSON.parse(fs.readFileSync("content/site.json", "utf8"));

// Make text safe to put inside HTML (so "Mac & Cheese" or a stray "<" can't break the page).
const esc = (v) => String(v ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

function specialHtml(s) {
  if (!s || !s.show || !s.name) return "";
  const photo = s.photo ? `\n        <img class="special-photo" src="${esc(s.photo)}" alt="${esc(s.name)}">` : "";
  return `    <section class="special">
      <div class="container special-inner">${photo}
        <span class="special-tag">Today's special</span>
        <p><strong>${esc(s.name)}</strong> ${esc(s.description)} <strong>${esc(s.price)}</strong></p>
      </div>
    </section>
`;
}

function menuHtml(groups) {
  return (groups || []).map((g) => {
    const items = (g.items || []).map((it) => {
      const desc = it.description ? `\n            <p class="desc">${esc(it.description)}</p>` : "";
      return `            <div class="item"><span>${esc(it.name)}</span><span class="price">${esc(it.price)}</span></div>${desc}`;
    }).join("\n");
    return `          <div class="menu-group">
            <h3>${esc(g.category)}</h3>
${items}
          </div>`;
  }).join("\n");
}

function hoursHtml(rows) {
  return (rows || []).map((r) => `            <tr><td>${esc(r.days)}</td><td>${esc(r.time)}</td></tr>`).join("\n");
}

const c = site.contact || {};
const values = {
  SPECIAL: specialHtml(site.special),
  MENU: menuHtml(site.menu),
  HOURS: hoursHtml(site.hours),
  PHONE: esc(c.phone),
  PHONE_LINK: esc("+1" + String(c.phone || "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "")),
  EMAIL: esc(c.email),
  ADDRESS_1: esc(c.address_line_1),
  ADDRESS_2: esc(c.address_line_2),
  PARKING: esc(c.parking_note),
  MAPS_QUERY: encodeURIComponent(`${c.address_line_1 || ""} ${c.address_line_2 || ""}`.trim()),
};

let html = fs.readFileSync("src/index.html", "utf8");
html = html.replace(/\{\{(\w+)\}\}/g, (m, key) => (key in values ? values[key] : m));
if (/\{\{\w+\}\}/.test(html)) throw new Error("Unfilled placeholder in template: " + html.match(/\{\{\w+\}\}/)[0]);

fs.rmSync("dist", { recursive: true, force: true });
fs.mkdirSync("dist");
fs.writeFileSync("dist/index.html", html);
fs.copyFileSync("src/style.css", "dist/style.css");
if (fs.existsSync("images")) fs.cpSync("images", "dist/images", { recursive: true });
// Concept (demo) sites for possible clients. Plain HTML, copied as-is. Not linked from the main site.
if (fs.existsSync("concepts")) fs.cpSync("concepts", "dist/concepts", { recursive: true });
console.log("Built dist/index.html");
