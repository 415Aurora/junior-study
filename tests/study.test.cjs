'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const study = require('../docs/study.js');
global.window = {};
require('../docs/practice.js');
const html = fs.readFileSync(require.resolve('../docs/index.html'), 'utf8');
for (const [, file] of html.matchAll(/src="(courses\/[^"]+\.js)"/g)) require('../docs/' + file);
const lessons = window.courses[0].chapters.flatMap((c, i) => c.lessons.map((l, j) => ({ ...l, i, j })));
const model = study.create(lessons, window.Practice.normalize);
const [q, q2] = model.questions;
const d = '2026-12-30';
const at = (n) => study.offset(d, n);
const answer = (s, right, n = 0, item = q) => model.record(s, item, right, '当时的回答', at(n));
test('each alternative is matched by wording even after options are shuffled or saved with punctuation', () => {
  let explanations = 0;
  const { prepare, rationale, solution } = window.Practice;
  const rotate = (a) => a.slice(1).concat(a[0]).reverse();
  for (const item of model.questions.filter((q) => ['multi', 'single'].includes(q.kind))) {
    const question = prepare(item, rotate);
    const wrong = item.wrong || item.options.slice(1);
    const correct = solution(item);
    const notes = item.l.optionReasons[item.id];
    explanations += wrong.length;
    const n = question.choices.length;
    for (let mask = 1; mask < 1 << n; mask++) {
      const values = question.choices.filter((_, i) => mask & (1 << i));
      if (item.kind === 'single' && values.length > 1) continue;
      const immediate = rationale({ ...question, values });
      assert.equal(immediate, rationale(item, values.join('、')), item.id + ' ' + values.join('、'));
      const shown = immediate.split('<details class="choice-more"')[0];
      for (const opt of wrong) assert.equal(shown.includes(notes[opt]), values.includes(opt), item.id);
      assert.equal(
        shown.includes('class="choice-missing"'),
        item.kind === 'multi' && correct.some((s) => !values.includes(s)),
        item.id,
      );
    }
    assert.ok(!rationale(item, '<img src=x>').includes('<img src=x>'));
  }
  assert.equal(explanations, 406);
});
test('numeric answers respect field units, Chinese notation and dimension changes', () => {
  const grade = (id, values) => window.Practice.grade(model.byQuestion.get(id), values);
  for (const pair of [
    ['200 μm', '0.2毫米'],
    ['０．２ｍｍ', '两百微米'],
    ['0.02厘米', '200000纳米'],
    ['零点二', '二百'],
  ])
    assert.ok(grade('scope-challenge-15', pair), JSON.stringify(pair));
  for (const pair of [
    ['200毫米', '0.2微米'],
    ['0.2', '200mg'],
    ['0,2', '200'],
    ['0.2', '2、00'],
    ['2e-1', '200'],
  ])
    assert.ok(!grade('scope-challenge-15', pair), JSON.stringify(pair));
  assert.ok(grade('conservation-challenge-10', ['百分之五十', '60％', '十个百分点']));
  assert.ok(!grade('conservation-challenge-10', ['50%', '60%', '10%']));
  assert.ok(grade('microbes-challenge-13', ['1.5 μm', '0.02mm']));
  assert.ok(grade('diversity-focus-3', ['0.27平方千米', '二年']));
  assert.ok(grade('diversity-focus-3', ['270000 m²', '2']));
  assert.ok(!grade('diversity-focus-3', ['27平方米', '2']));
  assert.ok(grade('single-challenge-4', ['六只']));
  assert.ok(!grade('single-challenge-4', ['六克']));
  assert.ok(grade('plant-cell-apply-14', ['八万微米', '两千倍']));
});
test('keep the two guidebooks separate from local study priorities in both notes and recall', () => {
  const stats = model.restore({});
  const point = model.byConcept.get('vertebrate-9');
  assert.equal(point.guide.level, 1);
  assert.ok(model.guideMatches(point, 'freq') && model.guideMatches(point, 'mistake'));
  assert.ok(point.guide.refs.some((r) => r.book === '必刷题' && r.page === 46 && r.mark === '易错警示'));
  assert.ok(point.example[1].includes('肺'));
  const image = model.byConcept.get('scope-2');
  assert.equal(image.guide.level, 3);
  assert.deepEqual(
    image.guide.refs.map((r) => r.page),
    ['C2', 'C5', 7],
  );
  for (const id of ['diversity', 'conservation']) {
    assert.equal(model.cardQueue(stats, 'all~' + id + '~freq', d).length, 0);
    assert.ok(model.cardQueue(stats, 'all~' + id + '~3', d).length);
  }
  for (const f of ['1', '2', '3', 'freq', 'key', 'hard', 'mistake', 'tips', 'book']) {
    const set = model.cardQueue(stats, 'all~all~' + f, d);
    assert.ok(set.length && set.every((p) => model.guideMatches(p, f)), f);
  }
  stats.fav.push('scope-0', point.id);
  assert.deepEqual(
    model.cardQueue(stats, 'fav~ch3~mistake', d).map((p) => p.id),
    [point.id],
  );
});
test('guidebook drills respect the grade, subject area, type and selected size across a reload', () => {
  const pool = model.mixPool('all', 'all', 'freq');
  assert.equal(pool.length, 357);
  assert.equal(model.mixPool('all', 'all', 'mistake').length, 14);
  assert.equal(model.mixPool('conservation', 'all', 'freq').length, 0);
  assert.ok(model.mixPool('conservation', 'all', '3').length > 0);
  const graph = model.mixPool('ch0', 'graph', 'freq');
  assert.ok(
    graph.length &&
      graph.every((q) => q.kind === 'graph' && q.l.i === 0 && model.guideMatches(q.topic, 'freq')),
  );
  const attempt = { [pool[0].id]: 2 };
  const subset = model.sample(pool, attempt, 10);
  assert.equal(new Set(subset.map((q) => q.topic.id)).size, 10);
  assert.ok(!subset.includes(pool[0]));
  const pending = { id: 'mix~all~all~10~freq', ids: subset.map((q) => q.id), index: 2, score: 1 };
  assert.deepEqual(model.restore({ pending }).pending, pending);
  pending.ids[0] = model.mixPool('conservation')[0].id;
  assert.equal(model.restore({ pending }).pending, null);
});
test('every quiz has an existing point in the same lesson', () => {
  assert.equal(model.concepts.length, 210);
  assert.equal(model.byQuestion.size, model.questions.length);
  assert.equal(model.byConcept.size, model.concepts.length);
  for (const item of model.questions) assert.equal(item.topic?.l.id, item.l.id, item.id);
});
test('keeps v1 attempts, stars, pending score and errors without manufacturing accuracy', () => {
  const pending = {
    id: 'scope',
    ids: model.questions.filter((x) => x.l.id === 'scope' && x.bank === 'lesson').map((x) => x.id),
    index: 2,
    score: 1,
  };
  const s = model.restore({
    done: ['bad', 'scope', 'scope'],
    errors: [q.id, 'bad'],
    fav: ['animal-cell-4'],
    answered: 6,
    correct: 4,
    attempts: { [q.id]: 2 },
    pending,
  });
  assert.deepEqual(s.log, {});
  assert.deepEqual(s.pending, pending);
  assert.equal(s.fav[0], 'animal-cell-4');
  assert.deepEqual(s.done, ['scope']);
  assert.equal(model.weak(s, d)[0].n, 0);
  assert.equal(model.daily(s, d)[0].id, q.id);
  answer(s, true);
  assert.equal(s.answered, 7);
  assert.equal(s.correct, 5);
  assert.equal(s.attempts[q.id], 3);
  assert.deepEqual(s.errors, []);
  assert.equal(s.log[q.id].due, at(1));
  assert.deepEqual(model.restore(JSON.parse(JSON.stringify(s))), s);
});
test('invalid local state is bounded and arbitrary keys, dates and pending IDs are ignored', () => {
  const s = model.restore({
    done: 3,
    log: { [q.id]: { n: 4, last: '2026-02-29' } },
    fav: null,
    errors: 42,
    goal: 9999,
    scope: 'constructor',
    correct: 123,
    answered: 1,
    attempts: { bad: 42, [q.id]: '1' },
    days: { '2026-13-05': { answers: 4 } },
    pending: { id: 'random', ids: [q.id, q.id], index: 1, score: 1 },
  });
  assert.equal(s.goal, 10);
  assert.equal(s.scope, 'auto');
  assert.equal(s.correct, 1);
  assert.deepEqual(s.attempts, {});
  assert.deepEqual(s.days, {});
  assert.deepEqual(s.log, {});
  assert.equal(s.pending, null);
  assert.doesNotThrow(() => model.restore(null));
});
test('review intervals use calendar days and require a fresh success at or after each due date', () => {
  const s = model.restore();
  answer(s, false);
  answer(s, false);
  assert.equal(s.errors.length, 1);
  assert.equal(model.reviews(s, d).open[0], q);
  answer(s, true);
  answer(s, true);
  const r = s.log[q.id];
  assert.equal(r.due, '2026-12-31');
  assert.equal(r.stage, 0);
  assert.equal(model.reviews(s, at(1)).due[0], q);
  answer(s, true, 1);
  answer(s, true, 2);
  assert.equal(r.due, '2027-01-03');
  assert.equal(r.stage, 1);
  answer(s, true, 6);
  assert.equal(r.due, at(13));
  assert.equal(r.stage, 2);
  answer(s, true, 13);
  assert.equal(r.due, '');
  assert.equal(model.reviews(s, at(14)).done[0], q);
  assert.equal(model.weak(s, at(14)).length, 0);
  answer(s, false, 15);
  assert.equal(r.stage, 0);
  assert.equal(model.reviews(s, at(15)).open.length, 1);
  assert.equal(study.week(s, at(15)).length, 7);
  assert.equal(study.offset('2024-02-28', 1), '2024-02-29');
});
test('an uncertain correct answer can be scheduled, a failed revisit restarts the cycle', () => {
  const s = model.restore();
  answer(s, true);
  model.mark(s, q.id, d);
  assert.deepEqual(s.errors, []);
  assert.deepEqual(model.reviews(s, d).later, [q]);
  assert.equal(model.daily(s, at(1))[0].id, q.id);
  answer(s, false, 1);
  assert.equal(s.log[q.id].marked, false);
  assert.equal(s.log[q.id].due, '');
  answer(s, true, 2);
  assert.equal(s.log[q.id].due, at(3));
});
test('daily group picks a new related question before repeating a same-day miss', () => {
  const s = model.restore({ goal: 5 });
  const ids = model.daily(s, d).map((x) => x.id);
  assert.deepEqual(
    ids,
    model.daily(s, d).map((x) => x.id),
  );
  assert.equal(new Set(ids).size, 5);
  assert.ok(model.daily(s, d).every((t) => t.l.id === 'scope'));
  answer(s, false);
  const next = model.daily(s, d);
  assert.equal(next.length, 4);
  assert.equal(next[0].topic.id, q.topic.id);
  assert.ok(next.every((t) => t.id !== q.id));
  assert.equal(model.daily(s, at(1))[0].id, q.id);
  for (let i = 0; i < 4; i++) answer(s, true, 0, q2);
  assert.deepEqual(model.daily(s, d), []);
  s.scope = 'ch3';
  assert.ok(model.daily(s, at(1)).every((t) => t.l.i === 3));
  s.scope = 'seed';
  assert.ok(model.daily(s, at(1)).every((t) => t.l.id === 'seed'));
  assert.equal(study.week(s, d)[6].answers, 5);
  assert.equal(study.week(s, d)[6].correct, 4);
});

