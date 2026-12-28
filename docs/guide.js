'use strict';
// Presentation for study priorities, local textbook references and worked examples.
window.studyGuide = ({ model, icon, href, pointURL }) => {
  const levels = ['', '拓展了解', '巩固理解', '优先掌握'];
  const totals = {};
  for (const q of model.questions) if (q.topic) totals[q.topic.id] = (totals[q.topic.id] || 0) + 1;
  const topics = model.concepts.filter((p) => p.guide);
  const hasBooks = topics.some(p => p.guide.refs.length);
  const filterLabel = hasBooks ? '复习等级或教辅标记' : '复习等级';
  const detail = ({ book, page, mark, theme }) =>
    `《${book}》${book === '53' ? page : '第 ' + page + ' 页'} · ${mark} · ${theme}`;
  const summary = (p) => {
    if (!p.guide) return '';
    const { level } = p.guide;
    const colors = ['', 'extra', 'base', 'top'];
    return `<small class="study-rank ${colors[level]}" title="本站复习建议 · ${levels[level]}"><i aria-hidden="true"></i>${levels[level]}</small>`;
  };
  function card(p, flag = '') {
    const frequency = model.guideMatches(p, 'freq') ? '<small class="guide-freq">53 高频</small>' : '';
    const warning = model.guideMatches(p, 'mistake')
      ? '<small class="guide-warning">必刷题易错</small>'
      : '';
    return `<span class="rank-line">${flag ? `<em>${flag}</em>` : ''}${warning}${frequency}${summary(p)}</span>`;
  }
  function marks(p, isLesson = false, showRank = true) {
    if (!p.guide) return '';
    const { refs } = p.guide;
    const books = [...new Set(refs.map((r) => r.book))];
    const refGroup = books
      .map((book) => {
        const rows = refs.filter((r) => r.book === book);
        const pages = [...new Set(rows.map((r) => r.page))];
        return `<span class="guide-book">${book} ${pages
          .map(
            (n) =>
              `<span class="folio">${rows
                .filter((r) => r.page === n)
                .map(
                  (r) =>
                    `<b class="${r.mark === '高频' || r.mark === '易错警示' ? 'hot' : ''}">${r.mark}</b>`,
                )
                .join('、')} ${book === '53' ? n : '第 ' + n + ' 页'}</span>`,
          )
          .join(' ')}</span>`;
      })
      .join('');
    return `<section class="guide-marks" aria-label="复习建议和教辅出处">${showRank ? summary(p) : ''}
      ${
        refs.length
          ? `<details class="guide-refs"><summary aria-label="查看教辅主题与出处　${refs.map(detail).join('，')}">${refGroup}${icon('down', 14)}</summary>
        <ul>${refs.map((r) => `<li>${detail(r)}</li>`).join('')}</ul>
        <small>标记对应人教版教辅中的主题，页码为印刷页码。${p.guide.level === 1 ? '本考点在本站的苏教版学习顺序中列为拓展，建议先学完本节的优先考点。' : ''}</small>
      </details>`
          : ''
      }
      ${isLesson && p.l.atlasParts?.[p.i] ? `<a class="link point-plate" href="${href('lesson', p.l.id)}/atlas-${p.l.atlasParts[p.i]}">${icon('leaf', 15)}看图</a>` : ''}
      ${isLesson && totals[p.id] ? `<a class="link topic-drill" href="${href('quiz', 'topic~' + p.id)}" aria-label="练习${p.name}，共 ${totals[p.id]} 题">${icon('pen', 14)}练 ${totals[p.id]} 题</a>` : ''}</section>`;
  }
  function example(p) {
    const [question, why] = p.example || [];
    return question
      ? `<details class="explain-case"><summary><b>举例</b><span>${question}</span>${icon('down', 16)}</summary>
    <p>${why}</p></details>`
      : '';
  }
  function intro(l) {
    if (!l.guide) return '';
    const points = topics.filter((p) => p.l === l && p.guide.level === 3);
    const hasRefs = l.guide.some((g) => g.refs.length);
    return `<section class="guide-start" aria-label="本节学习建议"><strong>${icon('bolt', 18)}先掌握这 ${points.length} 个考点</strong>
    <div class="guide-index">${points.map((p) => `<a href="${pointURL(p)}"><span>${String(p.i + 1).padStart(2, '0')}</span>${p.name}</a>`).join('')}</div>
    <div class="guide-drill">${l.walkthrough ? `<a href="${href('lesson', l.id)}/worked">例题精讲${icon('down', 14)}</a>` : ''}${quizLink(l.id, '3')}${quizLink(l.id, 'freq')}</div>
    ${hasBooks ? `<details><summary>复习分级与教辅标记怎么读？${icon('down', 15)}</summary>
    <p>本站按苏教版学习顺序给出建议。先学“优先掌握”，再用“巩固理解”练应用，有余力时看“拓展了解”。</p>
    <p>${hasRefs ? '《53》的“高频、重点、难点、重难”和《必刷题》的“技巧点拨、归纳总结、易错警示”等沿用人教版教辅的主题标记。点开页码可查主题。高频不代表本校考查概率。' : '本节没有匹配到《53》或《必刷题》的明确主题标记，按苏教版教材内容安排复习。'}</p></details>`
      : '<small>先学优先考点，再用变式题巩固理解。复习等级是本站的学习建议。</small>'}</section>`;
  }
  function worked(l) {
    const w = l.walkthrough;
    if (!w) return '';
    const p = model.byConcept.get(l.id + '-' + (w.point - 1));
    const table = w.table ? `<div class="study-table"><table><thead><tr>${w.table[0].map((item) => `<th scope="col">${item}</th>`).join('')}</tr></thead><tbody>${w.table
      .slice(1)
      .map((row) => `<tr>${row.map((item) => `<td>${item}</td>`).join('')}</tr>`)
      .join('')}</tbody></table></div>` : '';
    return `<details id="worked" class="worked"><summary><b>例题精讲</b><strong>${w.title}</strong>${icon('down', 17)}</summary>
      <div class="worked-body"><p>${w.question}</p>
      ${w.givenTable ? table : ''}
      <div class="wrong-example"><b>常见误答</b>${w.wrong}</div>
      <details class="solution-steps"><summary>哪里想错了？看分步解析${icon('down', 17)}</summary>
      ${w.visual ? `<figure class="worked-visual">${w.visual.svg}<figcaption>${w.visual.caption}</figcaption></figure>` : ''}
      <ol>${w.steps.map(([name, reason]) => `<li><strong>${name}</strong><p>${reason}</p></li>`).join('')}</ol>
      ${w.givenTable ? '' : table}
      <div class="worked-response"><b>参考作答</b><p>${w.answer}</p></div>
      <div class="worked-links"><a href="${pointURL(p)}" class="link">${icon('book', 16)}${p.name}</a>
      <a class="link" href="${href('quiz', 'topic~' + p.id)}">同考点练 ${totals[p.id]} 题${icon('right', 15)}</a></div>
      </details></div></details>`;
  }
  const groups = [
    [
      '本站复习建议',
      [
        ['3', levels[3]],
        ['2', levels[2]],
        ['1', levels[1]],
      ],
    ],
    [
      '53 · 对应主题',
      [
        ['freq', '高频'],
        ['key', '重点或重难'],
        ['hard', '难点或重难'],
      ],
    ],
    [
      '必刷题 · 对应主题',
      [
        ['tips', '技巧与归纳'],
        ['mistake', '易错警示'],
        ['book', '全部标记'],
      ],
    ],
  ];
  const names = Object.fromEntries(
    groups.flatMap(([name, items]) =>
      items.map(([id, title]) => [
        id,
        (name === '本站复习建议' ? '' : name.split(' · ')[0] + ' ') + title,
      ]),
    ),
  );
  function options(list, filter) {
    return `<option value="all">${hasBooks ? '全部等级与标记' : '全部等级'}</option>${(hasBooks ? groups : groups.slice(0, 1))
      .map(
        ([name, items]) =>
          `<optgroup label="${name}">${items
            .map(([id]) => {
              const n = list.filter((p) => model.guideMatches(p.topic || p, id)).length;
              return `<option value="${id}" ${filter === id ? 'selected' : ''} ${!n && filter !== id ? 'disabled' : ''}>${names[id]} (${n})</option>`;
            })
            .join('')}</optgroup>`,
      )
      .join('')}`;
  }
  function picker(list, filter) {
    if (!topics.length) return '';
    return `<select id="guide-filter" aria-label="按${filterLabel}筛选">${options(list, filter)}</select>`;
  }
  const quizLink = (scope, filter, limit = 5) => {
    const n = model.mixPool(scope, 'all', filter).length;
    if (!n) return '';
    const size = Math.min(n, limit);
    const id = ['mix', scope, 'all', size === n ? 'all' : size, filter].join('~');
    return `<a href="${href('quiz', id)}">${names[filter]} · ${size} 题${icon('right', 14)}</a>`;
  };
  function quick() {
    if (!topics.length) return '';
    const sets = [
      ['freq', 10],
      ['hard', 5],
      ['mistake', Infinity],
      ['tips', 5],
    ]
      .map(([filter, size]) => quizLink('all', filter, size))
      .join('');
    return sets
      ? `<div class="guide-quick" aria-label="全册教辅主题练习"><strong>${icon('book', 17)}全册教辅主题</strong>${sets}</div><small class="source-disclaimer">标签沿用人教版教辅的主题标记。习题由本站编写，答题后可在“回看考点”里查页码。</small>`
      : '';
  }
  function search(p, contains) {
    if (contains(p.name) || contains(p.desc)) return { anchor: 'point', desc: p.desc };
    const level = levels[p.guide?.level];
    if (level && contains(level)) return { anchor: 'point', desc: level + ' · ' + p.desc };
    const ref = p.guide?.refs.find((r) => contains(r.book + r.mark) || contains(detail(r)));
    if (ref) return { anchor: 'refs', desc: detail(ref) };
    if (p.example?.some(contains)) return { anchor: 'example', desc: p.example.join(' ') };
  }
  return { card, marks, example, intro, worked, picker, search, names, options, quick, quizLink, filterLabel };
};
