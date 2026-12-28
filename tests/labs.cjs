'use strict';
// node tests/labs.cjs [index.html URL]. Drive the public controls, with an isolated browser profile.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const base = process.argv[2] || pathToFileURL(path.resolve(__dirname, '../docs/index.html')).href;
const routes = {
  zh7a: {
    'l-sound': { pair: '3120' },
    'l-words': { bank: ['拜读', '大作', '拙作', '指教'] },
    'l-edit': { mark: [2, 6] },
    'l-lines': { bank: ['：', '？', '，', '，', '。'] },
    'l-friends': { order: '2301' },
    'l-event': { bars: [0, 1], answer: '15' },
    'c-poemfill': { memo: ['潮平两岸阔', '风正一帆悬'] },
    'c-poemart': { mark: [4, 8] },
    'c-poemcmp': { pair: '201' },
    'c-prosefill': { memo: ['修身', '养德', '明志', '致远'] },
    'c-words': { pair: '2301' },
    'c-translate': { mark: [6, 9, 13, 17] },
    'c-compare': { mark: [2, 4] },
    'l-dawn': { pair: '1032' },
    'l-journey': { order: '3120' },
    'l-compare': { mark: [1, 3] },
    'l-booktalk': { mark: [1, 4] },
    'r-story': { order: '3021' },
    'r-person': { mark: [1, 2, 3] },
    'r-words': { mark: [1, 3, 4] },
    'r-scene': { pair: '120' },
    'r-title': { mark: [3, 5] },
    'r-info': { bars: [4, 5], answer: '16' },
    'w-task': { mark: [1, 2, 3, 4] },
    'w-plan': { mark: [1, 4] },
    'w-pattern': { order: '1320' },
    'w-scene': { bank: ['伸向', '躲到', '收回', '探了出来'] },
    'w-end': { pair: '201' },
  },
  english: {
    hello: ['lin', 'sam', 'intro'],
    clarify: ['P', 'I', 'E', 'R', '15'],
    routine: ['min+', 'min+', 'check', 'min+', 'check', 'min+', 'min+', 'check'],
    now: ['push', 'sleep', 'fly'],
    cafe: ['slice', 'slice', 'tea', 'go', 'check'],
    shop: ['short', 'm', 'cheap'],
    directions: ['4', '1', '2', '5'],
    travel: ['B07', 'p5', 'late'],
    past: ['pose', 'jump', 'snap', 'run'],
    plans: ['sat7', 'sun7', 'sun8', 'sun'],
    read: ['free', 'no', 'last', 'enter'],
    write: ['found', 'detail', 'where'],
  },
  geo7a: {
    around: [1, 0, 2],
    maps: [6, 3],
    globe: [-40, 20],
    motion: [40, 1],
    oceans: [4, 1],
    relief: [2000, 400],
    plates: [0, 2],
    people: [1400, 900],
    settlements: [2, 2],
    culture: [2, 2, 1],
    weather: [7, 2, 1],
    rainfall: [28, 120],
    factors: [1800, 15],
    climates: [1, 7],
    development: [1200, 1080],
    cooperation: [1, 0],
  },
};

