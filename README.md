# portfolio-digital-presence

Source for [namankhater.com](https://namankhater.com/), deployed by Netlify from `main`. Static files, no build step.

| Path | What it is |
|---|---|
| `/` (`index.html`) | Plain intro screen, then the interactive desktop/phone site. Person + WebSite JSON-LD, WebMCP tools. |
| `/about/` | About page, ProfilePage JSON-LD |
| `/resume/` | Printable resume (canonical copy) |
| `/projects/`, `/projects/ecip/` | Project list and the ECIP case study |
| `robots.txt`, `sitemap.xml`, `llms.txt` | Crawling and discovery |
| `assets/site.css` | Shared styles for the plain pages |
| `assets/og-image.jpg` | 1200x630 share image |

When adding a page: give it its own `<title>`, description and canonical URL, then add it to `sitemap.xml` with a `lastmod` date.

Linking to `/#desktop` skips the intro screen and opens the interactive site.
