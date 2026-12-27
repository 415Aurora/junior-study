'use strict';
(() => {
  const practice = window.Practice;
  const $ = (id) => document.getElementById(id);
  const main = $('main'),
    modal = $('modal');
  const paths = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    book: '<path d="M12 6C8.5 3.6 5 3.5 2 4v15c3-.5 6.5-.4 10 2 3.5-2.4 7-2.5 10-2V4c-3-.5-6.5-.4-10 2ZM12 6v15"/>',
    cards:
      '<rect x="7" y="7" width="14" height="14" rx="2"/><path d="M3 16V5a2 2 0 0 1 2-2h11M11 12h6m-6 4h4"/>',
    pen: '<path d="M13 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7M18 3a2.1 2.1 0 1 1 3 3L12 15l-4 1 1-4z"/>',
    errors:
      '<path d="M6 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h13v18zm-2-2a2 2 0 0 1 2-2h13M10 8l4 4m0-4-4 4"/>',
    search: '<circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/>',
    arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
    left: '<path d="m15 6-6 6 6 6"/>',
    right: '<path d="m9 6 6 6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
    list: '<path d="M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13"/>',
    bolt: '<path d="m14 2-11 12h8l-1 8 11-12h-8z"/>',
    shuffle:
      '<path d="M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3.5m4-5C16 7 17 6 19 6h2m-3-3 3 3-3 3"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="M6 6l12 12M6 18 18 6"/>',
    star: '<path d="m12 2 3.1 6.4L22 9.5l-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 6.9-1.1Z"/>',
    bulb: '<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zm1 4h4M12 17v-5l-2-2m2 2 2-2"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Zm0 0v6h6M8 12h8m-8 4h6"/>',
    layers: '<path d="m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
    retry: '<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
    flip: '<path d="M4 8h15l-4-4m5 12H5l4 4"/>',
    leaf: '<path d="M3 21 14 10M6 17C1 5 16 6 21 3c0 10-2 19-15 14Z"/>',
  };
  const icon = (id, size = 20) =>
    `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[id]}</svg>`;
  const cn = (n) => (n < 10 ? '零一二三四五六七八九'[n] : n);
  const label = (i) => '第' + cn(i + 1) + '章';
  const nav = [
    ['home', '学习首页', 'home'],
    ['cards', '知识卡片', 'cards'],
    ['practice', '练习中心', 'pen'],
    ['mistakes', '错题本', 'errors'],
  ];
  let course, chapters, lessons, questions, concepts, state, key, route, param, game, toastTimer;
  let cardChapter = 'all',
    onlyFav = false,
    allOpen = false;
  const href = (page = 'home', id = '') => '#/' + course.id + '/' + page + (id ? '/' + id : '');
  const lessonLink = (id) => href('lesson', id);
  const pct = (done, total) => (total ? Math.round((done / total) * 100) : 0);
  const bar = (done, total) =>
    `<span class="bar" aria-hidden="true"><i style="width:${pct(done, total)}%"></i></span>`;
  const doneCount = (ls) => ls.filter((l) => state.done.includes(l.id)).length;
  const nextLesson = (ls) => ls.find((l) => !state.done.includes(l.id)) || ls[0];
  const art = (i) => {
    if (chapters[i].image)
      return `<span class="art" style="background-image:url(${chapters[i].image});background-size:contain;background-position:center"></span>`;
    return course.illustrations && i < 6
      ? `<span aria-hidden="true" class="art" style="background-image:url(${course.illustrations});background-position:${(i % 3) * 50}% ${Math.floor(i / 3) * 100}%"></span>`
      : '';
  };
  const completed = (l) => state.done.includes(l.id);
  function showToast(msg) {
    clearTimeout(toastTimer);
    $('toast').textContent = msg;
    $('toast').classList.add('visible');
    toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 2400);
  }
  function storageWarning() {
    $('storage-info').textContent = '浏览器存储不可用，本次记录仅在当前页面有效';
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      storageWarning();
    }
  }
  function setCourse(c) {
    course = c;
    document.documentElement.style.setProperty('--cover', 'url(' + c.cover + ')');
    key = 'qingya.study.v1.' + c.id;
    chapters = c.chapters.map((ch, i) => ({
      ...ch,
      i,
      lessons: ch.lessons.map((l, j) => ({ ...l, i, j })),
    }));
    lessons = chapters.flatMap((ch) => ch.lessons);
    questions = lessons.flatMap((l) => l.quiz.map((item, i) => practice.normalize(l, item, i)));
    concepts = lessons.flatMap((l) =>
      l.points.map(([name, desc], i) => ({ l, id: l.id + '-' + i, name, desc })),
    );
    state = {
      done: [],
      fav: [],
      errors: [],
      answered: 0,
      correct: 0,
      last: null,
      view: 'grid',
      attempts: {},
      pending: null,
    };
    try {
      Object.assign(state, JSON.parse(localStorage.getItem(key)));
    } catch {
      storageWarning();
    }
    state.errors = state.errors.filter((id) => questions.some((q) => q.id === id));
    state.done = state.done.filter((id) => lessons.some((l) => l.id === id));
    state.fav = state.fav.filter((id) => concepts.some((c) => c.id === id));
    if (state.pending && !state.pending.ids?.every((id) => questions.some((q) => q.id === id)))
      state.pending = null;
    cardChapter = 'all';
    onlyFav = false;
    allOpen = false;
    game = null;
  }
  function renderHeader() {
    const active =
      route === 'lesson'
        ? 'home'
        : route === 'quiz'
          ? param === 'errors' || param?.startsWith('q-')
            ? 'mistakes'
            : 'practice'
          : route;
    $('header').innerHTML = `<div class="head wrap">
  <a class="brand" href="${href()}"><img src="assets/logo.svg" alt="">青芽自习室</a>
  <nav>${nav.map(([page, title, ico]) => `<a href="${href(page)}" ${active === page ? 'aria-current="page"' : ''}>${icon(ico)}${title}${page === 'mistakes' && state.errors.length ? `<b>${state.errors.length}</b>` : ''}</a>`).join('')}</nav>
  <div class="tools">
    <button class="search" data-act="search" aria-label="搜索知识点">${icon('search', 19)}<span>搜索知识点</span><kbd>/</kbd></button>
    <button class="user" data-act="profile" aria-label="我的学习记录"><img src="assets/avatar.svg" alt=""></button>
  </div></div>`;
  }
  function renderHome() {
    const last = lessons.find((l) => l.id === state.last && !completed(l)) || nextLesson(lessons);
    const finished = doneCount(lessons) === lessons.length;
    main.innerHTML = `<section class="hero">
    <div class="scenery" style="background-image:url(${course.cover})"></div>
    <div class="intro">
      ${window.courses.length > 1 ? '<button class="edition" data-act="profile">' : '<div class="edition">'}${icon('book', 17)}${course.grade}<i></i>${course.subject}<i></i>${course.edition}${window.courses.length > 1 ? icon('down', 15) + '</button>' : '</div>'}
      <h1>${course.title[0]}<em>${course.title[1]}<svg viewBox="0 0 126 17" preserveAspectRatio="none" aria-hidden="true"><path d="M3 12Q58 -3 122 8Q126 9 122 14Q52 8 4 17Q-2 17 3 12" fill="#f9cc56"/></svg></em>${course.title[2]}</h1>
      <p>${course.intro}</p>
      <div class="actions"><a class="btn primary" href="${lessonLink(last.id)}">${finished ? '重新复习' : state.last || state.done.length ? '继续学习' : '开始学习'}${icon('arrow', 19)}</a><a class="btn secondary" href="${href('quiz', 'random')}">${icon('shuffle', 18)}随机练习</a></div>
    </div>
  </section>
  <section class="catalog">
    <div class="section-head">
      <h2>${icon('book', 26)}章节学习</h2>
      <div class="overall">已学 <strong>${doneCount(lessons)}</strong> / ${lessons.length} 节 ${bar(doneCount(lessons), lessons.length)}</div>
      <div class="switch">${['grid', 'list'].map((v, i) => `<button title="${i ? '列表' : '网格'}视图" aria-label="${i ? '列表' : '网格'}视图" aria-pressed="${v === state.view}" data-act="view" data-id="${v}">${icon(v, 18)}</button>`).join('')}</div>
    </div>
    <div class="chapters ${state.view}">${chapters.map(chapterCard).join('')}</div>
  </section>`;
  }
  function chapterCard(ch) {
    const total = ch.lessons.length,
      done = doneCount(ch.lessons);
    const target = ch.lessons.find((l) => l.id === state.last && !completed(l)) || nextLesson(ch.lessons);
    return `<a class="chapter c${ch.i}" href="${lessonLink(target.id)}">
    ${art(ch.i)}<div class="chapter-text">
    <span class="tag">${label(ch.i)}</span>
    <h3 class="${ch.name.length > 9 ? 'long' : ''}">${ch.name}</h3>
    <div class="meta">${icon('book', 15)}${total} 节课程<span>·</span>${questions.filter((q) => q.l.i === ch.i).length} 道练习</div></div>
    <div class="chap-progress ${done === total ? 'complete' : ''}">${bar(done, total)}<span>${pct(done, total)}%</span></div>
    ${icon('right', 18)}
  </a>`;
  }
  function renderLesson(l) {
    const ch = chapters[l.i],
      next = lessons[lessons.indexOf(l) + 1];
    state.last = l.id;
    save();
    main.innerHTML = `<div class="crumbs"><a href="${href()}">章节学习</a>${icon('right', 16)}${ch.name}</div>
  <div class="reader">
    <aside class="panel">
      <h2>${icon('book')}课程目录</h2>
      ${chapters
        .map(
          (
            c,
          ) => `<details ${c.i === l.i ? 'open' : ''}><summary>${label(c.i)}　${c.name}${icon('down', 16)}</summary>
        ${c.lessons.map((a) => `<a class="lesson-link" href="${lessonLink(a.id)}" ${a === l ? 'aria-current="page"' : ''}><span>${a.j + 1}. ${a.name}</span>${completed(a) ? icon('check', 17) : ''}</a>`).join('')}</details>`,
        )
        .join('')}
    </aside>
    <article class="panel lesson">
      <div class="meta">${label(l.i)} · 第${cn(l.j + 1)}节 <span> / </span> ${course.edition}教材 第 ${l.page} 页</div>
      <h1>${l.name}</h1>
      <p class="lead">${l.lead}</p>
      ${l.widget ? '<div id="widget"></div>' : ''}
      ${
        l.reference
          ? `<div class="sources"><strong>${icon('book', 17)}对照复习</strong>
      ${l.reference.workbook ? `<p>《初中必刷题 · 狂K重点》 第 ${l.reference.workbook} 页<br>《53 初中同步 · 吃透重难点》 ${l.reference.review} 页</p>` : ''}
      <small>${l.reference.topics}</small>
      ${
        l.summary
          ? `<details class="summary-table"><summary>${icon('grid', 17)}考点速查 · ${l.summary.title}${icon('down', 16)}</summary>
        <div class="study-table"><table><thead><tr>${l.summary.rows[0].map((s) => `<th scope="col">${s}</th>`).join('')}</tr></thead>
        <tbody>${l.summary.rows
          .slice(1)
          .map((row) => `<tr>${row.map((s) => `<td>${s}</td>`).join('')}</tr>`)
          .join('')}</tbody></table></div>
        <button type="button" data-act="cover" aria-pressed="false" class="link">遮住答案自测</button></details>`
          : ''
      }</div>`
          : ''
      }
      <div class="lesson-tools"><span>${l.points.length} 个知识点</span><a class="link" href="${href('quiz', l.id)}">${icon('pen', 17)}随堂练习 · ${l.quiz.length} 题${icon('right', 15)}</a></div>
      ${l.points.map(([name, text], i) => `${i === 0 || (l.reference && (i === 4 || i === 8)) ? `<h2>${icon(i === 0 ? 'layers' : i === 4 ? 'book' : 'bulb', 22)}${i === 0 ? '核心知识' : i === 4 ? '重点讲解' : '辨析与应用'}</h2>` : ''}<section id="point-${i}" class="point"><h3><span>${i + 1}</span>${name} ${star(l.id + '-' + i)}</h3><p>${text}</p></section>`).join('')}
      <div class="tip"><b>${icon('bulb', 18)}易错提醒</b>${l.tip}</div>
      <details class="think"><summary><b>想一想</b>${l.think[0]}${icon('down', 18)}</summary><p>${l.think[1]}</p></details>
      <div class="lesson-actions"><button class="btn ${completed(l) ? 'tinted' : 'secondary'}" data-act="finish" data-id="${l.id}" aria-pressed="${completed(l)}">${icon('check', 18)}${completed(l) ? '已学完' : '标记学完'}</button>
      <a class="btn primary" href="${href('quiz', l.id)}">${icon('pen', 18)}随堂练习 · ${l.quiz.length} 题</a></div>
      <a class="next" href="${next ? lessonLink(next.id) : href()}">${next ? '下一节　' + next.name : '返回章节学习'}${icon('arrow', 18)}</a>
    </article>
  </div>`;
    if (l.widget) window.renderWidget($('widget'), l.widget);
  }
  function star(id) {
    const active = state.fav.includes(id);
    return `<button class="star" data-act="star" data-id="${id}" aria-pressed="${active}" aria-label="${active ? '取消收藏' : '收藏知识点'}" title="${active ? '取消收藏' : '收藏知识点'}">${icon('star', 20)}</button>`;
  }
  function pageTitle(ico, title, desc) {
    return `<div class="page-title"><h1>${icon(ico, 28)}${title}</h1><p>${desc}</p></div>`;
  }
  function empty(ico, title, desc, link, text) {
    return `<div class="panel empty">${icon(ico, 44)}<h2>${title}</h2><p>${desc}</p><a class="btn primary" href="${link}">${text}${icon('arrow', 18)}</a></div>`;
  }
  function renderCards() {
    const list = concepts.filter(
      (c) =>
        (cardChapter === 'all' || c.l.i === Number(cardChapter)) &&
        (!onlyFav || state.fav.includes(c.id)),
    );
    main.innerHTML =
      pageTitle('cards', '知识卡片', '先试着用自己的话解释，再点开卡片核对。') +
      `<div class="filters"><select id="chapter" aria-label="按章节筛选"><option value="all">全部章节</option>${chapters.map((c) => `<option value="${c.i}" ${Number(cardChapter) === c.i ? 'selected' : ''}>${label(c.i)}　${c.name}</option>`).join('')}</select>
    <button class="filter" data-act="onlyFav" aria-pressed="${onlyFav}">${icon('star', 17)}已收藏 ${state.fav.length}</button>
    <button class="link end" data-act="openAll">${allOpen ? '全部收起' : '全部展开'} (${list.length})</button></div>
    <div class="card-grid">${list
      .map(
        (c) => `<div class="panel flash c${c.l.i}">${star(c.id)}
      <details ${allOpen ? 'open' : ''}><summary><span class="tag">${label(c.l.i)} · 第${cn(c.l.j + 1)}节</span><strong>${c.name}</strong><span class="hint">${icon('flip', 15)}<span>查看释义</span></span></summary>
      <p>${c.desc}</p><a class="link" href="${lessonLink(c.l.id)}">${c.l.name}${icon('right', 16)}</a></details></div>`,
      )
      .join('')}</div>` +
      (list.length
        ? ''
        : empty(
            'star',
            '当前范围还没有收藏',
            '点知识点旁的星标，就能把它留在这里。',
            href('cards'),
            '浏览所有卡片',
          ));
  }
  const inRange = (q, range) => range === 'all' || range === 'ch' + q.l.i || range === q.l.id;
  const inKind = (q, kind) => kind === 'all' || kind === q.kind;
  function renderPractice() {
    const done = questions.filter((q) => state.attempts[q.id]).length;
    const typeCount = new Set(questions.map((q) => q.kind)).size;
    main.innerHTML =
      pageTitle(
        'pen',
        '练习中心',
        `共 ${questions.length} 道题，${typeCount} 种题型。客观题自动判分，简答题对照得分点自评。`,
      ) +
      (state.pending
        ? `<a class="continue panel" href="${href('quiz', 'resume')}">${icon('retry', 18)} 继续上次练习 <span>已完成 ${state.pending.index} / ${state.pending.ids.length} 题</span>${icon('arrow', 18)}</a>`
        : '') +
      `<section class="panel builder">
      <div class="builder-head"><h2>${icon('shuffle', 21)} 自选练习</h2><span>已练 ${done} / ${questions.length} 题</span></div>
      <div class="builder-fields">
      <label>练习范围<select id="range"><option value="all">全册</option>${chapters.map((c) => `<optgroup label="${label(c.i)} · ${c.name}"><option value="ch${c.i}">${label(c.i)} · 整章</option>${c.lessons.map((l) => `<option value="${l.id}">${l.name}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label>题型<select id="kind"></select></label>
      <label>每组题量<select id="amount"></select></label>
      <a id="begin" class="btn primary">开始练习${icon('arrow', 18)}</a>
      </div>
      <p id="pool-info" aria-live="polite"></p>
    </section>
    <div class="section-head"><h2>${icon('book', 23)}同步练习</h2></div>
    <div class="card-grid">${chapters
      .map(
        (ch) => `<div class="panel set c${ch.i}">
      <div class="set-title">${art(ch.i)}<span class="tag">${label(ch.i)}</span><h3>${ch.name}</h3></div>
      ${ch.lessons.map((l) => `<a href="${href('quiz', l.id)}"><span>${l.name}</span><small>${l.quiz.length} 题</small>${icon('right', 16)}</a>`).join('')}
      <a class="link" href="${href('quiz', 'ch' + ch.i)}">整章练习 · ${ch.lessons.reduce((n, l) => n + l.quiz.length, 0)} 题${icon('arrow', 16)}</a></div>`,
      )
      .join('')}</div>`;
    const range = $('range'),
      kind = $('kind'),
      amount = $('amount');
    let preferred = 10;
    function update() {
      const eligible = questions.filter((q) => inRange(q, range.value));
      const old = kind.value;
      const types = Object.entries(practice.kinds).filter(([k]) => eligible.some((q) => q.kind === k));
      kind.innerHTML =
        '<option value="all">混合题型</option>' +
        types
          .map(
            ([k, name]) =>
              `<option value="${k}">${name} · ${eligible.filter((q) => q.kind === k).length} 题</option>`,
          )
          .join('');
      if (types.some(([k]) => k === old)) kind.value = old;
      const pool = eligible.filter((q) => inKind(q, kind.value));
      const n = pool.length;
      const sizes = [5, 10, 20, 30].filter((s) => s < n);
      amount.innerHTML =
        sizes.map((s) => `<option value="${s}">${s} 题</option>`).join('') +
        `<option value="all">全部 ${n} 题</option>`;
      amount.value = sizes.includes(preferred) ? String(preferred) : 'all';
      const unseen = pool.filter((q) => !state.attempts[q.id]).length;
      $('pool-info').textContent = `可练 ${n} 题，其中 ${unseen} 题未练。优先抽取练习次数少的题目。`;
      $('begin').href = href('quiz', ['mix', range.value, kind.value, amount.value].join('~'));
    }
    range.onchange = kind.onchange = update;
    amount.onchange = () => {
      preferred = Number(amount.value);
      update();
    };
    update();
  }
  function renderMistakes() {
    main.innerHTML =
      pageTitle(
        'errors',
        '错题本',
        `还有 ${state.errors.length} 道题待复习。再次答对后，题目会自动移出错题本。`,
      ) +
      (state.errors.length
        ? `<div class="filters"><a class="btn primary" href="${href('quiz', 'errors')}">${icon('retry', 18)}全部重练</a></div>` +
          state.errors
            .map((id) => questions.find((q) => q.id === id))
            .map(
              (q) => `<article class="panel mistake">
        <a class="link" href="${lessonLink(q.l.id)}">${label(q.l.i)} · ${q.l.name}${icon('right', 15)}</a>
        <h3><span class="question-type">${practice.kinds[q.kind]}</span>${practice.prompt(q)}</h3>
        <div class="review"><details><summary>查看解析${icon('down', 16)}</summary>${practice.media(q)}<div class="explain">${practice.rationale(q)}</div></details>
        <a class="btn tinted" href="${href('quiz', 'q-' + q.id)}">重练</a></div>
      </article>`,
            )
            .join('')
        : empty(
            'check',
            '暂时没有错题',
            '完成一组练习，看看哪些知识点还需要巩固。',
            href('practice'),
            '去练习',
          ));
  }
  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function startQuiz(id) {
    const pending = id === 'resume' ? state.pending : null;
    if (pending) id = pending.id;
    let pool,
      title,
      back = href('practice'),
      size;
    const ch = chapters.find((c) => 'ch' + c.i === id);
    let lesson = lessons.find((l) => l.id === id);
    if (id === 'random') {
      pool = questions;
      size = 10;
      title = '随机练习';
    } else if (id === 'errors' || id?.startsWith('q-')) {
      pool = questions.filter(
        (q) => state.errors.includes(q.id) && (id === 'errors' || id === 'q-' + q.id),
      );
      title = '错题重练';
      back = href('mistakes');
    } else if (ch) {
      pool = questions.filter((q) => q.l.i === ch.i);
      title = ch.name;
    } else if (lesson) {
      pool = questions.filter((q) => q.l === lesson);
      title = lesson.name;
      back = lessonLink(lesson.id);
    } else if (id?.startsWith('mix~')) {
      const [, range, kind, count] = id.split('~');
      pool = questions.filter((q) => inRange(q, range) && inKind(q, kind));
      title = kind === 'all' ? '混合练习' : practice.kinds[kind];
      size = count === 'all' ? pool.length : Number(count);
      if (!Number.isSafeInteger(size) || size <= 0) pool = [];
      lesson = lessons.find(
        (l) => l.id === range && pool.length === l.quiz.length && size >= pool.length,
      );
    }
    if (!pool?.length) {
      location.replace(back);
      return;
    }
    let selected;
    if (pending) {
      selected = pending.ids.map((qid) => questions.find((q) => q.id === qid));
    } else {
      selected = shuffle(pool);
      if (size && size < pool.length) {
        selected.sort((a, b) => (state.attempts[a.id] || 0) - (state.attempts[b.id] || 0));
        selected = selected.slice(0, size);
      }
    }
    game = {
      id,
      title,
      back,
      lesson,
      items: selected.map((q) => ({ ...practice.prepare(q, shuffle), order: [] })),
      index: pending?.index || 0,
      score: pending?.score || 0,
    };
    renderQuiz();
  }
  function renderQuiz() {
    const { title, back, items, index, score, lesson } = game;
    const q = items[index],
      total = items.length;
    window.scrollTo(0, 0);
    if (!q) {
      const wrong = total - score,
        next = lesson && lessons[lessons.indexOf(lesson) + 1];
      main.innerHTML = `<div class="quiz-wrap"><section class="panel result">
        <div class="score">${score} <small>/ ${total}</small></div>
        <h1>${score === total ? '全部答对！' : '本次练习完成'}</h1>
        <p>${wrong ? `${wrong} 道错题已收进错题本，看看解析再试一次吧。` : '这组知识点掌握得很好。'}</p>
        <div class="actions">${wrong ? `<a class="btn primary" href="${href('mistakes')}">去错题本</a>` : next ? `<a class="btn primary" href="${lessonLink(next.id)}">学习下一节${icon('arrow', 18)}</a>` : `<a class="btn primary" href="${href('practice')}">练习中心</a>`}
        ${game.id !== 'errors' && !game.id.startsWith('q-') ? '<button class="btn secondary" data-act="again">再练一组</button>' : ''}</div>
        <a class="link" href="${lesson ? back : href()}">${lesson ? '返回本节' : '回到首页'}</a>
      </section></div>`;
      return;
    }
    const answered = q.good !== undefined;
    const feedback =
      q.kind === 'short'
        ? q.good
          ? '自评 · 已掌握'
          : '自评 · 还需巩固'
        : q.good
          ? '回答正确！'
          : '再看看这道题';
    main.innerHTML = `<div class="quiz-wrap"><div class="quiz-head"><a href="${back}" class="link">${icon('left', 17)}退出练习</a><strong>${title}</strong><span>${index + 1} / ${total}</span></div>
      ${bar(index + (answered ? 1 : 0), total)}
      <section class="panel quiz" data-kind="${q.kind}">
      <div class="meta"><span class="question-type">${practice.kinds[q.kind]}</span>${label(q.l.i)} · ${q.l.name}</div>
      <h2>${practice.prompt(q)}</h2>
      ${practice.media(q)}
      ${practice.render(q, icon)}
      ${
        answered
          ? `<div role="status" class="explain ${q.good ? 'correct' : 'incorrect'}"><strong>${feedback}</strong>${practice.rationale(q)}</div>
          <div class="advance"><button class="btn primary" id="advance" data-act="advance">${index + 1 === total ? '查看结果' : '下一题'}${icon('arrow', 18)}</button></div>`
          : ''
      }
      </section></div>`;
    if (answered) {
      const next = $('advance');
      next.focus({ preventScroll: true });
      const bottom = next.getBoundingClientRect().bottom;
      const space = window.innerHeight - (window.innerWidth <= 700 ? 95 : 20);
      if (bottom > space) window.scrollBy(0, bottom - space);
    } else if (q.draft !== undefined) {
      main.querySelector('.review-answer').scrollIntoView({ block: 'center' });
    }
  }
  main.addEventListener('submit', (e) => {
    if (e.target.id !== 'response') return;
    e.preventDefault();
    const q = game.items[game.index];
    if (!q || q.good !== undefined) return;
    const values = practice.read(q, e.target, showToast);
    if (values === null) renderQuiz();
    else if (values) answer(values);
  });
  function answer(values) {
    const q = game.items[game.index];
    if (!q || q.good !== undefined) return;
    q.values = values;
    q.good = practice.grade(q, values);
    state.answered++;
    state.attempts[q.id] = (state.attempts[q.id] || 0) + 1;
    if (q.good) {
      game.score++;
      state.correct++;
      state.errors = state.errors.filter((id) => id !== q.id);
    } else if (!state.errors.includes(q.id)) state.errors.unshift(q.id);
    const end = game.index === game.items.length - 1;
    if (game.lesson && end && !completed(game.lesson)) state.done.push(game.lesson.id);
    if (game.id !== 'errors' && !game.id.startsWith('q-')) {
      state.pending = end
        ? null
        : { id: game.id, ids: game.items.map((x) => x.id), index: game.index + 1, score: game.score };
    }
    save();
    renderHeader();
    renderQuiz();
  }
  function showModal(title, content) {
    modal.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${title}</h2><button aria-label="关闭" data-act="close">${icon('close')}</button></div>${content}`;
    modal.showModal();
  }
  function profile() {
    showModal(
      '我的学习记录',
      `<div class="profile">
    <div><img alt="" src="assets/avatar.svg"><b>${course.subject} · ${course.grade} · ${course.edition}</b></div>
    ${window.courses.length > 1 ? `<div class="subjects">${window.courses.map((c) => `<a class="link" href="#/${c.id}/home">${c.subject} · ${c.grade}</a>`).join('')}</div>` : ''}
    <p>已学 ${doneCount(lessons)} / ${lessons.length} 节</p>${bar(doneCount(lessons), lessons.length)}
    <section><a href="${href('practice')}"><b>${state.answered}</b>累计答题</a>
    <a href="${href('practice')}"><b>${state.answered ? pct(state.correct, state.answered) + '%' : '—'}</b>正确率</a>
    <a href="${href('mistakes')}"><b>${state.errors.length}</b>待复习</a>
    <button data-act="favorites"><b>${state.fav.length}</b>收藏卡片</button></section>
    <small>${$('storage-info').textContent}。标记学完或做完本节随堂练习，即可记录学习进度。</small></div>`,
    );
  }
  function updateResults(value) {
    const kw = value.toLowerCase().trim();
    const contains = (text) => text.toLowerCase().includes(kw);
    const rows = lessons
      .filter((l) => contains(l.name) || contains(chapters[l.i].name))
      .map((l) => ({ l, title: l.name, desc: label(l.i) + ' · ' + chapters[l.i].name }));
    const points = concepts
      .filter((c) => contains(c.name) || contains(c.desc))
      .sort((a, b) => Number(contains(b.name)) - Number(contains(a.name)))
      .map((c) => ({
        l: c.l,
        title: c.name,
        desc: c.l.name + ' · ' + c.desc,
        point: c.id.split('-').pop(),
      }));
    const found = kw ? [...rows, ...points] : rows;
    $('results').innerHTML = found.length
      ? found
          .map(
            (r) =>
              `<a href="${lessonLink(r.l.id)}" data-point="${r.point ?? ''}">${icon(r.point === undefined ? 'book' : 'cards', 18)}<div><b>${r.title}</b><small>${r.desc}</small></div>${icon('right', 16)}</a>`,
          )
          .join('')
      : '<p>没有找到相关知识点，试试更短的关键词。</p>';
  }
  function openSearch() {
    showModal(
      '搜索知识点',
      `<label class="input">${icon('search')}<input type="search" id="query" autocomplete="off" aria-label="搜索课程和知识点" placeholder="输入章节、课程或关键词"></label><div id="results"></div>`,
    );
    const input = $('query');
    input.oninput = () => updateResults(input.value);
    input.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) $('results').querySelector('a')?.click();
    };
    input.focus();
    updateResults('');
  }
  function toggle(list, id) {
    const i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1);
    else list.push(id);
    save();
    return i === -1;
  }
  function navigate() {
    modal.close();
    const [, cid, page = 'home', id] = location.hash.split('/');
    const selected = window.courses.find((c) => c.id === cid) || window.courses[0];
    if (course !== selected) setCourse(selected);
    route = page;
    param = id;
    const l = lessons.find((l) => l.id === id);
    if (
      !['home', 'cards', 'practice', 'mistakes', 'lesson', 'quiz'].includes(page) ||
      (page === 'lesson' && !l)
    )
      route = 'home';
    document.title =
      (route === 'lesson' ? l.name : route === 'quiz' ? '练习' : nav.find((p) => p[0] === route)[1]) +
      ' · ' +
      course.subject +
      ' · 青芽自习室';
    renderHeader();
    main.className = 'wrap page-' + route;
    if (route === 'lesson') renderLesson(l);
    else if (route === 'cards') renderCards();
    else if (route === 'practice') renderPractice();
    else if (route === 'mistakes') renderMistakes();
    else if (route === 'quiz') startQuiz(id);
    else renderHome();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (a) {
      const target = a.getAttribute('href');
      modal.close();
      if (target === href('cards') && !a.hasAttribute('data-keep')) {
        cardChapter = 'all';
        onlyFav = false;
        allOpen = false;
      }
      if (target === location.hash) {
        e.preventDefault();
        navigate();
      }
      return;
    }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const { act, id } = btn.dataset;
    switch (act) {
      case 'cover': {
        const covered = btn.closest('.summary-table').classList.toggle('covered');
        btn.setAttribute('aria-pressed', String(covered));
        btn.textContent = covered ? '显示答案' : '遮住答案自测';
        break;
      }
      case 'view':
        state.view = id;
        save();
        renderHome();
        break;
      case 'profile':
        profile();
        break;
      case 'close':
        modal.close();
        break;
      case 'search':
        openSearch();
        break;
      case 'finish': {
        const done = toggle(state.done, id);
        btn.className = 'btn ' + (done ? 'tinted' : 'secondary');
        btn.setAttribute('aria-pressed', done);
        btn.innerHTML = icon('check', 18) + (done ? '已学完' : '标记学完');
        const link = main.querySelector('.lesson-link[aria-current]');
        if (done) link.insertAdjacentHTML('beforeend', icon('check', 17));
        else link.querySelector('svg')?.remove();
        showToast(done ? '已记录本节学习进度' : '已取消学完标记');
        break;
      }
      case 'favorites':
        modal.close();
        cardChapter = 'all';
        onlyFav = true;
        if (route === 'cards') renderCards();
        else location.hash = href('cards');
        break;
      case 'star': {
        toggle(state.fav, id);
        if (route === 'cards' && onlyFav) {
          renderCards();
          break;
        }
        btn.outerHTML = star(id);
        const filter = main.querySelector('.filter');
        if (filter) filter.innerHTML = icon('star', 17) + '已收藏 ' + state.fav.length;
        break;
      }
      case 'onlyFav':
        onlyFav = !onlyFav;
        renderCards();
        break;
      case 'openAll':
        allOpen = !allOpen;
        renderCards();
        break;
      case 'answer':
        answer([game.items[game.index].choices[Number(id)]]);
        break;
      case 'step':
        practice.step(game.items[game.index], Number(id), icon);
        break;
      case 'advance':
        game.index++;
        renderQuiz();
        break;
      case 'again':
        startQuiz(game.id);
        break;
    }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'chapter') {
      cardChapter = e.target.value;
      renderCards();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (
      !modal.open &&
      !e.target.closest('input,select,textarea') &&
      (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key === 'k'))
    ) {
      e.preventDefault();
      openSearch();
    }
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        modal.close();
    }
    const link = e.target.closest('[data-point]');
    if (link && link.dataset.point !== '') {
      const jump = () => {
        const el = $('point-' + link.dataset.point);
        el?.scrollIntoView({ block: 'center' });
        el?.classList.add('highlight');
      };
      if (location.hash === link.hash) requestAnimationFrame(jump);
      else window.addEventListener('hashchange', jump, { once: true });
    }
  });
  window.addEventListener('hashchange', navigate);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  navigate();
})();