test('all cards have a unique recall question and the daily deck honors study scope', () => {
  assert.equal(new Set(model.concepts.map((p) => p.ask).filter(Boolean)).size, model.concepts.length);
  const state = model.restore({ scope: 'taxonomy' });
  const cards = model.cardQueue(state, 'daily', d);
  assert.equal(cards.length, 5);
  assert.ok(cards.every((p) => p.l.id === 'taxonomy'));
  const first = cards[0];
  model.rateCard(state, first.id, 'again', d);
  assert.ok(model.cardFlags(state, d).difficult.has(first.id));
  assert.equal(model.cardQueue(state, 'daily', d).length, 4);
  assert.equal(model.cardQueue(state, 'weak', d)[0].id, first.id);
  model.rateCard(state, first.id, 'good', d);
  assert.equal(state.days[d].cards, 1);
  assert.equal(model.cardQueue(state, 'due', at(1))[0].id, first.id);
  for (const p of cards.slice(1)) model.rateCard(state, p.id, 'good', d);
  assert.equal(model.cardQueue(state, 'daily', d).length, 0);
  assert.equal(model.cardQueue(state, 'daily', at(1)).length, 5);
  assert.equal(state.days[d].answers, 0);
  assert.deepEqual(model.restore(JSON.parse(JSON.stringify(state))), state);
});
test('new, missed, favorite and annotated cards can be trained separately without inventing quiz attempts', () => {
  const s = model.restore(),
    p = model.concepts[4];
  s.fav.push(p.id);
  s.notes[p.id] = '提示';
  assert.equal(model.cardQueue(s, 'notes~ch0', d)[0].id, p.id);
  assert.equal(model.cardQueue(s, 'fav~ch1', d).length, 0);
  assert.equal(model.cardQueue(s, 'one~' + p.id, d)[0].id, p.id);
  model.rateCard(s, p.id, 'good', d);
  model.rateCard(s, p.id, 'good', at(1));
  assert.equal(s.recall[p.id].due, at(4));
  model.rateCard(s, p.id, 'good', at(2));
  assert.equal(s.recall[p.id].due, at(4));
  model.rateCard(s, p.id, 'good', at(4));
  assert.equal(s.recall[p.id].due, at(11));
  model.rateCard(s, p.id, 'good', at(11));
  assert.equal(s.recall[p.id].due, '');
  model.rateCard(s, p.id, 'hard', at(11));
  assert.equal(s.recall[p.id].due, at(12));
  assert.equal(s.answered, 0);
  assert.equal(model.cardQueue(s, 'due', at(12)).length, 1);
  answer(s, false, 12);
  assert.ok(model.cardFlags(s, at(12)).difficult.has(q.topic.id));
});