(async () => {
  const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge',
    headless: true,
  });
  try {
    const p = await browser.newPage({ locale: 'zh-CN', hasTouch: true });
    p.setDefaultTimeout(12000);
    const errors = [];
    p.on('pageerror', (error) => errors.push(error.stack));
    p.on('response', (r) => {
      if (!r.ok() && r.status() >= 400) errors.push([r.url(), r.status()]);
    });
    const widths = [320, 375, 390, 515, 680, 768, 1024, 1280];
    await p.addInitScript(() => {
      const one = (s) => document.querySelector(s);
      const all = (s) => [...document.querySelectorAll(s)];
      const verify = (ok, detail) => {
        if (!ok) throw Error(location.hash + ' ' + detail);
      };
      window.goLabRoute = async (hash) => {
        if (location.hash === hash) return;
        await new Promise((resolve) => {
          window.addEventListener('hashchange', () => requestAnimationFrame(() => resolve()), {
            once: true,
          });
          location.hash = hash;
        });
      };
      const click = (s) => {
        const el = one(s);
        verify(el && !el.disabled, 'missing or disabled ' + s);
        el.click();
      };
      const input = (el, value) => {
        el.value = value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      };
      const checkLayout = () => {
        verify(document.documentElement.scrollWidth <= innerWidth, 'overflow at ' + innerWidth);
        verify(!/(undefined|NaN)/.test(one('#lab-root').textContent), 'bad label');
        const ids = all('[id]').map((e) => e.id);
        verify(new Set(ids).size === ids.length, 'duplicate ids');
      };
      const chinese = ({ pair, mark, order, memo, bank, bars, answer }) => {
        click('.zhlab-check');
        verify(one('.zhlab-feedback').dataset.kind === 'retry', 'empty response');
        click('.zhlab-tip');
        verify(one('.zhlab-feedback').dataset.kind === 'hint', 'no hint');
        click('.zhlab-again');
        if (pair) {
          for (let i = 0; i < pair.length; i++) {
            click(`.zhlab-end[data-side="0"][data-row="${i}"]`);
            click(`.zhlab-end[data-side="1"][data-row="${pair.indexOf(String(i))}"]`);
          }
        }
        if (mark) for (const i of mark) click(`.zhlab-word[data-word="${i}"]`);
        if (order) {
          const lines = [...order].map(Number);
          for (let i = 0; i < lines.length; i++) {
            const j = lines.indexOf(i);
            if (i === j) continue;
            all('.zhlab-strip')[i].click();
            all('.zhlab-strip')[j].click();
            [lines[i], lines[j]] = [lines[j], lines[i]];
          }
        }
        if (bank)
          for (const text of bank)
            all('.zhlab-tile')
              .find((n) => n.textContent === text)
              .click();
        if (memo) memo.forEach((text, i) => input(all('.zhlab-gap')[i], text));
        if (bars) {
          for (const i of bars) all('.zhlab-bar')[i].click();
          input(one('.zhlab-diff input'), answer);
        }
        click('.zhlab-check');
        verify(one('.zhlab-page').dataset.solved === 'true', one('.zhlab-feedback').textContent);
      };
      const geography = (answers) => {
        click('.geolab-hint');
        verify(!one('.geolab-clue').hidden, 'no hint');
        click('.geolab-check');
        verify(one('.geolab-feedback').dataset.correct === 'false', 'empty response');
        click('.geolab-reset');
        answers.forEach((v, i) => {
          const field = one(`[data-geolab="${i}"]`);
          const slider = field.querySelector('input[type=range]');
          if (slider) input(slider, v);
          else field.querySelector(`[data-value="${v}"]`).click();
        });
        click('.geolab-check');
        verify(one('.geolab-feedback').dataset.correct === 'true', 'wrong feedback');
      };
      window.testLab = async ({ id, subject, answer, index }) => {
        const root = '#/' + subject;
        const get = () => JSON.parse(localStorage.getItem('qingya.study.v1.' + subject));
        await window.goLabRoute(root + '/lesson/' + id);
        verify(one('.lab-entry').hash === root + '/lab/' + id, 'entry');
        await window.goLabRoute(one('.lab-entry').hash);
        verify(one('h1').textContent === SubjectLabs[subject][id].title, 'wrong task');
        verify(one('.lab-crumbs a:last-child').hash === root + '/lesson/' + id, 'lesson link');
        verify(get().labs.length === index && !get().labs.includes(id), 'early completion');
        checkLayout();
        if (subject === 'zh7a') chinese(answer);
        if (subject === 'geo7a') geography(answer);
        if (subject === 'english') {
          for (const key of answer) {
            click(`[data-enlab="${key}"]`);
            checkLayout();
          }
        }
        const state = get();
        verify(state.labs.length === index + 1 && state.labs.at(-1) === id, 'completion missing');
        verify(
          state.answered === 0 &&
            !state.done.length &&
            !state.errors.length &&
            !Object.keys(state.days).length,
          'lab affected grades',
        );
        verify(one('#lab-status').innerText.includes('已完成'), 'completion not shown');
        checkLayout();
      };
    });
    await p.goto(base + '#/bio7a/home');
    await p.waitForSelector('.course-links');
    for (const [subject, data] of Object.entries(routes)) {
      const entries = Object.entries(data);
      const ids = await p.evaluate((c) => Object.keys(SubjectLabs[c]), subject);
      assert.deepEqual(ids.sort(), Object.keys(data).sort());
      for (const [index, [id, answer]] of entries.entries()) {
        await p.setViewportSize({ width: widths[index % widths.length], height: 800 });
        await p.evaluate((args) => window.testLab(args), { subject, id, answer, index });
      }
      await p.reload();
      await p.waitForSelector('#lab-status');
      assert.match(
        await p.locator('#lab-status').innerText(),
        new RegExp(entries.length + ' / ' + entries.length),
      );
      await p.locator('.lab-crumbs a').first().tap();
      await p.waitForSelector('.lab-map');
      assert.equal(await p.locator('.lab-map .passed').count(), 6);
      await p.locator('.lab-map a[data-stop="0"]').tap();
      await p.waitForSelector('.lab-map [data-stop="0"][aria-current]');
      assert.equal(
        await p.locator('.trail-tally a').getAttribute('href'),
        await p.locator('.lab-task').first().getAttribute('href'),
      );
      await p.locator('.trail-filter a[href$="/todo"]').tap();
      await p.waitForSelector('.trail-empty');
      await p.locator('.trail-empty a').tap();
      await p.waitForSelector('.lab-line');
      assert.equal(await p.locator('.lab-line').count(), entries.length);
      await p.goto(base + '#/' + subject + '/report');
      await p.waitForSelector('.lab-report');
      assert.match(
        await p.locator('.lab-report').innerText(),
        new RegExp(entries.length + ' / ' + entries.length),
      );
      console.log(subject, entries.length, 'tasks, feedback, reload, six stops and report OK');
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
