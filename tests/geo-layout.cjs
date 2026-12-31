'use strict';
// 地理页默认先呈现章节。展开后，考点、练习、笔记和教材来源都应保持可用。
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const base = process.argv[2] || pathToFileURL(path.resolve(__dirname, '../docs/index.html')).href;
const widths = [320, 350, 390, 480, 540, 640, 700, 768, 900, 1024, 1280, 1440];

(async () => {
  const b = await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless:true});
  try {
    const p = await b.newPage({viewport:{width:390,height:844}});
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(6500);
    const go = async route => {
      await p.goto(base+'#/geo7a/'+route);
      await p.waitForSelector('.page-'+route.split('/')[0]);
    };
    async function fit(where) {
      for (const width of widths) {
        await p.setViewportSize({width,height:844});
        const issues = await p.evaluate(() => {
          const out = [];
          if (document.documentElement.scrollWidth > innerWidth) out.push('页面溢出');
          for (const el of document.querySelectorAll('.geo-chapter summary,.day-line summary,.geo-resources a,.practice-line a,.point-name,.lesson-actions a')) {
            if (!el.clientWidth) continue;
            const rect = el.getBoundingClientRect();
            if (rect.right > innerWidth+1 || el.scrollWidth > el.clientWidth+1) out.push(el.textContent.trim());
          }
          return out;
        });
        assert.deepEqual(issues, [],where+' '+width+'px '+issues.join(' '));
      }
      await p.setViewportSize({width:390,height:844});
    }
    await go('home');
    assert.equal(await p.locator('.hero .btn').count(),1);
    assert.equal(await p.locator('.geo-resources a:visible').count(),3);
    assert.equal(await p.locator('.field-list a:visible').count(),0);
    assert.ok(await p.evaluate(()=>{
      const bottom=document.querySelector('.head nav').getBoundingClientRect().top;
      return document.querySelector('.chapter').getBoundingClientRect().bottom < bottom &&
        document.querySelector('.catalog').getBoundingClientRect().bottom < document.querySelector('.geo-resources').getBoundingClientRect().top;
    }));
    await p.click('.day-line summary');
    await p.click('[data-act="plan"]');
    await p.waitForSelector('#plan-form');
    await p.keyboard.press('Escape');
    await p.click('.field-fold summary');
    assert.equal(await p.locator('.field-list a:visible').count(),6);
    await fit('首页');
    await p.click('.field-list a');
    await p.waitForSelector('#fieldwork[open]');
    await go('cards');
    assert.equal(await p.locator('.geo-chapter').count(),6);
    assert.equal(await p.locator('.flash:visible').count(),0);
    await p.click('[data-chapter="2"] > summary');
    await p.click('[data-concept="relief-0"] > summary');
    await p.click('.flash [data-act="note"][data-id="relief-0"]');
    await p.fill('#point-form textarea','山的高度从哪里算起？');
    await p.getByRole('button',{name:'保存笔记'}).click();
    await p.waitForSelector('[data-concept="relief-0"] .point-note:visible');
    assert.equal(await p.locator('.geo-chapter[open]').count(),1);
    await p.click('[data-act="openAll"]');
    assert.equal(await p.locator('.flash-body:visible').count(),161);
    await p.click('[data-act="openAll"]');
    assert.equal(await p.locator('.geo-chapter[open]').count(),0);
    await p.selectOption('#chapter','relief');
    await p.waitForSelector('[data-concept="relief-0"]:visible');
    await fit('卡片');
    await go('practice');
    assert.equal(await p.locator('.geo-chapter').count(),6);
    assert.equal(await p.locator('.practice-line:visible').count(),0);
    await p.evaluate(()=>document.querySelectorAll('.geo-chapter').forEach(el=>el.open=true));
    assert.equal(await p.locator('.practice-line:visible').count(),16);
    assert.equal(await p.locator('.practice-line > div a:visible').count(),70);
    await fit('同步练习');
    await p.click('.practice-line a[href$="/case~maps"]');
    await p.waitForSelector('.case-graphic');
    await go('lesson/maps/example-3');
    await p.waitForSelector('#point-3 .explain-case[open]:visible');
    assert.equal(await p.locator('.meaning:visible').count(),1);
    await p.click('[data-act="hideMeanings"]');
    assert.equal(await p.locator('.meaning:visible').count(),10);
    await p.click('[data-act="hideMeanings"]');
    assert.equal(await p.locator('.meaning:visible').count(),0);
    await p.click('#point-2 .point-name');
    await p.waitForSelector('#meaning-2:visible');
    await p.click('.summary-table summary');
    await p.click('.geo-priority a');
    await p.waitForSelector('.point.highlight .meaning:visible');
    await p.click('.geo-more summary');
    await p.click('.lesson-refs summary');
    await p.waitForSelector('.lesson-links a:visible');
    await fit('课节');
    await p.click('.geo-more a[href$="/focus~maps"]');
    await p.waitForSelector('.quiz-head');
    assert.deepEqual(errors,[]);
    console.log('地理目录、卡片笔记、全部题组、课节定位和展开状态通过', widths.length, '种屏宽');
  } finally {await b.close();}
})();