test('preserves full legacy lesson, chapter and type selections after extra exercises are added', () => {
  const list = model.questions.filter((q) => q.l.id === 'scope');
  const early = (q) => ['lesson', 'apply'].includes(q.bank);
  const first = (q) => q.bank === 'lesson';
  const beforeFocus = (q) => q.bank !== 'focus';
  for (const [id, pool] of [
    ['scope', list.filter(first)],
    ['apply~scope', list.filter((q) => q.bank === 'apply')],
    ['challenge~scope', list.filter((q) => q.bank === 'challenge')],
    ['focus~scope', list.filter((q) => q.bank === 'focus')],
    ['ch0', model.questions.filter((q) => q.l.i === 0 && early(q))],
    ['mix~scope~all~all', list.filter(early)],
    ['ch0', model.questions.filter((q) => q.l.i === 0 && first(q))],
    ['mix~scope~all~all', list.filter(first)],
    ['mix~scope~fill~all', list.filter((q) => first(q) && q.kind === 'fill')],
    ['ch0', model.questions.filter((q) => q.l.i === 0 && beforeFocus(q))],
    ['mix~scope~all~all', list.filter(beforeFocus)],
    ['mix~all~all~all~mistake', model.mixPool('all', 'all', 'mistake').filter(beforeFocus)],
    ['mix~all~all~all~freq', model.mixPool('all', 'all', 'freq').filter(beforeFocus)],
    ['mix~scope~fill~all', list.filter((q) => q.kind === 'fill')],
  ]) {
    const pending = { id, ids: pool.map((q) => q.id), index: 2, score: 1 };
    assert.deepEqual(model.restore({ pending }).pending, pending, id);
  }
  assert.equal(list.length, 80);
});

