'use strict';
// A shared route for the three hands-on collections. The subject only draws the task itself.
window.studyLabs = ({
  info,
  course,
  chapters,
  lessons,
  state,
  model,
  trail,
  main,
  href,
  icon,
  label,
  save,
}) => {
  const all = lessons.filter((l) => l.lab);
  const enabled = all.length > 0;
  const done = (l) => state.labs.includes(l.id);
  const stats = (list) => list.filter(done).length;
  const title = info.lab;
  const symbol = info.symbol;
  const url = (id) => href('lab', id);
  const lessonUrl = (l) => href('lesson', l.id);
  const last = () => all.find((l) => l.id === state.lastLab);
  const suggested = () =>
    all.find((l) => l.id === state.lastLab && !done(l)) ||
    all.find((l) => l.id === state.last && !done(l)) ||
    all.find((l) => !done(l)) ||
    all[0];
  const captions = {
    english: '听懂小镇居民的话，试着点餐、指路和安排出行。',
    geo7a: '在地图和图表上动手试一试，观察条件改变后的结果。',
    zh7a: '圈出关键字，试着断句、排段落，再对照讲解。',
  };
  let stop;

  // A task reinforces its lesson. Only answering the original question can clear its mistake.
  function corrections() {
    const groups = new Map();
    for (const id of state.errors) {
      const q = model.byQuestion.get(id);
      if (!q?.l.lab) continue;
      if (!groups.has(q.l.id)) groups.set(q.l.id, []);
      groups.get(q.l.id).push(q);
    }
    return groups;
  }
  function reviewLink(q) {
    if (!q.l.lab || !state.errors.includes(q.id)) return '';
    return `<a class="link lab-review" href="${url(q.l.id)}/q-${q.id}">${icon(symbol, 16)}同课互动 · ${q.l.lab.title}${icon('right', 15)}</a>`;
  }

  function entry(l) {
    if (!l.lab) return '';
    return `<a class="lab-entry" href="${url(l.id)}">
      ${icon(symbol, 20)}<b>${title}</b><span>${l.lab.title}</span>
      <strong>${done(l) ? '已完成 · 再试' : '去试试'}${icon('arrow', 16)}</strong></a>`;
  }
  function profile() {
    return enabled
      ? `<a class="profile-atlas lab-profile" href="${url()}">${icon(symbol, 17)}${title}　已完成 ${stats(all)} / ${all.length} 项${icon('right', 16)}</a>`
      : '';
  }
  function report() {
    if (!enabled) return '';
    const l = suggested();
    const weak = corrections();
    return `<section class="panel report-section lab-report"><div>
      <h2>${icon(symbol, 20)}<a href="${url()}">${title}</a></h2>
      <span>已完成 ${stats(all)} / ${all.length} 项</span></div>
      ${
        weak.size
          ? `<a class="link" href="${url('weak')}">复习错题涉及的 ${weak.size} 节课${icon('right', 16)}</a>`
          : `<a class="link" href="${url(l.id)}">${done(l) ? '再试一次' : '接着做'} · ${l.lab.title} ${icon('right', 16)}</a>`
      }</section>`;
  }
  function counterpart(isLab) {
    if (!enabled || !trail.enabled) return '';
    return `<div class="lab-pair" role="group" aria-label="地理互动">
      <a href="${href('lab')}" ${isLab ? 'aria-current="page"' : ''}>${icon(symbol, 18)}${title}</a>
      <a href="${href('atlas')}" ${isLab ? '' : 'aria-current="page"'}>${icon('map', 18)}互动图鉴</a></div>`;
  }
  function render(id) {
    const selected = chapters.find((c) => id === 'ch' + c.i && c.lessons.some((l) => l.lab));
    const idx = selected?.i ?? (id && stop !== undefined ? stop : suggested().i);
    stop = idx;
    const current = 'ch' + idx;
    const weak = corrections();
    const mode = ['all', 'todo', 'weak'].includes(id) ? id : current;
    const chapter = chapters[idx];
    const tasks =
      mode === 'weak'
        ? all.filter((l) => weak.has(l.id)).sort((a, b) => weak.get(b.id).length - weak.get(a.id).length)
        : mode === 'all'
          ? all
          : mode === 'todo'
            ? all.filter((l) => !done(l))
            : all.filter((l) => l.i === idx);
    const heading =
      mode === 'weak'
        ? '错题相关'
        : mode === 'all'
          ? '全部任务'
          : mode === 'todo'
            ? '待完成'
            : chapter.name;
    const tally = stats(all);
    const filters = [
      [current, course.sprint ? '本专题' : '本章'],
      ['all', '全部任务'],
      ['todo', '待完成 ' + (all.length - tally)],
    ];
    if (weak.size || mode === 'weak') filters.push(['weak', '错题相关 ' + weak.size]);
    const taskURL = (l) => (mode === 'weak' ? url(l.id) + '/q-' + weak.get(l.id)[0].id : url(l.id));
    const map = chapters.length === 6;
    const suggestedTask = suggested();
    const start =
      mode === 'weak'
        ? tasks[0]
        : tasks.includes(suggestedTask) && !done(suggestedTask)
          ? suggestedTask
          : tasks.find((l) => !done(l)) || tasks[0];
    const action =
      mode === 'weak'
        ? '同课复习'
        : start && done(start)
          ? '再练一遍'
          : start && start === last()
            ? '继续挑战'
            : '开始挑战';
    main.innerHTML =
      counterpart(true) +
      `<div class="trail-heading">
        <div><h1>${title}</h1><p>${captions[course.id] || '任选一站，动手练习。'}</p></div>
        <div class="trail-tally"><b>${tally}</b> / ${all.length} 项已完成
        ${start ? `<a class="link" href="${taskURL(start)}">${action}${icon('arrow', 17)}</a>` : ''}</div>
      </div>
      <div class="trail-map lab-map${map ? '' : ' simple'}" role="group" aria-label="互动地图，所有站点均可进入">
        ${map ? trail.tracks() : ''}
        ${chapters
          .map((ch) => {
            const list = ch.lessons.filter((l) => l.lab);
            if (!list.length) return '';
            const count = stats(list),
              pass = count === list.length;
            const selected = mode === 'ch' + ch.i;
            return `<a data-stop="${ch.i}" href="${url('ch' + ch.i)}" style="${map ? trail.coords(ch.i) : ''}"
            aria-label="${label(ch.i)}，${ch.name}，已完成 ${count} / ${list.length} 项" ${selected ? 'aria-current="step"' : ''} class="${pass ? 'passed' : ''}">
            <strong>${pass ? icon('check', 22) : ch.i + 1}</strong><span>${ch.station || ch.name}</span></a>`;
          })
          .join('')}
      </div>
      <div class="trail-section">
        <div><small>${mode === 'todo' ? '还剩 ' + tasks.length + ' 项' : (mode === current ? label(idx) + '　·　' : '') + '已完成 ' + stats(tasks) + ' / ' + tasks.length + ' 项'}</small><h2>${heading}</h2></div>
        <div class="trail-filter" role="group" aria-label="互动范围">
          ${filters
            .map(
              ([k, caption]) =>
                `<a href="${url(k)}" ${k === mode ? 'aria-current="true"' : ''}>${caption}</a>`,
            )
            .join('')}
        </div>
      </div>
      <div class="lab-list">${tasks
        .map(
          (l) => `<div class="lab-line">
        <a href="${taskURL(l)}" class="lab-task"><span class="lab-index">${done(l) ? icon('check', 19) : String(all.indexOf(l) + 1).padStart(2, '0')}</span>
        <div><h3>${l.lab.title}</h3><p>${l.lab.intro}</p></div>${icon('arrow', 19)}</a>
        <div class="lab-line-foot">
          <a href="${lessonUrl(l)}">${icon('book', 15)}${l.name}</a>
          <span>${weak.has(l.id) ? '待订正 ' + weak.get(l.id).length + ' 题' : done(l) ? '已完成' : l === last() ? '上次练习' : ''}</span>
        </div></div>`,
        )
        .join('')}</div>
      ${tasks.length ? '' : `<div class="trail-empty">${icon('check', 28)}<p>${mode === 'weak' ? '没有待订正的错题。' : '所有互动任务都完成了。'}</p><a class="link" href="${url('all')}">再选一项${icon('right', 16)}</a></div>`}
      <p class="trail-help">${icon('bulb', 17)}随时可以重试。互动进度单独保存，练习成绩和课节进度保持不变。</p>`;
  }
  function mount(l, anchor) {
    stop = l.i;
    const original = anchor?.startsWith('q-') && model.byQuestion.get(anchor.slice(2));
    const reviewing = original && original.l === l && state.errors.includes(original.id);
    const idx = all.indexOf(l);
    const wasDone = done(l);
    state.lastLab = l.id;
    save();
    const next = [...all.slice(idx + 1), ...all.slice(0, idx)].find((item) => !done(item));
    const completion = () => `${icon('check', 17)}已完成 · ${stats(all)} / ${all.length} 项`;
    main.innerHTML = `<div class="lab-desk">
      <div class="lab-crumbs">
        <a href="${url('ch' + l.i)}">${icon('map', 18)}${title}</a>${icon('right', 15)}
        <span>${chapters[l.i].name}</span>
        <a href="${lessonUrl(l)}">${icon('book', 17)}看课文</a>
      </div>
      <article class="lab-paper">
        <div class="lab-meta"><span>${icon(symbol, 17)}任务 ${String(idx + 1).padStart(2, '0')}　/　${all.length}</span>
          <strong id="lab-status" role="status">${wasDone ? completion() : ''}</strong></div>
        <h1>${l.lab.title}</h1>
        <p class="lab-intro">${l.lab.intro}</p>
        <div id="lab-root"></div>
      </article>
      <div class="lab-steps">
        <a class="link" href="${lessonUrl(l)}">${icon('book', 17)}${l.name}</a>
        ${
          reviewing
            ? `<a class="link" href="${href('mistakes')}">${icon('errors', 17)}错题本</a>
          <a class="btn primary" id="lab-next" href="${href('quiz', anchor)}">重练原题${icon('arrow', 17)}</a>`
            : `<a class="link" href="${href('quiz', l.id)}">${icon('pen', 17)}本节练习</a>
          <a class="btn ${wasDone ? 'primary' : 'secondary'}" id="lab-next" href="${next ? url(next.id) : url('all')}">${next ? '下一项' : '全部任务'}${icon('arrow', 17)}</a>`
        }
      </div></div>`;
    const root = main.querySelector('#lab-root');
    function complete() {
      // A timer or a speech callback from a previous page cannot write to the active subject.
      if (!root.isConnected || done(l)) return;
      state.labs.push(l.id);
      save();
      main.querySelector('#lab-status').innerHTML = completion();
      main.querySelector('#lab-next').classList.replace('secondary', 'primary');
    }
    return l.lab.mount(root, { lesson: l, completed: wasDone, complete });
  }
  return { enabled, title, symbol, render, mount, entry, report, profile, counterpart, reviewLink };
};
