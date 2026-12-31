'use strict';
// A compact outline must never lose the place the reader just left.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const base = process.argv[2] || pathToFileURL(path.resolve(__dirname, '../docs/index.html')).href;

(async () => {
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge' });
  const errors = [];
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    p.setDefaultTimeout(9500);
    p.on('pageerror', (err) => errors.push(err.message));
    async function go(path) {
      await p.goto(base + '#/' + path);
      const [subject, route] = path.split('/');
      await p.waitForSelector(`[data-course="${subject}"] .page-${route}`);
    }
    async function roundTrip(element, dest, restored) {
      const before = await element.evaluate((el) => {
        el.scrollIntoView({ block: 'center' });
        return el.getBoundingClientRect().top;
      });
      await element.click();
      await p.waitForSelector(dest);
      await p.goBack();
      await p.waitForSelector(restored);
      const after = await element.evaluate((el) => {
        if (el !== document.activeElement) throw Error('焦点未还给原入口 ' + el.hash + '，当前为 ' + document.activeElement.outerHTML.slice(0, 100));
        return el.getBoundingClientRect().top;
      });
      assert.ok(Math.abs(after - before) <= 6, `返回位置偏移 ${before} → ${after}，${restored}`);
    }

    for (const id of ['bio7a', 'zh7a', 'english', 'geo7a']) {
      await go(id + '/home');
      assert.equal(await p.locator('.course-links a').count(), 4);
      assert.equal(await p.locator('.hero .primary:visible').count(), 1);
      assert.equal(await p.locator('.day-more:visible').count(), 0);
      assert.equal(await p.locator('.day-line .deck-entry:visible').count(), 1);
      assert.equal(await p.locator('.page-home .zh-list a:visible,.page-home .scene-list a:visible').count(), 0);
      await p.click('.day-line summary');
      await p.waitForSelector('.day-more .report-entry');
      for (const width of [320, 375, 430, 768, 1040, 1440]) {
        await p.setViewportSize({ width, height: 844 });
        const fits = await p.evaluate(() => {
          const box = (q) => document.querySelector(q).getBoundingClientRect();
          return document.documentElement.scrollWidth <= innerWidth &&
            box('.day-goal').right <= box('.day-line .daily-tools').left &&
            box('.day-line .daily-tools').right <= innerWidth &&
            box('.hero .primary').bottom < innerHeight - 80;
        });
        assert.ok(fits, id + ' 首页 ' + width);
      }
      await p.setViewportSize({ width: 390, height: 844 });
      await p.click('.day-line summary');
      if (id === 'zh7a') await p.locator('.zh-unit > summary').first().click();
      await p.locator('.zh-list a:visible,.chapters a.chapter:visible').first().click();
      await p.waitForSelector('.page-lesson .meaning:visible');
      assert.equal(await p.locator('.meaning:visible').count(), 1);
      await p.click('[data-act="hideMeanings"]');
      assert.equal(await p.locator('.meaning[hidden]').count(), 0);
      await p.click('[data-act="hideMeanings"]');
      assert.equal(await p.locator('.meaning:visible').count(), 0);
      await p.click('#point-2 .point-name');
      assert.equal(await p.locator('#meaning-2:visible').count(), 1);
      await p.emulateMedia({ media: 'print' });
      assert.equal(await p.locator('.meaning:visible').count(), await p.locator('.meaning').count());
      await p.emulateMedia({ media: 'screen' });
      assert.equal(await p.locator('.meaning:visible').count(), 1);
      await go(id + '/report');
      assert.equal(await p.locator('.report-welcome:visible').count(), 1);
      assert.equal(await p.locator('.report-top,.chapter-report,.atlas-report').count(), 0);
      await go(id + '/mistakes');
      assert.equal(await p.locator('.review-filters,.review-tabs').count(), 0);
      await p.waitForSelector('.empty a[href$="/practice"]');
    }

    await go('zh7a/home');
    const topic = p.locator('.zh-unit').nth(4);
    await topic.locator('summary').click();
    await roundTrip(topic.locator('.zh-list a').first(), '.page-lesson', '.zh-unit[open] .zh-list a');
    await go('bio7a/practice');
    await p.selectOption('#range', 'plant-cell');
    await p.selectOption('#amount', '5');
    const chapter = p.locator('.practice-chapter').nth(3);
    await chapter.locator('summary').click();
    await p.click('.day-line summary');
    await p.click('.day-line [data-act="plan"]');
    await p.locator('#plan-form button').click();
    assert.equal(await p.inputValue('#amount'), '5');
    assert.equal(await p.locator('.practice-chapter[open]').count(), 1);
    await roundTrip(chapter.locator('.practice-line a').first(), '.page-lesson', '.practice-chapter[open] .practice-line');
    assert.equal(await p.inputValue('#range'), 'plant-cell');
    assert.equal(await p.inputValue('#amount'), '5');
    assert.match(await p.locator('#begin').getAttribute('href'), /mix~plant-cell~all~5/);
    await go('bio7a/cards');
    assert.equal(await p.locator('.card-outline[open]').count(), 0);
    await p.locator('.card-outline > summary').first().click();
    const row = p.locator('[data-concept="plant-cell-2"]');
    await row.locator(':scope > summary').click();
    await row.locator('.explain-case summary').click();
    await roundTrip(row.locator('.flash-actions a[href$="/point-2"]'), '#point-2.highlight .meaning', '#cards-plant-cell .explain-case[open] p');
    assert.equal(await p.locator('.card-outline[open]').count(), 1);
    await go('geo7a/cards');
    await p.locator('.geo-chapter > summary').nth(3).click();
    const geo = p.locator('.geo-chapter[open] [data-concept]').first();
    await geo.locator(':scope > summary').click();
    await roundTrip(geo.locator('.flash-actions a[href*="/point-"]'), '.point.highlight .meaning', '.geo-chapter[open] [data-concept][open] .flash-actions');
    await go('bio7a/lesson/scope/point-5');
    await p.waitForSelector('#point-5.highlight .meaning');
    await p.click('#point-8 .point-name');
    await roundTrip(p.locator('#point-8 .topic-drill'), '.page-quiz', '#point-8 .meaning');
    assert.equal(await p.locator('.meaning:visible').count(), 2);
    await go('bio7a/lesson/scope');
    assert.equal(await p.locator('.meaning:visible').count(), 1);
    assert.deepEqual(errors, []);
    console.log('四科首屏、讲解展开与打印、目录和练习筛选返回、卡片例题返回、课文定点阅读通过。');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
