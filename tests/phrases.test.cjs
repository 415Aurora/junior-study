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
