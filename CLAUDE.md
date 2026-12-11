# pin-drops

Nick's own business site, https://pindrops.ca. Plain static HTML, no build step.

## Hosting

- Cloudflare Workers with static assets, set in `wrangler.jsonc`. Only `public/` is served, so this file, `AGENTS.md` and anything else at the repo root stay private.
- A push to `main` deploys through Cloudflare Workers Builds (Git connection on the Cloudflare account nick.bullard001@gmail.com). Check the deploy in Cloudflare, then the live page with a throwaway query string.
- DNS lives on Cloudflare (domain zone `pindrops.ca`, free plan). Canonical is the apex, no trailing slash. www redirects to the apex with a 308 (Cloudflare redirect rule).
- `info@pindrops.ca` forwards to Nick's Gmail through Cloudflare Email Routing. Do not add MX records by hand; Email Routing owns them. Nick may buy a paid mailbox later, which replaces the routing.

## Conventions

- Follow the Project's Playbook (copy rules, web conventions, checks). No em-dashes anywhere.
- Voice is first person singular: Nick works alone.
- One accent colour (`--accent`, map-pin red) and it is used only on solid buttons and the favicon. Headings, bands and the header stay neutral.
- `css/site.css` is cached for a year (`public/_headers`). Bump `?v=` on every page in the same commit as any CSS change.
- `sitemap.xml` lists every public page. Add the page and the sitemap entry in the same commit.
- Never link to a page that does not exist yet.

## State

- December 11, 2026: one page (home) plus 404. Contact is email only: no phone and no form yet.
- Open: Search Console, GA4, Bing Webmaster Tools, Google Business Profile, case studies (need each client's okay to show their site).
