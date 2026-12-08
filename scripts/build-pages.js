/**
 * Generates about.html, services.html, projects.html, contact.html and 404.html.
 * The shared <header> and <footer> are lifted from index.html so they never drift.
 * Run: npm run pages     (index.html is hand-authored and is the source of truth)
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const footer = index.match(/<footer class="site-footer">[\s\S]*?<\/footer>/)[0];
let headerBase = index.match(/<header class="site-header[\s\S]*?<\/header>/)[0];
const lucideLinks = [];

const BASE = 'https://aurel-studio-demo.example/';

function header(activeHref, dark) {
  let h = headerBase.replace(' aria-current="page"', '');
  if (activeHref) h = h.replace(`href="${activeHref}">`, `href="${activeHref}" aria-current="page">`);
  if (!dark) h = h.replace('class="site-header on-dark" data-theme="dark"', 'class="site-header"');
  return h;
}

function page({ file, title, desc, active, dark = false, body, scripts = [], ogImage = 'og-image.jpg', robots = '' }) {
  const url = BASE + (file === 'index.html' ? '' : file);
  const html = `<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <meta name="theme-color" content="#1f1d1b">${robots ? `\n  <meta name="robots" content="${robots}">` : ''}
  <link rel="canonical" href="${url}">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="AUREL Studio (fictional demo)">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:image" content="${BASE}assets/img/${ogImage}">
  <meta property="og:url" content="${url}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${desc}">
  <meta name="twitter:image" content="${BASE}assets/img/${ogImage}">

  <link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="favicon.ico" sizes="48x48">
  <link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
  <link rel="manifest" href="site.webmanifest">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&amp;family=Manrope:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/style.css">
  <script>document.documentElement.className = document.documentElement.className.replace('no-js', 'js');</script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  ${header(active, dark)}

  <main id="main">
${body}
  </main>

  ${footer}

  <script src="assets/js/vendor/gsap.min.js"></script>
  <script src="assets/js/vendor/ScrollTrigger.min.js"></script>
  <script src="assets/js/icons.js"></script>
  <script src="assets/js/main.js"></script>
${scripts.map((s) => `  <script src="assets/js/${s}"></script>`).join('\n')}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, file), html);
  console.log('✓', file);
}

const img = (name, w, h, alt, sizes, attrs = '') =>
  `<img src="assets/img/${name}-1600.webp" srcset="assets/img/${name}-800.webp 800w, assets/img/${name}-1600.webp 1600w" sizes="${sizes}" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${alt}" ${attrs}>`;

/* ======================================================================
   ABOUT
   ====================================================================== */
