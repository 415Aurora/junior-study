'use strict';
// Run with the same isolated browser setup and optional deployment URL as browser.cjs.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const url = process.argv[2] || pathToFileURL(path.resolve(__dirname, '../docs/index.html')).href;
(async () => {
  const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge',
    headless: true,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 800 },
      reducedMotion: 'reduce',
      hasTouch: true,
    });
    page.setDefaultTimeout(8500);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push([r.status(), r.url()]);
    });
    await page.addInitScript(() => {
      window.one = (s) => document.querySelector(s);
      window.many = (s) => Array.from(document.querySelectorAll(s));
      window.record = () => JSON.parse(localStorage.getItem('qingya.study.v1.bio7a')) || {};
      window.allLessons = () => window.courses[0].chapters.flatMap((c) => c.lessons);
      window.moveToRoute = async (route) => {
        const hash = '#/bio7a/' + route;
        if (location.hash === hash) return;
        await new Promise((resolve) => {
          window.addEventListener('hashchange', () => resolve(), { once: true });
          location.hash = hash;
        });
      };
      window.check = (ok, why) => {
        if (!ok) throw Error(innerWidth + ' ' + location.hash + ' ' + why);
      };
      window.hit = (id) => {
        const circle = one('[data-leader="' + id + '"] circle');
        const point = circle.getBoundingClientRect();
        const target = document.elementFromPoint(point.x + point.width / 2, point.y + point.height / 2);
        return target?.closest('[data-structure]');
      };
      window.fits = () =>
        check(document.documentElement.scrollWidth <= innerWidth, 'horizontal overflow');
    });
    await page.goto(url + '#/bio7a/atlas');
    await page.waitForSelector('.trail-map');
    await page.tap('[data-stop="2"]');
    await page.waitForSelector('[data-stop="2"][aria-current]');
    await page.tap('.plate-item:last-child .plate-go a');
    await page.waitForSelector('.atlas[data-mode=quiz]');
    assert.ok(page.url().endsWith('/seed/atlas-resume'));
    const missed = await page.evaluate(() => {
      const ids = allLessons().find((l) => l.id === 'seed').plate.parts;
      const name = one('.atlas h4').textContent.slice(3);
      return [ids.find((p) => p.name === name).id, ids.find((p) => p.name !== name).id];
    });
    await page.tap('[data-label="' + missed[1] + '"]');
    await page.tap('[data-label="' + missed[0] + '"]');
    await page.reload();
    await page.evaluate(() => moveToRoute('report'));
    assert.equal(await page.locator('.atlas-pending a').count(), 1);
    await page.tap('.atlas-pending a');
    await page.waitForSelector('.atlas[data-mode=quiz]');
    assert.ok(page.url().endsWith('/seed/atlas-missed'));
    assert.deepEqual(await page.evaluate(() => record().atlas.seed.missed), [missed[0]]);
    await page.tap('[data-label="' + missed[0] + '"]');
    await page.tap('[data-step=next]');
    assert.equal(await page.locator('.atlas h4').textContent(), '一次找对 1 / 1 处');
    assert.deepEqual(await page.evaluate(() => record().atlas.seed.missed), []);
    await page.tap('.atlas-foot a');
    await page.waitForSelector('[data-stop="2"][aria-current]');
    await page.tap('.trail-filter a[href$="/missed"]');
    await page.waitForSelector('.trail-empty');
    await page.tap('.trail-filter a[href$="/all"]');
    await page.waitForSelector('.plate-item:nth-child(15)');
    await page.evaluate(() => {
      const ids = many('[id]').map((el) => el.id);
      check(ids.length === new Set(ids).size, 'duplicate ids in the gallery');
      check(many('.plate-cover svg').length === 15, 'plate count');
      check(many('.trail-map a').length === 6, 'stop count');
      for (const use of many('.plate-cover use'))
        check(use.closest('svg').querySelector(use.getAttribute('href')), 'broken SVG ref');
    });
    console.log('Touch route, miss on first pick, reload, report and missed-only round OK');
    const widths = [
      320, 360, 390, 430, 540, 640, 641, 700, 701, 768, 870, 900, 960, 961, 1024, 1121, 1240, 1440,
    ];
    const failures = [];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 810 });
      failures.push(
        ...(await page.evaluate(async () => {
          const issues = [];
          for (const route of ['home', 'practice', 'cards', 'report', 'mistakes', 'atlas/all']) {
            await moveToRoute(route);
            fits();
            if (route === 'home' && innerWidth <= 700) {
              one('[data-act="view"][data-id="list"]').click();
              const rows = many('.chapters.list .chapter');
              check(
                rows.length === 6 &&
                  rows.every((el) => {
                    const title = el.querySelector('h3').getBoundingClientRect();
                    const tag = el.querySelector('.tag').getBoundingClientRect();
                    const progress = el.querySelector('.chap-progress').getBoundingClientRect();
                    return title.height < 28 && title.top < tag.bottom && title.right <= progress.left;
                  }),
                'list view heading, chapter number or percentage misplaced',
              );
              fits();
              one('[data-act="view"][data-id="grid"]').click();
            }
            const boxes = many('.head nav a,.trail-map a,.practice-line>div a').map((e) =>
              e.getBoundingClientRect(),
            );
            check(
              boxes.every((b) => b.left >= -0.5 && b.right <= innerWidth + 0.5),
              'element off screen',
            );
          }
          for (const l of allLessons()) {
            await moveToRoute('lesson/' + l.id + '/atlas-view');
            fits();
            one('.atlas-plate').scrollIntoView({ block: 'center' });
            const rects = [];
            for (const p of l.plate.parts) {
              const b = one('[data-label="' + p.id + '"]'),
                r = b.getBoundingClientRect();
              check(r.width + 1 >= b.scrollWidth, 'clipped label ' + p.name);
              check(
                rects.every(
                  (k) =>
                    Math.min(k.bottom, r.bottom) - Math.max(k.top, r.top) < 0.51 ||
                    Math.min(k.right, r.right) - Math.max(k.left, r.left) < 0.51,
                ),
                'overlap ' + p.id,
              );
              rects.push(r);
              const target = hit(p.id);
              if (target?.dataset.structure !== p.id)
                issues.push([innerWidth, l.id, p.id, target?.dataset.structure]);
              if (document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) !== b)
                issues.push([innerWidth, l.id, p.id, 'label blocked']);
            }
          }
          return issues;
        })),
      );
    }
    assert.deepEqual(failures, []);
    console.log(
      'All 89 leader endpoints and labels fit and hit the right target across ' +
        widths.length +
        ' widths',
    );
    for (const [width, mode] of [
      [360, 'quiz'],
      [1280, 'clue'],
    ]) {
      await page.setViewportSize({ width, height: 800 });
      console.log(
        await page.evaluate(async (mode) => {
          let answered = 0,
            links = 0,
            steps = 0;
          for (const l of allLessons()) {
            const parts = l.plate.parts;
            await moveToRoute('lesson/' + l.id + '/atlas-view');
            for (const part of parts) {
              one('.atlas-plate').scrollIntoView({ block: 'center' });
              const target = hit(part.id);
              target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
              check(one('.atlas h4').textContent === part.name, 'shape click ' + part.id);
              check(one('.atlas-copy p').textContent === part.desc, 'description ' + part.id);
              if (part.points.length)
                check(one('.atlas-actions a').hash.endsWith('/point-' + part.points[0]), 'topic link');
              fits();
            }
            const cover = one('[data-act=hideMeanings]');
            check(many('.meaning[hidden]').length === 13, 'first note open');
            cover.click();
            check(!one('.meaning[hidden]'), 'expand from outline');
            cover.click();
            check(many('.meaning[hidden]').length === 14, 'all notes covered');
            one('.point-name').click();
            check(many('.meaning[hidden]').length === 13, 'single reveal');
            cover.click();
            check(!one('.meaning[hidden]'), 'show all');
            for (const [index, id] of Object.entries(l.atlasParts)) {
              const anchor = one('#point-' + index + ' .point-plate');
              check(anchor.hash.endsWith('/atlas-' + id), 'broken figure URL ' + index);
              links++;
            }
            one('[data-atlas="walk"]').click();
            const walk = l.plate.walk;
            check(one('.atlas figcaption').textContent === walk.title, 'wrong guided observation');
            for (const [i, s] of walk.steps.entries()) {
              check(one('.atlas h4').textContent === s.headline, 'wrong step ' + i);
              check(
                one('.atlas-label[aria-pressed=true]').dataset.label === s.focus,
                'wrong highlight ' + i,
              );
              if (s.trace) check(one('.atlas-flow')?.getTotalLength() > 5, 'broken trace ' + i);
              if (l.id === 'seed')
                check(many('[data-structure].peeled').length === i, 'incorrect layer ' + i);
              fits();
              steps++;
              if (i < walk.steps.length - 1) one('[data-step=forward]').click();
            }
            one('[data-step=back]').click();
            check(one('.atlas h4').textContent === walk.steps.at(-2).headline, 'previous step');
            one('[data-step=forward]').click();
            one('[data-step=test]').click();
            check(!one('.peeled, .atlas-flow'), 'guided marks during quiz');
            if (mode === 'clue') one('[data-atlas="clue"]').click();
            const found = new Set();
            for (const _ of parts) {
              const prompt = one('.atlas h4').textContent;
              const match = parts.find((p) => (mode === 'quiz' ? '请找出' + p.name : p.ask) === prompt);
              check(match && !found.has(match.id), 'unknown prompt ' + prompt);
              check(many('.atlas-label.unseen').length === parts.length, 'answer leaked');
              found.add(match.id);
              one('.atlas-plate').scrollIntoView({ block: 'center' });
              const target = hit(match.id);
              target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
              check(one('.atlas-copy h4').textContent === '找到了，' + match.name, 'answer ' + match.id);
              check(one('[data-step=next]'), 'no way forward');
              fits();
              one('[data-step=next]').click();
              answered++;
            }
            check(
              one('.atlas h4').textContent === '一次找对 ' + parts.length + ' / ' + parts.length + ' 处',
              'score',
            );
            check(record().atlas[l.id].known.length === parts.length, 'saved ' + l.id);
          }
          const saved = record();
          check(
            saved.answered === 0 &&
              !saved.done.length &&
              !saved.errors.length &&
              !Object.keys(saved.days).length,
            'atlas affected daily stats',
          );
          await moveToRoute('atlas/all');
          check(
            many('.trail-map a.passed').length === 6 && many('.plate-go .passed').length === 15,
            'gallery completion',
          );
          return (
            mode +
            ' ' +
            answered +
            ' correct prompts, ' +
            links +
            ' cross-links, ' +
            steps +
            ' steps, 6 completed stops'
          );
        }, mode),
      );
    }
    await page.reload();
    assert.equal(await page.locator('.trail-map a.passed').count(), 6);
    await page.setViewportSize({ width: 320, height: 700 });
    await page.tap('.head .search');
    await page.fill('#query', '图鉴');
    assert.equal(await page.locator('#results a[href$="atlas-view"]').count(), 15);
    await page.fill('#query', '图鉴鞭毛');
    await page.tap('#results a');
    await page.waitForSelector('[data-label="flagellum"][aria-pressed=true]');
    await page.tap('.notes-jump');
    await page.waitForFunction(() => document.activeElement.id === 'notes');
    await page.tap('[data-act="hideMeanings"]');
    assert.equal(await page.locator('.meaning[hidden]').count(), 0);
    await page.tap('[data-act="hideMeanings"]');
    assert.equal(await page.locator('.meaning[hidden]').count(), 14);
    await page.evaluate(() => moveToRoute('lesson/microbes/atlas-flagellum'));
    await page.tap('.atlas-actions a[href*="/point-"]');
    await page.waitForSelector('#point-5.highlight');
    await page.tap('.point.highlight .point-plate');
    await page.waitForSelector('[data-label="flagellum"][aria-pressed=true]');
    await page.tap('[data-act="contents"]');
    await page.tap('#contents details:first-of-type summary');
    await page.tap('#contents a[href$="/scope"]');
    await page.selectOption('#objective', '40');
    assert.ok((await page.locator('#experiment output').textContent()).includes('400 倍'));
    await page.evaluate(() => moveToRoute('lesson/division'));
    await page.locator('#experiment input').press('End');
    assert.ok((await page.locator('#experiment output').textContent()).includes('32 个细胞'));
    await page.evaluate(() => moveToRoute('lesson/taxonomy'));
    await page.tap('#experiment [data-tab="1"]');
    assert.ok((await page.locator('#experiment p').textContent()).includes('食肉目'));
    assert.deepEqual(errors, []);
    console.log(
      'Saved trail, keyboard, figure search, figure–topic navigation and all three original simulations OK',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
