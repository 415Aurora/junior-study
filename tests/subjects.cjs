'use strict';
// Verify all four subjects on the actual app, without opening the learner's personal browser profile.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const base = process.argv[2] || pathToFileURL(path.resolve(__dirname, '../docs/index.html')).href;
const courses = ['bio7a', 'zh7a', 'english', 'geo7a'];
const examples = { bio7a: 'plant-cell', zh7a: 'c-poemart', english: 'directions', geo7a: 'globe' };
const key = (id) => 'qingya.study.v1.' + id;

(async () => {
  const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge',
    headless: true,
  });
  try {
    const context = await browser.newContext({
      locale: 'zh-CN',
      hasTouch: true,
      viewport: { width: 390, height: 810 },
    });
    const p = await context.newPage();
    const errors = [];
    p.on('pageerror', (err) => errors.push(err.stack));
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push([r.status(), r.url()]);
    });
    p.setDefaultTimeout(12000);
    const wait = async (id) => {
      await p.waitForSelector(`html[data-course="${id}"] .head .subject-toggle`);
      assert.match(await p.title(), /青芽自习室/);
      assert.equal(await p.locator('nav [aria-current]').count(), 1);
      assert.equal(await p.locator('nav a').count(), 5);
    };
    const go = async (id, page, selector) => {
      await p.goto(base + '#/' + id + '/' + page);
      await wait(id);
      await p.waitForSelector(selector, { state: 'attached' });
    };
    const read = (id) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key(id));
    const pick = async (id) => {
      await p.locator('header .subject-toggle').tap();
      await p.locator(`.subject-pick[href="#/${id}/home"]`).tap();
      await wait(id);
      await p.waitForSelector('.hero');
    };
    const search = async (q, subject, expected) => {
      await p.locator('button.search').tap();
      await p.locator('#query').fill(q);
      await p.locator(`[data-find="${subject}"]`).tap();
      await p.locator(`#results a[href="${expected}"]`).first().tap();
      await p.waitForURL((url) => url.hash === expected);
      await wait(expected.split('/')[1]);
      assert.equal(await p.locator('dialog[open]').count(), 0);
    };
    await p.goto(base);
    await wait('bio7a');
    assert.equal(await p.locator('.course-links a').count(), 4);
    const toggle = p.locator('header .subject-toggle');
    await toggle.focus();
    await p.keyboard.press('Enter');
    assert.equal(await p.locator('.subject-pick').count(), 4);
    assert.equal(await p.locator('.subject-pick:focus').getAttribute('href'), '#/bio7a/home');
    await p.keyboard.press('ArrowUp');
    assert.equal(await p.locator('.subject-pick:focus').getAttribute('href'), '#/geo7a/home');
    await p.keyboard.press('ArrowRight');
    assert.equal(await p.locator('.subject-resume:focus').getAttribute('href'), '#/geo7a/lab');
    await p.keyboard.press('ArrowDown');
    assert.equal(await p.locator('.subject-resume:focus').getAttribute('href'), '#/bio7a/atlas');
    await p.keyboard.press('ArrowLeft');
    assert.equal(await p.locator('.subject-pick:focus').getAttribute('href'), '#/bio7a/home');
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.subject-toggle:focus').count(), 1);
    await toggle.press('Enter');
    await p.keyboard.press('ArrowDown');
    await p.keyboard.press('Enter');
    await wait('zh7a');
    await p.goBack();
    await wait('bio7a');
    await p.goForward();
    await wait('zh7a');
    const again = await context.newPage();
    await again.goto(base);
    await again.waitForSelector('[data-course=zh7a] .hero');
    await again.close();
    await p.locator('.course-links a[href="#/english/home"]').tap();
    await wait('english');
    await go('english', 'quiz/mix~ch4~single~5', '.options button');
    await p.locator('.options button').first().tap();
    await p.waitForSelector('#advance');
    const en = await read('english');
    assert.equal(en.answered, 1);
    assert.equal(en.pending.index, 1);
    await pick('geo7a');
    assert.equal((await read('geo7a'))?.answered || 0, 0);
    await toggle.tap();
    assert.match(await p.locator('.subject-today').innerText(), /1/);
    await p.locator('.subject-resume[href="#/english/quiz/resume"]').tap();
    await wait('english');
    await p.waitForSelector('.options');
    assert.deepEqual((await read('english')).pending, en.pending);
    console.log('Switching from a quiz, history, remembered subject, keyboard, touch and resume OK');

    await search('比例尺', 'all', '#/geo7a/lab/maps');
    await p.waitForSelector('.geolab-body');
    await p.locator('.lab-crumbs a').first().tap();
    await p.locator('.lab-pair a[href$="/atlas"]').tap();
    await p.waitForSelector('.plate-gallery');
    await p.locator('.lab-pair a[href$="/lab"]').tap();
    await p.waitForSelector('.lab-map');
    await search('带起诗情', 'zh7a', '#/zh7a/lab/c-poemart');
    await p.locator('[data-word="4"]').tap();
    await p.locator('[data-word="8"]').tap();
    await p.locator('.zhlab-check').tap();
    const zh = await read('zh7a');
    assert.deepEqual(zh.labs, ['c-poemart']);
    assert.equal(zh.answered, 0);
    await p.reload();
    assert.match(await p.locator('#lab-status').innerText(), /1 \/ 28/);
    const nextZh = await p.locator('#lab-next').getAttribute('href');
    await toggle.tap();
    assert.match(await p.locator('.subject-zh7a .subject-activity').innerText(), /读写工坊 1 \/ 28 项/);
    const nextAction = p.locator('#modal .subject-zh7a .subject-resume');
    assert.equal(await nextAction.getAttribute('href'), nextZh);
    await nextAction.tap();
    await p.waitForURL((url) => url.hash === nextZh);
    await p.waitForSelector('#lab-root > *');
    const zhNext = { ...zh, lastLab: nextZh.split('/').at(-1) };
    assert.deepEqual(await read('zh7a'), zhNext);
    await toggle.tap();
    assert.match(await nextAction.innerText(), /上次互动/);
    await p.keyboard.press('Escape');
    console.log('Keyboard shortcuts, cross-subject task totals and next activity OK');
    await search("I'd like two slices", 'all', '#/english/lesson/cafe/dialogue');
    await p.waitForSelector('#dialogue');
    assert.deepEqual((await read('english')).pending, en.pending);
    await search('液泡', 'bio7a', '#/bio7a/lesson/plant-cell/atlas-vacuole');
    await p.waitForSelector('#widget');
    await p.locator('button.search').tap();
    await p.locator('#query').fill('海湾找到书店');
    await p.locator('.search-everywhere').tap();
    await p.locator('a[href="#/english/lab/directions"]').tap();
    await wait('english');
    await p.waitForSelector('.enlab-stage');
    await p.evaluate(() => {
      window.exampleSpeech = [];
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          getVoices: () => [{ lang: 'en-GB', localService: true }],
          speak: (voice) => exampleSpeech.push(voice.text),
          cancel: () => exampleSpeech.push('stop'),
        },
      });
      window.SpeechSynthesisUtterance = class {
        constructor(text) {
          this.text = text;
        }
      };
    });
    await p.locator('.enlab-listen').tap();
    assert.equal(await p.locator('.enlab-listen').getAttribute('aria-pressed'), 'true');
    await p.locator('[data-enlab="4"]').first().tap();
    assert.equal(await p.locator('.enlab-listen').getAttribute('aria-pressed'), 'false');
    await p.locator('.enlab-listen').tap();
    await pick('zh7a');
    const narration = await p.evaluate(() => window.exampleSpeech);
    assert.match(narration[0], /walk straight/i);
    assert.deepEqual([narration[1], narration[3]], ['stop', 'stop']);
    assert.deepEqual((await read('english')).labs, []);
    await toggle.tap();
    await p.locator('.subject-pick[href="#/zh7a/home"]').tap();
    await p.waitForSelector('.zh-hero');
    console.log('Cross-subject search, direct tasks, geography atlas and saved lab status OK');

    const backup = async () => {
      await p.locator('[data-act="profile"]').tap();
      await p.locator('[data-act="backup"]').tap();
      await p.waitForSelector('#export-study');
    };
    await backup();
    const [download] = await Promise.all([p.waitForEvent('download'), p.locator('#export-study').tap()]);
    const chunks = [];
    for await (const chunk of await download.createReadStream()) chunks.push(chunk);
    const payload = Buffer.concat(chunks);
    await download.delete();
    const file = { name: 'sample.json', mimeType: 'application/json', buffer: payload };
    assert.deepEqual(JSON.parse(payload).state.labs, ['c-poemart']);
    await p.keyboard.press('Escape');
    await pick('geo7a');
    await backup();
    await p.setInputFiles('#study-file', file);
    await p.locator('[role=alert]').filter({ hasText: '另一门课程' }).waitFor();
    assert.equal(await p.locator('#confirm-import').count(), 0);
    await p.keyboard.press('Escape');
    await pick('zh7a');
    await backup();
    const raw = JSON.parse(payload);
    raw.state.labs.push('c-poemart', 'does-not-exist', 'hello');
    raw.state.lastLab = 'globe';
    await p.setInputFiles('#study-file', { ...file, buffer: Buffer.from(JSON.stringify(raw)) });
    await p.locator('#confirm-import').tap();
    assert.deepEqual((await read('zh7a')).labs, ['c-poemart']);
    assert.equal((await read('zh7a')).lastLab, null);
    await backup();
    await p.locator('#undo-study').tap();
    await p.locator('#confirm-import').tap();
    assert.deepEqual(await read('zh7a'), zhNext);
    assert.equal((await read('english')).answered, 1);
    console.log('Per-course export/import, foreign-file rejection, validation and rollback OK');

    await go('english', 'quiz/topic~hello-0', '.options button');
    await p.locator('.options button').filter({ hasText: 'I’m fine.' }).tap();
    await p.waitForSelector('.explain.incorrect');
    const wrong = (await read('english')).errors.find((q) => q.startsWith('hello-'));
    assert.ok(wrong);
    await go('english', 'mistakes', '.mistake');
    const review = p.locator(`[data-question="${wrong}"]`);
    await review.locator('.review details > summary').first().tap();
    const labLink = review.locator('.lab-review');
    assert.equal(await labLink.getAttribute('href'), '#/english/lab/hello/q-' + wrong);
    await go('english', 'lab/weak', '.lab-task');
    await p.locator(`.lab-task[href^="#/english/lab/hello/"]`).tap();
    for (const choice of ['lin', 'sam', 'intro'])
      await p.locator(`[data-enlab="${choice}"]`).first().tap();
    assert.ok((await read('english')).errors.includes(wrong));
    assert.equal(await p.locator('#lab-next').getAttribute('href'), '#/english/quiz/q-' + wrong);
    await p.locator('#lab-next').tap();
    await p.locator('.options button').filter({ hasText: 'I’m Rui.' }).tap();
    await p.waitForSelector('.explain.correct');
    assert.ok(!(await read('english')).errors.includes(wrong));
    assert.deepEqual((await read('english')).labs, ['hello']);
    console.log('A related lab preserves the original mistake until the question is retried correctly');

    const widths = [
      320, 350, 360, 375, 390, 414, 540, 640, 700, 701, 740, 800, 870, 930, 931, 960, 961, 990, 991, 1024,
      1121, 1151, 1250, 1251, 1280, 1440,
    ];
    for (const id of courses) {
      await go(id, 'home', '.course-links');
      for (const width of widths) {
        await p.setViewportSize({ width, height: 780 });
        const issues = await p.evaluate(() => {
          const issues = [];
          const rect = (s) => document.querySelector(s).getBoundingClientRect();
          const nav = rect('.head nav'),
            logo = rect('.brand-group'),
            tools = rect('.head .tools');
          if (document.documentElement.scrollWidth > innerWidth || tools.right > innerWidth)
            issues.push('width');
          if (
            logo.right > tools.left ||
            (innerWidth > 700 && (logo.right > nav.left || nav.right > tools.left))
          )
            issues.push('header');
          const menu = [...document.querySelectorAll('nav a,.course-links a')].map((el) =>
            el.getBoundingClientRect(),
          );
          if (menu.some((r) => r.left < 0 || r.right > innerWidth || r.height < 39)) issues.push('links');
          const subjects = [...document.querySelectorAll('.course-links a')];
          if (new Set(subjects.map((el) => el.offsetTop)).size > 1) issues.push('strip');
          return issues;
        });
        assert.deepEqual(issues, [], id + ' ' + width + 'px ' + issues.join(', '));
      }
      await p.setViewportSize({ width: 320, height: 690 });
      await go(id, 'lesson/' + examples[id], '.lesson');
      if (id !== 'bio7a') {
        await p.locator('.lab-entry').tap();
        await p.waitForSelector('#lab-root');
      }
      for (const page of ['practice', 'cards', 'report', 'mistakes', id === 'bio7a' ? 'atlas' : 'lab']) {
        await go(id, page, '.page-' + page);
        await toggle.tap();
        assert.equal(await p.locator('.subject-pick').count(), 4);
        const overflow = await p.evaluate(() =>
          [document.documentElement, document.querySelector('#modal')].some(
            (n) => n.scrollWidth > n.clientWidth + 1,
          ),
        );
        assert.equal(overflow, false, id + '/' + page);
        await p.keyboard.press('Escape');
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      'Four homepages across ' + widths.length + ' widths, mobile menus and lesson entry points OK',
    );
  } finally {
    await browser.close();
  }
})();