page({
  file: 'about.html',
  title: 'About — Studio Philosophy &amp; Approach | AUREL Studio (Fictional Demo)',
  desc: 'The philosophy, design approach, mission and vision of AUREL Studio — a fictional luxury architecture and interior design practice created for a website demonstration.',
  active: 'about.html',
  body: `
    <section class="page-hero" aria-labelledby="page-title">
      <div class="container page-hero__grid">
        <div>
          <p class="eyebrow">About the studio</p>
          <h1 id="page-title">A practice built on <em>restraint</em> and light.</h1>
        </div>
        <p class="lead">AUREL Studio is an imagined architecture and interior design practice. What follows is how such a studio might think, work and speak — written for a demonstration, not a real business.</p>
      </div>
    </section>

    <section class="section" aria-labelledby="philosophy-heading">
      <div class="container split split--wide-left">
        <div class="split__body">
          <p class="eyebrow" data-reveal>Studio philosophy</p>
          <h2 class="h2" id="philosophy-heading" data-reveal>Design is the discipline of <em>deciding what to leave out.</em></h2>
          <div class="prose" data-reveal>
            <p>We believe the most luxurious thing a building can offer is calm. That calm comes from proportion rather than ornament, from a short palette of honest materials, and from daylight that moves across a room as the hours pass.</p>
            <p>Every decision is tested against a single question: does this make the space quieter, clearer or more generous? If not, it is removed.</p>
          </div>
          <div data-reveal><a class="link-arrow" href="projects.html">See the concept projects <i data-lucide="arrow-right"></i></a></div>
        </div>
        <div class="split__media">
          <div class="media media--land" data-reveal="image">${img('about-drawing', 1600, 1200, 'Illustrated architectural elevation drawing with dimension lines on a gridded paper background.', '(min-width: 900px) 44vw, 100vw')}</div>
          <p class="caption" style="margin-top:0.9rem" data-reveal>Fig. 1 — Concept elevation drawing (original illustration).</p>
        </div>
      </div>
    </section>

    <section class="section section--beige" aria-labelledby="principles-heading">
      <div class="container">
        <div class="section-head section-head--split">
          <div>
            <p class="eyebrow" data-reveal>Guiding principles</p>
            <h2 class="h2" id="principles-heading" data-reveal style="margin-top:1.25rem">Four ideas we <em>return to</em></h2>
          </div>
          <p class="lead" data-reveal data-delay="0.1">They are not rules so much as habits — questions asked at every scale, from masterplan to door handle.</p>
        </div>
        <div class="principles">
          <article class="principle" data-reveal><span class="principle__num">i.</span><h3>Light is a material</h3><p>We model sun paths before we model walls, shaping openings, depth and surface so that light arrives softly and leaves slowly.</p></article>
          <article class="principle" data-reveal><span class="principle__num">ii.</span><h3>Fewer, better materials</h3><p>A restrained palette — lime plaster, oak, stone, brass — lets craft and texture carry the room instead of colour or pattern.</p></article>
          <article class="principle" data-reveal><span class="principle__num">iii.</span><h3>Proportion over ornament</h3><p>Ceiling heights, window ratios and the rhythm of arches are drawn carefully so a space feels right before anything is placed in it.</p></article>
          <article class="principle" data-reveal><span class="principle__num">iv.</span><h3>Built to be lived in</h3><p>A beautiful room that does not suit its occupants has failed. We design for routine, comfort and the ordinary days between occasions.</p></article>
        </div>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="approach-heading">
      <div class="container">
        <div class="section-head section-head--split">
          <div>
            <p class="eyebrow" data-reveal>Design approach</p>
            <h2 class="h2" id="approach-heading" data-reveal style="margin-top:1.25rem">From first conversation to <em>final detail</em></h2>
          </div>
          <p class="lead" data-reveal data-delay="0.1">A five-stage process, illustrative of how a design practice of this kind typically works.</p>
        </div>
        <ol class="steps">
          <li class="step" data-reveal><span class="step__num">01</span><h3>Listen</h3><p>Understand the people, the site and the brief — including what is left unsaid.</p></li>
          <li class="step" data-reveal data-delay="0.08"><span class="step__num">02</span><h3>Imagine</h3><p>Sketch massing, light and atmosphere through drawings, models and mood studies.</p></li>
          <li class="step" data-reveal data-delay="0.16"><span class="step__num">03</span><h3>Refine</h3><p>Test proportions, materials and budget until the idea is clear and buildable.</p></li>
          <li class="step" data-reveal data-delay="0.24"><span class="step__num">04</span><h3>Detail</h3><p>Resolve joinery, junctions and lighting so the finished space feels effortless.</p></li>
          <li class="step" data-reveal data-delay="0.32"><span class="step__num">05</span><h3>Deliver</h3><p>Coordinate with makers and builders, and see the work through to completion.</p></li>
        </ol>
      </div>
    </section>

    <section class="section" aria-labelledby="mv-heading">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow" data-reveal>Mission &amp; vision</p>
          <h2 class="h2" id="mv-heading" data-reveal>Where the studio is <em>headed</em></h2>
        </div>
        <div class="mv">
          <article class="mv__card" data-reveal><i data-lucide="compass"></i><h3 class="h3">Mission</h3><p>To design calm, enduring architecture and interiors that make everyday life feel considered, comfortable and quietly extraordinary.</p></article>
          <article class="mv__card" data-reveal data-delay="0.1"><i data-lucide="eye"></i><h3 class="h3">Vision</h3><p>A built environment where craft, daylight and thoughtful material choices matter more than novelty — places people are glad to return to for decades.</p></article>
        </div>
      </div>
    </section>

    <section class="section section--paper" aria-labelledby="disclosure-heading" style="padding-block:clamp(3rem,6vw,5rem)">
      <div class="container">
        <div class="disclosure" data-reveal role="note">
          <i data-lucide="info"></i>
          <div>
            <h2 id="disclosure-heading" style="font-family:var(--sans);font-size:1rem;font-weight:700;margin-bottom:0.35rem">About this demonstration</h2>
            <p>AUREL Studio is a fictional company. This site deliberately contains no client testimonials, awards, team biographies, project statistics or claims of business achievement, because none exist. Imagery is original illustration generated for the project.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--beige cta-band" aria-labelledby="cta-heading">
      <div class="container cta-band__inner">
        <p class="eyebrow" data-reveal>Next</p>
        <h2 class="display" id="cta-heading" data-reveal>See the <em>ideas</em> in space.</h2>
        <div class="cta-band__actions" data-reveal>
          <a class="btn" href="projects.html">Browse projects <i data-lucide="arrow-right"></i></a>
          <a class="btn btn--outline-dark" href="contact.html">Get in touch</a>
        </div>
      </div>
    </section>`,
});

