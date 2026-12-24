# portfolio-digital-presence

Source for [namankhater.com](https://namankhater.com/), deployed by Netlify from `main`. Static files, no build step.

| Path | What it is |
|---|---|
| `/` (`index.html`) | Bento-grid home: name, role and resume link first, then ECIP, impact numbers, live GitHub, WireUp and an "Ask Claude" card. Person + WebSite JSON-LD, WebMCP tools. Styles in `assets/bento.css`. |
| `/desktop/` | The interactive desktop/phone-style site (the previous home page) |
| `/about/` | About page, ProfilePage JSON-LD |
| `/resume/` | Printable resume (canonical copy) |
| `/projects/`, `/projects/ecip/` | Project list and the ECIP case study |
| `robots.txt`, `sitemap.xml`, `llms.txt` | Crawling and discovery |
| `assets/site.css` | Shared styles for the plain pages |
| `assets/webmcp.js` | WebMCP tools (`get_resume`, `list_projects`, `contact`) |
| `assets/og-image.jpg` | 1200x630 share image |

## Counted links

`/go/ecip/linkedin`, `/go/ecip/github` and `/go/ecip/resume` each count a click, then open the ECIP architecture page. The code is in `netlify/`.

- **Stored per click:** the link, the date and hour (India time), and whether Netlify classed the visitor as a person or a bot. No IP address, location, browser or cookie.
- **Counts page:** `/go/counts`, with any username and the password in the Netlify variable `COUNTS_PASSWORD`. A changed password needs a new deploy.
- **New link:** add its ending to `SOURCES` in `netlify/lib/links.ts`.
- **Stop counting:** delete `netlify/edge-functions/`. The redirect in `netlify.toml` keeps every shared link working.
- **Tests:** `npm install`, then `npm test` (needs [Deno](https://deno.com/)).

When adding a page: give it its own `<title>`, description and canonical URL, then add it to `sitemap.xml` with a `lastmod` date.

The desktop-style interactive site lives at `/desktop/`. It shares the WebMCP tools in `assets/webmcp.js` with the home page.
