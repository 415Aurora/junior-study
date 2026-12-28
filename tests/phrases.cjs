// Run with the same Playwright / Edge installation as tests/english.cjs.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const base = process.argv[2] || pathToFileURL(path.resolve(__dirname, '../docs/index.html')).href;
const prefix = '#/english/phrases/';
const stateKey = 'qingya.study.v1.english';

(async () => {
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 740 } });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { value: undefined }));
    if (base.startsWith('file:')) {
      await page.context().setOffline(true);
      await page.goto(new URL('english-phrases.html', base).href);
      await page.waitForSelector('#ph-body');
    }
    await page.goto(base + '#/english/home');
    await page.locator('.ph-entry a').click();
    await page.waitForSelector('#ph-body');
    const cards = await page.evaluate(() => {
      const lessons = window.courses.find(c => c.id === 'english').chapters.flatMap(c => c.lessons);
      return lessons.flatMap(l => l.phrases);
    });
    assert.equal(cards.length, 48);
    assert.equal(new Set(cards.map(p => p.line)).size, cards.length);
    const data = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), stateKey);
    const btn = act => page.locator('[data-ph="' + act + '"]');
    await btn('recite').click();
    await btn('hint').click();
    assert.match(await page.locator('.ph-hint').innerText(), /·/);
    await page.locator('#ph-body input').fill('Youcan call me Jo');
    await page.locator('#ph-body form button[type=submit]').click();
    assert.match(await page.locator('.ph-hint').innerText(), /第 1 个词/);
    await page.reload();
    await page.waitForSelector('#ph-body input');
    assert.equal((await data()).phrases['hello-1'].grade, 'again');
    await page.locator('#ph-body form button[type=submit]').click();
    await btn('apply').click();
    await btn('answer').click();
    assert.equal((await data()).phrases['hello-1'].grade, 'again');
    await btn('read').click();

    await page.evaluate(() => {
      window.playCount = 0;
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (!this.buffer.getChannelData(0).some(v => Math.abs(v) > 0.02)) throw Error('Silent audio');
        start.apply(this, args);
        window.playCount++;
      };
    });
    for (const [n, card] of cards.entries()) {
      if (n) await page.goto(base + prefix + card.id);
      await page.locator('#ph-list [aria-current][href$="/' + card.id + '"]').waitFor();
      await page.evaluate(async card => {
        const one = s => document.querySelector(s);
        const click = act => one('#ph-body [data-ph="' + act + '"]').click();
        const check = (ok, name) => { if (!ok) throw Error(card.id + ' ' + name); };
        const submit = text => {
          const field = one('#ph-body input');
          field.value = text;
          field.dispatchEvent(new Event('input', { bubbles: true }));
          field.form.requestSubmit();
        };
        const fit = () => check(document.body.scrollWidth <= innerWidth &&
          one('#ph-body').scrollWidth <= one('#ph-body').clientWidth, 'mobile overflow');
        const speak = async () => {
          const count = playCount;
          click('listen');
          for (let i = 0; i < 200 && playCount === count; i++)
            await new Promise(resolve => setTimeout(resolve, 20));
          check(playCount > count, 'speech');
          click('listen');
        };
        const line = card.line.replace(/[[\]]/g, '');
        check(one('.ph-english').textContent === line && one('#ph-body dl').children.length === 3, 'read');
        fit();
        await speak();
        click('recite');
        check(!one('#ph-body').innerText.includes(line), 'covered');
        const word = line.match(/[a-z]+/gi).find(w => w.toLowerCase().startsWith(card.word.split(' · ')[0]));
        for (const [mode, text] of [['word', word], ['chunk', card.line.match(/\[([^\]]+)\]/)[1]]]) {
          one('[data-mode="' + mode + '"]').click();
          check(!!one('.ph-blank'), mode);
          fit();
          submit(text);
          check(one('[data-mode="whole"]').getAttribute('aria-pressed') === 'true', 'back to whole');
        }
        submit('  ' + line.toUpperCase().replaceAll('’', "'").replaceAll(' ', '  '));
        check(one('[data-ph=apply]'), 'dictation');
        click('apply');
        fit();
        submit('zzz');
        check(one('.ph-hint').innerText.includes('再试'), 'wrong');
        submit(card.gap.match(/\[([^\]]+)\]/)[1]);
        check(one('.ph-result').innerText.includes('正确'), 'transfer');
        await speak();
        fit();
      }, card);
    }
    assert.equal(await page.evaluate(() => window.playCount), 96);
    await page.reload();
    await page.waitForSelector('#ph-progress');
    const state = await data();
    assert.equal(Object.values(state.phrases).filter(r => r.grade === 'good').length, 48);
    assert.equal(state.answered, 0);
    assert.deepEqual(state.recall, {});
    await page.locator('button.search').click();
    await page.locator('#query').fill('look forward to');
    await page.locator('#results a[href="#/english/phrases/write-4"]').click();
    await page.locator('#ph-topic').selectOption('plans');
    await page.waitForSelector('#ph-list a[aria-current][href$="plans-1"]');
    await page.goto(base + '#/english/lesson/cafe');
    await page.locator('.ph-lesson').click();
    await page.waitForSelector('#ph-list a[aria-current][href$="cafe-1"]');
    assert.deepEqual(errors, []);
    console.log('48 sentences, 96 offline audio checks, word and phrase cloze, recall, transfer, storage and search OK');
  } finally {
    await browser.close();
  }
})();
