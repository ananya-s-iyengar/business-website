# AUREL Studio — Luxury Architecture & Interior Design Website

> **Fictional demonstration project.** AUREL Studio is not a real company. All projects, copy and imagery are invented or originally generated for portfolio purposes. The site deliberately contains **no** client testimonials, awards, statistics or business achievements.

A premium, responsive five-page marketing site (Home, About, Services, Projects, Contact) built with plain HTML5, CSS3 and JavaScript, GSAP animations and Lucide icons. No framework, no build step required to run it.

## Screenshots

Portfolio-ready captures (desktop 1440×900 @2x, mobile 390×844 @3x) are in [`screenshots/`](screenshots):

| File | Use |
| --- | --- |
| `desktop-home-viewport.png`, `mobile-home-viewport.png` | Hero shots / video thumbnails |
| `*-full.png` | Full-page scroll captures for each page |
| `desktop-project-dialog.png` | Interactive project viewer |
| `mobile-menu-open.png` | Mobile navigation overlay |

Regenerate with `npm run screenshots` (server must be running).

## Features

- Full-screen hero with GSAP line-reveal intro and parallax
- Scroll-reveal animations (GSAP ScrollTrigger) with `IntersectionObserver` fallback
- Interactive project gallery: category filters, accessible `<dialog>` viewer, arrow-key navigation, deep links (`projects.html#casa-alba`)
- Contact form with client-side validation, inline errors, live character count — **demo only, nothing is transmitted** (clearly labelled on the page)
- Mobile hamburger menu with focus trap, `Esc` to close, auto-close on desktop breakpoint
- Smooth scrolling, skip link, visible focus states, ARIA labelling, WCAG-minded colour contrast
- `prefers-reduced-motion` respected (CSS and JS): no animation, nothing left hidden
- Responsive WebP images with `srcset`/`sizes`, lazy loading, explicit dimensions
- SEO: titles, descriptions, canonical, Open Graph / Twitter cards, JSON-LD, `sitemap.xml`, `robots.txt`, `404.html`
- Custom SVG favicon + ICO + Apple touch icon + web manifest

## Folder structure

```
.
├── index.html, about.html, services.html, projects.html, contact.html, 404.html
├── favicon.ico, site.webmanifest, robots.txt, sitemap.xml
├── netlify.toml, vercel.json, .nojekyll
├── assets/
│   ├── css/style.css            Design system and components
│   ├── js/
│   │   ├── main.js              Header, mobile nav, GSAP animation, reveals
│   │   ├── projects.js          Filter + project dialog
│   │   ├── contact.js           Form validation (demo)
│   │   ├── icons.js             Inline Lucide icon subset (generated)
│   │   └── vendor/              gsap.min.js, ScrollTrigger.min.js (+ licences)
│   └── img/                     WebP images (800/1600/2400w), favicons, OG image
├── scripts/                     Build, test and screenshot tooling (dev only)
└── screenshots/                 Portfolio captures
```

## Run locally

Requires Node 18+ (only for dev tooling; the site itself is static).

```bash
npm install
npm start            # serves http://localhost:4173
```

Or without Node: `python -m http.server 4173` and open <http://localhost:4173>.

## Dev scripts

| Command | What it does |
| --- | --- |
| `npm run images` | Regenerates all original illustrations → WebP, favicons, OG image (uses `sharp`) |
| `npm run icons` | Rebuilds `assets/js/icons.js` from `lucide-static` |
| `npm run pages` | Regenerates About / Services / Projects / Contact / 404 from `scripts/build-pages.js`, copying header + footer from `index.html` |
| `npm test` | Playwright smoke test (server must be running): links, console errors, horizontal overflow at 3 viewports, menu, filter, dialog, form, reduced-motion |
| `npm run screenshots` | Captures the portfolio screenshots |

> Edit the shared header/footer in `index.html`, then run `npm run pages`. Page bodies for the other pages live in `scripts/build-pages.js`; the generated HTML files can also be edited directly if you prefer to drop the script.

## Deployment

The site is 100% static — publish the project root (no build command needed).

**GitHub Pages**
1. Push to a GitHub repository.
2. *Settings → Pages → Build and deployment → Deploy from a branch* → `main` / `(root)`.
3. Live at `https://<user>.github.io/<repo>/`. All links are relative, so sub-path hosting works; `.nojekyll` is included.

**Netlify**
1. *Add new site → Import from Git* (or drag-and-drop the folder at app.netlify.com/drop).
2. Build command: *(empty)* · Publish directory: `.` — already set in `netlify.toml`.

**Vercel**
1. *Add New → Project*, import the repository.
2. Framework preset: *Other* · Build command: *(empty)* · Output directory: `.` — `vercel.json` adds cache headers.

**After deploying:** replace the placeholder domain `aurel-studio-demo.example` in the `canonical`/`og:` tags, `sitemap.xml` and `robots.txt` with your real URL (search & replace across the project).

## Tech, credits and licences

- **GSAP 3** + ScrollTrigger — free under GreenSock's standard licence (vendored locally).
- **Lucide** icons — ISC licence; only the icons used are inlined in `assets/js/icons.js`.
- **Fonts** — Cormorant Garamond and Manrope via Google Fonts (SIL Open Font License). Falls back to Georgia / system sans if offline.
- **Imagery** — all images are original vector illustrations generated by `scripts/generate-images.js`. No stock photography; no third-party licences apply.

## Accessibility & performance notes

- Colour contrast: body text ≥ 6:1; gold text on light uses a darker `--gold-text` (≈ 5.4:1).
- Keyboard: skip link, focus-visible outlines, dialog focus management, focus trap in the mobile menu.
- Images for the home page total well under 0.5 MB; the hero is served at 800/1600/2400 px widths.
- Fonts use `display=swap`; GSAP is loaded locally (no CDN dependency).

## Demo content disclosure

Email addresses use the reserved `.example` domain and the phone number uses a fictional `555` range. The contact form never sends data — see `assets/js/contact.js`.
