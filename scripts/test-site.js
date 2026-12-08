/* Automated smoke test: links, console errors, overflow, menu, filter, dialog, form. Needs server on :4173 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BASE || 'http://localhost:4173';
const ROOT = path.join(__dirname, '..');
const pages = ['index.html', 'about.html', 'services.html', 'projects.html', 'contact.html', '404.html'];
let fail = 0;
const ok = (c, m) => { console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) fail++; };

(async () => {
  const browser = await chromium.launch();
  for (const [label, vp] of [['desktop', { width: 1440, height: 900 }], ['tablet', { width: 820, height: 1180 }], ['mobile', { width: 375, height: 812 }]]) {
    console.log('\n== ' + label);
    const ctx = await browser.newContext({ viewport: vp });
    for (const p of pages) {
      const page = await ctx.newPage();
      const errs = [];
      page.on('pageerror', (e) => errs.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()); });
      page.on('requestfailed', (r) => { if (!/fonts\.g/.test(r.url())) errs.push('REQ FAILED ' + r.url()); });
      page.on('response', (r) => { if (r.status() >= 400 && !/fonts\.g/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
      await page.goto(`${BASE}/${p}`, { waitUntil: 'load' });
      await page.waitForTimeout(400);
      const dims = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      ok(dims.sw <= dims.cw, `${p} no horizontal overflow (${dims.sw}/${dims.cw})`);
      ok(errs.length === 0, `${p} no console/network errors ${errs.join(' | ')}`);
      if (label === 'desktop') {
        const links = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
        for (const h of new Set(links)) {
          if (/^(mailto:|https?:|#$)/.test(h)) continue;
          const [file, hash] = h.split('#');
          const f = file || p;
          const exists = fs.existsSync(path.join(ROOT, f));
          let hashOk = true;
          if (exists && hash) {
            const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
            hashOk = new RegExp(`id="${hash}"`).test(html);
          }
          ok(exists && hashOk, `${p} link ${h}`);
        }
        const noAlt = await page.$$eval('img', (is) => is.filter((i) => !i.hasAttribute('alt')).length);
        ok(noAlt === 0, `${p} all images have alt`);
        const svgIcons = await page.$$eval('i[data-lucide]', (e) => e.length);
        ok(svgIcons === 0, `${p} all icons rendered`);
      }
      await page.close();
    }
    await ctx.close();
  }

  console.log('\n== interactions');
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  let page = await ctx.newPage();
  await page.goto(BASE + '/index.html');
  await page.click('.nav-toggle');
  await page.waitForTimeout(700);
  ok(await page.getAttribute('.nav-toggle', 'aria-expanded') === 'true', 'hamburger opens');
  ok(await page.isVisible('.nav__link[href="about.html"]'), 'mobile nav links visible');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(700);
  ok(await page.getAttribute('.nav-toggle', 'aria-expanded') === 'false', 'Escape closes menu');
  await page.click('.nav-toggle'); await page.waitForTimeout(700);
  await page.click('.nav__link[href="projects.html"]');
  await page.waitForURL('**/projects.html');
  ok(true, 'mobile nav navigates');
  await ctx.close();

  const d = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  page = await d.newPage();
  await page.goto(BASE + '/projects.html');
  await page.waitForTimeout(500);
  await page.click('.chip[data-filter="commercial"]');
  const vis = await page.$$eval('.project:not([hidden])', (e) => e.length);
  ok(vis === 2, `filter commercial shows 2 (got ${vis})`);
  await page.click('.chip[data-filter="all"]');
  await page.click('#casa-alba .project__open');
  await page.waitForTimeout(300);
  ok(await page.evaluate(() => document.getElementById('project-dialog').open), 'project dialog opens');
  ok((await page.textContent('.pdialog__title')) === 'Casa Alba', 'dialog title');
  await page.keyboard.press('ArrowRight');
  ok((await page.textContent('.pdialog__title')) === 'Maison Vireo', 'dialog arrow-key next');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  ok(!(await page.evaluate(() => document.getElementById('project-dialog').open)), 'Escape closes dialog');
  await page.goto(BASE + '/projects.html#atelier-noir');
  await page.waitForTimeout(900);
  ok(await page.evaluate(() => document.getElementById('project-dialog').open), 'deep link opens dialog');

  await page.goto(BASE + '/contact.html');
  await page.click('#enquiry-form button[type=submit]');
  ok((await page.$$('.field.has-error')).length === 5, 'empty submit shows 5 errors');
  await page.fill('#name', 'Jordan Example');
  await page.fill('#email', 'bad');
  await page.fill('#message', 'Too short');
  await page.click('#enquiry-form button[type=submit]');
  ok((await page.textContent('#email-error')).includes('valid'), 'invalid email message');
  await page.fill('#email', 'jordan@example.com');
  await page.selectOption('#enquiry', 'Architecture');
  await page.fill('#message', 'A quiet courtyard house with plenty of daylight please.');
  await page.check('#consent');
  let sent = 0;
  page.on('request', (r) => { if (r.method() === 'POST') sent++; });
  await page.click('#enquiry-form button[type=submit]');
  await page.waitForTimeout(300);
  ok(await page.isVisible('#form-success'), 'valid submit shows demo success');
  ok(sent === 0, 'no network POST made');
  await d.close();

  const rm = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  page = await rm.newPage();
  await page.goto(BASE + '/index.html');
  await page.waitForTimeout(400);
  const hidden = await page.$$eval('[data-reveal],[data-hero]', (els) => els.filter((e) => getComputedStyle(e).opacity === '0').length);
  ok(hidden === 0, 'reduced motion: nothing stays hidden');
  await rm.close();

  await browser.close();
  console.log(fail ? `\n${fail} FAILED` : '\nALL PASSED');
  process.exit(fail ? 1 : 0);
})();
