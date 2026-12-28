const test = require('node:test');
const assert = require('node:assert/strict');
const Study = require('../docs/study.js');

const lesson = { id: 'hello', points: [], phrases: [{ id: 'hello-1' }, { id: 'hello-2' }] };
const model = Study.create([lesson], () => {});
const id = 'hello-1';

test('sentence reviews survive backup and progress by local calendar dates', () => {
  let s = model.restore({});
  const backUp = () => model.restore(JSON.parse(JSON.stringify(s)));
  const pass = date => model.ratePhrase(s, id, 'good', date);
  pass('2028-02-28');
  assert.equal(s.phrases[id].due, '2028-02-29');
  s = backUp();
  pass('2028-02-28');
  assert.equal(s.phrases[id].stage, 0);
  pass('2028-02-29');
  assert.equal(s.phrases[id].due, '2028-03-03');
  pass('2028-03-04');
  assert.equal(s.phrases[id].due, '2028-03-11');
  pass('2028-03-11');
  assert.equal(s.phrases[id].due, '');
  s = backUp();
  model.ratePhrase(s, id, 'again', '2028-03-12');
  assert.equal(s.phrases[id].stage, 0);
  pass('2028-03-12');
  assert.equal(s.phrases[id].due, '2028-03-13');
  assert.deepEqual(s.recall, {});
  assert.deepEqual(s.days, {});
  assert.equal(s.answered, 0);
});

test('sentence records reject unrelated IDs and invalid dates from a backup', () => {
  const valid = { grade: 'good', last: '2027-01-01', due: '2027-01-02', stage: 0 };
  const s = model.restore({ phrases: { [id]: valid, 'hello-2': { ...valid, last: '2027-02-30' }, other: valid } });
  model.ratePhrase(s, 'unknown', 'good');
  model.ratePhrase(s, id, 'unknown');
  assert.deepEqual(s.phrases, { [id]: valid });
  const other = Study.create([{ id: 'hello', points: [] }], () => {});
  assert.equal(other.restore(s).phrases, undefined);
});

global.window = {};
for (const file of ['phrases-start', 'phrases-city', 'phrases-stories', 'graded-start',
  'graded-city', 'graded-stories', 'phrase-classics', 'phrase-book']) {
  require('../docs/courses/' + file + '.js');
}
const book = window.EnglishPhraseBook;
const lessons = Object.keys(window.englishPhrases).map(id => ({ id, points: [], phrases: book.forLesson(id) }));
const graded = Study.create(lessons, () => {});
const all = book.path(lessons);
const today = '2028-03-01';
const clean = s => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

test('five levels each cover 12 scenes, with fresh sentences, practice and study targets', () => {
  assert.equal(lessons.length, 12);
  assert.equal(new Set(all.map(p => p.id)).size, 300);
  assert.equal(new Set(all.flatMap(p => [p.line, p.gap].map(s => clean(book.plain(s))))).size, 600);
  assert.equal(new Set(all.map(p => clean(book.blank(p.line)))).size, 300);
  for (const p of all) {
    assert.ok(book.vocabulary(p), p.id);
    assert.ok(book.blank(p.line).includes(' '), p.id);
    assert.ok(!(' ' + clean(p.cue) + ' ').includes(' ' + clean(book.blank(p.gap)) + ' '), p.id);
  }
  assert.deepEqual(book.levels.map(t => t.level), [1, 2, 3, 4, 5]);
  for (const filter of ['common', 'classic']) {
    let previous = 0;
    const items = book.path(lessons, filter);
    for (const { level } of book.levels) {
      const group = items.filter(p => p.level === level);
      for (const l of lessons)
        assert.equal(group.filter(p => p.topic === l.id).length, filter === 'common' ? 4 : 1);
      const words = group.reduce((n, p) => n + p.line.split(/\s+/).length, 0);
      assert.ok(words > previous, filter + ' ' + level);
      previous = words;
    }
  }
  assert.equal(all.filter(book.literary).length, 10);
  assert.equal(Object.keys(book.sources).length, 60);
  for (const [id, [title, url]] of Object.entries(book.sources)) {
    assert.ok(all.find(p => p.id === id)?.classic, id);
    assert.ok(title && url.startsWith('https://'), id);
  }
});

test('contrast links pair distinct sentences without leaving the selected expression type', () => {
  const used = new Set();
  for (const [a, b, note] of book.contrasts) {
    const left = all.find(p => p.id === a);
    const right = all.find(p => p.id === b);
    assert.ok(left && right && note, a + ' / ' + b);
    assert.equal(left.classic, right.classic);
    for (const key of [a, b]) {
      assert.ok(!used.has(key), key);
      used.add(key);
    }
  }
  assert.equal(used.size, 100);
});

test('all 48 pre-upgrade identifiers keep their text and review records', () => {
  const old = graded.restore({});
  for (const [topic, rows] of Object.entries(window.englishPhrases)) {
    rows.forEach((row, i) => {
      const id = topic + '-' + (i + 1);
      const p = all.find(p => p.id === id);
      assert.deepEqual([p.line, p.meaning, p.grammar, p.pattern, p.word, p.task, p.gap, p.cue, p.why], row);
      graded.ratePhrase(old, id, 'good', today);
    });
  }
  const restored = graded.restore(JSON.parse(JSON.stringify(old)));
  assert.equal(Object.keys(restored.phrases).length, 48);
  assert.deepEqual(restored.phrases, old.phrases);
  assert.equal(book.resume(all, restored, today).id, 'hello-l1-1');
  for (const phrasePath of [{ id: 'mystery', filter: 'all' }, { id: 'hello-1', filter: 'other' }, {}])
    assert.equal(graded.restore({ phrasePath }).phrasePath, undefined);
});

test('each study path advances in order and resumes the next unseen sentence', () => {
  for (const filter of Object.keys(book.filters)) {
    const items = book.path(lessons, filter);
    let state = graded.restore({});
    let p = book.resume(items, state, today);
    for (const expected of items) {
      assert.equal(p, expected);
      graded.ratePhrase(state, p.id, 'good', today);
      p = book.next(items, p, state, today);
      if (p && p.level !== expected.level) {
        state.phrasePath = { id: p.id, filter };
        state = graded.restore(JSON.parse(JSON.stringify(state)));
        assert.equal(state.phrasePath.filter, filter);
        assert.equal(book.resume(items, state, today), p);
      }
    }
    assert.equal(p, undefined);
  }
});

test('learning in a selected level finishes its skipped and due cards before moving on', () => {
  const items = book.path(lessons, 'classic');
  const current = items.filter(p => p.level === 3);
  const state = graded.restore({ phrasePath: { id: current[3].id, filter: 'classic' } });
  graded.ratePhrase(state, items[0].id, 'again', today);
  assert.equal(book.resume(items, state, today), current[3]);
  for (const p of current.slice(1)) graded.ratePhrase(state, p.id, 'good', today);
  assert.equal(book.next(items, current.at(-1), state, today), current[0]);
  graded.ratePhrase(state, current[1].id, 'again', today);
  assert.equal(book.next(items, current.at(-1), state, today), current[1]);
  assert.equal(book.resume(items, state, today), current[1]);
  graded.ratePhrase(state, current[1].id, 'good', today);
  graded.ratePhrase(state, current[0].id, 'good', today);
  assert.equal(book.next(items, current[0], state, today).level, 4);
});
