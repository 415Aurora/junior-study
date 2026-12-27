// 直接运行 node check.cjs，可在发布前检查课程数据和静态资源。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, 'docs');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const exists = (file) => assert.ok(fs.existsSync(path.join(root, file)), '找不到 ' + file);
global.window = {};
for (const [, file] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  exists(file);
  if (file.startsWith('courses/') && file.endsWith('.js')) require(path.join(root, file));
}
const registered = new Set();
for (const c of window.courses) {
  assert.match(c.id, /^[a-z0-9-]+$/);
  assert.ok(!registered.has(c.id), '课程编号重复');
  registered.add(c.id);
  exists(c.cover);
  if (c.illustrations) exists(c.illustrations);
  const names = new Set(),
    questions = new Set();
  let points = 0;
  for (const ch of c.chapters) {
    assert.ok(ch.lessons.length && ch.name);
    if (ch.image) exists(ch.image);
    for (const l of ch.lessons) {
      assert.match(l.id, /^[a-z0-9-]+$/);
      assert.doesNotMatch(l.id, /^(?:q-|ch\d+$|errors$|random$)/);
      assert.ok(!names.has(l.id), '课节编号重复 ' + l.id);
      names.add(l.id);
      assert.ok(l.page > 0 && l.lead && l.name && l.tip && l.think.length === 2, l.id);
      assert.ok(l.quiz.length && l.points.length);
      for (const pair of l.points) {
        assert.ok(pair.length === 2 && pair.every(Boolean), l.id);
        points++;
      }
      for (const [question, options, why] of l.quiz) {
        const choices = options.split('|');
        assert.ok(question && !questions.has(question) && why, question);
        assert.ok(
          choices.length === 4 && new Set(choices).size === 4 && choices.every(Boolean),
          question,
        );
        questions.add(question);
      }
    }
  }
  console.log(
    c.subject,
    c.grade,
    c.chapters.length + ' 章',
    names.size + ' 节',
    points + ' 个知识点',
    questions.size + ' 道题',
  );
}
assert.ok(registered.size);
for (const file of fs.readdirSync(root, { recursive: true })) {
  assert.doesNotMatch(file, /\.(?:pdf|docx?|pptx?|zip|rar|7z)$/i);
}
