'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Study = require('../docs/study.js');
const root = path.resolve(__dirname, '../docs');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
global.window = {};
require('../docs/practice.js');
require('../docs/charts.js');
for (const [, file] of html.matchAll(/src="(courses\/chinese[^"]*\.js)"/g)) require(path.join(root, file));
const course = window.courses.find(c => c.id === 'zh7a');
const lessons = course.chapters.flatMap((ch, i) => ch.lessons.map((l, j) => ({ ...l, i, j })));
const P = window.Practice;
const model = Study.create(lessons, P.normalize);
const { concepts, questions } = model;
const ids = new Set(lessons.map(l => l.id));

test('七上语文按期末专题组织，原方法、题例和考点标记分开', () => {
  assert.equal(course.term, '2025 秋');
  assert.equal(course.sprint, true);
  assert.deepEqual(course.chapters.map(c => c.id), ['language','poetry','classics','books','modern','writing']);
  assert.ok(lessons.length >= 28 && concepts.length >= 120 && questions.length >= 340);
  assert.equal(ids.size, lessons.length);
  assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
  assert.equal(new Set(questions.map(q => q.text)).size, questions.length);
  for (const p of concepts) {
    const c = p.l.cards[p.i];
    assert.ok(c.name && c.method && c.frame && c.pitfall && c.ask && c.locate, p.id);
    assert.equal(p.ask, c.ask);
    assert.equal(p.desc, c.method);
    assert.ok(c.example.length === 2 && c.example.every(Boolean));
    assert.ok(Object.hasOwn(course.basis, c.basis), p.id);
    assert.ok(c.refs.length && c.refs.every(id => course.sources[id]), p.id);
    assert.equal(new Set(c.refs).size, c.refs.length, p.id);
    assert.ok(model.guideMatches(p, course.basis[c.basis][0]), p.id);
    const items = questions.filter(q => q.topic === p);
    assert.equal(items.length, c.drills.length);
    assert.ok(items.length >= 2, p.id);
  }
  assert.ok(concepts.filter(p => model.guideMatches(p, 'method')).length > concepts.length * 0.65);
});

test('试卷、原作者栏目、评分表与资料索引的链接均有落点', () => {
  const { sources, library, originals, rubrics, papers, brushPages } = course;
  assert.ok(library.length >= 78 && originals.length >= 54 && papers.length >= 17);
  assert.deepEqual(new Set(originals.map(item => item[4])), ids);
  const selfCheck = new Set(course.selfCheck);
  assert.equal(selfCheck.size, course.selfCheck.length);
  for (const code of selfCheck) {
    assert.ok(library.some(row => row.id === code && row.file?.endsWith('.html')), code);
  }
  for (const [id] of papers) if (sources[id].file.endsWith('.html')) assert.ok(selfCheck.has(id), id);
  assert.deepEqual(library.flatMap(e => e.ids).sort(), Object.keys(sources).sort());
  const unique = new Set();
  for (const entry of library) {
    const key = /^[bu]/.test(entry.id) ? entry.file : entry.url;
    assert.ok(!unique.has(key), key);
    unique.add(key);
    assert.ok(entry.notes.length && entry.notes.every(Boolean));
    for (const id of entry.ids) {
      const s = sources[id];
      assert.ok(s.title && s.note && s.scope && s.site, id);
      assert.equal(new URL(s.url).protocol, 'https:', id);
      assert.equal(s.url, entry.url);
      if (s.file) {
        assert.match(s.file, /^[^/\\:]+\/.+\.(html|pdf)$/);
        assert.doesNotMatch(s.file, /(?:^|\/)\.\.(?:$|\/)/);
      }
      for (const p of concepts.filter(p => p.l.cards[p.i].refs.includes(id))) {
        assert.ok(model.guideMatches(p, 'from-' + entry.id), `${entry.id}/${p.id}`);
      }
    }
  }
  for (const [source, name, locate, pos, lesson] of originals) {
    assert.ok(sources[source] && name && locate && ids.has(lesson), source);
    assert.ok(lessons.find(l => l.id === lesson).cards.some(c => c.refs.includes(source)), `${lesson} / ${source}`);
    assert.ok(Number.isSafeInteger(pos) && pos >= 1);
  }
  for (const [source, , , , lesson] of papers) {
    assert.ok(library.find(s => s.id === source));
    assert.ok(ids.has(lesson));
    assert.ok(model.mixPool('all', 'all', 'from-' + source).length > 0, source);
  }
  assert.deepEqual(brushPages.map(p => p[0]), ['D59','D60','D61','D62','D63','D64']);
  assert.ok(brushPages.every(p => ids.has(p[3])));
  assert.equal(rubrics.length, 10);
  assert.equal(new Set(rubrics.map(r => r[0]+r[1])).size, rubrics.length);
  for (const [volume, n, name, lesson, items, tip] of rubrics) {
    assert.ok(['A','B'].includes(volume) && n && name && ids.has(lesson) && tip);
    assert.ok(items.length >= 2 && items.every(([label, pts]) => label && pts > 0));
  }
  assert.equal(course.books.filter(b => b.url?.endsWith('.zip')).length, 2);
  for (const b of course.books.filter(b => b.url?.endsWith('.zip'))) {
    assert.match(decodeURIComponent(b.url), /2025秋初中.+语文七年级上册.+图书答案\.zip$/);
  }
});