test('priority and referenced topics receive multiple independent ways to practise', () => {
  assert.equal(model.questions.length, 1100);
  const focus = model.questions.filter((q) => q.bank === 'focus');
  assert.equal(focus.length, 200);
  assert.ok(focus.every((q) => q.topic.guide.level === 3 || q.topic.guide.refs.length > 0));
  assert.equal(model.mixPool('all', 'all', '3').length, 500);
  let priorityCount = 0;
  for (const p of model.concepts) {
    const items = model.questions.filter((q) => q.topic === p);
    assert.ok(items.length >= 4 && new Set(items.map((q) => q.kind)).size >= 3, p.id);
    if (p.guide.level === 3 || p.guide.refs.length) {
      priorityCount++;
      assert.ok(items.length >= 6 && new Set(items.map((q) => q.kind)).size >= 4, p.id);
    }
    if (model.guideMatches(p, 'mistake')) assert.ok(items.length >= 7, p.id);
  }
  assert.equal(priorityCount, 123);
});
test('an incomplete or mixed bank cannot masquerade as an old full selection', () => {
  const ids = model
    .mixPool('all', 'all', 'mistake')
    .filter((q) => q.bank !== 'focus')
    .map((q) => q.id);
  assert.equal(ids.length, 9);
  const pending = { id: 'mix~all~all~all~mistake', ids, index: 1, score: 1 };
  assert.deepEqual(model.restore({ pending }).pending, pending);
  ids.pop();
  assert.equal(model.restore({ pending }).pending, null);
  ids.push(model.mixPool('all', 'all', 'mistake').find((q) => q.bank === 'focus').id);
  assert.equal(model.restore({ pending }).pending, null);
});

