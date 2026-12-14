# pin-drops

Nick's own business site, https://pindrops.ca. Plain static HTML, no build step.

## Hosting

- Cloudflare Workers with static assets, set in `wrangler.jsonc`. Only `public/` is served, so this file, `AGENTS.md`, `src/` and anything else at the repo root stay private.
- `src/index.js` handles the contact form at `POST /api/contact` (`run_worker_first: ["/api/*"]`); every other request is a static file. It mails Nick's verified Gmail through the `send_email` binding (`EMAIL`), from form@pindrops.ca, reply-to the visitor. No API key. The form lists (needs, heard) are validated in `src/index.js` and must match the options in `public/index.html`.
- A push to `main` deploys through Cloudflare Workers Builds (Git connection on the Cloudflare account nick.bullard001@gmail.com). Check the deploy in Cloudflare, then the live page with a throwaway query string.
- DNS lives on Cloudflare (domain zone `pindrops.ca`, free plan). Canonical is the apex, no trailing slash. www redirects to the apex with a 308 (Cloudflare redirect rule).
- `info@pindrops.ca` forwards to Nick's Gmail through Cloudflare Email Routing. Do not add MX records by hand; Email Routing owns them. Nick may buy a paid mailbox later, which replaces the routing.

## Conventions

- Follow the Project's Playbook (copy rules, web conventions, checks). No em-dashes anywhere.
- Voice is first person singular: Nick works alone.
- One accent colour, Canada red `--accent: #d52b1e` (white text, 5.0:1), the same in light and dark. Used on solid buttons, the logo pin, review stars in the hero card and the footer maple leaf. Headings, bands, icons and the header stay neutral. Nick asked for red, not orange (December 11).
- Light and dark mode: light is default, dark follows the device unless the visitor picks one with the header toggle (`js/site.js`, saved in localStorage, applied before paint by the inline head script on every page). Both dark blocks in `site.css` must stay identical.
- The maple leaf appears only in the hero map pin (`translate(5.2 9) scale(.176)`) and the footer. The header logo is the retro wordmark (December 12): PIN in `--ink`, DR(pin)PS in red, the O drawn as a map pin with a cut-out dot, outlined from Big Shoulders Display Black so no font loads. Inline SVG `.wordmark`, 26px tall, 20px under 361px.
- `css/site.css` is cached for a year (`public/_headers`). Bump `?v=` on every page in the same commit as any CSS change.
- **Motion (December 13, 2026, Nick picked five from a transitions video):** the hero pin drops in with a ripple, the form chips draw a check when ticked, the $50 pops in once when the pricing section is seen, the send button label slides between Send, Sending and Sent, and a form error shakes once and marks the field. "AI" in the "AI and automation" heading shimmers three passes the first time it is seen, then stops (Nick, December 13: the one skipped transition he wanted). All in `site.css` (the motion block at the end) and `js/site.js`, no library. Every animation sits under `prefers-reduced-motion: no-preference`; with reduced motion the page reads the same, still. Keep it to these: the site is a sample of the fast, plain sites Nick sells.
- `sitemap.xml` lists every public page. Add the page and the sitemap entry in the same commit.
- Never link to a page that does not exist yet.
- `public/images/gbp/` holds JPGs used by the Google Business Profile. Not linked from any page. Never rename or delete one: Google fetched it from that address. `pin-drops-logo-2.jpg` (800 by 800, red dot pin on ink, December 12) is the current profile logo and the `logo` in the home page schema; `pin-drops-logo.jpg` (leaf pin, December 11) is the old one, kept. `pin-drops-cover.jpg` (1280 by 720, wordmark on ink, December 13) is the profile cover photo.
- `images/og-pin-drops-2.png` (1200 by 630, December 12) is the link preview image: the retro wordmark on ink. `apple-touch-icon.png` (180) is the red dot pin on ink. The favicon stays the red dot pin (Nick, December 12: keep the dot, no P monogram). The old `images/og-pin-drops.png` (leaf pin) is kept, unlinked, so shared links already cached do not break.

## State

- December 11, 2026: one page (home) plus 404. Audience is any local business, not only trades (Nick, December 11). Sections: hero with a map card illustration, services in four groups (Google, websites, social, AI and automation), switch off paid builders, not-to-buy, pricing, contact. Contact: the form in `#contact` (name plus a phone or an email; honeypot `fax`; UTM fields; success screen with Call me and Text me), a Call button in the header and Call me / Text me under the form. Phone 905-960-4770 shows as text only under the form and in the error message: Nick asked not to publish it all over the site, so it is not in the footer or schema.
- Open: Search Console, GA4, Bing Webmaster Tools, Google Business Profile, case studies (need each client's okay to show their site).
