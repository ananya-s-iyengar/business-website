/* Captures portfolio / Fiverr-ready screenshots into /screenshots. Needs server on :4173 */
const { chromium } = require('playwright');
const path = require('path');
const BASE = process.env.BASE || 'http://localhost:4173';
const OUT = path.join(__dirname, '..', 'screenshots');

const pages = [['home', 'index.html'], ['about', 'about.html'], ['services', 'services.html'], ['projects', 'projects.html'], ['contact', 'contact.html']];

async function settle(page, full) {
  await page.evaluate(() => document.fonts.ready);
  if (full) {
    // scroll through the page so every reveal animation fires
    await page.evaluate(async () => {
      const h = document.documentElement.scrollHeight;
      for (let y = 0; y < h; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 140)); }
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 400));
    });
    await page.waitForTimeout(1800);
  } else {
    await page.waitForTimeout(3200);
  }
}

(async () => {
  const browser = await chromium.launch();
  const targets = [
    ['desktop', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }],
    ['mobile', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }],
  ];
  for (const [name, opts] of targets) {
    const ctx = await browser.newContext(opts);
    for (const [slug, file] of pages) {
      const page = await ctx.newPage();
      await page.goto(`${BASE}/${file}`, { waitUntil: 'load' });
      await settle(page, false);
      await page.screenshot({ path: path.join(OUT, `${name}-${slug}-viewport.png`) });
      await settle(page, true);
      await page.addStyleTag({ content: '.site-header{position:absolute !important}' });
      // fullPage capture resizes the viewport, which can fire late reveals mid-animation: finish them first
      await page.evaluate(() => {
        if (window.gsap) window.gsap.killTweensOf('[data-reveal]');
        document.querySelectorAll('[data-reveal],[data-hero]').forEach((el) => {
          el.classList.add('is-visible');
          el.style.opacity = '1'; el.style.transform = 'none'; el.style.clipPath = 'none';
        });
      });
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(OUT, `${name}-${slug}-full.png`), fullPage: true });
      console.log('✓', name, slug);
      await page.close();
    }
    if (name === 'mobile') {
      const page = await ctx.newPage();
      await page.goto(`${BASE}/index.html`);
      await page.waitForTimeout(1500);
      await page.click('.nav-toggle');
      await page.waitForTimeout(1200);
      await page.screenshot({ path: path.join(OUT, 'mobile-menu-open.png') });
      console.log('✓ mobile menu');
      await page.close();
    } else {
      const page = await ctx.newPage();
      await page.goto(`${BASE}/projects.html`);
      await settle(page, true);
      await page.click('#maison-vireo .project__open');
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(OUT, 'desktop-project-dialog.png') });
      console.log('✓ desktop dialog');
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
})();
