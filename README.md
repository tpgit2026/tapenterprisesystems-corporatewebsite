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

Any static host works: GitHub Pages, Netlify, Vercel, Cloudflare Pages or S3. Point the `tapenterprisesystems.com` DNS records to the host you choose. On GitHub Pages, also add a `CNAME` file containing `www.tapenterprisesystems.com`.