/* ======================================================================
   SERVICES
   ====================================================================== */
const services = [
  {
    id: 'architecture', num: '01', title: 'Architecture', em: 'Buildings with presence',
    intro: 'New buildings and substantial transformations, designed from the inside out and from the site up.',
    body: 'Our architectural work begins with place — orientation, climate, views, neighbours — and develops through massing, structure and envelope into a coherent, buildable design. We favour simple volumes, deep reveals and materials that weather well.',
    list: ['Site and context analysis', 'Concept design and massing studies', 'Planning-stage drawings and 3D visualisation', 'Technical design coordination', 'Material and façade strategy'],
    image: ['project-ridge-retreat', 'Illustrated hillside house with a timber upper volume above misty layered ridges at sunrise.'],
  },
  {
    id: 'interior-design', num: '02', title: 'Interior design', em: 'Rooms that feel resolved',
    intro: 'Spatial planning, joinery, lighting and furnishing composed as a single, tactile whole.',
    body: 'Interiors are drawn with the architecture, not applied afterwards. We plan circulation and light, design bespoke joinery, and curate furniture and finishes in a restrained palette so rooms feel resolved rather than decorated.',
    list: ['Space planning and layout', 'Bespoke joinery and built-in furniture', 'Lighting concepts and fixtures', 'Material, colour and finish schedules', 'Furniture, art and styling direction'],
    image: ['project-maison-vireo', 'Illustrated salon with tall arched windows, an oak floor and a glowing globe pendant.'],
  },
  {
    id: 'residential', num: '03', title: 'Residential design', em: 'Homes for how you live',
    intro: 'Private houses, apartments and retreats shaped around the rhythm of a household.',
    body: 'Whether a new family house or the careful renovation of an apartment, we start with routines — where the morning light falls, where people gather, where they retreat — and let those patterns organise the plan.',
    list: ['New-build private houses', 'Renovation and extension', 'Apartment and penthouse interiors', 'Garden, terrace and courtyard design', 'Holiday homes and retreats'],
    image: ['project-casa-alba', 'Illustrated white and timber modern house with a charcoal tower and cypress trees.'],
  },
  {
    id: 'commercial', num: '04', title: 'Commercial design', em: 'Places with identity',
    intro: 'Hospitality, retail and workplace environments with a clear character and a generous atmosphere.',
    body: 'Commercial spaces work hardest when they feel effortless. We design for brand character and operational reality together — flow, acoustics, durability and lighting — so a space looks composed on opening day and years later.',
    list: ['Hospitality and restaurant interiors', 'Boutique retail and showrooms', 'Gallery and exhibition spaces', 'Workplace and studio environments', 'Wayfinding and lighting design'],
    image: ['project-atelier-noir', 'Illustrated receding series of golden arches forming a gallery corridor with two plinths.'],
  },
];

