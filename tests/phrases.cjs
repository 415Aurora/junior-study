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
      return window.EnglishPhraseBook.path(lessons);
    });
    assert.equal(cards.length, 300);
    const picker = async () => {
      await page.locator('#ph-choose').click();
      await page.waitForSelector('#ph-picker[open]');
    };
    const panel = name => page.locator('[aria-controls="ph-' + name + '"]').click();
    const pick = id => page.locator('#ph-list a[href$="/' + id + '"]').click();
    const active = id => {
      const [value, filter = 'all'] = id.split('/');
      return page.waitForSelector('.ph-page[data-id="' + value + '"][data-filter="' + filter + '"]');
    };
    assert.equal(await page.locator('.ph-panel:visible, #ph-picker[open]').count(), 0);
    await picker();
    assert.deepEqual(await page.locator('.ph-levels small').allTextContents(), Array(5).fill('0 / 60'));
    assert.deepEqual(await page.locator('.ph-scopes small').allTextContents(), ['60', '48', '12']);
    await page.keyboard.press('Escape');
    assert.equal(new Set(cards.map(p => p.line)).size, cards.length);
    const data = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), stateKey);
    const btn = act => page.locator('[data-ph="' + act + '"]');
    await panel('explain');
    await page.locator('.ph-pair a').click();
    await active('hello-l3-1');
    assert.ok(await page.locator('.ph-actions button').evaluate(b => b.getBoundingClientRect().bottom <= innerHeight - 64));
    await panel('explain');
    await page.locator('.ph-pair a').click();
    await active('hello-1');
    await panel('ladder');
    assert.equal(await page.locator('.ph-ladder [lang=en]').count(), 5);
    await panel('resources');
    assert.equal(await page.locator('.ph-ladder').isVisible(), false);
    assert.equal(await page.locator('#ph-resources a[href*="#all/"]').getAttribute('href'), 'english-phrase-print.html#all/hello');
    await btn('recite').click();
    assert.equal(await page.locator('.ph-ladder').isVisible(), false);
    await btn('hint').click();
    assert.match(await page.locator('.ph-hint').innerText(), /·/);
    await page.locator('#ph-body input').fill('Youcan call me Jo');
    await picker();
    await page.locator('[data-level="5"]').click();
    await page.locator('[data-scope=classic]').click();
    assert.equal(await page.locator('#ph-list a').count(), 12);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#ph-body input').inputValue(), 'Youcan call me Jo');
    await picker();
    await page.locator('#ph-list a[aria-current]').click();
    assert.equal(await page.locator('#ph-body input').inputValue(), 'Youcan call me Jo');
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
      await active(card.id);
      await page.evaluate(async card => {
        const one = s => document.querySelector(s);
        const click = act => one('#ph-body [data-ph="' + act + '"]').click();
        const check = (ok, name) => { if (!ok) throw Error(card.id + ' ' + name); };
        const submit = text => {
          const field = one('#ph-body [name=words]');
          field.value = text;
          field.dispatchEvent(new Event('input', { bubbles: true }));
          field.form.requestSubmit();
        };
        const fit = () => check(document.body.scrollWidth <= innerWidth &&
          one('#ph-body').scrollWidth <= one('#ph-body').clientWidth, 'mobile overflow');
        const speak = async () => {
          const count = playCount;
          const top = one('.ph-actions').getBoundingClientRect().top;
          click('listen');
          for (let i = 0; i < 200 && playCount === count; i++)
            await new Promise(resolve => setTimeout(resolve, 20));
          check(playCount > count, 'speech');
          check(one('.ph-actions').getBoundingClientRect().top === top, 'controls moved while playing');
          click('listen');
        };
        const line = card.line.replace(/[[\]]/g, '');
        check(one('.ph-english').textContent === line && one('#ph-body dl').children.length === 3, 'read');
        check(+one('.ph-page').dataset.levelNow === card.level, 'level');
        check(!!one('.ph-attribution') === !!window.EnglishPhraseBook.sources[card.id], 'attribution');
        check(one('.ph-ladder [aria-current] span').textContent === line, 'same scene comparison');
        check(one('#ph-resources a[href^="english-phrase-print.html"]').hash === '#' + card.level, 'print level');
        fit();
        await speak();
        click('recite');
        check(!one('#ph-body').innerText.includes(line), 'covered');
        const word = line.match(/[a-z]+/gi).find(w => w.toLowerCase().startsWith(card.word.split(' · ')[0].toLowerCase()));
        for (const [mode, text] of [['word', word], ['chunk', card.line.match(/\[([^\]]+)\]/)[1]]]) {
          one('[data-mode="' + mode + '"]').click();
          check(!!one('.ph-blank'), mode);
          fit();
          submit(text);
          check(one('[data-mode="whole"]').getAttribute('aria-pressed') === 'true', 'back to whole');
        }
        submit('  ' + line.toUpperCase().replaceAll('’', "'").replace('É', 'E').replaceAll(' ', '  '));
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
      const next = cards[n + 1];
      assert.equal(await page.locator('#ph-body a.primary').getAttribute('href'), next ? prefix + next.id : '#/english/home');
      assert.equal(await page.locator('.ph-finish').count(), Number(!next || next.level !== card.level));
    }
    assert.equal(await page.evaluate(() => window.playCount), 600);
    await page.reload();
    await page.waitForSelector('#ph-progress');
    const state = await data();
    assert.equal(Object.values(state.phrases).filter(r => r.grade === 'good').length, 300);
    await picker();
    assert.deepEqual(await page.locator('.ph-levels small').allTextContents(), Array(5).fill('60 / 60'));
    await page.keyboard.press('Escape');
    assert.equal(state.answered, 0);
    assert.deepEqual(state.recall, {});
    await page.locator('button.search').click();
    await page.locator('#query').fill('look forward to');
    await page.locator('#results a[href="#/english/phrases/write-4"]').click();
    await active('write-4');
    await picker();
    await page.locator('#ph-topic').selectOption('plans');
    await pick('plans-4');
    await active('plans-4');
    await picker();
    await page.locator('[data-level="5"]').click();
    await pick('hello-l5-1');
    await active('hello-l5-1');
    await picker();
    await page.locator('[data-scope=classic]').click();
    await pick('hello-c5/classic');
    await active('hello-c5/classic');
    await panel('resources');
    await page.locator('.ph-attribution').waitFor();
    await picker();
    await pick('read-c5/classic');
    await active('read-c5/classic');
    await panel('ladder');
    await page.locator('.ph-ladder a[href$="/read-4/classic"]').click();
    await active('read-4/classic');
    await panel('ladder');
    await page.locator('.ph-ladder a[href$="/read-c5/classic"]').click();
    await active('read-c5/classic');
    await page.goto(base + '#/english/home');
    await page.locator('.ph-entry a').click();
    await active('read-c5/classic');
    await btn('recite').click();
    await page.locator('#ph-body textarea').waitFor();
    await btn('again').click();
    await picker();
    await page.locator('[data-scope=common]').click();
    await pick('read-l5-1/common');
    await active('read-l5-1/common');
    await page.locator('#ph-progress a').click();
    await active('read-c5');
    await page.locator('#ph-body textarea').waitFor();
    await page.goto(base + '#/english/lesson/cafe');
    await page.locator('.ph-lesson').click();
    await active('cafe-l1-1');
    assert.deepEqual(errors, []);
    console.log('300 sentences, 600 offline audio checks, graded paths, cloze, recall, transfer, storage and search OK');
  } finally {
    await browser.close();
  }
})();