test('a finished session identifies missed and uncertain topics, provides distinct practice, and limits history', () => {
  const state = model.restore();
  const src = model.questions.find((x) => x.id === 'scope-0');
  const other = model.questions.find((x) => x.id === 'animal-cell-0');
  const first = { id: 'daily', items: [src, other], score: 1, missed: [src.id], unsure: [other.id] };
  const record = model.finish(state, first, d, 100);
  assert.equal(record.type, 'daily');
  assert.deepEqual(
    model.sessionTopics(record).map((t) => t.id),
    [src.topic.id, other.topic.id],
  );
  const items = model.transfer(state, record, d);
  assert.equal(items.length, 2);
  assert.ok(items.every((x) => !record.ids.includes(x.id)));
  assert.deepEqual(
    items.map((x) => x.topic.id),
    [src.topic.id, other.topic.id],
  );
  assert.ok(items.every((x) => x.kind !== 'single'));
  assert.deepEqual(model.restore(JSON.parse(JSON.stringify(state))), state);
  for (let n = 101; n < 122; n++) model.finish(state, first, d, n);
  assert.equal(state.sessions.length, study.keepSessions);
  assert.equal(state.sessions[0].stamp, 121);
  const altered = model.restore({
    ...state,
    sessions: [
      { ...record, type: '<b>test</b>' },
      { ...record, ids: ['bad'] },
      { ...record, stamp: '1' },
      record,
    ],
  });
  assert.deepEqual(altered.sessions, [record]);
});
test('reviewing difficult cards influences daily questions within the current preference', () => {
  const state = model.restore();
  const p = model.concepts.find((x) => x.l.id === 'taxonomy');
  model.rateCard(state, p.id, 'again', d);
  const first = model.daily(state, d)[0];
  assert.equal(first.topic.id, p.id);
  assert.equal(first.reason, '背卡巩固');
  state.scope = 'scope';
  assert.ok(model.daily(state, d).every((q) => q.l.id === 'scope'));
});
test('when every question for a topic was just attempted, transfer does not silently recycle one', () => {
  const state = model.restore();
  const items = model.questions.filter((x) => x.topic.id === 'scope-0');
  const record = model.finish(
    state,
    { id: 'topic~scope-0', items, score: 0, missed: items.map((x) => x.id) },
    d,
  );
  assert.deepEqual(model.transfer(state, record, d), []);
});

test('atlas progress is isolated by lesson and first picks can be repaired in a later round', () => {
  const state = model.restore(null);
  const original = structuredClone(state);
  const record = (id, part, correct) => model.identify(state, id, part, correct);
  record('plant-cell', 'nucleus', true);
  record('animal-cell', 'nucleus', false);
  record('plant-cell', 'nucleus', true);
  record('animal-cell', 'wall', true);
  record('unknown', 'nucleus', false);
  assert.equal(model.atlasStatus(state).known, 1);
  assert.equal(model.atlasStatus(state).missed, 1);
  record('animal-cell', 'nucleus', true);
  assert.equal(model.atlasStatus(state).missed, 0);
  for (const l of lessons) for (const part of l.plate.parts) record(l.id, part.id, true);
  const tally = model.atlasStatus(state);
  assert.equal(tally.passed, lessons.length);
  assert.equal(tally.known, tally.total);
  assert.equal(tally.total, 89);
  record('seed', 'coat', false);
  assert.equal(model.atlasStatus(state, [model.byLesson.get('seed')]).passed, 0);
  assert.deepEqual(model.restore(JSON.parse(JSON.stringify(state))), state);
  assert.deepEqual({ ...state, atlas: {} }, original);
});
test('restoring legacy or invalid atlas data discards only unknown, duplicated and conflicting labels', () => {
  const old = { done: ['seed'], notes: { 'seed-0': '桃核不等于种子' }, answered: 5, correct: 4 };
  assert.deepEqual(model.restore(old).atlas, {});
  const restored = model.restore({
    ...old,
    atlas: {
      'plant-cell': {
        known: ['nucleus', 'nucleus', 'wall', 'phantom'],
        missed: ['wall', 'wall', false, null],
      },
      'animal-cell': { known: ['wall'] },
      scope: { missed: 'eye' },
      other: { known: ['root'] },
      single: null,
    },
  });
  assert.deepEqual(restored.atlas, { 'plant-cell': { known: ['nucleus'], missed: ['wall'] } });
  for (const field of Object.keys(old)) assert.deepEqual(restored[field], old[field]);
});
