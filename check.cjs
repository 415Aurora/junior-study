// 直接运行 node check.cjs，可在发布前检查课程数据和静态资源。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, 'docs');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const exists = (file) => assert.ok(fs.existsSync(path.join(root, file)), '找不到 ' + file);
global.window = {};
require('./docs/practice.js');
require('./docs/figures.js');
require('./docs/challenge-figures.js');
const practice = window.Practice;
const counts = {};
for (const [, file] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  exists(file);
  if ((file.startsWith('courses/') && file.endsWith('.js')) || file.endsWith('-lab.js')) require(path.join(root, file));
}
// Each lab has a stable course + lesson address. Missing scripts must fail before publication.
for (const id of ['zh7a', 'english', 'geo7a']) {
  const course = window.courses.find(c => c.id === id);
  const labs = window.SubjectLabs?.[id];
  assert.ok(course && labs, id + ' 缺少课程或互动脚本');
  const ids = course.chapters.flatMap(c => c.lessons.map(l => l.id));
  assert.deepEqual(Object.keys(labs).sort(), ids.sort(), id + ' 互动与课节不一致');
  const names = new Set();
  for (const [key, lab] of Object.entries(labs)) {
    assert.ok(!/^(?:all|todo|weak|ch\d+)$/.test(key), '保留的路线名称 ' + key);
    assert.equal(typeof lab.mount, 'function', key + ' 无法启动互动');
    assert.ok(lab.title && lab.intro && !names.has(lab.title), key + ' 互动标题或提示缺失、重复');
    names.add(lab.title);
  }
  console.log(course.subject, names.size, '项互动任务');
}
const registered = new Set();
const svgIds = new Set();
function checkPlate(l) {
  const figure = l.plate;
  assert.ok(figure?.title && figure.caption && figure.svg, l.id + ' 图鉴缺失');
  assert.doesNotMatch(figure.svg, /undefined|NaN|<script|\son\w+\s*=|javascript:|href="(?!#)/i);
  assert.ok(figure.parts.length >= 3 && figure.parts.length <= 9, l.id + ' 标注数量');
  const ids = new Set(),
    used = new Set(),
    marks = new Set(),
    names = new Set();
  for (const [, id] of figure.svg.matchAll(/\bid="([^"]+)"/g)) {
    assert.ok(!svgIds.has(id), '图鉴重复 SVG 编号 ' + id);
    svgIds.add(id);
  }
  for (const part of figure.parts) {
    const { id, name, side, x, y, desc, detail, ask, hint, points } = part;
    const key = l.id + '/' + id;
    assert.match(id, /^[a-z]+$/, key);
    assert.ok(!ids.has(id) && !['clue', 'quiz', 'walk', 'missed', 'view', 'resume'].includes(id), key);
    ids.add(id);
    assert.ok(name && name.length <= 5 && !names.has(name) && desc && detail && ask && hint, key);
    names.add(name);
    assert.ok(!marks.has(ask) && !ask.includes(name), key + ' 题干重复或含答案');
    marks.add(ask);
    assert.ok(
      ['left', 'right'].includes(side) && x >= 100 && x <= 400 && y >= 30 && y <= 300,
      key + ' 引线越界',
    );
    assert.ok(
      figure.parts.every((p) => p === part || p.side !== side || Math.abs(p.y - y) >= 58),
      key + ' 标签重叠',
    );
    for (const i of points) {
      assert.ok(Number.isInteger(i) && l.points[i] && !used.has(i), key + ' 重复或未知考点 ' + i);
      used.add(i);
      assert.equal(l.atlasParts[i], id, key);
    }
  }
  const shapes = Array.from(figure.svg.matchAll(/data-structure="([^"]+)"/g), (m) => m[1]);
  assert.deepEqual(shapes.sort(), [...ids].sort(), l.id + ' 标注与图形不一致');
  if (figure.initial) assert.ok(ids.has(figure.initial), l.id);
  if (l.plate.walk) {
    assert.ok(figure.walk.title && figure.walk.steps.length >= 2, l.id);
    for (const { focus, headline, body, trace } of figure.walk.steps) {
      assert.ok(ids.has(focus) && headline && body, l.id + ' 分步讲解 ' + focus);
      if (trace) assert.match(trace, /^M[.0-9 A-Za-z,-]+$/);
    }
  }
}
for (const c of window.courses) {
  assert.match(c.id, /^[a-z0-9-]+$/);
  assert.ok(!registered.has(c.id), '课程编号重复');
  registered.add(c.id);
  exists(c.cover);
  if (c.illustrations) exists(c.illustrations);
  const names = new Set(),
    examples = new Set(),
    prompts = new Set(),
    questions = new Set();
  let points = 0;
  for (const ch of c.chapters) {
    assert.ok(ch.lessons.length && ch.name);
    if (ch.image) exists(ch.image);
    for (const l of ch.lessons) {
      assert.match(l.id, /^[a-z0-9-]+$/);
      assert.doesNotMatch(l.id, /^(?:q-|ch\d+$|errors$|random$|daily$|due$|resume$|weak$|all$|auto$)/);
      assert.ok(!names.has(l.id), '课节编号重复 ' + l.id);
      names.add(l.id);
      assert.ok(l.lead && l.name && l.tip && l.think.length === 2, l.id);
      if (c.id === 'english') {
        assert.ok(l.subtitle && l.language === 'en' && l.scene?.title && l.scene.partner, l.id);
        assert.ok(l.sources?.length && l.sources.every(([title, url, use]) =>
          title && /^https:\/\//.test(url) && use), l.id + ' 缺少资料说明');
        assert.equal(l.scene.turns.length, 2, l.id);
        assert.equal(l.phrases.length, 25, l.id);
        for (const { level } of window.EnglishPhraseBook.levels) {
          const group = l.phrases.filter(p => p.level === level);
          assert.equal(group.length, 5, l.id + ' 第 ' + level + ' 级');
          assert.equal(group.filter(p => p.classic).length, 1, l.id + ' 经典句');
        }
        for (const p of l.phrases) {
          assert.equal(p.topic, l.id);
          assert.ok([p.id, p.line, p.meaning, p.grammar, p.pattern, p.word, p.task, p.gap, p.cue, p.why]
            .every(s => typeof s === 'string' && s.trim() && !/[<>]/.test(s)), p.id);
          for (const s of [p.line, p.gap]) assert.match(s, /^[^\[\]]*\[[^\[\]]+\][^\[\]]*$/, p.id);
          const stem = p.word.split(' · ')[0].toLowerCase();
          const matches = p.line.toLowerCase().match(/[a-z]+/g).filter(w => w.startsWith(stem));
          assert.equal(matches.length, 1, p.id + ' 需要唯一的目标单词');
        }
        for (const t of l.scene.turns) {
          assert.ok(t.goal && t.line && t.meaning && t.reply && t.translation && t.note, l.id);
          assert.equal(t.others.length, 2);
          assert.ok(t.others.every(([answer, hint]) => answer && hint));
          assert.equal(new Set([t.reply, ...t.others.map(([answer]) => answer)]).size, 3);
        }
      } else assert.ok(l.page > 0, l.id);
      assert.ok(l.quiz.length && l.points.length);
      if (c.id === 'bio7a' || l.plate) checkPlate(l);
      if (c.id === 'bio7a' || l.guide) {
        assert.equal(l.guide?.length, l.points.length, l.id + ' 复习等级缺失');
        assert.equal(l.examples?.length, l.points.length, l.id + ' 举例缺失');
        assert.ok(
          l.guide.some((g) => g.level === 3),
          l.id,
        );
        const w = l.walkthrough;
        assert.ok(
          w && l.points[w.point - 1] && w.title && w.question && w.wrong && w.answer,
          l.id + ' 例题缺项',
        );
        assert.ok(w.steps.length === 3 && w.steps.every(([s, t]) => s && t), l.id + ' 讲解缺步骤');
        if (c.id === 'bio7a' || c.id === 'geo7a' || w.visual) {
          assert.ok(w.visual?.alt && w.visual.caption, l.id + ' 缺少精讲图描述');
          assert.match(w.visual.svg, /^<svg role="img" aria-label="[^"]+" viewBox="0 0 340 \d+"/);
          assert.doesNotMatch(w.visual.svg, /undefined|NaN|<script|onload=/i);
        }
        if (w.table)
          assert.ok(
            w.table.every((row) => row.length === w.table[0].length && row.every(Boolean)),
            l.id + ' 讲解表格错误',
          );
        for (const [i, { level, refs }] of l.guide.entries()) {
          const src = l.id + ' 第 ' + (i + 1) + ' 个考点';
          assert.ok([1, 2, 3].includes(level), src);
          const [title, text] = l.examples[i];
          assert.ok(title.length >= 5 && text.length >= 35 && text !== l.points[i][1], src);
          for (const s of [title, text]) {
            assert.ok(!examples.has(s), src + ' 举例重复');
            assert.doesNotMatch(s, /[<>]/);
            examples.add(s);
          }
          const printed = new Set();
          for (const { book, page, mark, theme } of refs) {
            assert.ok(theme && !printed.has([book, page, mark, theme].join('/')), src);
            printed.add([book, page, mark, theme].join('/'));
            if (book === '53') {
              assert.ok(/^C[1-9]\d?$/.test(page) && Number(page.slice(1)) <= 54, src);
              assert.ok(['高频', '重点', '重难', '难点', '实验'].includes(mark), src);
            } else {
              assert.equal(book, '必刷题');
              assert.ok(Number.isInteger(page) && page > 0 && page <= 64, src);
              assert.ok(['技巧点拨', '归纳总结', '易错警示', '拓展', '注意'].includes(mark), src);
            }
          }
        }
      }
      if (c.id === 'bio7a' || l.prompts) {
        assert.equal(l.prompts?.length, l.points.length, l.id + ' 知识卡缺少回忆问题');
        for (const prompt of l.prompts) {
          assert.ok(prompt && !prompts.has(prompt), '知识卡问题重复 ' + prompt);
          prompts.add(prompt);
        }
      }
      if (c.id === 'bio7a' || l.topicNumbers) {
        assert.equal(l.topicNumbers?.length, l.quiz.length, l.id + ' 考点对应表有遗漏');
        for (const n of l.topicNumbers)
          assert.ok(Number.isInteger(n) && l.points[n - 1], l.id + ' 考点序号越界 ' + n);
      }
      if (l.summary)
        assert.ok(
          l.summary.rows.every((row) => row.length === 3 && row.every(Boolean)),
          l.id,
        );
      for (const pair of l.points) {
        assert.ok(pair.length === 2 && pair.every(Boolean), l.id);
        points++;
      }
      const ids = new Set();
      const coverage = l.points.map(() => []);
      for (const [i, item] of [
        ...l.quiz,
        ...(l.more || []),
        ...(l.challenge || []),
        ...(l.focus || []),
        ...(l.caseStudy || []),
      ].entries()) {
        const q = practice.normalize(l, item, i);
        const { kind, text, why, id } = q;
        if (l.topicNumbers) {
          const n = item.topicNumber || l.topicNumbers[i];
          assert.ok(Number.isInteger(n) && coverage[n - 1], id);
          coverage[n - 1].push(kind);
        }
        assert.ok(practice.kinds[kind] && !ids.has(id), id);
        ids.add(id);
        assert.ok(text && !questions.has(text) && why, text);
        questions.add(text);
        counts[kind] = (counts[kind] || 0) + 1;
        const key = practice.solution(q);
        assert.ok(key.length && key.every(Boolean) && practice.grade(q, key), id);
        assert.ok(!practice.grade(q, []), id);
        assert.ok(
          !practice.grade(
            q,
            key.map(() => '无效答案'),
          ),
          id,
        );
        const { choices } = practice.prepare(q, (a) => a.slice().reverse());
        assert.equal(new Set(choices).size, choices.length, id);
        assert.ok(choices.every(Boolean), id);
        if (kind === 'single') assert.equal(choices.length, 4, id);
        if (['bio7a', 'geo7a'].includes(c.id) && (kind === 'single' || kind === 'multi')) {
          const notes = l.optionReasons?.[id];
          const alternatives = kind === 'single' ? q.options.slice(1) : q.wrong;
          assert.ok(notes, id + ' 缺少选项解析');
          assert.deepEqual(
            Object.keys(notes).sort(),
            alternatives.slice().sort(),
            id + ' 选项与解析不匹配',
          );
          for (const opt of alternatives) {
            const explanation = notes[opt];
            assert.ok(explanation.length >= 8 && explanation !== why, id);
            const result = practice.rationale({ ...q, values: [opt] });
            assert.ok(result.includes(explanation) && result.includes('<span>误选</span>'), id);
          }
        }
        if (kind === 'judge') assert.equal(typeof q.truth, 'boolean', id);
        if (kind === 'multi') assert.ok(q.right.length >= 2 && q.wrong.length > 0, id);
        if (kind === 'revise') assert.equal(text.match(/【[^】]+】/g)?.length, 1, id);
        if (kind === 'graph') {
          const { type, title, xTitle, yTitle, values } = q.chart;
          assert.ok(['bar', 'line'].includes(type) && title && xTitle && yTitle, id);
          assert.ok(
            values.length >= 3 && values.every(([name, n]) => name && Number.isFinite(n) && n >= 0),
            id,
          );
        }
        if (kind === 'group') assert.ok(choices.length >= 2 && choices.length < q.pairs.length, id);
        if (kind === 'match' || kind === 'group')
          assert.ok(
            q.pairs.every((a) => a.length === 2 && a.every(Boolean)),
            id,
          );
        if (kind === 'order') assert.ok(q.steps.length >= 3, id);
        if (kind === 'short') assert.ok(q.criteria.length >= 2, id);
        if (q.answer) {
          for (const i of q.answer.keys()) {
            const wrong = key.slice();
            wrong[i] = '无效答案';
            assert.ok(!practice.grade(q, wrong), id + ' 第 ' + (i + 1) + ' 个空不能漏判');
          }
          if (kind === 'reading') {
            assert.equal(q.answer.length, q.questions.length, id);
            assert.ok(
              q.passage &&
                q.questions.length === 3 &&
                q.solutions.length === 3 &&
                q.solutions.every(Boolean),
              id,
            );
          } else assert.equal(q.answer.length, text.split('□').length - 1, id);
          assert.ok(
            q.answer.every((a) => a.every(Boolean)),
            id,
          );
          assert.ok(
            practice.grade(
              q,
              q.answer.map((a) => a.at(-1)),
            ),
            id,
          );
        }
        if (kind === 'data')
          assert.ok(
            q.table.length >= 3 &&
              q.table.every((row) => row.length === q.table[0].length && row.every(Boolean)),
            id,
          );
        if (kind === 'diagram') {
          if (q.caseFigure) assert.ok(q.material && practice.media(q).includes(q.caseFigure), id);
          else if (q.usePlate) assert.ok(l.plate?.svg && l.plate.alt && practice.media(q).includes(l.plate.svg), id);
          else if (q.figure) assert.ok(window.challengeFigure.ids.includes(q.figure), id);
          else assert.ok(window.studyFigure.ids.includes(l.id), id);
        }
      }
      if (c.id === 'geo7a') {
        assert.ok(l.sources.length && l.sources.every(([name,url,note]) => name && /^https:\/\//.test(url) && note), l.id);
        const ext = window.geoExtra[l.id];
        assert.equal(ext.concepts.length, 3, l.id);
        assert.equal(Object.keys(ext.reasons).length, Object.keys(l.optionReasons).length, l.id);
        if (l.walkthrough.table) assert.ok(l.walkthrough.givenTable, l.id);
        for (const [i, list] of coverage.entries()) {
          const min = l.guide[i].level === 3 ? 5 : 4;
          assert.ok(list.length >= min && new Set(list).size >= 3, l.id + ' 考点覆盖不足 ' + (i+1));
        }
      }
      if (l.more && c.id === 'bio7a') {
        assert.equal(l.more.length, 21, l.id + ' 变式题数');
        assert.equal(l.challenge?.length, 18, l.id + ' 综合题数');
        for (const k of ['reading', 'diagram', 'graph', 'data', 'short'])
          assert.ok(
            l.challenge.some((q) => q.kind === k),
            l.id + ' 未配置 ' + k,
          );
        assert.ok(
          l.focus?.length &&
            l.focus.every((q) => {
              const g = l.guide[q.topicNumber - 1];
              return g && (g.level === 3 || g.refs.length);
            }),
          l.id + ' 加练题需对应优先考点或教辅主题',
        );
        coverage.forEach((list, i) => {
          const { level, refs } = l.guide[i];
          const more = level === 3 || refs.length > 0;
          const min = refs.some((r) => r.mark === '易错警示') ? 7 : more ? 6 : 4;
          assert.ok(
            list.length >= min && new Set(list).size >= (more ? 4 : 3),
            l.id + ' 第 ' + (i + 1) + ' 个考点习题不足',
          );
        });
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
console.log(counts);
for (const file of fs.readdirSync(root, { recursive: true })) {
  assert.doesNotMatch(file, /\.(?:pdf|docx?|pptx?|zip|rar|7z)$/i);
}
