// Run with Playwright and Edge, like tests/browser.cjs.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const base = process.argv[2] || pathToFileURL(path.resolve(__dirname, '../docs/index.html')).href;

(async () => {
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true });
  try {
    const p = await browser.newPage({ viewport: { width: 320, height: 720 } });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(base);
    await p.locator('.edition').click();
    await p.locator('.subjects a[href="#/english/home"]').click();
    await p.waitForSelector('[data-course="english"] a.chapter');
    const ids = await p.evaluate(() => {
      const course = window.courses.find(c => c.id === 'english');
      const lessons = course.chapters.flatMap(c => c.lessons);
      const engine = window.Study.create(lessons, window.Practice.normalize);
      if (engine.questions.some(q => !q.topic)) throw Error('Question missing topic');
      if (engine.concepts.some(c => new Set(engine.questions.filter(q => q.topic === c).map(q => q.bank)).size < 2))
        throw Error('Insufficient practice');
      const accepts = (key, value) => window.Practice.grade({ l: lessons[0], kind: 'fill', answer: [[key]] }, [value]);
      if (!accepts('I’m', " i'm ") || !accepts('I am', ' I   AM. ') || accepts('I am','iam') ||
          accepts('we’re','were') || accepts('he','h e')) throw Error('English word boundaries');
      return lessons.map(l => l.id);
    });
    assert.equal(ids.length, 12);
    assert.equal(await p.locator('.en-scenes').count(), 0);
    await p.locator('.en-directory a[href$="/dialogue"]').click();
    await p.waitForSelector('.en-scenes');
    assert.equal(await p.locator('a.chapter').count(), 0);
    assert.equal(await p.locator('.en-scenes a').count(), ids.length);
    await p.locator('.en-index .link').click();
    await p.waitForSelector('article#write .answer');
    assert.equal(await p.locator('main article').count(), ids.length);
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    await p.locator('nav a').click();
    await p.waitForSelector('[data-course="english"] a.chapter');
    for (const id of ids) {
      await p.goto(base + '#/english/lesson/' + id);
      await p.waitForSelector('.lesson-link[aria-current][href="#/english/lesson/' + id + '"]', { state: 'attached' });
      await p.evaluate(id => {
        const one = s => document.querySelector(s);
        const many = s => [...document.querySelectorAll(s)];
        const scene = window.englishScenes[id];
        const click = s => one(s).click();
        if (one('.lesson-heading').innerText.includes('教材')) throw Error('Phantom textbook page');
        if (many('.point').length !== 6 || many('.lesson-refs a').length < 2) throw Error('Lesson sections');
        if (one('.en-guide').open || many('.meaning:not([hidden])').length !== 1) throw Error('Initial lesson');
        click('[data-act="hideMeanings"]');
        if (many('.meaning[hidden]').length) throw Error('Show all meanings');
        click('[data-act="hideMeanings"]');
        if (many('.meaning[hidden]').length !== 6) throw Error('Hide all meanings');
        click('.point-name');
        if (one('#meaning-0').hidden) throw Error('Reveal a meaning');
        for (const t of scene.turns) {
          click('.en-reveal');
          if (!one('.en-line').innerText.includes(t.meaning)) throw Error('Translation');
          for (const i of [1, 2]) {
            click('[data-pick="' + i + '"]');
            if (!one('.en-hint').innerText.includes(t.others[i-1][1])) throw Error('Missing feedback');
          }
          click('[data-pick="0"]');
          if (!one('.en-success').innerText.includes(t.note)) throw Error('No reply');
          click('.en-next');
        }
        click('.en-hide');
        if (many('.en-you p[hidden]').length !== 2) throw Error('Cover replies');
        click('.en-you .en-reveal');
        if (many('.en-you p[hidden]').length !== 1) throw Error('Reveal one reply');
        click('.en-again');
        if (one('.en-line p').textContent !== scene.turns[0].line) throw Error('Replay');
        many('.lesson details').forEach(d => d.open = true);
        if (document.body.scrollWidth > innerWidth) throw Error('Overflow ' + id);
      }, id);
    }
    await p.goto(base + '#/english/lesson/hello/point-3');
    await p.waitForSelector('#meaning-3:not([hidden])');
    assert.equal(await p.locator('.meaning:visible').count(), 1);
    await p.goto(base + '#/english/lesson/hello/worked');
    await p.waitForSelector('.en-guide[open] #worked[open]');
    await p.goto(base + '#/english/practice');
    await p.waitForSelector('.en-chapter');
    assert.equal(await p.locator('.en-chapter').count(), 6);
    assert.equal(await p.locator('.practice-line:visible').count(), 0);
    await p.locator('.en-chapter summary').first().click();
    assert.equal(await p.locator('.practice-line:visible').count(), 2);
    assert.equal(await p.locator('.en-chapter[open] > .link').getAttribute('href'), '#/english/quiz/ch0');
    await p.locator('.en-chapter summary').last().click();
    assert.equal(await p.locator('.en-chapter[open]').count(), 1);
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    await p.goto(base + '#/english/cards');
    await p.waitForSelector('.en-chapter[data-chapter]');
    assert.equal(await p.locator('.en-chapter[open]').count(), 0);
    await p.locator('.en-chapter > summary').first().click();
    assert.equal(await p.locator('[data-concept]:visible').count(), 12);
    await p.locator('.en-chapter[open] .star').first().click();
    await p.locator('[data-concept="hello-0"] > summary').click();
    await p.locator('[data-concept="hello-0"] [data-act=note]').click();
    await p.locator('#point-form textarea').fill('先跟读，再打招呼。');
    await p.locator('#point-form button').click();
    await p.waitForSelector('.en-chapter[open] [data-concept="hello-0"][open] .point-note');
    assert.equal(await p.locator('.en-chapter[open]').count(), 1);
    await p.locator('[data-act=openAll]').click();
    assert.equal(await p.locator('[data-concept][open]:visible').count(), 72);
    await p.locator('[data-act=openAll]').click();
    assert.equal(await p.locator('.en-chapter[open]').count(), 0);
    await p.locator('#chapter').selectOption('hello');
    assert.equal(await p.locator('[data-concept]:visible').count(), 6);
    await p.locator('button.search').click();
    await p.locator('#query').fill("I'd like two slices");
    await p.locator('#results a[href="#/english/lesson/cafe/dialogue"]').click();
    await p.waitForSelector('#dialogue .en-head');
    // Exercise the actual local pack, even on hosts with English installed.
    if (base.startsWith('file:')) await p.context().setOffline(true);
    await p.evaluate(() => {
      window.calls = [];
      window.voices = [{ lang: 'zh-CN' }];
      Object.defineProperty(window, 'speechSynthesis', { value: {
        getVoices: () => voices,
        speak: v => calls.push([v.text, v.rate, v.lang]),
        cancel: () => calls.push('stop'),
      } });
      window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      if (document.querySelector('script[src$="/flite.js"]')) throw Error('Voice pack loaded before playback');
      window.played = [];
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        const samples = this.buffer.getChannelData(0);
        if (!samples.some(v => Math.abs(v) > 0.02)) throw Error('Silent audio');
        played.push({ duration: this.buffer.duration, source: this });
        return start.apply(this, args);
      };
    });
    await p.locator('.en-play').click();
    await p.waitForFunction(() => played.length === 1);
    await p.waitForSelector('.en-play.speaking', { state: 'detached' });
    assert.equal(await p.locator('.en-audio').innerText(), '');
    await p.locator('.en-speed').click();
    await p.locator('.en-play').click();
    await p.waitForFunction(() => played.length === 2);
    assert.ok(await p.evaluate(() => played[1].duration > played[0].duration * 1.15));
    await p.locator('.en-play').click();
    assert.equal(await p.locator('.en-play').getAttribute('aria-pressed'), 'false');
    await p.evaluate(async () => {
      for (const scene of Object.values(englishScenes)) {
        for (const t of scene.turns) {
          for (const [i, text] of [t.line, t.reply].entries()) {
            const controller = new AbortController();
            const count = played.length;
            const playing = EnglishVoice.play(text, i, false, controller.signal);
            const timer = setInterval(() => {
              if (played.length > count) controller.abort();
            }, 15);
            try { await playing; } finally { clearInterval(timer); }
            if (played.length !== count + 1 || played[count].duration < 0.5) throw Error('Bad clip ' + text);
          }
        }
      }
      if (document.querySelectorAll('script[src$="/flite.js"]').length !== 1) throw Error('Voice pack not reused');
      voices.push({ lang: 'en-GB', localService: true });
    });
    await p.locator('.en-play').click();
    await p.goto(base + '#/english/quiz/topic~hello-0');
    await p.waitForSelector('.options.single');
    assert.deepEqual(await p.evaluate(() => window.calls), [['Morning! What can I get you?', 0.72, 'en-GB'], 'stop']);
    const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('qingya.study.v1.english')));
    await p.locator('.options button').filter({ hasText: 'I’m fine.' }).click();
    await p.waitForSelector('.explain.incorrect');
    assert.equal((await state()).errors.length, 1);
    await p.goto(base + '#/english/quiz/errors');
    await p.locator('.options button').filter({ hasText: 'I’m Rui.' }).click();
    await p.waitForSelector('.explain.correct');
    assert.equal((await state()).errors.length, 0);
    await p.goto(base + '#/english/recall/one~hello-0');
    await p.locator('[data-act="reveal"]').click();
    await p.locator('[data-act="rate"][data-id="good"]').click();
    assert.equal((await state()).recall['hello-0'].grade, 'good');
    await p.reload();
    assert.equal((await state()).answered, 2);
    await p.goto(base + '#/bio7a/home');
    await p.waitForSelector('[data-course="bio7a"] .hero');
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('qingya.study.v1.bio7a'))?.answered || 0), 0);
    assert.deepEqual(errors, []);
    console.log('English lessons, dialogue, search, speech control, review and storage OK');
  } finally {
    await browser.close();
  }
})();
