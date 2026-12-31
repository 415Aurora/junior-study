const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs/promises');
const url = process.argv[2] || pathToFileURL(path.resolve(__dirname, '../docs/index.html')).href;
(async () => {
  const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge',
    headless: true,
  });
  try {
    const p = await browser.newPage({ viewport: { width: 360, height: 720 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
    });
    p.setDefaultTimeout(15000);
    await p.goto(url);
    await p.waitForSelector('a.chapter');
    const install = async () =>
      p.evaluate(() => {
        const ls = window.courses[0].chapters.flatMap((c) => c.lessons);
        const all = ls.flatMap((l) =>
          [...l.quiz, ...(l.more || []), ...(l.challenge || []), ...(l.focus || [])].map((x, i) =>
            window.Practice.normalize(l, x, i),
          ),
        );
        window.k = 'qingya.study.v1.bio7a';
        window.ls = ls;
        window.all = all;
        window.go = (hash) =>
          new Promise((resolve) => {
            if (location.hash === '#/bio7a/' + hash) {
              resolve();
              return;
            }
            window.addEventListener('hashchange', () => resolve(), { once: true });
            location.hash = '#/bio7a/' + hash;
          });
        window.get = (s) => document.querySelector(s);
        window.qa = (s) => [...document.querySelectorAll(s)];
        window.current = () => {
          const prompt = get('.quiz h2')?.textContent;
          const q = all.find((q) => q.text === prompt?.replace(/[①②③④]____/g, '□'));
          if (!q) throw Error('No prompt ' + prompt);
          return q;
        };
        window.reply = (right = true, advance = true) => {
          const q = current(),
            key = Practice.solution(q);
          if (document.body.scrollWidth > innerWidth) throw Error('Overflow ' + q.id);
          if (q.kind === 'single' || q.kind === 'judge') {
            qa('.options button')
              .find((b) => (b.textContent.slice(1) === key[0]) === right)
              .click();
          } else {
            if (q.kind === 'multi') {
              for (const label of qa('.multi-list label')) {
                if (key.includes(label.querySelector('span').textContent.slice(3)) === right)
                  label.querySelector('input').click();
              }
            } else if (q.kind === 'short') {
              get('textarea').value = '<b>回答</b>/测试';
              get('#response').requestSubmit();
              if (!get('.my-answer p')?.textContent.includes('<b>')) throw Error('escaped');
              if (right) qa('.multi-list input').forEach((b) => b.click());
            } else if (q.kind === 'group') {
              qa('.classify fieldset').forEach((el, i) =>
                [...el.querySelectorAll('label')]
                  .find((label) => (label.textContent === key[i]) === right)
                  .querySelector('input')
                  .click(),
              );
            } else if (q.kind === 'match') {
              qa('.responses select').forEach(
                (s, i) =>
                  (s.value = [...s.options].find(
                    (o) => o.textContent === (right ? key[i] : key.at(i - 1)),
                  ).value),
              );
            } else if (q.kind === 'order') {
              const order = right ? key : key.slice().reverse();
              for (const item of order)
                qa('.step-bank button')
                  .find((b) => b.textContent === item)
                  .click();
            } else {
              qa('.responses input').forEach(
                (el, i) => (el.value = right ? ' ' + q.answer[i].at(-1) + ' ' : '不知道'),
              );
            }
            get('#response').requestSubmit();
          }
          if (!get('.explain.' + (right ? 'correct' : 'incorrect')))
            throw Error('Grade wrong ' + q.id + ' ' + get('.quiz').innerText);
          if (!get('.explain').textContent.includes(q.why)) throw Error('Missing why ' + q.id);
          if (['single', 'multi'].includes(q.kind)) {
            const notes = q.l.optionReasons[q.id];
            if (qa('.choice-reason').length !== Object.keys(notes).length)
              throw Error('Missing option explanations ' + q.id);
            if (right && (get('.choice-review > .choice-reason') || get('.choice-missing')))
              throw Error('Correct flagged ' + q.id);
            if (!right && !get('.choice-review > .choice-reason'))
              throw Error('No explanation for pick ' + q.id);
            if (get('.choice-more')) {
              get('.choice-more').open = true;
              if (document.body.scrollWidth > innerWidth) throw Error('Wide options ' + q.id);
              get('.choice-more').open = false;
            }
          }
          if (document.body.scrollWidth > innerWidth) throw Error('Answer overflow ' + q.id);
          if (get('#advance').getBoundingClientRect().bottom > innerHeight - 64)
            throw Error('Next obscured ' + q.id);
          if (advance) get('#advance').click();
          return q.id;
        };
      });
    await install();
    console.log('Checking every lesson and question');
    console.log(
      await p.evaluate(async () => {
        let count = 0,
          used = new Set();
        for (const l of ls) {
          await go('lesson/' + l.id);
          if (qa('.point').length !== l.points.length || !get('.sources')) throw Error(l.id);
          if (!get('.worked') || !get('.solution-steps')) throw Error('missing walkthrough ' + l.id);
          const visual = get('.worked-visual svg');
          if (!visual || visual.checkVisibility()) throw Error('visible answer ' + l.id);
          get('.worked').open = true;
          if (visual.checkVisibility()) throw Error('visible before solution ' + l.id);
          get('.solution-steps').open = true;
          const v = visual.viewBox.baseVal;
          const box = visual.getBBox();
          if (
            !visual.checkVisibility() ||
            visual.getAttribute('aria-label') !== l.walkthrough.visual.alt ||
            visual.getBoundingClientRect().width < 220 ||
            box.x < 0 ||
            box.y < 0 ||
            box.x + box.width > v.width ||
            box.y + box.height > v.height
          )
            throw Error('misplaced figure ' + l.id);
          if (
            !get('.worked-response').innerText.includes(l.walkthrough.answer) ||
            !get('.worked-links a').hash.endsWith('/point-' + (l.walkthrough.point - 1))
          )
            throw Error('bad walkthrough ' + l.id);
          if (
            qa('.guide-start a[href*="/point-"]').length !== l.guide.filter((g) => g.level === 3).length
          )
            throw Error('guide list ' + l.id);
          for (const [i, section] of qa('.point').entries()) {
            if (
              !section.querySelector('.study-rank') ||
              !section.querySelector('.topic-drill') ||
              !section.querySelector('.explain-case p')?.textContent.includes(l.examples[i][1]) ||
              section.querySelectorAll('.guide-refs li').length !== l.guide[i].refs.length
            )
              throw Error('incomplete point ' + l.id + ' ' + i);
          }
          qa('.guide-refs, .explain-case, .guide-start details').forEach((el) => (el.open = true));
          if (document.body.scrollWidth > innerWidth) throw Error('lesson overflow ' + l.id);
          await go('lesson/' + l.id + '/worked');
          if (
            !get('.worked[open]') ||
            get('.solution-steps[open]') ||
            get('.worked').getBoundingClientRect().top > innerHeight / 2
          )
            throw Error('guided example link ' + l.id);
          for (const [mode, bank] of [
            ['', l.quiz],
            ['apply~', l.more],
            ['challenge~', l.challenge],
            ['focus~', l.focus],
          ]) {
            if (!bank) continue;
            await go('quiz/' + mode + l.id);
            for (let j = 0; j < bank.length; j++) {
              const id = reply(true);
              if (used.has(id)) throw Error('repeat ' + id);
              used.add(id);
              count++;
            }
            if (!get('.result')) throw Error('no result ' + l.id);
          }
        }
        const st = JSON.parse(localStorage.getItem(k));
        if (st.done.length !== 15 || st.correct !== all.length || st.errors.length !== 0)
          throw Error('incorrect counts');
        return [count, st.done.length, st.correct, st.errors.length];
      }),
    );
    console.log(
      await p.evaluate(async () => {
        const model = Study.create(ls, Practice.normalize);
        await go('practice');
        const links = qa('.guide-quick a').map((a) => a.hash.split('#/bio7a/')[1]);
        if (links.length !== 4) throw Error('missing workbook drills');
        const sizes = { freq: 10, hard: 5, tips: 5, mistake: 14 };
        for (const link of [...links, 'quiz/mix~all~reading~5']) {
          await go(link);
          const [, , kind, , filter] = link.split('~');
          const n = filter ? sizes[filter] : 5;
          const seen = new Set();
          for (let i = 0; i < n; i++) {
            const q = model.byQuestion.get(current().id);
            if (kind !== 'all' && q.kind !== kind) throw Error('unexpected kind ' + q.id);
            if (seen.has(q.id) || !model.guideMatches(q.topic, filter)) throw Error(link + ' ' + q.id);
            seen.add(reply(true));
          }
          if (!get('.result')) throw Error('unexpected size ' + link);
        }
        return 'Workbook quick links and case study quiz OK';
      }),
    );
    await p.evaluate(() =>
      localStorage.setItem(
        k,
        JSON.stringify({
          done: ['scope'],
          errors: ['animal-cell-1'],
          fav: ['plant-cell-2'],
          correct: 5,
          answered: 6,
        }),
      ),
    );
    await p.reload();
    await install();
    console.log(
      await p.evaluate(async () => {
        await go('cards');
        if (
          qa('.flash').length !== ls.flatMap((l) => l.points).length ||
          !get('.star[data-id="plant-cell-2"][aria-pressed=true]')
        )
          throw Error('cards migration');
        for (const key of ['freq', 'hard', '1', '2', '3', 'mistake', 'all']) {
          const select = get('#guide-filter');
          select.value = key;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          if (!get('.flash')) throw Error('empty filter ' + key);
          const visible = qa('.flash details[data-concept]').map((el) => el.dataset.concept);
          for (const el of qa('.flash details')) el.open = true;
          if (document.body.scrollWidth > innerWidth) throw Error('expanded cards overflow ' + key);
          if (key === 'freq' && qa('.guide-freq').length !== visible.length)
            throw Error('mixed frequencies');
          if (key === 'mistake' && !visible.includes('vertebrate-9')) throw Error('bird guide missing');
        }
        await go('mistakes');
        if (qa('.mistake').length !== 1) throw Error('migration mistakes');
        await go('quiz/q-animal-cell-1');
        reply(true);
        let reading;
        for (const type of Object.keys(Practice.kinds)) {
          await go('quiz/mix~scope~' + type + '~all');
          if (type === 'reading') reading = current();
          reply(false);
        }
        await go('mistakes');
        const mistakes = new Set();
        let caseReview = false, reasons = 0, missing = false;
        for (;;) {
          if (qa('.mistake').length > 5) throw Error('oversized review page');
          for (const el of qa('.mistake')) {
            if (mistakes.has(el.dataset.question)) throw Error('repeated page');
            mistakes.add(el.dataset.question);
          }
          qa('.review > details > summary').forEach((s) => s.click());
          reasons += qa('.choice-review > .choice-reason').length;
          missing ||= !!get('.choice-missing');
          const record = get('.mistake[data-question="' + reading.id + '"]');
          if (record) caseReview = [reading.passage, ...reading.questions, ...reading.solutions].every((t) => record.innerText.includes(t));
          if (document.body.scrollWidth > innerWidth) throw Error('mistakes overflow');
          const next = get('.review-pages button:last-child:not(:disabled)');
          if (!next) break;
          next.click();
        }
        if (mistakes.size !== Object.keys(Practice.kinds).length) throw Error('mistakes missing');
        if (reasons < 2 || !missing) throw Error('missing previous selection review');
        if (!caseReview) throw Error('Incomplete case review');
        get('.review-pages button:first-child').click();
        if (!get('.review-pages button:last-child:not(:disabled)')) throw Error('previous review page');
        await go('quiz/errors');
        for (let i = 0; i < Object.keys(Practice.kinds).length; i++) reply(true);
        await go('mistakes');
        if (qa('.mistake').length) throw Error('mistakes remain');
        return 'All wrong answer paths, retries, old mistakes & favorites OK';
      }),
    );
    await p.evaluate(() => go('practice'));
    await p.selectOption('#quiz-guide', 'freq');
    assert.ok((await p.locator('#begin').getAttribute('href')).endsWith('~freq'));
    await p.selectOption('#range', 'conservation');
    assert.equal(await p.locator('#begin').getAttribute('href'), null);
    await p.selectOption('#range', 'all');
    await p.selectOption('#quiz-guide', 'mistake');
    assert.match(await p.locator('#pool-info').innerText(), /2 个考点，可练 14 题/);
    await p.selectOption('#quiz-guide', 'all');
    await p.selectOption('#range', 'ch0');
    await p.selectOption('#kind', 'fill');
    await p.selectOption('#amount', '5');
    await p.click('#begin');
    await p.waitForSelector('.quiz[data-kind="fill"]');
    const one = await p.evaluate(() => {
      const q = current().id;
      reply(true);
      return [q, current().id];
    });
    await p.reload();
    await install();
    await p.evaluate(() => go('practice'));
    await p.click('.continue');
    await p.waitForSelector('.quiz');
    assert.equal(await p.evaluate(() => current().id), one[1]);
    await p.evaluate(() => {
      for (let i = 0; i < 4; i++) reply(true);
    });
    assert.ok(await p.locator('.result').count());
    console.log('Builder, reload, resume and final result OK');
    await p.evaluate(() => {
      const old = Study.create(ls, Practice.normalize)
        .mixPool('all', 'all', 'mistake')
        .filter((q) => q.bank !== 'focus');
      if (old.length !== 9) throw Error('unexpected old workbook size');
      localStorage.setItem(
        k,
        JSON.stringify({
          pending: { id: 'mix~all~all~all~mistake', ids: old.map((q) => q.id), index: 5, score: 4 },
        }),
      );
    });
    await p.reload();
    await install();
    await p.evaluate(() => go('quiz/resume'));
    assert.match(await p.locator('.quiz-head').innerText(), /6 \/ 9/);
    await p.evaluate(async () => {
      for (let i = 0; i < 4; i++) reply(true);
      if (!get('.result') || !get('.score').innerText.includes('8')) throw Error('legacy result');
      await go('lesson/scope');
    });
    await p.click('.lesson-more > summary');
    await p.click('.lesson-more a[href$="focus~scope"]');
    await p.waitForSelector('.quiz');
    const nextId = await p.evaluate(() => {
      reply(true);
      return current().id;
    });
    await p.reload();
    await install();
    await p.evaluate(() => go('quiz/resume'));
    assert.equal(await p.evaluate(() => current().id), nextId);
    await p.evaluate(() => {
      for (let i = 1; i < 20; i++) reply(true);
      const st = JSON.parse(localStorage.getItem(k));
      if (!get('.result') || st.done.includes('scope') || st.sessions[0].type !== 'focus')
        throw Error('focus marked entire lesson');
    });
    console.log('Old nine-question workbook session and new focus sets resume safely');
    for (const width of [320, 390, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 800 });
      await p.evaluate(async () => {
        for (const page of [
          'home',
          'report',
          'atlas',
          'atlas/all',
          'atlas/missed',
          'mistakes',
          'mistakes/later',
          'practice',
          'cards',
          'lesson/scope',
          'quiz/mix~conservation~diagram~all',
          'quiz/mix~microbes-life~match~all',
        ]) {
          await go(page);
          if (document.body.scrollWidth > innerWidth) throw Error('wide ' + page + ' ' + innerWidth);
        }
      });
    }
    await p.evaluate(() => go('cards'));
    assert.equal(await p.locator('.card-chapter').count(), 6);
    assert.equal(await p.locator('.card-lesson').count(), 15);
    assert.equal(await p.locator('.card-outline[open]').count(), 0);
    await p.locator('.card-outline > summary').first().click();
    await p.click('[data-act="jumpLesson"][data-id="plant-cell"]');
    assert.ok(
      await p
        .locator('#cards-plant-cell')
        .evaluate((el) => document.activeElement === el && el.getBoundingClientRect().top < 40),
    );
    await p.setViewportSize({ width: 320, height: 680 });
    await p.click('#cards-plant-cell [data-act="jumpFilters"]');
    assert.ok(
      await p
        .locator('#chapter')
        .evaluate((el) => document.activeElement === el && el.getBoundingClientRect().top < 100),
    );
    await p.selectOption('#chapter', 'plant-cell');
    assert.equal(await p.locator('.card-lesson').count(), 1);
    assert.equal(await p.locator('.flash').count(), 14);
    await p.selectOption('#guide-filter', 'freq');
    assert.equal(await p.locator('.flash').count(), 6);
    assert.ok(await p.locator('.recall-entry a[href$="all~plant-cell~freq"]').isVisible());
    const row = p.locator('[data-concept="plant-cell-2"]');
    await row.locator(':scope > summary').click();
    await row.locator('.explain-case summary').click();
    await row.locator('.guide-refs summary').click();
    await row.locator('[data-act="note"]').click();
    await p.fill('#point-form textarea', '叶绿体和绿色叶肉细胞');
    await p.click('#point-form button');
    assert.equal(await row.locator('details[open]').count(), 2);
    await p.click('[data-act="openAll"]');
    assert.equal(await p.locator('[data-concept][open]').count(), 6);
    await p.click('[data-act="openAll"]');
    assert.equal(await p.locator('[data-concept][open]').count(), 0);
    await p.click('.card-outline > summary');
    await row.locator(':scope > summary').click();
    assert.equal(await row.locator('details[open]').count(), 2);
    await p.selectOption('#chapter', 'ch0');
    await p.selectOption('#guide-filter', 'all');
    assert.equal(await p.locator('.flash').count(), 42);
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    const atlasLinks = await p
      .locator('.flash-actions a[href*="/atlas-"]')
      .evaluateAll((links) => links.map((link) => link.hash.slice(8)));
    assert.equal(
      atlasLinks.length,
      await p.evaluate(() =>
        window.courses[0].chapters[0].lessons.reduce((n, l) => n + Object.keys(l.atlasParts).length, 0),
      ),
    );
    for (const link of new Set(atlasLinks)) {
      await p.evaluate((link) => go(link), link);
      const id = link.split('/atlas-')[1];
      assert.equal(await p.locator('[data-structure].selected').getAttribute('data-structure'), id);
      assert.equal(await p.locator('[data-label][aria-pressed=true]').getAttribute('data-label'), id);
    }
    for (const [lesson, total] of [
      ['plant-cell', 7],
      ['animal-cell', 4],
    ]) {
      await p.evaluate((lesson) => go('lesson/' + lesson + '/atlas-nucleus'), lesson);
      const before = await p.evaluate(() => localStorage.getItem(k));
      const names = await p
        .locator('.atlas-label')
        .evaluateAll((buttons) =>
          Object.fromEntries(buttons.map((b) => [b.textContent, b.dataset.label])),
        );
      assert.equal(Object.keys(names).length, total);
      await p.locator('[data-structure=mito] use').first().click();
      assert.equal(await p.locator('.atlas h4').textContent(), '线粒体');
      await p.click('[data-atlas=quiz]');
      const seen = new Set();
      let missed;
      for (let i = 0; i < total; i++) {
        assert.equal(await p.locator('.atlas-label.unseen').count(), total);
        const wanted = (await p.locator('.atlas h4').textContent()).replace('请找出', '');
        const id = names[wanted];
        assert.ok(id && !seen.has(id));
        seen.add(id);
        if (i === 0) {
          missed = wanted;
          const other = Object.values(names).find((name) => name !== id);
          await p.click(`[data-label="${other}"]`);
          assert.equal(await p.locator('.atlas-label.missed').count(), 1);
          assert.equal(await p.locator('.atlas-actions button').count(), 0);
        }
        await p.locator(`[data-label="${id}"]`).press('Enter');
        assert.equal(await p.locator('.atlas-label[aria-pressed=true]').textContent(), wanted);
        assert.equal(await p.locator('.atlas-label.unseen').count(), total - (i === 0 ? 2 : 1));
        await p.click('[data-step=next]');
      }
      assert.equal(await p.locator('.atlas h4').textContent(), `一次找对 ${total - 1} / ${total} 处`);
      await p.click('[data-step=missed]');
      assert.equal(await p.locator('.atlas h4').textContent(), '请找出' + missed);
      await p.click(`[data-label="${names[missed]}"]`);
      await p.click('[data-step=next]');
      assert.equal(await p.locator('.atlas h4').textContent(), '一次找对 1 / 1 处');
      assert.equal(await p.locator('[data-step=missed]').count(), 0);
      await p.click('[data-step=repeat]');
      assert.equal(await p.locator('.atlas-label.unseen').count(), total);
      await p.click('[data-atlas=explore]');
      assert.equal(await p.locator('.atlas-label.unseen').count(), 0);
      assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
      const { atlas: previous, ...beforeOther } = JSON.parse(before);
      const { atlas, ...afterOther } = await p.evaluate(() => JSON.parse(localStorage.getItem(k)));
      assert.deepEqual(afterOther, beforeOther);
      assert.equal(atlas[lesson].known.length, total);
      assert.deepEqual(atlas[lesson].missed, []);
      for (const id in previous) if (id !== lesson) assert.deepEqual(atlas[id], previous[id]);
    }
    console.log('Cell diagram labels, direct figure clicks, keyboard answers and missed-only replay OK');
    console.log(
      'Chapter index, lesson filters and expanded card examples survive note edits and bulk toggles',
    );
    await p.evaluate(() => go('home'));
    await p.keyboard.press('/');
    await p.fill('#query', '气囊与双重呼吸');
    await p.click('#results a');
    await p.waitForSelector('.point.highlight');
    for (const [text, count, open] of [
      ['例题精讲', 15, '#worked[open]'],
      ['再算一个面', 1, '.solution-steps[open]'],
      ['字却模糊', 1, '.point.highlight .explain-case[open]'],
      ['《５３》 高频', 59, '.point.highlight .guide-refs[open]'],
      ['必刷题易错', 2, '.point.highlight .guide-refs[open]'],
    ]) {
      await p.keyboard.press('/');
      await p.fill('#query', text);
      assert.equal(await p.locator('#results a').count(), count, text);
      await p.keyboard.press('Enter');
      await p.waitForSelector(open);
      assert.ok(await p.locator(open).first().isVisible());
    }
    await p.evaluate(() => {
      localStorage.removeItem(k);
      location.hash = '#/bio7a/home';
    });
    await p.reload();
    await install();
    await p.setViewportSize({ width: 360, height: 740 });
    await p.click('.day-line summary');
    await p.click('[data-act=plan]');
    await p.check('input[name=goal][value="5"]');
    await p.selectOption('select[name=scope]', 'seed');
    await p.click('#plan-form button');
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem(k)).goal), 5);
    await p.evaluate(async () => {
      await go('quiz/mix~scope~single~5');
      reply(true);
      await go('home');
    });
    const pending = await p.evaluate(() => JSON.parse(localStorage.getItem(k)).pending);
    assert.ok(pending);
    await p.click('.daily-tools .btn');
    await p.waitForSelector('.quiz');
    const missed = await p.evaluate(() => {
      if (current().l.id !== 'seed' || !get('.quiz-head').innerText.includes('1 / 4'))
        throw Error('daily scope or count');
      return reply(false, false);
    });
    await p.click('[data-act=reason]');
    await p.check('input[name=cause][value="概念混淆"]');
    const note = '复习笔记 <em>标签</em> & 再想一想';
    await p.fill('#mistake-form textarea', note);
    await p.click('#mistake-form button');
    await p.click('.topic-detail summary');
    await p.click('.topic-detail a[href*="/point-"]');
    await p.waitForSelector('.point.highlight');
    await p.evaluate(() => go('report'));
    assert.equal(await p.locator('.weak-item').count(), 1);
    await p.click('.weak-item .btn');
    await p.waitForSelector('.quiz');
    assert.equal(await p.evaluate(() => current().id), missed);
    await p.evaluate(() => go('mistakes'));
    await p.selectOption('#review-cause', '概念混淆');
    await p.click('.review summary');
    assert.ok((await p.locator('.saved-note').innerText()).includes(note));
    assert.equal(await p.locator('.saved-note em').count(), 0);
    await p.click('.review-filters .btn');
    await p.waitForSelector('.quiz');
    await p.evaluate(() => reply(true));
    await p.evaluate(() => go('mistakes/later'));
    assert.equal(await p.locator('.mistake').count(), 1);
    const st = await p.evaluate(() => JSON.parse(localStorage.getItem(k)));
    assert.deepEqual(st.pending, pending);
    assert.equal(st.log[missed].note, note);
    assert.equal(st.log[missed].cause, '概念混淆');
    assert.equal(st.log[missed].due, await p.evaluate(() => Study.offset(Study.day(), 1)));
    await p.evaluate(async () => {
      await go('quiz/mix~scope~judge~all');
      reply(true, false);
      get('[data-act=mark]').click();
      await go('mistakes/later');
      if (qa('.mistake').length !== 2) throw Error('manual flag');
      await go('lesson/seed/atlas-quiz');
      const first = get('.atlas h4').textContent.slice(3);
      const parts = ls.find((l) => l.id === 'seed').plate.parts;
      get('[data-label="' + parts.find((p) => p.name !== first).id + '"]').click();
      await go('mistakes/later');
    });
    await p.click('.user');
    await p.click('[data-act=backup]');
    const [file] = await Promise.all([p.waitForEvent('download'), p.click('#export-study')]);
    const bytes = await fs.readFile(await file.path());
    const imported = JSON.parse(bytes.toString());
    assert.equal(imported.state.atlas.seed.missed.length, 1);
    assert.deepEqual(imported.state, await p.evaluate(() => JSON.parse(localStorage.getItem(k))));
    const upload = async (buffer) =>
      p.setInputFiles('#study-file', { name: 'backup.json', mimeType: 'application/json', buffer });
    await upload(Buffer.from('invalid'));
    await p.waitForSelector('.backup-box [role=alert]:not(:empty)');
    await upload(Buffer.from(JSON.stringify({ ...imported, course: 'another' })));
    await p.waitForFunction(() => get('[role=alert]').textContent.includes('另一门'));
    await p.click('[data-act=close]');
    await p.evaluate(() => {
      localStorage.removeItem(k);
      location.hash = '#/bio7a/home';
    });
    await p.reload();
    await install();
    await p.click('.user');
    await p.click('[data-act=backup]');
    await upload(bytes);
    await p.click('#cancel-import');
    assert.equal(await p.evaluate(() => localStorage.getItem(k)), null);
    await upload(bytes);
    await p.click('#confirm-import');
    assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem(k))), imported.state);
    await p.evaluate(() => go('report'));
    await p.click('[data-act=backup]');
    await p.click('#undo-study');
    await p.click('#confirm-import');
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem(k)).answered), 0);
    console.log('Daily plan, targeted review, notes, flags, export/import, invalid file and undo OK');
    await p.evaluate(() => go('home'));
    await p.click('.deck-entry');
    await p.waitForSelector('.recall-prompt');
    await p.keyboard.press('Space');
    await p.waitForSelector('.recall-answer');
    await p.click('[data-act=note]');
    await p.fill('#point-form textarea', note);
    await p.click('#point-form button');
    assert.ok((await p.locator('.point-note').innerText()).includes(note));
    await p.click('.recall-meta .star');
    await p.click('.rating.again');
    await p.evaluate(() => {
      for (let i = 0; i < 4; i++) {
        get('[data-act=reveal]').click();
        get('.rating.good').click();
      }
      if (!get('.deck-complete') || !get('[data-act=repeatCards]')) throw Error('missing deck result');
      get('[data-act=repeatCards]').click();
      get('[data-act=reveal]').click();
      get('.rating.hard').click();
      const s = JSON.parse(localStorage.getItem(k));
      if (s.days[Study.day()].cards !== 5 || s.answered !== 0 || s.fav.length !== 1)
        throw Error('card stats');
    });
    await p.evaluate(() => go('cards'));
    await p.click('[data-act=cardFilter][data-id=weak]');
    assert.equal(await p.locator('.flash').count(), 1);
    await p.click('[data-act=cardFilter][data-id=notes]');
    await p.click('.flash summary');
    assert.ok((await p.locator('.flash .point-note').textContent()).includes(note));
    await p.click('.flash-actions a:last-child');
    await p.waitForSelector('.point.highlight');
    assert.equal(await p.locator('.point.highlight .point-note').count(), 1);
    await p.click('.point.highlight .note-trigger');
    await p.fill('#point-form textarea', '');
    await p.click('#point-form button');
    assert.equal(await p.locator('.point-note').count(), 0);
    await p.evaluate(() => go('report'));
    assert.equal(await p.locator('.memory-report').count(), 1);
    await p.setViewportSize({ width: 320, height: 640 });
    await p.evaluate(async () => {
      for (const point of ls.flatMap((l) => l.points.map((_, i) => l.id + '-' + i))) {
        await go('recall/one~' + point);
        if (get('.recall-answer') || !get('[data-act=reveal]'))
          throw Error('card shows answer before reveal ' + point);
        get('[data-act=reveal]').click();
        if (!get('.recall-answer') || document.body.scrollWidth > innerWidth)
          throw Error('card answer or overflow ' + point);
      }
    });
    console.log(
      'All recall prompts, keyboard, notes, favorite, self-rating, mistaken cards and same-day repetition OK',
    );
    const round = await p.evaluate(async () => {
      await go('quiz/mix~scope~single~5');
      reply(false);
      reply(true);
      reply(true);
      await go('practice');
      await go('quiz/resume');
      reply(false);
      reply(true, false);
      get('[data-act=mark]').click();
      get('#advance').click();
      return JSON.parse(localStorage.getItem(k)).sessions[0];
    });
    assert.equal(round.score, 3);
    assert.equal(round.missed.length, 2);
    assert.equal(round.unsure.length, 1);
    assert.ok(await p.locator('.result .recap-point').count());
    assert.equal(await p.evaluate(() => document.body.scrollWidth > innerWidth), false);
    if (process.env.QINGYA_SCREENSHOTS) await p.screenshot({ path: 'tmp/recap.png', fullPage: true });
    await p.click('.result a[href*="transfer~"]');
    await p.waitForSelector('.quiz');
    const different = await p.evaluate(() => {
      const ids = [];
      while (get('.quiz')) ids.push(reply(true));
      return ids;
    });
    assert.ok(different.length >= 1 && different.every((id) => !round.ids.includes(id)));
    await p.evaluate(() => go('report'));
    await p.reload();
    await install();
    await p.click('.session-row:nth-of-type(2) summary');
    assert.equal(await p.locator('.session-row[open] .recap-actions a[href*="retry~"]').count(), 1);
    if (process.env.QINGYA_SCREENSHOTS) await p.screenshot({ path: 'tmp/progress.png', fullPage: true });
    await p.click('.session-row[open] a[href*="retry~"]');
    await p.waitForSelector('.quiz');
    const retried = await p.evaluate(() => [reply(true), reply(true)]);
    assert.deepEqual(retried, round.missed);
    await p.evaluate(() => go('report'));
    assert.equal(await p.locator('.session-row:nth-of-type(3) a[href*="retry~"]').count(), 0);
    console.log(
      'Round recap retains pre-resume mistakes and marks, offers different questions, and retires corrected retries',
    );
    assert.deepEqual(errors, []);
    console.log('5 screen sizes + search on supplements OK, no browser errors');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
