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
  };
  const fields = ['fill', 'diagram', 'data', 'revise', 'graph'];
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
  function checkField(q, x, i) {
    if (fields.includes(q.kind)) return q.answer[i].some((a) => norm(a) === norm(x));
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
    if (q.kind === 'graph') return window.studyChart(q);
    if (q.kind === 'diagram') return window.studyFigure(q.l.id);
    if (q.kind !== 'data') return '';
    const [header, ...rows] = q.table;
    return `<div class="study-table"><table><caption>题目材料 · 示意数据</caption><thead><tr>${header.map((s) => `<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((s) => `<td>${s}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function rationale(q) {
    const key = solution(q);
    let answer = key.join('、');
    if (q.kind === 'short')
      return `<b>参考答案</b><p>${q.why}</p><b>得分点</b><ol>${key.map((p) => `<li>${p}</li>`).join('')}</ol>`;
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
          return `<label class="${status}"><input type="checkbox" name="choice" value="${i}" ${picked ? 'checked' : ''} ${done ? 'disabled' : ''}><span>${'ABCDE'[i]}. ${s}</span>${status ? `<small>${status === 'incorrect' ? '误选' : picked ? '选对' : '漏选'}</small>` : ''}</label>`;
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
        '<p class="task-hint">先写下你的解释，再按得分点自评。</p><textarea name="draft" rows="4" required maxlength="1200" aria-label="简答题回答" placeholder="写出关键依据和结论…"></textarea>',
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
          q.kind === 'match'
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
          control = '<input type="text" name="entry" required maxlength="80" placeholder="填写答案">';
        return `<label><span>${label}</span>${control}</label>`;
      })
      .join('')}</div>`;
    if (done) return body;
    return (
      (q.kind === 'revise' ? '<p class="task-hint">只替换标出的错误部分，保留原句其他内容。</p>' : '') +
      (q.kind === 'match' ? '<p class="task-hint">为每一项选出对应内容，每个选项用一次。</p>' : '') +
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