const serviceBlocks = services
  .map((s, i) => `
        <article class="service-block split ${i % 2 ? 'split--reverse' : ''}" id="${s.id}" aria-labelledby="${s.id}-title">
          <div class="split__body">
            <span class="service-block__num" data-reveal>${s.num}</span>
            <h2 class="h2" id="${s.id}-title" data-reveal>${s.title}: <em>${s.em}</em></h2>
            <p class="lead" data-reveal>${s.intro}</p>
            <div class="prose" data-reveal><p>${s.body}</p></div>
            <ul class="checklist" data-reveal>
              ${s.list.map((l) => `<li><i data-lucide="check"></i><span>${l}</span></li>`).join('\n              ')}
            </ul>
          </div>
          <div class="split__media">
            <div class="media" data-reveal="image">${img(s.image[0], 1600, 1200, s.image[1], '(min-width: 900px) 44vw, 100vw')}</div>
          </div>
        </article>`)
  .join('\n');

page({
  file: 'services.html',
  title: 'Services — Architecture, Interior, Residential &amp; Commercial | AUREL Studio (Fictional Demo)',
  desc: 'Architecture, interior design, residential design and commercial design services from AUREL Studio — a fictional luxury design studio created for a website demonstration.',
  active: 'services.html',
  body: `
    <section class="page-hero" aria-labelledby="page-title">
      <div class="container page-hero__grid">
        <div>
          <p class="eyebrow">Services</p>
          <h1 id="page-title">Four disciplines, <em>one</em> continuous design.</h1>
        </div>
        <p class="lead">Architecture and interiors, for private and commercial clients, developed together so every scale feels like part of the same idea.</p>
      </div>
    </section>

    <div class="container">
      <nav class="service-nav" aria-label="Jump to a service">
        ${services.map((s) => `<a class="chip" href="#${s.id}">${s.title}</a>`).join('\n        ')}
      </nav>
    </div>

    <section class="section" style="padding-top:clamp(3rem,6vw,6rem)" aria-label="Service details">
      <div class="container">
${serviceBlocks}
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="process-heading">
      <div class="container">
        <div class="section-head section-head--split">
          <div>
            <p class="eyebrow" data-reveal>How we work</p>
            <h2 class="h2" id="process-heading" data-reveal style="margin-top:1.25rem">A clear path, <em>start to finish</em></h2>
          </div>
          <p class="lead" data-reveal data-delay="0.1">Every service follows the same five-stage rhythm, so clients always know where a project stands.</p>
        </div>
        <ol class="steps">
          <li class="step" data-reveal><span class="step__num">01</span><h3>Listen</h3><p>Brief, site, budget and ambitions.</p></li>
          <li class="step" data-reveal data-delay="0.08"><span class="step__num">02</span><h3>Imagine</h3><p>Concept sketches, models and mood.</p></li>
          <li class="step" data-reveal data-delay="0.16"><span class="step__num">03</span><h3>Refine</h3><p>Proportion, material and cost testing.</p></li>
          <li class="step" data-reveal data-delay="0.24"><span class="step__num">04</span><h3>Detail</h3><p>Joinery, lighting and technical drawings.</p></li>
          <li class="step" data-reveal data-delay="0.32"><span class="step__num">05</span><h3>Deliver</h3><p>Coordination and completion on site.</p></li>
        </ol>
      </div>
    </section>

    <section class="section section--beige cta-band" aria-labelledby="cta-heading">
      <div class="container cta-band__inner">
        <p class="eyebrow" data-reveal>Enquire</p>
        <h2 class="display" id="cta-heading" data-reveal>Tell us about <em>your space.</em></h2>
        <p class="lead" data-reveal>The enquiry form is a demonstration — no information is sent anywhere.</p>
        <div class="cta-band__actions" data-reveal>
          <a class="btn" href="contact.html">Start an enquiry <i data-lucide="arrow-right"></i></a>
          <a class="btn btn--outline-dark" href="projects.html">View projects</a>
        </div>
      </div>
    </section>`,
});

/* ======================================================================
   PROJECTS
   ====================================================================== */
