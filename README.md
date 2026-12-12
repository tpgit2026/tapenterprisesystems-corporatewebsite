# TAP Enterprise Systems: corporate website

The site for **www.tapenterprisesystems.com**, by TAP Enterprise Systems LLP (The Applications People).

It is a static site written in plain HTML, CSS and JavaScript. There is no build step and nothing to install.

## Structure

```
index.html        Home page with all sections
404.html          Not-found page
css/styles.css    Design tokens, layout, animations, responsive rules
js/main.js        Interactions: aurora background, tabs, process steps, planner, contact form
assets/           Logo and favicon (SVG)
robots.txt, sitemap.xml
```

## Releasing changes

GitHub Pages lets browsers cache CSS and JS for 10 minutes. When you change `css/styles.css` or a file in `js/`, update the `?v=` number on its `<link>` or `<script>` tag in `index.html` (and the stylesheet in `404.html`). Browsers then fetch the new file straight away instead of mixing a new page with old styles.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Before going live

- **Enquiries:** the full-screen project profile (`js/profile.js`) sends every enquiry straight to `tejas@tapenterprisesystems.com` through [FormSubmit](https://formsubmit.co). The very first submission triggers a one-time **Activate Form** email to that inbox: click it once, and every later enquiry arrives as a neat table. Visitors also get an automatic "we've received it" email. If sending ever fails, visitors are offered their own email app with the brief filled in, so no enquiry is lost.
- **Hiding the inbox address (optional):** after activation, FormSubmit gives you a random alias. Put it in place of the address in `ENDPOINT` in `js/profile.js`.
- **Social preview image:** `index.html` refers to `assets/og-image.png`, which doesn't exist yet. Add a 1200×630 image at that path.
- **Products section:** "TAP ERP – Coming soon" is placeholder copy. Edit or remove it.

## Hosting

The site is served by **GitHub Pages** from the root of the `main` branch. The `CNAME` file sets the custom domain to `tapenterprisesystems.com`, and `.nojekyll` makes GitHub serve the files exactly as they are.

DNS records at the domain registrar:

| Type  | Name / Host | Value |
|-------|-------------|-------|
| A     | @           | 185.199.108.153 |
| A     | @           | 185.199.109.153 |
| A     | @           | 185.199.110.153 |
| A     | @           | 185.199.111.153 |
| AAAA  | @           | 2606:50c0:8000::153 |
| AAAA  | @           | 2606:50c0:8001::153 |
| AAAA  | @           | 2606:50c0:8002::153 |
| AAAA  | @           | 2606:50c0:8003::153 |
| CNAME | www         | tpgit2026.github.io |

GitHub redirects `www.tapenterprisesystems.com` to `tapenterprisesystems.com`.

## Search and AI visibility

- Every page has a unique title and description, canonical URL, Open Graph/Twitter tags and JSON-LD structured data (Organization/ProfessionalService, WebSite, Service, Article, FAQPage, BreadcrumbList). If you add a page, add it to `sitemap.xml`, `llms.txt` and `llms-full.txt` too.
- `robots.txt` explicitly welcomes search engines and AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended and others).
- `llms.txt` is a short, factual summary for AI assistants; `llms-full.txt` holds the full text of the service and guide pages.
- `.github/workflows/indexnow.yml` pings IndexNow (Bing, Yandex and others, which also feed ChatGPT search and Copilot) on every push to `main`. The key file is `ac0065bb972c4d21acd0c1f2cc053970.txt` at the site root; don't delete it.
- When the company gets LinkedIn, Google Business Profile, Clutch or similar profiles, add their URLs to `sameAs` in the Organization JSON-LD in `index.html`.
- Social preview image: `assets/og-image.png` (1200×630).
