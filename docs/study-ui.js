'use strict';
window.studyUI = ({ model, state, chapters, icon, href, label, pct, bar, empty, pageTitle, star, labs, course }) => {
  const { day, week, goals, causes, intervals } = window.Study;
  const { questions, byQuestion, byConcept, byLesson } = model;
  const practice = window.Practice;
  const escape = (s) =>
    String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const shortDate = (s) => Number(s.slice(5, 7)) + ' 月 ' + Number(s.slice(8)) + ' 日';
  const rate = (hits, n) => (n ? pct(hits, n) + '%' : '—');
  const pointURL = (p) => href('lesson', p.l.id) + '/point-' + p.i;
  const guide = window.studyGuide({ model, icon, href, pointURL });
  const topicURL = (q) => (q.topic ? pointURL(q.topic) : href('lesson', q.l.id));
  const activeDay = () => state.days[day()] || { answers: 0, correct: 0, cards: 0 };
  const courseOptions = (scope, lessons = false) =>
    chapters
      .map(
        (c) =>
          `<option value="ch${c.i}" ${scope === 'ch' + c.i ? 'selected' : ''}>${label(c.i)} · ${c.name}</option>${lessons ? c.lessons.map((l) => `<option value="${l.id}" ${scope === l.id ? 'selected' : ''}>　${l.name}</option>`).join('') : ''}`,
      )
      .join('');
  const nameOf = (scope) =>
    scope === 'auto'
      ? model.focusLesson(state).name
      : scope === 'all'
        ? '全册'
        : byLesson.get(scope)?.name || chapters.find((c) => 'ch' + c.i === scope)?.name;
  function dailyPanel(report = false) {
    const { answers } = activeDay(),
      remaining = Math.max(0, state.goal - answers);
    const tasks = model.daily(state);
    const { cards } = activeDay();
    const cardCount = model.cardQueue(state).length;
    const dueCards = model.cardFlags(state).due.size;
    const priority = tasks.filter((q) =>
      ['错题订正', '到期回访', '关联考点', '背卡巩固'].includes(q.reason),
    ).length;
    const { open, due, later } = model.reviews(state);
    let desc = priority
      ? `本组含 ${priority} 道错题或关联题`
      : `${state.scope === 'auto' ? '跟随进度' : '练习范围'} · ${nameOf(state.scope)}`;
    if (!remaining)
      desc = open.length
        ? `还有 ${open.length} 道错题待订正`
        : due.length
          ? `还有 ${due.length} 道题待回访`
          : later.length
            ? `下次回访 · ${shortDate(state.log[later[0].id].due)}`
            : '今天的目标完成了，明天继续吧';
    const action = remaining
      ? ['quiz', 'daily', answers ? '继续练习' : '今日练习']
      : open.length
        ? ['quiz', 'errors', '订正错题']
        : due.length
          ? ['quiz', 'due', '回访练习']
          : ['practice', '', '自由练习'];
    const deck = cardCount ? href('recall', 'daily') : dueCards ? href('recall', 'due') : href('cards');
    if (!report) {
      const atlas = model.atlasStatus(state);
      return `<section class="day-line" aria-label="每日学习计划">
        <details>
          <summary class="day-goal" title="查看学习计划和报告">
            ${icon(remaining ? 'bolt' : 'check', 17)}
            ${remaining ? '今日' : '达标'} ${answers}/${state.goal} 题 ${icon('down', 15)}
          </summary>
          <div class="day-more">
            <p>${desc}</p>
            <button type="button" class="link" data-act="plan">${icon('tune', 16)}设置目标</button>
            ${atlas.total ? `<a class="link atlas-entry" href="${href('atlas', atlas.missed ? 'missed' : '')}">${icon('leaf', 16)}${atlas.missed ? '重练 ' + atlas.missed + ' 处' : '识图 ' + atlas.passed + '/' + atlas.figures.length}</a>` : ''}
            <a class="link report-entry" href="${href('report')}">${icon('chart', 16)}学习报告</a>
          </div>
        </details>
        <div class="daily-tools">
          <a class="link deck-entry" href="${deck}" title="今日已背 ${cards} 张卡片">${dueCards ? '复习 ' + dueCards + ' 张' : '背卡'}</a>
          <a class="btn" href="${href(action[0], action[1])}" title="${desc}">${action[2]}${icon('arrow', 16)}</a>
        </div>
      </section>`;
    }
    return `<section class="panel daily-plan" aria-label="每日学习计划">
      <div class="goal-ring" style="--progress:${Math.min(100, pct(answers, state.goal))}%">${icon(remaining ? 'bolt' : 'check', 23)}</div>
      <div class="daily-copy"><h2>${remaining ? '今日目标' : '今日达标'} <span><b>${answers}</b> / ${state.goal} 题</span><button data-act="plan" title="设置每日目标" aria-label="设置每日目标">${icon('tune', 17)}</button></h2>
      <p>${desc}</p></div>
      <div class="daily-tools">
        <a class="link deck-entry" href="${deck}">${icon('flip', 18)}${cards >= 5 && dueCards ? '到期 ' + dueCards + ' 张' : '背卡 ' + cards + '/5'}</a>
        <a class="btn ${remaining ? 'primary' : 'tinted'}" href="${href(action[0], action[1])}">${action[2]}${icon('arrow', 17)}</a>
      </div></section>`;
  }
  function planForm() {
    return `<form id="plan-form" class="study-form">
      <fieldset><legend>每天想练几题？</legend><div class="chip-set">${goals.map((n) => `<label><input type="radio" name="goal" value="${n}" ${state.goal === n ? 'checked' : ''}><span>${n} 题</span></label>`).join('')}</div></fieldset>
      <label>每日练习范围<select name="scope"><option value="auto">跟随学习进度</option><option value="all" ${state.scope === 'all' ? 'selected' : ''}>全册</option>${courseOptions(state.scope, true)}</select></label>
      <p>跟随进度时，优先订正往日错题、回访到期题，再从最近阅读和已学的课节选题。选定章节后只推荐该范围内的题。</p>
      <p>当天提交的所有练习都计入目标，包括简答自评和重练。每天零点更新，背卡单独统计。</p>
      <button class="btn primary">保存计划${icon('check', 17)}</button></form>`;
  }
  function noteForm(id) {
    const r = state.log[id] || {};
    const q = byQuestion.get(id);
    const prompts = {
      bio7a: '看到放大倍数，先看目镜再看物镜。',
      zh7a: '品词时先写语境义，再说明表达效果。',
      geo7a: '算实际距离时，先把图上距离和比例尺的单位统一。',
      english: '用现在进行时，先选 am、is 或 are，再用动词的 -ing 形式。',
    };
    return `<form id="mistake-form" data-id="${id}" class="study-form">
      <p>${q.topic?.name || q.l.name} · ${practice.kinds[q.kind]}</p>
      <fieldset><legend>这次卡在哪里？</legend><div class="chip-set">${[...causes, ''].map((c) => `<label><input type="radio" name="cause" value="${c}" ${(r.cause || '') === c ? 'checked' : ''}><span>${c || '暂不分类'}</span></label>`).join('')}</div></fieldset>
      <label>给下次的自己留句话<textarea name="note" rows="4" maxlength="240" placeholder="${prompts[course.id] || '下次遇到这道题，先想想哪一步？'}">${escape(r.note || '')}</textarea></label>
      <button class="btn primary">保存记录${icon('check', 17)}</button></form>`;
  }
  function pointDetail(q) {
    const p = q.topic;
    if (!p) return `<a href="${topicURL(q)}" class="link">返回课文 · ${q.l.name}</a>`;
    return `<details class="topic-detail"><summary>${icon('book', 16)}回看考点 · ${p.name} ${icon('down', 15)}</summary>
      ${guide.marks(p)}<p>${p.desc}</p>${p.l.cards ? `<p class="zh-frame">${p.l.cards[p.i].frame}</p>` : ''}${guide.example(p)}
      ${state.notes[p.id] ? `<p class="saved-note">我的笔记　${escape(state.notes[p.id])}</p>` : ''}
      ${labs.reviewLink(q)}
      <div>${plateLink(p)}<a class="link" href="${pointURL(p)}">${p.l.cards ? '定位题型' : '定位课文'}${icon('right', 15)}</a>${star(p.id)}</div>
      </details>`;
  }
  function plateLink(p) {
    const part = p.l.atlasParts?.[p.i];
    return part
      ? `<a class="link topic-plate" href="${href('lesson', p.l.id)}/atlas-${part}">${icon('leaf', 15)}看图解</a>`
      : '';
  }
  function feedback(q) {
    const r = state.log[q.id];
    const status = r.due
      ? `<span class="next-date">${shortDate(r.due)} 回访</span>`
      : r.stage === intervals.length
        ? `<span class="next-date">已完成 3 次回访</span>`
        : '';
    return `<div class="quiz-followup">${pointDetail(q)}
      <div class="followup-tools">${q.good ? status || `<button data-act="mark" data-id="${q.id}" class="link">${icon('retry', 16)}没把握，明天再练</button>` : `<button class="link" data-act="reason" data-id="${q.id}">${icon('pen', 16)}${r.cause || (r.note ? '编辑记录' : '记下错因')}</button>`}</div></div>`;
  }
  const tabs = { open: '待订正', due: '今日回访', later: '待回访', done: '已巩固' };
  function selectedTab(param) {
    return Object.hasOwn(tabs, param) ? param : 'open';
  }
  function reviewList(param, filters) {
    const set = model.reviews(state)[selectedTab(param)];
    return set.filter(
      (q) =>
        model.matches(q, filters.scope) && (!filters.cause || state.log[q.id]?.cause === filters.cause),
    );
  }
  function mistakeCard(q, tab) {
    const r = state.log[q.id] || {};
    const status =
      tab === 'open'
        ? r.wrongDay
          ? shortDate(r.wrongDay) + ' 答错'
          : '待订正'
        : tab === 'done'
          ? '已完成 3 次回访'
          : (r.marked ? '主动标记 · ' : '') + shortDate(r.due) + ' · 第 ' + (r.stage + 1) + ' 次回访';
    return `<article class="mistake" data-question="${q.id}">
        <div class="mistake-meta"><a href="${topicURL(q)}" class="link">${label(q.l.i)} · ${q.l.name}${icon('right', 15)}</a><span>${status}</span></div>
        <h3><span class="question-type">${practice.kinds[q.kind]}</span>${practice.prompt(q)}</h3>
        <div class="review"><details><summary>查看解析${icon('down', 16)}</summary>${practice.media(q)}
          <div class="explain">${r.previous ? `<p class="previous">上次错答　${escape(r.previous)}</p>` : ''}${practice.rationale(q, r.previous)}</div>
          ${q.topic ? `<p>关联考点 · ${q.topic.name}　${q.topic.desc}</p>${plateLink(q.topic)}` : ''}
          ${labs.reviewLink(q)}
          ${r.note ? `<p class="saved-note">订正笔记　${escape(r.note)}</p>` : ''}
          </details>
          ${r.n ? `<button class="link cause-link" data-act="reason" data-id="${q.id}">${icon('pen', 15)}${r.cause || (r.note ? '编辑记录' : '记错因')}</button>` : ''}
          <a class="btn tinted" href="${href('quiz', 'q-' + q.id)}">重练</a></div>
      </article>`;
  }
  function mistakes(param, filters) {
    const tab = selectedTab(param),
      sets = model.reviews(state);
    const list = reviewList(tab, filters);
    const size = 5;
    const pages = Math.ceil(list.length / size);
    const page = Math.max(0, Math.min(pages - 1, filters.page || 0));
    const start = page * size;
    const hasRecords = Object.values(sets).some((set) => set.length);
    const empties = {
      open: ['暂时没有错题', '答错的题目会出现在这里，订正后自动安排回访。'],
      due: [
        '今天没有到期题',
        sets.later.length
          ? `下一次回访在 ${shortDate(state.log[sets.later[0].id].due)}。`
          : '有新的回访任务时，可以在这里集中练习。',
      ],
      later: ['还没有安排回访', '订正错题或在答对后点“没把握”，明天就能再试一次。'],
      done: ['还没有完成三次回访的题', '每次到期后都能答对，就会移到这里。'],
    };
    const action = tab === 'open' ? 'errors' : 'due';
    return (
      pageTitle('errors', '错题本') +
      (hasRecords ? `<div role="navigation" class="review-tabs" aria-label="复习进度">${Object.entries(tabs)
        .map(
          ([key, t]) =>
            `<a ${tab === key ? 'aria-current="page"' : ''} href="${href('mistakes', key === 'open' ? '' : key)}">${t}${sets[key].length ? ` <b>${sets[key].length}</b>` : ''}</a>`,
        )
        .join('')}</div>` : '') +
      (sets[tab].length ? `<div class="review-filters">
        <select id="review-scope" aria-label="筛选错题章节"><option value="all">全部章节</option>${courseOptions(filters.scope)}</select>
        <select id="review-cause" aria-label="筛选错因"><option value="">全部错因</option>${causes.map((c) => `<option ${filters.cause === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
        ${list.length && ['open', 'due'].includes(tab) ? `<a class="btn primary" href="${href('quiz', action)}">${icon('retry', 18)}${tab === 'open' ? '集中订正' : '开始回访'} · ${list.length} 题</a>` : ''}
      </div>` : '') +
      (list.length
        ? list.slice(start, start + size).map((q) => mistakeCard(q, tab)).join('')
        : sets[tab].length
          ? `<div class="panel empty"><h2>当前筛选条件下没有题目</h2><button class="btn tinted" data-act="clearFilters">清除筛选</button></div>`
          : empty('check', ...empties[tab], href('practice'), '去练习')) +
      (pages > 1 ? `<div class="review-pages" role="group" aria-label="错题翻页">
        <button class="link" data-act="reviewPage" data-id="${page - 1}" ${!page ? 'disabled' : ''}>${icon('left', 16)}上一页</button>
        <span aria-live="polite">${start + 1}–${Math.min(list.length, start + size)} / ${list.length} 题</span>
        <button class="link" data-act="reviewPage" data-id="${page + 1}" ${page + 1 === pages ? 'disabled' : ''}>下一页${icon('right', 16)}</button>
      </div>` : '') +
      `<details class="reading-index practice-note"><summary>如何安排回访${icon('down', 16)}</summary>
        <p>订正后，隔 1 天、3 天、7 天各复习一次。提前练对不跳级，回访答错会重新安排。</p></details>`
    );
  }
  function chart() {
    const days = week(state);
    const answers = days.reduce((n, d) => n + d.answers, 0),
      correct = days.reduce((n, d) => n + d.correct, 0);
    const active = days.filter((d) => d.answers || d.cards).length;
    if (!active) return '';
    const metric = answers ? 'answers' : 'cards';
    const top = Math.max(answers ? state.goal : 5, ...days.map((d) => d[metric]));
    return `<section class="panel report-section week-report"><div class="report-title"><h2>近 7 天</h2><span>练习或背卡 ${active} 天</span></div>
      <div class="week-chart" aria-label="${answers ? '每日答题数' : '每日背卡数'}">${days.map((d, i) => `<div aria-label="${shortDate(d.date)}答题 ${d.answers} 道，答对 ${d.correct} 道，背卡 ${d.cards} 张"><b>${d[metric] || ''}</b><div class="column"><i style="height:${d[metric] ? Math.max(3, pct(d[metric], top)) : 0}%"></i></div><small>${i === 6 ? '今天' : Number(d.date.slice(5, 7)) + '/' + Number(d.date.slice(8))}</small></div>`).join('')}</div>
      <div class="week-totals">${answers ? `<span>答题 <b>${answers}</b></span><span>正确率 <b>${rate(correct, answers)}</b></span>` : ''}<span>背卡 <b>${days.reduce((n, d) => n + d.cards, 0)}</b></span></div></section>`;
  }
  function weakItem(g) {
    const { topic: p, l } = g;
    const tag = g.open ? g.open + ' 题待订正' : g.due ? g.due + ' 题到期' : '巩固中';
    return `<article class="weak-item">
      <div><h3><a href="${p ? pointURL(p) : href('lesson', l.id)}">${p?.name || l.name}${icon('right', 15)}</a></h3>
      <p>${label(l.i)} · ${l.name}${g.n ? '　答对 ' + g.hits + ' / ' + g.n + ' 次' : ''}</p></div>
      <span class="status-chip ${g.open ? 'needs' : ''}">${tag}</span>
      <a class="btn tinted" href="${href('quiz', 'topic~' + g.id)}">练 ${g.items.length} 题</a>
    </article>`;
  }
  function chapterSection(ch) {
    const pool = questions.filter((q) => q.l.i === ch.i);
    const metrics = (list) => {
      const n = list.reduce((s, q) => s + (state.log[q.id]?.n || 0), 0);
      const hits = list.reduce((s, q) => s + (state.log[q.id]?.hits || 0), 0);
      const seen = list.filter((q) => state.attempts[q.id]).length;
      return `<span class="report-bar">${bar(seen, list.length)}<span>${seen} / ${list.length}</span></span><span>${rate(hits, n)}</span>`;
    };
    return `<details class="chapter-metric">
      <summary><strong>${icon('right', 14)}${label(ch.i)} · ${ch.name}</strong>${metrics(pool)}</summary>
      ${ch.lessons.map((l) => `<a href="${href('lesson', l.id)}"><span>${l.name}${icon('right', 14)}</span>${metrics(pool.filter((q) => q.l === l))}</a>`).join('')}
      </details>`;
  }
  function recap(record, fromResult = false) {
    if (!record) return '';
    const groups = model.sessionTopics(record);
    const missed = record.ids.length - record.score;
    const remaining = record.missed.filter((id) => state.errors.includes(id));
    const alternatives = model.transfer(state, record);
    const rows = groups.map(({ p, l, missed, unsure, id }) => {
      const desc = [
        missed.length ? missed.length + ' 题答错' : '',
        unsure.length ? unsure.length + ' 题没把握' : '',
      ]
        .filter(Boolean)
        .join(' · ');
      return `<div class="recap-point">
       <a href="${p ? pointURL(p) : href('lesson', l.id)}"><b>${p?.name || l.name}${icon('right', 15)}</b><small>${desc}</small></a>
       ${p ? `<a class="link" href="${href('recall', 'one~' + id)}">背卡</a>` : ''}
       <a class="link" href="${href('quiz', 'topic~' + id)}">练题</a>
      </div>`;
    });
    const menu = `<div class="recap-actions">
      ${alternatives.length ? `<a href="${href('quiz', 'transfer~' + record.stamp)}" class="btn ${fromResult ? 'primary' : 'tinted'}">${icon('shuffle', 17)}换题巩固 · ${alternatives.length} 题</a>` : ''}
      ${remaining.length ? `<a href="${href('quiz', 'retry~' + record.stamp)}" class="btn secondary">订正本组 · ${remaining.length} 题</a>` : ''}</div>`;
    const rest = missed - record.missed.length;
    return `<div class="recap-body">
      ${
        groups.length
          ? `<div class="recap-label">${fromResult ? '本组重点' : '当时需要巩固的考点'} <span>${groups.length} 个</span></div>
      ${rows.slice(0, 4).join('')}${rows.length > 4 ? `<details class="extra-points"><summary>其余 ${rows.length - 4} 个考点 ${icon('down', 15)}</summary>${rows.slice(4).join('')}</details>` : ''}
      ${menu}${alternatives.length ? '<p class="recap-tip">换题巩固会挑选同一考点下的其他题目。</p>' : ''}`
          : !rest && !fromResult
            ? '<p class="recap-tip">本组全部答对，没有标记需要回访的题。</p>'
            : ''
      }
      ${rest ? `<p class="recap-tip">本组有 ${rest} 道错题来自升级前的进度，仅保留分数。</p>` : ''}
      </div>`;
  }
  function recent() {
    const { sessionTypes, keepSessions } = window.Study;
    if (!state.sessions.length) return '';
    const row = (record) => {
      const first = byQuestion.get(record.ids[0]);
      const same = record.ids.every((id) => byQuestion.get(id).l === first.l);
      const title = sessionTypes[record.type];
      return `<details class="session-row">
        <summary><time datetime="${record.day}">${record.day === day() ? '今天' : shortDate(record.day)}</time><span>${title}${same ? `<small>${first.l.name}</small>` : ''}</span>
          <b>${record.score} / ${record.ids.length}</b>${icon('down', 16)}</summary>${recap(record)}</details>`;
    };
    return `<section class="panel report-section session-log">
      <div class="report-title"><h2>练习记录</h2><span>保留最近 ${keepSessions} 组</span></div>
      ${state.sessions.slice(0, 3).map(row).join('')}
      ${state.sessions.length > 3 ? `<details class="extra-points"><summary>查看更早的 ${state.sessions.length - 3} 组 ${icon('down', 15)}</summary>${state.sessions.slice(3).map(row).join('')}</details>` : ''}</section>`;
  }
  function atlasReport() {
    const s = model.atlasStatus(state);
    if (!s.total || !(s.known || s.missed || s.passed)) return '';
    const pending = s.figures.filter((f) => f.missed.length);
    return `<section class="report-section atlas-report">
      <div class="report-title"><h2>识图进度</h2><a class="link" href="${href('atlas', pending.length ? 'missed' : '')}">${pending.length ? '重练易错处' : '查看地图'}${icon('right', 16)}</a></div>
      <p>通过 ${s.passed} / ${s.figures.length} 幅　已掌握 ${s.known} / ${s.total} 处　待重练 ${s.missed} 处</p>
      <details class="report-breakdown"><summary>各章识图情况${icon('down',16)}</summary><div class="atlas-bars">${chapters
        .map((ch) => {
          const status = model.atlasStatus(state, ch.lessons);
          return `<a href="${href('atlas', 'ch' + ch.i)}"><span>${ch.station || label(ch.i)}</span>${status.known} / ${status.total}${bar(status.known, status.total)}</a>`;
        })
        .join('')}</div>
        <p>每处按本轮第一次点选记录，和答题正确率、背卡进度分开计算。</p></details>
      ${pending.length ? `<div class="atlas-pending">${pending.map(({ l, missed }) => `<a href="${href('lesson', l.id)}/atlas-missed">${l.plate.title} · ${missed.length} 处${icon('right', 15)}</a>`).join('')}</div>` : ''}
      </section>`;
  }
  function report() {
    const groups = model.weak(state);
    const sets = model.reviews(state);
    const totalKnown = Object.values(state.log).reduce((n, r) => n + r.n, 0);
    const causesUsed = causes
      .map((c) => [c, sets.open.filter((q) => state.log[q.id]?.cause === c).length])
      .filter(([, n]) => n)
      .sort((a, b) => b[1] - a[1]);
    const tasks = sets.open.length + sets.due.length;
    const flags = model.cardFlags(state);
    const hardCards = [...flags.difficult]
      .map((id) => byConcept.get(id))
      .filter((p) => p && state.recall[p.id] && state.recall[p.id].grade !== 'good');
    const activity = chart();
    const hasReviews = Object.values(sets).some((items) => items.length);
    const seen = Object.keys(state.attempts).length;
    const atlas = atlasReport();
    const activities = (state.labs.length || tasks) ? labs.report() : '';
    const sessions = recent();
    const showWelcome = !activity && !seen && !hasReviews && !groups.length &&
      !activities && !atlas && !sessions && !hardCards.length && !flags.due.size;
    const reviews = hasReviews ? `<section class="panel report-section">
      <div class="report-title"><h2>错题与回访</h2><a class="link" href="${href('mistakes')}">错题本${icon('right', 16)}</a></div>
      <div class="review-metrics">${Object.entries(tabs)
        .map(
          ([k, t]) =>
            `<a href="${href('mistakes', k === 'open' ? '' : k)}"><b>${sets[k].length}</b>${t}</a>`,
        )
        .join('')}</div>
      ${causesUsed.length ? `<p class="cause-stats">待订正错因　${causesUsed.map(([c, n]) => c + ' ' + n).join('　')}</p>` : ''}
      ${!tasks && sets.later.length ? `<p>下次回访在 ${shortDate(state.log[sets.later[0].id].due)}，提前练对不改变安排。</p>` : ''}
      </section>` : '';
    return (
      pageTitle('chart', '学习报告') +
      dailyPanel(true) +
      (showWelcome ? `<p class="report-welcome">${icon('leaf', 22)}完成练习后，这里会显示答题趋势和需要巩固的考点。</p>` : '') +
      (activity || reviews ? `<div class="report-top">${activity}${reviews}</div>` : '') +
      `${groups.length ? `<section class="panel report-section weak-report">
        <div class="report-title"><h2>重点巩固 <small>${groups.length}</small></h2><a class="link" href="${href('quiz', 'weak')}">集中练习${icon('arrow', 17)}</a></div>
        ${groups.slice(0, 3).map(weakItem).join('')}
        ${groups.length > 3 ? `<details class="weak-more"><summary>其余 ${groups.length - 3} 个考点${icon('down', 16)}</summary>${groups.slice(3).map(weakItem).join('')}</details>` : ''}
      </section>` : ''}
      ${
        hardCards.length || flags.due.size
          ? `<section class="panel report-section memory-report">
        <div class="report-title"><h2>背卡复习</h2><a class="link" href="${href('recall', flags.due.size ? 'due' : 'weak')}">开始回忆${icon('arrow', 16)}</a></div>
        <p>今天到期 ${flags.due.size} 张 · 尚未想起或不确定 ${hardCards.length} 张</p>
        <div class="memory-points">${hardCards
          .slice(0, 6)
          .map((p) => `<a href="${pointURL(p)}">${p.name}${icon('right', 14)}</a>`)
          .join('')}</div></section>`
          : ''
      }
      ${activities}${atlas}${sessions}
      ${seen ? `<details class="report-section chapter-report">
        <summary class="report-title"><h2>章节表现</h2><span>已练 ${seen} / ${questions.length} 道</span>${icon('down', 16)}</summary>
        <div class="metric-head"><span>点击展开课节</span><span>已练题数</span><span>正确率</span></div>
        ${chapters.map(chapterSection).join('')}
        <p>已练题数按不同题目计算。正确率计入每次提交，含简答自评。${state.answered > totalKnown ? '升级前的 ' + (state.answered - totalKnown) + ' 次作答缺少单题对错记录，仅计入累计成绩。' : ''}</p>
      </details>` : ''}
      <div class="report-foot"><span>${state.answered ? `累计答题 ${state.answered} 次 · 正确率 ${rate(state.correct, state.answered)}` : state.done.length ? `已学 ${state.done.length} 节` : ''}</span><button class="link" data-act="backup">${icon('file', 17)}备份与恢复</button></div>`
    );
  }
  return {
    dailyPanel,
    guide,
    recap,
    planForm,
    noteForm,
    feedback,
    pointURL,
    mistakes,
    report,
    selectedTab,
    reviewList,
    escape,
  };
};