const projects = [
  {
    id: 'casa-alba', title: 'Casa Alba', img: 'project-casa-alba', cats: 'residential architecture', tags: ['Residential', 'Architecture'],
    typology: 'Private family house', setting: 'Dry Mediterranean hillside', materials: 'Lime render, oak screens, blackened steel',
    alt: 'Illustrated white and timber modern house with a charcoal tower, cypress trees and a stepping-stone path.',
    short: 'A sun-bleached family house of stacked volumes, timber screens and a single charcoal tower.',
    long: '<p>Casa Alba imagines a family home built from three simple volumes: a pale lime-rendered base, an oak-screened upper level, and a dark steel-clad tower that anchors the entrance.</p><p>The plan is organised around a long glazed living room that opens to the garden, while the timber screens filter the afternoon sun. A line of cypress trees frames the approach.</p>',
  },
  {
    id: 'maison-vireo', title: 'Maison Vireo', img: 'project-maison-vireo', cats: 'interior residential', tags: ['Interior design', 'Residential'],
    typology: 'Apartment salon', setting: 'Upper floor of a historic townhouse', materials: 'Lime plaster, oak, brass, linen',
    alt: 'Illustrated living room with three tall arched windows, a charcoal sofa, a round table and a glowing globe pendant.',
    short: 'A salon of arched openings, warm oak and soft plaster.',
    long: '<p>Maison Vireo is an interior concept for a salon with three generous arched windows. The brief — in this imagined scenario — was to celebrate the existing architecture and keep everything else quiet.</p><p>A single globe pendant, a low charcoal sofa and a pale stone table sit on a wide-plank oak floor. Brass is used sparingly, as punctuation.</p>',
  },
  {
    id: 'hollow-pavilion', title: 'Hollow Pavilion', img: 'project-hollow-pavilion', cats: 'commercial architecture', tags: ['Commercial', 'Architecture'],
    typology: 'Hospitality pavilion', setting: 'Lakeside garden', materials: 'Glass, black steel, timber slats, stone',
    alt: 'Illustrated glass pavilion with slim black columns and a timber-slat upper volume reflected in still water.',
    short: 'A transparent hospitality pavilion that dissolves into its reflecting pool.',
    long: '<p>Hollow Pavilion is a concept for a lakeside dining room: a glazed box on slim black columns, topped by a lighter timber-slat volume that hides services and bounces light inward.</p><p>Stepping stones cross a shallow pool, so arrival feels like crossing a threshold between garden and room.</p>',
  },
  {
    id: 'terrace-house', title: 'Terrace House', img: 'project-terrace-house', cats: 'residential architecture', tags: ['Residential', 'Architecture'],
    typology: 'Courtyard house', setting: 'Warm, dense urban block', materials: 'Terracotta-toned render, clay tile, olive tree',
    alt: 'Illustrated terracotta courtyard with arched doors, a tiled floor and a single olive tree in the centre.',
    short: 'A terracotta courtyard house organised around a single olive tree.',
    long: '<p>Terrace House turns inward: rooms open onto a tiled courtyard shaded by one olive tree, so the house stays cool and private in a dense setting.</p><p>Arched doors in warm, earthy tones give the courtyard a calm, shifting light through the day.</p>',
  },
  {
    id: 'atelier-noir', title: 'Atelier Noir', img: 'project-atelier-noir', cats: 'commercial interior', tags: ['Commercial', 'Interior design'],
    typology: 'Gallery & showroom', setting: 'Ground floor of a converted warehouse', materials: 'Dark plaster, brass inlay, stone plinths',
    alt: 'Illustrated receding series of golden arches forming a gallery corridor with two stone plinths.',
    short: 'A gallery corridor of receding arches, brass inlay and pools of light.',
    long: '<p>Atelier Noir is a showroom concept built from a sequence of receding arches. Each one is slightly smaller than the last, pulling visitors toward a luminous far end.</p><p>Dark plaster walls and fine brass lines keep attention on the objects displayed on pale stone plinths.</p>',
  },
  {
    id: 'ridge-retreat', title: 'Ridge Retreat', img: 'project-ridge-retreat', cats: 'residential architecture', tags: ['Residential', 'Architecture'],
    typology: 'Mountain retreat', setting: 'Forested ridge above a misty valley', materials: 'Timber cladding, steel frame, glass',
    alt: 'Illustrated hillside house with a timber upper volume above misty layered ridges at sunrise.',
    short: 'A low timber retreat perched above layers of morning mist.',
    long: '<p>Ridge Retreat is a concept for a weekend house on a forested slope. A glazed living pavilion cantilevers toward the view, with a timber-clad bedroom volume above.</p><p>The long, low profile lets the building sit quietly among the pines while the view does the talking.</p>',
  },
];

