'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../docs');
global.window = { Study: require('../docs/study.js') };
require('../docs/practice.js');
require('../docs/subjects.js');
for (const [, file] of fs
  .readFileSync(path.join(root, 'index.html'), 'utf8')
  .matchAll(/src="([^"]+\.js)"/g)) {
  if (file.startsWith('courses/') || file.endsWith('-lab.js')) require(path.join(root, file));
}
function setup(blocked = false) {
  const values = new Map();
  const check = () => {
    if (blocked) throw Error('Storage blocked for this test');
  };
  global.localStorage = {
    getItem(k) {
      check();
      return values.get(k) ?? null;
    },
    setItem(k, v) {
      check();
      values.set(k, v);
    },
  };
  const warnings = [];
  const shelf = window.subjectShelf({ storageWarning: () => warnings.push('storage') });
  return { shelf, warnings, values };
}
test('The first visit opens biology. A deep link wins over the saved course.', () => {
  const { shelf, values } = setup();
  assert.equal(shelf.lookup().id, 'bio7a');
  shelf.activate(shelf.lookup('zh7a'));
  assert.equal(shelf.lookup().id, 'zh7a');
  assert.equal(shelf.lookup('geo7a').id, 'geo7a');
  assert.equal(shelf.lookup('unknown').id, 'bio7a');
  assert.equal(values.size, 1);
  assert.equal(shelf.get(shelf.lookup('english')).lessons.length, 12);
  assert.equal(shelf.lookup().id, 'zh7a', 'looking up another subject must not activate it');
});
test('Partial or invalid lab imports cannot add an unknown lesson or complete a course', () => {
  const { shelf } = setup();
  for (const c of shelf.courses) {
    const { model, lessons } = shelf.get(c);
    const first = lessons[0].id;
    const old = model.restore({ done: [first], answered: 22, correct: 14 });
    assert.deepEqual(old.labs, []);
    assert.equal(old.lastLab, null);
    const restored = model.restore({
      ...old,
      labs: [null, first, 'bad', first, {}, '__proto__'],
      lastLab: 'constructor',
    });
    assert.deepEqual(restored.labs, c.id === 'bio7a' ? [] : [first]);
    assert.equal(restored.lastLab, null);
    assert.deepEqual(restored.done, [first]);
    assert.equal(restored.answered, 22);
    assert.equal(restored.correct, 14);
  }
});
test('Subjects retain separate notes and progress when localStorage cannot be written', () => {
  const { shelf, warnings } = setup(true);
  const first = shelf.lookup();
  const a = shelf.activate(first);
  a.state.done.push(a.lessons[0].id);
  a.state.notes[a.model.concepts[0].id] = '本页笔记';
  assert.equal(shelf.save(a.key, a.state), false);
  const b = shelf.activate(shelf.lookup('geo7a'));
  assert.deepEqual(b.state.done, []);
  assert.deepEqual(b.state.notes, {});
  b.state.labs.push('maps');
  shelf.save(b.key, b.state);
  const again = shelf.activate(first);
  assert.deepEqual(again.state.done, a.state.done);
  assert.deepEqual(again.state.notes, a.state.notes);
  assert.deepEqual(again.state.labs, []);
  assert.ok(warnings.length);
});
test('A corrupt subject entry does not clear the record of another course', () => {
  const { shelf, values } = setup();
  const english = shelf.lookup('english');
  const a = shelf.activate(english);
  a.state.labs = ['hello', 'travel'];
  a.state.lastLab = 'directions';
  assert.equal(shelf.save(a.key, a.state), true);
  const other = shelf.lookup('zh7a');
  const bad = shelf.get(other).key;
  values.set(bad, 'invalid');
  assert.deepEqual(shelf.activate(other).state.labs, []);
  assert.equal(values.get(bad), 'invalid');
  const saved = shelf.activate(english).state;
  assert.deepEqual(saved.labs, a.state.labs);
  assert.equal(saved.lastLab, 'directions');
});
