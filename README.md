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

When adding a page: give it its own `<title>`, description and canonical URL, then add it to `sitemap.xml` with a `lastmod` date.

The desktop-style interactive site lives at `/desktop/`. It shares the WebMCP tools in `assets/webmcp.js` with the home page.
