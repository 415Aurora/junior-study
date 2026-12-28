'use strict';
(() => {
  const kinds = {
    single: '单选题',
    multi: '多选题',
    judge: '判断题',
    fill: '填空题',
    match: '配对题',
    order: '排序题',
    diagram: '读图题',
    data: '数据分析题',
    short: '简答题',
    revise: '辨错改写题',
    group: '归类题',
    graph: '统计图题',
    reading: '材料分析题',
  };
  const fields = ['fill', 'diagram', 'data', 'revise', 'graph', 'reading'];
  const escape = (s) =>
    String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const norm = (s) =>
    s
      .normalize('NFKC')
      .trim()
      .toLowerCase()
      .replace(/[\s·，。、,]/g, '')
      .replace(/\.$/, '')
      .replaceAll('₂', '2');
  function normalize(l, item, i) {
    if (Array.isArray(item)) {
      const [text, options, why] = item;
      return { l, id: l.id + '-' + i, kind: 'single', text, options: options.split('|'), why };
    }
    return { ...item, l, id: l.id + '-' + item.key };
  }
  function prepare(q, shuffle) {
    let choices = [];
    if (q.kind === 'single') choices = shuffle(q.options);
    if (q.kind === 'judge') choices = ['正确', '错误'];
    if (q.kind === 'multi') choices = shuffle([...q.right, ...q.wrong]);
    if (q.kind === 'group') choices = shuffle([...new Set(q.pairs.map((p) => p[1]))]);
    if (q.kind === 'match' || q.kind === 'order') {
      const seq = q.kind === 'match' ? q.pairs.map((p) => p[1]) : q.steps;
      choices = shuffle(seq);
      if (same(choices, seq)) choices.push(choices.shift());
    }
    return { ...q, choices };
  }
  function solution(q) {
    switch (q.kind) {
      case 'single':
        return [q.options[0]];
      case 'judge':
        return [q.truth ? '正确' : '错误'];
      case 'multi':
        return q.right;
      case 'order':
        return q.steps;
      case 'group':
      case 'match':
        return q.pairs.map((p) => p[1]);
      case 'short':
        return q.criteria;
      default:
        return q.answer.map((a) => a[0]);
    }
  }
  // Numeric blanks use the printed unit, even when the student enters the unit.
  // Only compare like dimensions. "8" in a millimetre blank is not "8 cm".
  const units = [
    ['length', 1, '纳米', 'nm'],
    ['length', 1000, '微米', 'μm', 'um'],
    ['length', 1e6, '毫米', 'mm'],
    ['length', 1e7, '厘米', 'cm'],
    ['length', 1e9, '米', 'm'],
    ['length', 1e12, '千米', '公里', 'km'],
    ['area', 1, '平方米', 'm2', '平方公尺'],
    ['area', 10000, '公顷', 'hm2', 'ha'],
    ['area', 1e6, '平方千米', '平方公里', 'km2'],
    ['area', 1e10, '万平方千米', '万平方公里'],
    ['area', 1e14, '亿平方千米', '亿平方公里'],
    ['mass', 1, '毫克', 'mg'],
    ['mass', 1000, '克', 'g'],
    ['mass', 1e6, '千克', 'kg', '公斤'],
    ['concentration', 1, '毫克/升', 'mg/l', '毫克每升'],
    ['concentration', 1000, '克/升', 'g/l'],
    ['temp', 1, '°c', '摄氏度', '度'],
    ['time', 1, '分钟', '分', 'min'],
    ['time', 60, '小时', 'h'],
    ['ratio', 1, '%', '百分比'],
    ['ratio', 0.1, '‰'],
    ['points', 1, '个百分点'],
    ['density', 1, '人/平方千米', '人/平方公里', '人/km2'],
    ['population', 1, '人'],
    ['population', 10000, '万人'],
    ['population', 1e8, '亿人'],
    ['cost', 1, '元'],
    ['cost', 1e8, '亿元'],
    ['dollars', 1, '美元'],
    ['dollars', 1e8, '亿美元'],
    ['hour', 1, '时', '点'],
    ['angle', 1, '°'],
  ];
  const unitMap = new Map(
    units.flatMap(([type, factor, ...names]) => names.map((name) => [name, { type, factor }])),
  );
  const suffixes = [
    ...unitMap.keys(),
    '个',
    '只次',
    '只',
    '条',
    '倍',
    '片',
    '张',
    '种',
    '处',
    '尾',
    '组',
    '次',
    '天',
    '年',
    '块',
    '单位',
    '对',
    '粒',
    '座',
    '日',
    '月',
    '个月',
    '份',
    '枚',
    '级',
    '升',
  ].sort((a, b) => b.length - a.length);
  function printedUnit(q, i) {
    let part = q.text.split('□')[i + 1];
    if (q.kind === 'revise') part = q.text.split('】')[1];
    if (q.kind === 'reading') {
      const prompt = q.questions[i];
      if (prompt.includes('百分之几')) return '%';
      if (/[经纬].*多少度/.test(prompt)) return '°';
      part = prompt.split(/多少|几/).at(-1);
    }
    const tail = norm(part || '');
    return suffixes.find((s) => tail.startsWith(s)) || '';
  }
  // Common Chinese numbers, without evaluating expressions or accepting a
  // misplaced decimal point. The answer bank also lists colloquial variants.
  const digits = '零一二三四五六七八九';
  function chineseInteger(n) {
    if (n < 10) return digits[n];
    for (const [factor, label] of [
      [10000, '万'],
      [1000, '千'],
      [100, '百'],
      [10, '十'],
    ]) {
      if (n < factor) continue;
      const rest = n % factor;
      return (
        (n < 20 ? '' : chineseInteger(Math.floor(n / factor))) +
        label +
        (!rest
          ? ''
          : (rest < factor / 10 ? '零' : '') +
            (rest >= 10 && rest < 20 ? '一' : '') +
            chineseInteger(rest))
      );
    }
  }
  function numberMatches(q, x, i) {
    const expected = q.answer[i][0];
    if (!/^\d+(?:\.\d+)?$/.test(expected)) return false;
    const target = Number(expected);
    const field = printedUnit(q, i);
    let actual = String(x)
      .normalize('NFKC')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '')
      .replace(/[。.]$/, '');
    if (actual.startsWith('百分之') && field === '%') actual = actual.slice(3) + '%';
    if (field === '°') actual = actual.replace(/度$/, '°');
    if (field === '人' && /每平方千米/.test(q.text))
      actual = actual.replace(/人\/(?:平方千米|平方公里|km2)$/, '人');
    const suffix = suffixes.find((s) => actual.endsWith(s)) || '';
    if (suffix) actual = actual.slice(0, -suffix.length);
    const from = unitMap.get(suffix),
      to = unitMap.get(field);
    if (suffix && suffix !== field && (!from || !to || from.type !== to.type)) return false;
    const expectedInUnit = from && to ? (target * to.factor) / from.factor : target;
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(actual)) actual = actual.replaceAll(',', '');
    if (/^(\d+(\.\d+)?|\.\d+)$/.test(actual)) {
      const given = Number(actual);
      return (
        Number.isFinite(given) &&
        Math.abs(given - expectedInUnit) <= Number.EPSILON * Math.abs(expectedInUnit) * 4
      );
    }
    const [whole, dec] = String(expectedInUnit).split('.');
    if (!/^\d+$/.test(whole) || Number(whole) > 1e8) return false;
    const spoken =
      chineseInteger(Number(whole)) + (dec ? '点' + Array.from(dec, (n) => digits[n]).join('') : '');
    return actual.replaceAll('两', '二').replaceAll('〇', '零') === spoken;
  }
  // In English, word boundaries and apostrophes change the answer (e.g. we're / were).
  const englishAnswer = (text) => text.normalize('NFKC').trim().toLowerCase()
    .replace(/[‘’]/g, "'").replace(/[.!?。]$/, '').trimEnd().replace(/\s+/g, ' ');
  function checkField(q, x, i) {
    if (fields.includes(q.kind)) {
      if (q.l?.language === 'en')
        return q.answer[i].some(a => englishAnswer(a) === englishAnswer(x));
      const numeric = /^\d+(?:\.\d+)?$/.test(q.answer[i][0]);
      if (numeric && numberMatches(q, x, i)) return true;
      if (numeric && /[,，、·]/.test(x)) return false;
      return q.answer[i].some((a) => norm(a) === norm(x));
    }
    return x === solution(q)[i];
  }
  function grade(q, values) {
    const key = solution(q);
    if (q.kind === 'multi') return values.length === key.length && key.every((s) => values.includes(s));
    return key.length === values.length && values.every((x, i) => checkField(q, x, i));
  }
  function prompt(q) {
    let i = 0;
    const text =
      q.kind === 'revise' ? q.text.replace(/【[^】]+】/g, (s) => '<mark>' + s + '</mark>') : q.text;
    return text.replaceAll('□', () => `<span class="gap">${'①②③④'[i++]}____</span>`);
  }
  function media(q) {
    const larger = '<button type="button" class="link geo-enlarge" data-act="enlargeFigure" aria-haspopup="dialog">放大读图与文字说明</button>';
    if (q.caseFigure)
      return `<figure class="case-graphic"><figcaption>${escape(q.material)}</figcaption>${q.caseFigure}${larger}</figure>`;
    if (q.mediaImage && q.material) {
      const { material, mediaImage, ...rest } = q;
      return `<figure class="zh-cartoon"><img src="${escape(mediaImage)}" alt="${escape(material)}"><details><summary>查看画面文字说明</summary><p>${escape(material)}</p></details></figure>` + media(rest);
    }
    if (q.material) {
      const { material, ...rest } = q;
      return `<div class="reading-source"><b>阅读材料</b><p>${escape(material).replaceAll('\n', '<br>')}</p></div>` + media(rest);
    }
    if (q.kind === 'graph') return window.studyChart(q);
    if (q.kind === 'diagram' && q.usePlate)
      return `<figure class="geo-plate-question"><svg class="study-figure" role="img" aria-label="${q.l.plate.alt}" viewBox="85 0 330 330">${q.l.plate.svg}</svg>${larger}</figure>`;
    if (q.kind === 'diagram')
      return q.figure ? window.challengeFigure(q.figure) : window.studyFigure(q.l.id);
    if (q.kind === 'reading')
      return `<div class="reading-source"><b>阅读材料</b><p>${q.passage}</p></div>`;
    if (q.kind !== 'data') return '';
    const [header, ...rows] = q.table;
    return `<div class="study-table"><table><caption>题目材料 · 示意数据</caption><thead><tr>${header.map((s) => `<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((s) => `<td>${s}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  // Older records store selected option texts joined by "、". Some option
  // texts contain that punctuation too, so consume complete known choices.
  function previousChoices(q, text) {
    if (!text) return null;
    const pool = q.kind === 'single' ? q.options.slice() : [...q.right, ...q.wrong];
    pool.sort((a, b) => b.length - a.length);
    const previous = [];
    while (text) {
      const match = pool.findIndex((s) => text === s || text.startsWith(s + '、'));
      if (match < 0) return null;
      const [choice] = pool.splice(match, 1);
      previous.push(choice);
      text = text.slice(choice.length + 1);
    }
    return previous;
  }
  function choiceReview(q, picked) {
    const notes = q.l?.optionReasons?.[q.id];
    if (!notes) return '';
    const others = [];
    const selected = [];
    for (const [option, why] of Object.entries(notes)) {
      const missed = picked?.includes(option);
      const item = `<div class="choice-reason"><b>${missed ? '<span>误选</span>' : ''}${escape(option)}</b><p>${escape(why)}</p></div>`;
      (missed ? selected : others).push(item);
    }
    const extra = others.length
      ? `<details class="choice-more"><summary>${others.length === 1 ? '为什么不选另一项？' : '其余 ' + others.length + ' 项为什么不选？'}</summary>${others.join('')}</details>`
      : '';
    return `<div class="choice-review">${selected.join('')}${extra}</div>`;
  }
  function rationale(q, last) {
    const key = solution(q);
    let answer = key.join('、');
    if (q.kind === 'reading')
      return `<b>逐问解析</b><ol class="reading-key">${q.questions.map((s, i) => `<li>${q.values ? '' : `<div>${s}</div>`}<b>${key[i]}</b>　${q.solutions[i]}</li>`).join('')}</ol><p>${q.why}</p>`;
    if (q.kind === 'short')
      return `<b>参考答案</b><p>${q.why}</p><b>得分点</b><ol>${key.map((p) => `<li>${p}</li>`).join('')}</ol>`;
    if (q.kind === 'single' || q.kind === 'multi') {
      const picked = q.values || previousChoices(q, last);
      const options =
        q.kind === 'single'
          ? `<b class="correct-key">答案　${escape(answer)}</b>`
          : `<b class="correct-key">正确选项</b><ul class="option-keys">${key
              .map((opt) => {
                const flag = !picked
                  ? ''
                  : picked.includes(opt)
                    ? '<span class="choice-hit">选对</span>'
                    : '<span class="choice-missing">漏选</span>';
                return `<li>${flag}${escape(opt)}</li>`;
              })
              .join('')}</ul>`;
      return `${options}<p>${q.why}</p>${choiceReview(q, picked)}`;
    }
    if (q.kind === 'order') answer = key.join(' → ');
    if (q.kind === 'match' || q.kind === 'group') answer = q.pairs.map((p) => p.join(' → ')).join('，');
    if (fields.includes(q.kind)) answer = key.map((v, i) => '①②③④'[i] + v).join('　');
    return `<b>答案　${answer}</b><p>${q.why}</p>`;
  }
  const submit = (name = '提交答案') =>
    `<div class="advance"><button class="btn primary" type="submit">${name}</button></div>`;
  const inputs = (body, name) => `<form id="response" autocomplete="off">${body}${submit(name)}</form>`;
  function render(q, icon) {
    const done = q.good !== undefined;
    const key = solution(q);
    if (q.kind === 'single' || q.kind === 'judge') {
      return `<div class="options ${q.kind}">${q.choices
        .map((o, i) => {
          const color = done
            ? key.includes(o)
              ? 'correct'
              : q.values.includes(o)
                ? 'incorrect'
                : ''
            : '';
          return `<button class="${color}" ${done ? 'disabled' : ''} data-act="answer" data-id="${i}"><span>${q.kind === 'judge' ? (i ? '×' : '✓') : 'ABCD'[i]}</span>${o}${color ? icon(color === 'correct' ? 'check' : 'close') : ''}</button>`;
        })
        .join('')}</div>`;
    }
    if (q.kind === 'multi') {
      const body = `<p class="task-hint">选出所有正确项，少选或多选都需要重练。</p><div class="multi-list">${q.choices
        .map((s, i) => {
          const picked = done && q.values.includes(s);
          const status = done ? (key.includes(s) ? 'correct' : picked ? 'incorrect' : '') : '';
          return `<label class="${status}"><input type="checkbox" name="choice" value="${i}" ${picked ? 'checked' : ''} ${done ? 'disabled' : ''}><span>${String.fromCharCode(65 + i)}. ${s}</span>${status ? `<small>${status === 'incorrect' ? '误选' : picked ? '选对' : '漏选'}</small>` : ''}</label>`;
        })
        .join('')}</div>`;
      return done ? body : inputs(body);
    }
    if (q.kind === 'group') {
      const list = q.pairs
        .map(([name, category], i) => {
          const selected = q.values?.[i];
          const options = q.choices
            .map((s, j) => {
              const valid = s === category;
              const checked = s === selected;
              const style = done ? (valid ? 'correct' : checked ? 'incorrect' : '') : '';
              return `<label class="${style}"><input type="radio" name="category-${i}" value="${j}" required ${checked ? 'checked' : ''} ${done ? 'disabled' : ''}><span>${s}${style ? icon(valid ? 'check' : 'close', 15) : ''}</span></label>`;
            })
            .join('');
          return `<fieldset><legend>${i + 1}. ${name}</legend><div>${options}</div></fieldset>`;
        })
        .join('');
      const content = `<p class="task-hint">逐项选择所属类别，同一类别可以重复使用。</p><div class="classify">${list}</div>`;
      return done ? content : inputs(content);
    }
    if (q.kind === 'short') {
      if (done || q.draft !== undefined) {
        const response = `<div class="my-answer"><strong>我的回答</strong><p>${escape(q.draft)}</p></div>`;
        if (done) return response;
        return (
          response +
          `<div class="explain review-answer"><b>参考答案</b><p>${q.why}</p></div>
          <p class="task-hint">对照自己的回答，勾选已答到的要点。全部勾选记为答对。</p>
          ${inputs(`<div class="multi-list">${key.map((s, i) => `<label><input type="checkbox" name="choice" value="${i}">${s}</label>`).join('')}</div>`, '确认自评')}`
        );
      }
      return inputs(
        '<p class="task-hint">先写下你的解释，再按得分点自评。</p><textarea name="draft" rows="4" required maxlength="1200" aria-label="简答题回答" placeholder="写出关键依据和结论…"></textarea>' +
        (q.l?.cardFilters ? '<output class="zh-word-count">0 字 · 含标点，不计空白</output>' : ''),
        '查看参考答案',
      );
    }
    if (q.kind === 'order' && !done) {
      return inputs(`<p class="task-hint">按顺序点击各项。点已选项可以撤回该项。</p>
        <div class="sequence" id="selected-steps" aria-live="polite"></div>
        <div class="step-bank">${q.choices.map((s, i) => `<button type="button" data-act="step" data-id="${i}">${s}</button>`).join('')}</div>`);
    }
    const body = `<div class="responses">${key
      .map((s, i) => {
        let control;
        const label =
          q.kind === 'reading'
            ? i + 1 + '. ' + q.questions[i]
            : q.kind === 'match'
              ? q.pairs[i][0]
              : q.kind === 'order'
                ? '第 ' + (i + 1) + ' 步'
                : '第 ' + (i + 1) + ' 空';
        if (done) {
          const ok = checkField(q, q.values[i], i);
          control = `<span class="field-result ${ok ? 'correct' : 'incorrect'}">${escape(q.values[i])} ${icon(ok ? 'check' : 'close', 17)}</span>`;
        } else if (q.kind === 'match') {
          control = `<select required name="entry"><option value="">请选择</option>${q.choices.map((o, j) => `<option value="${j}">${o}</option>`).join('')}</select>`;
        } else
          control = `<input type="text" name="entry" required maxlength="80" ${q.l?.language === 'en' ? 'autocapitalize="none" autocorrect="off" spellcheck="false"' : ''} placeholder="填写答案">`;
        return `<label><span>${label}</span>${control}</label>`;
      })
      .join('')}</div>`;
    if (done) return body;
    return (
      (q.kind === 'revise' ? '<p class="task-hint">只替换标出的错误部分，保留原句其他内容。</p>' : '') +
      (q.kind === 'match' ? '<p class="task-hint">为每一项选出对应内容，每个选项用一次。</p>' : '') +
      (q.l?.language === 'en' && fields.includes(q.kind) ? '<p class="task-hint">不区分大小写，请保留单词间的空格和缩写里的撇号。</p>' : '') +
      inputs(body)
    );
  }
  function step(q, i, icon) {
    const index = q.order.indexOf(i);
    if (index === -1) q.order.push(i);
    else q.order.splice(index, 1);
    document.querySelectorAll('.step-bank button').forEach((b, j) => (b.disabled = q.order.includes(j)));
    document.getElementById('selected-steps').innerHTML = q.order
      .map(
        (n, j) =>
          `<button data-act="step" type="button" data-id="${n}" aria-label="撤回${q.choices[n]}"><strong>${j + 1}</strong>${q.choices[n]}${icon('close', 16)}</button>`,
      )
      .join('');
  }
  function read(q, form, notice) {
    const data = new FormData(form);
    if (q.kind === 'group') {
      const answers = q.pairs.map((_, i) => data.get('category-' + i));
      if (answers.some((x) => x === null)) {
        notice('请为每一项选择类别');
        return;
      }
      return answers.map((index) => q.choices[Number(index)]);
    }
    if (q.kind === 'short') {
      if (q.draft !== undefined) return data.getAll('choice').map((i) => q.criteria[i]);
      const draft = data.get('draft').trim();
      if (!draft) {
        notice('请先写下你的回答');
        return;
      }
      q.draft = draft;
      return null;
    }
    if (q.kind === 'order') {
      if (q.order.length < q.steps.length) {
        notice('还有步骤未排列');
        return;
      }
      return q.order.map((i) => q.choices[i]);
    }
    if (q.kind === 'multi') {
      const values = data.getAll('choice').map((i) => q.choices[i]);
      if (!values.length) {
        notice('请至少选一项');
        return;
      }
      return values;
    }
    const values = data.getAll('entry').map((s) => s.trim());
    if (q.kind === 'match') {
      if (new Set(values).size !== values.length) {
        notice('每个选项只能用一次');
        return;
      }
      return values.map((i) => q.choices[i]);
    }
    if (values.some((s) => !s)) {
      notice('请填好每个空');
      return;
    }
    return values;
  }
  window.Practice = {
    kinds,
    normalize,
    prepare,
    solution,
    grade,
    prompt,
    media,
    rationale,
    render,
    read,
    step,
  };
})();