const cats = [
  ['all', 'All'], ['architecture', 'Architecture'], ['interior', 'Interior design'], ['residential', 'Residential'], ['commercial', 'Commercial'],
];

page({
  file: 'projects.html',
  title: 'Projects — Concept Portfolio | AUREL Studio (Fictional Demo)',
  desc: 'A gallery of six fictional concept projects by AUREL Studio across residential, commercial, architecture and interior design — original illustrations for a website demonstration.',
  active: 'projects.html',
  scripts: ['projects.js'],
  body: `
    <section class="page-hero" aria-labelledby="page-title">
      <div class="container page-hero__grid">
        <div>
          <p class="eyebrow">Projects</p>
          <h1 id="page-title">Concept projects, <em>quietly</em> composed.</h1>
        </div>
        <p class="lead">Six fictional concepts across four categories. Every image is an original illustration — none of these buildings exist.</p>
      </div>
    </section>

    <section class="section" style="padding-top:0" aria-label="Project gallery">
      <div class="container">
        <div class="filters" role="group" aria-label="Filter projects by category">
          <div class="filters__list">
            ${cats.map(([k, label]) => `<button class="chip" type="button" data-filter="${k}" aria-pressed="${k === 'all'}">${label}</button>`).join('\n            ')}
          </div>
          <p class="filters__count" id="filter-count" role="status" aria-live="polite">Showing ${projects.length} of ${projects.length} concept projects</p>
        </div>

        <div class="gallery" id="gallery">
${projects
  .map(
    (p, i) => `          <article class="project" id="${p.id}" data-category="${p.cats}" data-typology="${p.typology}" data-setting="${p.setting}" data-materials="${p.materials}" data-large="assets/img/${p.img}-1600.webp" data-reveal>
            <button class="project__open" type="button" aria-label="Open details for ${p.title}">
              <span class="media" style="display:block">${img(p.img, 1600, 1200, p.alt, '(min-width: 760px) 46vw, 100vw')}<span class="view-chip" aria-hidden="true">View</span></span>
            </button>
            <div class="project__top"><span class="project__num">0${i + 1}</span><ul class="tags">${p.tags.map((t) => `<li>${t}</li>`).join('')}</ul></div>
            <h2 class="project__title">${p.title}</h2>
            <p class="project__desc">${p.short}</p>
            <div class="project__long" hidden>${p.long}</div>
          </article>`
  )
  .join('\n')}
        </div>
        <p class="empty-note" id="empty-note" hidden>No projects in this category yet.</p>
      </div>
    </section>

    <section class="section section--beige cta-band" aria-labelledby="cta-heading">
      <div class="container cta-band__inner">
        <p class="eyebrow" data-reveal>Your project</p>
        <h2 class="display" id="cta-heading" data-reveal>Have a space in <em>mind?</em></h2>
        <div class="cta-band__actions" data-reveal>
          <a class="btn" href="contact.html">Start an enquiry <i data-lucide="arrow-right"></i></a>
          <a class="btn btn--outline-dark" href="services.html">Explore services</a>
        </div>
      </div>
    </section>

    <dialog class="pdialog" id="project-dialog" aria-labelledby="pdialog-title">
      <button class="icon-btn pdialog__close" type="button" aria-label="Close project details"><i data-lucide="x"></i></button>
      <div class="pdialog__grid">
        <div class="pdialog__media"><img class="pdialog__img" src="" alt="" width="1600" height="1200"></div>
        <div class="pdialog__body">
          <div style="display:flex;justify-content:space-between;gap:1rem;align-items:baseline;padding-right:3.5rem"><span class="pdialog__num project__num"></span><ul class="tags pdialog__tags"></ul></div>
          <h2 class="pdialog__title" id="pdialog-title"></h2>
          <div class="pdialog__desc"></div>
          <dl class="pdialog__meta"></dl>
          <div class="pdialog__nav">
            <span class="pdialog__count" aria-live="polite"></span>
            <div class="pdialog__arrows">
              <button class="icon-btn pdialog__prev" type="button" aria-label="Previous project"><i data-lucide="arrow-left"></i></button>
              <button class="icon-btn pdialog__next" type="button" aria-label="Next project"><i data-lucide="arrow-right"></i></button>
            </div>
          </div>
        </div>
      </div>
    </dialog>`,
});