test('逐题核对判分、材料、简答得分点、解析和语文配图', () => {
  for (const q of questions) {
    assert.ok(q.topic && q.why && q.text, q.id);
    if (q.src) assert.ok(course.sources[q.src] && q.locate, q.id);
    if (q.kind === 'short') assert.ok(q.criteria.length >= 2 && q.criteria.every(Boolean), q.id);
    const key = P.solution(q);
    assert.ok(P.grade(q, key), q.id);
    assert.ok(!P.grade(q, []));
    for (const i of key.keys()) {
      const wrong = key.slice();
      wrong[i] = '缺少关键依据';
      assert.ok(!P.grade(q, wrong), q.id + ' 第 ' + (i + 1) + ' 项');
    }
    if (q.answer) {
      for (const [i, group] of q.answer.entries()) {
        for (const value of group) assert.ok(P.grade(q, key.with(i, value)), q.id);
      }
      assert.equal(q.answer.length, q.text.split('□').length - 1, q.id);
    }
    const form = P.prepare(q, a => a.slice().reverse());
    const display = P.media(form);
    if (q.material) assert.ok(display.includes(q.material.split('\n')[0].slice(0, 8)), q.id);
    if (q.mediaImage) {
      assert.match(q.mediaImage, /^assets\/[a-z-]+\.svg$/);
      assert.match(display, /<img.*alt=/);
      assert.ok(fs.existsSync(path.join(root, q.mediaImage)));
    }
    if (q.kind === 'graph') assert.match(display, /<svg/);
    if (q.kind === 'data') assert.match(display, /<table/);
    assert.ok(P.render({ ...form, order: [] }, () => ''), q.id);
    const answered = { ...form, values: key, good: true, draft: '我的作答' };
    assert.ok(P.render(answered, () => ''), q.id);
    assert.ok(P.rationale(answered).includes(q.why), q.id);
    const notes = q.l.optionReasons[q.id];
    if (notes) {
      assert.deepEqual(Object.keys(notes).sort(), (q.wrong || q.options.slice(1)).slice().sort());
      for (const [opt, why] of Object.entries(notes)) {
        assert.ok(why && P.rationale({ ...form, values: [opt] }).includes(why), q.id);
      }
    }
  }
  assert.ok(questions.some(q => q.mediaImage));
  assert.ok(questions.some(q => q.material && q.material.includes('\n')));
  assert.match(P.media({material:'甲<乙\n丁&丙'}), /甲&lt;乙<br>丁&amp;丙/);
});

test('按教辅、原卷、资料方法抽题可恢复，筛选背卡保持范围', () => {
  for (const filter of ['method','case','fact','brush','score','from-b01','from-p01','from-r04']) {
    const pool = model.mixPool('all', 'all', filter);
    const list = model.sample(pool, {}, 10);
    assert.ok(list.length > 1 && list.every(q => model.guideMatches(q.topic, filter)));
    const pending = {id: `mix~all~all~10~${filter}`, ids:list.map(q=>q.id), index:1, score:0, missed:[list[0].id]};
    const restored = model.restore({pending});
    assert.deepEqual(restored.pending.ids, pending.ids);
    assert.equal(restored.pending.index, 1);
    assert.ok(model.cardQueue(restored, 'all~all~' + filter).every(p => model.guideMatches(p,filter)));
  }
  assert.equal(model.mixPool('all','all','bogus').length,0);
  assert.equal(model.mixPool('ch1','fill').length >= 10,true);
  assert.ok(model.mixPool('ch4','short').length >= 5);
  assert.ok(model.mixPool('ch5','short').length >= 5);
  assert.ok(model.mixPool('all','all','from-b01').length >= 10);
});
