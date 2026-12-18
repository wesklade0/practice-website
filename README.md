# Main Street Grill (practice website)

A sample website for a made-up American restaurant, built to practice publishing and updating a site with GitHub and Vercel.

## How it fits together

- `content/site.json` holds everything the owner changes: the daily special, menu, hours and contact details.
- `src/index.html` is the page layout (the template). `src/style.css` is the look; colors are at the top.
- `build.js` combines the two into the finished site in `dist/`. Vercel runs it on every push (see `vercel.json`).
- `.pages.yml` tells Pages CMS which forms to show the owner.
- `images/` holds photos uploaded through the CMS.

## Editing as the owner

Log in at https://app.pagescms.org, open this repository, click **Restaurant info**, change what you need, and click **Save**. The site updates by itself about a minute later.

## Editing as the developer

Change files, commit and push. Run `node build.js` to build locally, then open `dist/index.html`.
