// Run with Playwright and Edge. Pass an optional output path to export all 60 A4 sheets.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = pathToFileURL(path.resolve(__dirname, '../docs/english-phrase-print.html')).href;

(async () => {
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 740 } });
    const errors = [];
    page.setDefaultTimeout(5000);
    page.on('pageerror', e => errors.push(e.message));
    await page.context().setOffline(true);
    await page.goto(url + '#3/cafe');
    const count = n => page.waitForFunction(total => document.querySelectorAll('article').length === total, n);
    await count(1);
    assert.match(await page.locator('h1').innerText(), /咖啡馆/);
    await page.selectOption('#level', 'all');
    await count(5);
    await page.check('nav input');
    assert.equal(await page.locator('.line:visible').count(), 0);
    await page.selectOption('#scene', 'all');
    await count(60);
    await page.uncheck('nav input');
    assert.equal(await page.locator('.line:visible').count(), 300);
    assert.equal(await page.locator('.blank').count(), 300);
    assert.equal(await page.locator('.classic').count(), 60);
    assert.equal(await page.evaluate(() => document.body.scrollWidth), 320);
    await page.selectOption('#level', '5');
    await count(12);
    assert.match(await page.locator('header').first().innerText(), /语气辨析/);
    await page.selectOption('#level', 'all');
    await count(60);
    await page.check('nav input');
    await page.emulateMedia({ media: 'print' });
    await page.setViewportSize({ width: 800, height: 1124 });
    const problems = await page.evaluate(async () => {
      await document.fonts.ready;
      const pages = [...document.querySelectorAll('article')];
      return pages.map((page, i) => {
        const bottom = page.getBoundingClientRect().bottom;
        const margin = bottom - page.querySelector('footer').getBoundingClientRect().bottom;
        return { page: i + 1, margin, overflow: page.scrollWidth - page.clientWidth };
      }).filter(p => p.margin < 34 || p.overflow > 0);
    });
    assert.deepEqual(problems, []);
    assert.equal(await page.locator('.answer:visible').count(), 300);
    assert.deepEqual(errors, []);
    if (process.argv[2]) await page.pdf({ path: process.argv[2], printBackground: true, preferCSSPageSize: true });
    console.log('60 A4 sheets, 300 answer columns, mobile layout, level and scene filters OK');
  } finally {
    await browser.close();
  }
})();