/* ======================================================================
   CONTACT
   ====================================================================== */
page({
  file: 'contact.html',
  title: 'Contact — Demo Enquiry Form | AUREL Studio (Fictional Demo)',
  desc: 'Try the AUREL Studio enquiry form with client-side validation. This is a fictional demonstration — no data is transmitted or stored.',
  active: 'contact.html',
  scripts: ['contact.js'],
  body: `
    <section class="page-hero" aria-labelledby="page-title">
      <div class="container page-hero__grid">
        <div>
          <p class="eyebrow">Contact</p>
          <h1 id="page-title">Begin a <em>conversation.</em></h1>
        </div>
        <p class="lead">Describe a space, a site or an idea. This is a fictional studio and a demonstration form, so nothing you type is sent or stored.</p>
      </div>
    </section>

    <section class="section" style="padding-top:clamp(3rem,6vw,6rem)" aria-label="Contact">
      <div class="container contact-grid">
        <div>
          <p class="eyebrow" data-reveal>Studio details</p>
          <h2 class="h2" data-reveal style="margin-top:1.25rem">Say <em>hello</em></h2>
          <ul class="contact-details" data-reveal>
            <li><i data-lucide="mail"></i><div><h3>Email (fictional)</h3><a href="mailto:hello@aurel-studio-demo.example">hello@aurel-studio-demo.example</a></div></li>
            <li><i data-lucide="phone"></i><div><h3>Telephone (fictional)</h3><span>+1 555 0100</span></div></li>
            <li><i data-lucide="map-pin"></i><div><h3>Studio</h3><span>No physical address — this studio does not exist.</span></div></li>
            <li><i data-lucide="clock"></i><div><h3>Response time</h3><span>Not applicable — demonstration only.</span></div></li>
          </ul>
        </div>

        <div class="form-card" data-reveal>
          <div class="demo-note" role="note">
            <i data-lucide="info"></i>
            <p><strong>Demo form.</strong> Validation runs in your browser only. On submit, you will see a confirmation message, but no data is sent to any server and nothing is stored.</p>
          </div>

          <form class="form" id="enquiry-form" novalidate>
            <div class="form__row form__row--2">
              <div class="field">
                <label for="name">Full name</label>
                <input class="input" id="name" name="name" type="text" autocomplete="name" required aria-describedby="name-error" placeholder="e.g. Jordan Example">
                <p class="field__error" id="name-error" role="alert"><i data-lucide="circle-alert"></i><span></span></p>
              </div>
              <div class="field">
                <label for="email">Email address</label>
                <input class="input" id="email" name="email" type="email" autocomplete="email" required aria-describedby="email-error" placeholder="name@example.com">
                <p class="field__error" id="email-error" role="alert"><i data-lucide="circle-alert"></i><span></span></p>
              </div>
            </div>
            <div class="form__row form__row--2">
              <div class="field">
                <label for="phone">Phone <span class="opt">(optional)</span></label>
                <input class="input" id="phone" name="phone" type="tel" autocomplete="tel" aria-describedby="phone-error" placeholder="+1 555 0100">
                <p class="field__error" id="phone-error" role="alert"><i data-lucide="circle-alert"></i><span></span></p>
              </div>
              <div class="field">
                <label for="enquiry">Enquiry type</label>
                <select class="input" id="enquiry" name="enquiry" required aria-describedby="enquiry-error">
                  <option value="">Select a service…</option>
                  <option>Architecture</option>
                  <option>Interior design</option>
                  <option>Residential design</option>
                  <option>Commercial design</option>
                  <option>General enquiry</option>
                </select>
                <p class="field__error" id="enquiry-error" role="alert"><i data-lucide="circle-alert"></i><span></span></p>
              </div>
            </div>
            <div class="field">
              <label for="message">Tell us about your project</label>
              <textarea class="input" id="message" name="message" required maxlength="1600" aria-describedby="message-hint message-error" placeholder="Location, size, timeline, and the feeling you want the space to have…"></textarea>
              <p class="field__hint" id="message-hint"><span id="message-count">0 / 1500</span> · minimum 20 characters</p>
              <p class="field__error" id="message-error" role="alert"><i data-lucide="circle-alert"></i><span></span></p>
            </div>
            <div class="field check-field">
              <label class="check" for="consent" style="text-transform:none;letter-spacing:0;font-weight:500">
                <input type="checkbox" id="consent" name="consent" required aria-describedby="consent-error">
                <span>I understand this is a fictional demonstration form and that no information will be sent or stored.</span>
              </label>
              <p class="field__error" id="consent-error" role="alert"><i data-lucide="circle-alert"></i><span></span></p>
            </div>
            <div class="form__actions">
              <button class="btn" type="submit">Send demo enquiry <i data-lucide="arrow-right"></i></button>
              <p class="form-status" id="form-status" role="status" aria-live="polite"></p>
            </div>
          </form>

          <div class="form-success" id="form-success" hidden>
            <i data-lucide="circle-check"></i>
            <h2>Demo submitted — <em>thank you.</em></h2>
            <p>Your entries passed validation. Because this is a fictional demonstration, <strong>nothing was sent or stored</strong> and no reply will follow.</p>
            <button class="btn btn--outline-dark" type="button" id="form-reset">Try the form again</button>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="enq-heading">
      <div class="container">
        <div class="section-head section-head--split">
          <div>
            <p class="eyebrow" data-reveal>Business enquiries</p>
            <h2 class="h2" id="enq-heading" data-reveal style="margin-top:1.25rem">Who to <em>write to</em></h2>
          </div>
          <p class="lead" data-reveal data-delay="0.1">How a studio of this kind might route different conversations. All addresses use a reserved example domain.</p>
        </div>
        <div class="enquiry-cards">
          <article class="enquiry" data-reveal><i data-lucide="house"></i><h3>New projects</h3><p>Residential, interior and architectural commissions — site, scope and ambition.</p><a href="mailto:projects@aurel-studio-demo.example">projects@aurel-studio-demo.example</a></article>
          <article class="enquiry" data-reveal data-delay="0.08"><i data-lucide="briefcase"></i><h3>Commercial &amp; partnerships</h3><p>Hospitality, retail and workplace briefs, plus collaborations with makers and consultants.</p><a href="mailto:partners@aurel-studio-demo.example">partners@aurel-studio-demo.example</a></article>
          <article class="enquiry" data-reveal data-delay="0.16"><i data-lucide="sparkles"></i><h3>Press &amp; general</h3><p>Media requests and everything else that doesn't fit above.</p><a href="mailto:hello@aurel-studio-demo.example">hello@aurel-studio-demo.example</a></article>
        </div>
      </div>
    </section>`,
});

/* ======================================================================
   404
   ====================================================================== */
page({
  file: '404.html',
  title: 'Page not found | AUREL Studio (Fictional Demo)',
  desc: 'This page could not be found on the AUREL Studio fictional demonstration website.',
  active: '',
  robots: 'noindex',
  body: `
    <section class="notfound" aria-labelledby="nf-title">
      <div class="notfound__inner">
        <p class="notfound__code" aria-hidden="true">404</p>
        <h1 class="h2" id="nf-title">This room <em>doesn't exist.</em></h1>
        <p class="lead">The page you're looking for isn't part of this demonstration. Let's get you back to the studio.</p>
        <div class="cta-band__actions"><a class="btn" href="index.html">Return home <i data-lucide="arrow-right"></i></a><a class="btn btn--outline-dark" href="projects.html">View projects</a></div>
      </div>
    </section>`,
});
