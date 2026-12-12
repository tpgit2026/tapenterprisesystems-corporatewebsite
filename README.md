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

- **Contact email:** the form opens the visitor's email app, addressed to `hello@tapenterprisesystems.com`. Change that address in `index.html` and `js/main.js` if needed, or connect the form to a service such as Formspree.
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
