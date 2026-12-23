# Dan Enginering

Homepage and brand concept for an engineering company. **Precision. Innovation. Excellence.**

This is stage one: a working 3D homepage and a brand kit. It is a static site with no build step. Services, industries, projects, commitments and articles are samples or proposals, not claims about a trading company.

## Run it

The site uses JavaScript modules, so open it through a local server, not by double-clicking the file:

```sh
npx serve site
```

An internet connection is needed: Three.js, GSAP and the fonts load from public CDNs.

## What is where

| Path | Contents |
| --- | --- |
| `site/content.js` | All editable lists: services, industries, projects, process, parts, articles |
| `site/index.html`, `site/styles.css` | Page structure, headings and design tokens |
| `site/page.js` | Navigation, themes, filters, tolerance diagram, quote form |
| `site/scene.js` | Intro, scroll story, showroom and render loop |
| `site/studio.js` | Lighting, metal materials, turned-part geometry |
| `site/machine.js`, `site/monogram.js` | The fan unit and the 3D logo, built in code |
| `brand/` | Brand sheet (`index.html`), SVG and PNG logos, favicon |

The intro plays once per browser session. Replay it from the footer. It is skipped for visitors who prefer reduced motion, and a still image replaces the 3D where WebGL is unavailable.

## Not built yet

- [ ] Confirm the spelling of the company name (it appears in every logo file)
- [ ] Move to Next.js, TypeScript and Tailwind CSS
- [ ] Service, project, careers, news and policy pages
- [ ] Quote back end: storage, file uploads, reference numbers, emails (the form currently sends nothing)
- [ ] Admin area and client portal, with sign-in and roles
- [ ] Real company details, projects and accreditations
