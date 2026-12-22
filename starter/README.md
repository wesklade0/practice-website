# Site starter kit

One kit for every small-business site we build: bars, restaurants, cafes, roofers, excavators, plumbers.
You fill in **one file** (`content/site.json`), run **one command**, and get a fast, finished site.
When a business buys, the same folder becomes their real site, and the owner edits menu, hours,
specials, events and photos themselves through Pages CMS.

Live demos (built from this kit):
- Bar and grill: `/concepts/starter-demo/`
- Roofing contractor: `/concepts/starter-demo-trades/`

## Why it exists

Every concept so far was hand-written from scratch (30 to 70 KB of HTML and CSS each). That is slow, and
our phone speed scores came out between 76 and 99 mostly because of 2,000-pixel photos. The kit builds in
everything the research said the best local sites have, so we never forget it and never redo it:

| Built in | Why |
| --- | --- |
| Sticky Call / Directions / Menu (or Free quote) bar on phones | Most visits to a local site are on a phone and end in a call or directions. |
| "Bar & Grill in Merrill, WI" line above the big name | That small line is the page's H1, which is what Google ranks. The big name is just for looks. |
| Live "Open now until 2 AM" badge, today's hours bolded, holiday closures | The most-asked question, answered before they scroll. Handles bars open past midnight. Handles a midday break (`"break": ["10 AM", "2 PM"]` on a day). On a holiday the owner entered, it says "Closed for Christmas" instead. |
| Menu as real text with dotted price leaders, badges, optional dish photos | PDFs and photos of menus can't be read by Google or zoomed on a phone. |
| Banner with an optional end date, events that hide themselves after the date | Stale specials make a site look abandoned. |
| Photos resized into 480/960/1600 px WebP copies automatically | An owner's 6 MB phone photo becomes ~60 KB on a phone. |
| Google Fonts downloaded and served from the site | Removes a slow request that blocks the page from drawing. |
| Google business data (JSON-LD), Facebook preview tags, favicon | Better Google results and nice link previews when we send the link. |
| Trades: a separate page for every service ("Roof replacement in Merrill, WI") | Google's local ranking survey (Whitespark 2026) puts "a dedicated page for each service" first among on-site factors. |
| Trades: services with price notes, recent jobs with town names, 4-step process, service-area towns, quote form that opens a pre-written text | What the top contractor sites all have. The form needs no server or monthly fee. |

Speed check (Lighthouse, phone, local): **Performance 100, Accessibility 100**.

## Make a new concept site (about 20 minutes)

1. Copy a content file: `content/site.json` for food and drink, `content/examples/trades.json` for trades.
   Save it as `content/clients/<slug>.json`.
2. Fill in their real name, town, phone, hours, menu or services, and reviews (copy real Google reviews,
   first name and last initial only).
3. Put photos in `images/` and point to them as `/images/name.jpg`.
4. Pick a **theme**: 4 to 6 colors and a font pair that fits the business (see "Giving each site its own look").
5. Build it into the concepts folder:
   ```
   cd starter
   npm install            (first time only)
   node build.js content/clients/<slug>.json ../concepts/<slug> --concept
   ```
   `--concept` adds the yellow "sample website" ribbon and tells Google not to list it.
6. Open the page, look at it on a phone size, fix anything, rebuild, commit.

Empty sections disappear by themselves. No events? No events section. No menu? No menu section.

## Giving each site its own look

The kit handles the plumbing; the look must still be made for each business, or every site will look the same.

- **Theme first.** In `"theme"`: `brand` (main dark color), `accent` (the one button color), `second`
  (headings and highlights), `paper` (background), `ink` (text), plus `display_font` and `body_font`
  (any Google Font name).
- **Then one signature piece.** Pick one thing only this business has and make it the memorable part: a
  scoreboard for a sports bar, a river section for a riverside bar, a snow-plow planner for an excavator.
  Write it as plain HTML in its own file and list it under `"extras"` in the content file:
  ```
  "extras": {
    "css": "clients/dugout/extra.css",
    "sections": [ { "after": "intro", "file": "clients/dugout/scoreboard.html", "nav": "Scores" } ]
  }
  ```
  `after` is the section it follows (hero, intro, menu, services, work, process, events, photos,
  reviews, quote, faq, visit). `nav` adds it to the top menu. The bar demo's "On tap" list is an example
  (`content/examples/extras/`).
- **Keep the rest calm.** One bold thing beats ten small effects.

## Hand the site over to a paying client

1. Make a new GitHub repository for them and copy this whole `starter` folder into it
   (without `node_modules` and `.cache`). Rename their content file to `content/site.json`.
2. Delete the `.pages.yml` blocks they don't need (a bar has no "Services", a roofer has no "Menu").
3. Import the repository in Vercel. `vercel.json` already tells it how to build. Set the environment
   variable `SITE_URL` to their real address (like `https://copperpinetap.com`) so the sitemap and
   Google tags use it.
4. In Pages CMS, open the repository and invite the owner by email. They get simple forms:
   Banner, Menu, Events, Photos, Hours, Reviews, Business info.
5. Connect their domain in Vercel.

**Important:** `.pages.yml` has `settings: content: merge: true`. All the forms save into the same
`content/site.json`, and this setting makes each form change only its own fields. Do not remove it,
or saving one form would erase the others. The first time you set up a real client, edit one thing in
each form and check on GitHub that nothing else in the file changed.

## Files

- `content/site.json` everything about the business (the owner edits this through Pages CMS)
- `content/examples/trades.json` the same thing for a contractor
- `src/style.css` the look (colors and fonts come from the theme in the content file)
- `src/site.js` open-now badge, photo viewer, quote form, hiding past events
- `build.js` turns content + style into the finished page in `dist/` (or any folder you name)
- `.pages.yml` the owner's edit forms
- `vercel.json` build settings and caching for a client's own Vercel project
