'use strict';
(() => {
  const practice = window.Practice;
  const $ = (id) => document.getElementById(id);
  const main = $('main'),
    modal = $('modal');
  const study = window.Study;
  let model, ui, recall, trail, sprint, labs, releaseLab, geography;
  let cardMode = 'all',
    guideFilter = 'all';
  let reviewFilters = { scope: 'all', cause: '' };
  const paths = {
    brush: '<path d="M10 14c-2.5-1-4 0-4.5 2C5 18 4 20 2 20c6 2 10-1 10-4ZM10 14C12 9 17 4 21 3c-1 5-5 10-9 13M13 10l3 3"/>',
    chat: '<path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-6 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm2 5h10m-10 4h7"/>',
    compass: '<circle cx="12" cy="12" r="9.5"/><path d="m16.5 7.5-3 6-6 3 3-6Z"/>',
    map: '<path d="M3 5 9 3l6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
    eye: '<path d="M2 12Q12-4 22 12 12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    hide: '<path d="m3 3 18 18M10 5q7-1 12 7l-3 4M6 6l-4 6q6 9 14 6M9 10q-1 6 5 5"/>',
    chart: '<path d="M3 3v18h18M8 16v-4m5 4V5m5 11V9"/>',
    tune: '<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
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
  const shelf = window.subjectShelf({ icon, showModal, storageWarning });
  const label = (i) => course.sprint ? '专题' + cn(i + 1) : '第' + cn(i + 1) + '章';
  const nav = [
    ['home', '学习首页', 'home'],
    ['atlas', '互动图鉴', 'map'],
    ['cards', '知识卡片', 'cards'],
    ['practice', '练习中心', 'pen'],
    ['mistakes', '错题本', 'errors'],
  ];
  let course, chapters, lessons, questions, concepts, state, key, route, param, game, toastTimer;
  let cardScope = 'all',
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
    return shelf.save(key, state);
  }
  function setCourse(c) {
    course = c;
    geography = c.id === 'geo7a';
    document.documentElement.dataset.course = c.id;
    document.documentElement.style.setProperty('--cover', 'url(' + c.cover + ')');
    ({ key, chapters, lessons, model, state } = shelf.activate(c));
    ({ questions, concepts } = model);
    trail = window.studyTrail({ model, state, chapters, icon, href, label, main });
    labs = window.studyLabs({ info: shelf.info(c), course, chapters, lessons, state, model, trail, main, href, icon, label, save });
    ui = window.studyUI({ model, state, chapters, icon, href, label, pct, bar, empty, pageTitle, star, labs, course });
    recall = window.studyRecall({ state, model, main, ui, icon, label, bar, href, star, save });
    sprint = c.sprint ? window.ChineseSprint({ course, chapters, lessons, main, model, ui, icon, href, state }) : null;
    cardMode = 'all';
    reviewFilters = { scope: 'all', cause: '' };
    cardScope = 'all';
    guideFilter = 'all';
    onlyFav = false;
    allOpen = false;
    game = null;
  }
  function renderHeader() {
    let active =
      route === 'lesson' && trail.enabled && location.hash.split('/')[4]?.startsWith('atlas-')
        ? 'atlas'
        : route === 'recall'
          ? 'cards'
          : route === 'lesson' || route === 'report' || route === 'phrases'
            ? 'home'
            : route === 'quiz'
              ? param === 'errors' || param === 'due' || param?.startsWith('q-')
                ? 'mistakes'
                : 'practice'
              : route;
    const links = (sprint?.nav || nav).filter(([page]) =>
      page === 'atlas' ? trail.enabled && !labs.enabled : page !== 'papers' || !labs.enabled);
    if (labs.enabled) {
      links.splice(1, 0, ['lab', labs.title, labs.symbol]);
      if (active === 'atlas') active = 'lab';
      if (active === 'papers') active = 'home';
    }
    $('header').innerHTML = `<div class="head wrap">
  <div class="brand-group"><a class="brand" href="${href()}"><img src="assets/logo.svg" alt="">青芽自习室</a>${shelf.trigger(course)}</div>
  <nav aria-label="主导航">${links
    .map(
      ([page, title, ico]) =>
        `<a href="${href(page)}" ${active === page ? 'aria-current="page"' : ''}>${icon(ico)}${title}${page === 'mistakes' && state.errors.length ? `<b>${state.errors.length}</b>` : ''}</a>`,
    )
    .join('')}</nav>
  <div class="tools">
    <button class="search" data-act="search" aria-label="搜索知识点">${icon('search', 19)}<span>搜索知识点</span><kbd>/</kbd></button>
    <button class="user" data-act="profile" aria-label="我的学习记录"><img src="assets/avatar.svg" alt=""></button>
  </div></div>`;
  }
  function resources() {
    if (!course.resources) return '';
    return `<section class="geo-resources" aria-label="地理专题">${course.resources.map(([url, name, hint, symbol]) =>
      `<a href="${url}" title="${hint}">${icon(symbol, 19)}<span>${name}</span>${icon('right',15)}</a>`
    ).join('')}</section>`;
  }
  function fieldworkIndex() {
    const list = lessons.filter(l => l.activity);
    if (!list.length) return '';
    return `<section class="field-index">
      <details class="field-fold"><summary>${icon('map',19)}探究与实践 <small>${list.length} 项</small>${icon('down',16)}</summary>
      <div class="field-list">${list.map(l => `<a href="${lessonLink(l.id)}/fieldwork">
        <small>${label(l.i)} · 第 ${l.activity.page} 页</small>
        <span>${l.activity.name}</span>${icon('right',17)}</a>`).join('')}</div></details>
      ${course.readings?.length ? `<details class="lesson-refs"><summary>教材与课程依据 ${icon('down',15)}</summary><ul class="lesson-links">${course.readings.map(readingLink).join('')}</ul></details>` : ''}
    </section>`;
  }
  function hero(actions) {
    const edition = course.subtitle || [course.grade, course.subject, course.edition];
    const caption = icon('book', 17) + edition.join('<i></i>') + (course.term ? ' ' + course.term : '');
    return shelf.strip(course) + `<section class="hero${sprint ? ' zh-hero' : ''}">
    <div class="scenery" style="background-image:url(${course.cover})"></div>
    <div class="intro">
      ${shelf.courses.length > 1 ? `<button class="edition" data-act="subjects" aria-haspopup="dialog" title="切换学科">${caption}${icon('down',15)}</button>` : `<div class="edition">${caption}</div>`}
      <h1>${course.title[0]}<em>${course.title[1]}<svg viewBox="0 0 126 17" preserveAspectRatio="none" aria-hidden="true"><path d="M3 12Q58 -3 122 8Q126 9 122 14Q52 8 4 17Q-2 17 3 12" fill="#f9cc56"/></svg></em>${course.title[2]}</h1>
      <p>${course.intro.split(/(?<=[，、。])/).map(sentence => `<span>${sentence}</span>`).join('')}</p>
      <div class="actions">${actions}</div>
    </div>
    </section>${ui.dailyPanel()}`;
  }
  function renderHome() {
    if (sprint) return sprint.home(hero, labs);
    const last = lessons.find((l) => l.id === state.last && !completed(l)) || nextLesson(lessons);
    const finished = doneCount(lessons) === lessons.length;
    const start = `<a class="btn primary" href="${lessonLink(last.id)}">${finished ? '重新复习' : state.last || state.done.length ? '继续学习' : '开始学习'}${icon('arrow', 19)}</a>`;
    const explore = labs.enabled
        ? `<a class="secondary" href="${href('lab')}">${labs.title}${icon('right', 16)}</a>`
        : `<a class="secondary" href="${href('quiz', 'random')}">随机练习${icon('right', 16)}</a>`;
    const sentences = course.id === 'english' && window.Phrases ? window.Phrases.entry(lessons, state, icon) : '';
    const dialogue = sentences && param === 'dialogue';
    const directory = sentences ? `<div class="en-directory" role="group" aria-label="英语目录">
      <a href="${href()}" ${dialogue ? '' : 'aria-current="page"'}>章节学习</a>
      <a href="${href('home', 'dialogue')}" ${dialogue ? 'aria-current="page"' : ''}>情景对话</a>
    </div>` : `<h2>${icon('book', 26)}章节学习</h2>`;
    const top = hero(geography ? start : start + (sentences || explore));
    if (dialogue) {
      main.innerHTML = top + window.EnglishDialogue.index(lessons, lessonLink, icon, directory);
      return;
    }
    const learned = doneCount(lessons);
    main.innerHTML = top + `<section class="catalog">
    <div class="section-head">
      ${directory}
      <div class="overall">${learned ? `已学 ${learned} / ${lessons.length} 节` : `共 ${lessons.length} 节`}</div>
      <div class="switch">${['grid', 'list'].map((v, i) => `<button title="${i ? '列表' : '网格'}视图" aria-label="${i ? '列表' : '网格'}视图" aria-pressed="${v === state.view}" data-act="view" data-id="${v}">${icon(v, 18)}</button>`).join('')}</div>
    </div>
    <div class="chapters ${state.view}">${chapters.map(chapterCard).join('')}</div>
  </section>${resources()}${fieldworkIndex()}`;
  }
  function chapterCard(ch) {
    const total = ch.lessons.length,
      done = doneCount(ch.lessons);
    const target = ch.lessons.find((l) => l.id === state.last && !completed(l)) || nextLesson(ch.lessons);
    return `<a class="chapter c${ch.i}" href="${lessonLink(target.id)}">
    ${art(ch.i)}<div class="chapter-text">
    <span class="tag">${label(ch.i)}<small> · ${total} 节</small></span>
    <h3 class="${ch.name.length > 9 ? 'long' : ''}">${ch.name}</h3>
    </div>
    ${done ? `<div class="chap-progress ${done === total ? 'complete' : ''}">${bar(done, total)}<span>${pct(done, total)}%</span></div>`
      : `<div class="chap-progress unstarted">${icon('right', 17)}</div>`}
  </a>`;
  }
  const bundles = (l) =>
    study.banks
      .filter((b) => l[b.field]?.length)
      .map((b) => ({
        title: sprint ? '练习' : b.title,
        name: sprint ? '专项练习' : study.sessionTypes[b.id],
        id: b.id === 'lesson' ? l.id : b.id + '~' + l.id,
        total: l[b.field].length,
        ico: b.icon,
      }));
  const bundleLinks = (l, location) =>
    bundles(l)
      .filter((_, i) => location === 'practice' || (location === 'bottom' ? i === 0 : i > 0))
      .map(({ title, name, id, total, ico }, i) => {
        const url = href('quiz', id);
        if (geography && location === 'practice')
          return `<a href="${url}" aria-label="${l.name}，${name} ${total} 题">${title}<span>${total} 题</span>${icon('right', 14)}</a>`;
        if (location === 'practice')
          return `<a href="${url}">${title} ${total} 题${icon('right', 14)}</a>`;
        const style = location === 'top' ? 'link' : 'btn ' + (i === 0 ? 'primary' : 'tinted');
        return `<a class="${style}" href="${url}">${icon(ico, 17)}${name} · ${total} 题</a>`;
      })
      .join('');
  function lessonPoint(p, expanded = true) {
    const { l, i, name, id, desc } = p;
    const section =
      i === 0
        ? ['layers', '基础概念']
        : i === 4
          ? ['book', '重点讲解']
          : i === 8
            ? ['bulb', '辨析与应用']
            : i === 12
              ? ['grid', '综合拓展']
              : null;
    return `${!geography && !sprint && !l.scene && section && (!i || l.reference) ? `<h2>${icon(section[0], 22)}${section[1]}</h2>` : ''}
      <section id="point-${i}" class="point">
        <h3><span>${String(i + 1).padStart(2, '0')}</span>
          <button class="point-name${p.guide?.level === 3 ? ' underlined' : ''}" aria-expanded="${expanded}" aria-controls="meaning-${i}" data-act="meaning" data-id="${i}"><strong>${name}</strong>${icon('down', 15)}</button>
          <div class="point-tools">${recall.noteButton(id)}${star(id)}</div>
        </h3>
        <div id="meaning-${i}" class="meaning"${expanded ? '' : ' hidden'}>${sprint ? sprint.detail(p, true) : `${ui.guide.marks(p, true)}<p>${desc}</p>${ui.guide.example(p)}`}${recall.noteText(id)}</div>
      </section>`;
  }
  const readingLink = ([title, url, location]) =>
    `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a><small>${location}</small></li>`;
  function fieldwork(task) {
    if (!task) return '';
    return `<details class="fieldwork" id="fieldwork"><summary>${icon('map',19)}<span>探究与实践 · ${task.name}</span>${icon('down',16)}</summary>
      <small>教材第 ${task.page} 页 · 同主题任务</small><p>${task.prompt}</p>
      <ol>${task.steps.map(step => `<li>${step}</li>`).join('')}</ol>
      <details><summary>对照参考思路 ${icon('down',15)}</summary><p>${task.example}</p></details>
      <ul class="lesson-links">${readingLink(task.source)}</ul></details>`;
  }
  function renderLesson(l, part, anchor) {
    const ch = chapters[l.i],
      next = lessons[lessons.indexOf(l) + 1];
    const index = Number(anchor?.match(/^(?:point|example|refs)-(\d+)$/)?.[1] || 0);
    const target = index < l.points.length ? index : 0;
    const drills = (geography ? ui.guide.quizLink(l.id, '3') : '') + bundleLinks(l, 'top');
    const workbook = l.reference?.workbook
      ? `<p>《初中必刷题 · 狂K重点》 第 ${l.reference.workbook} 页<br>《53 初中同步 · 吃透重难点》 ${l.reference.review} 页</p>
         <small>${l.reference.topics}</small>`
      : '';
    const references = l.sources?.length ? `<details class="lesson-refs"><summary>本节资料与出处 ${icon('down',15)}</summary>${geography ? `<small>${l.reference.topics}</small>` : ''}<ul class="lesson-links">${l.sources.map(readingLink).join('')}</ul></details>` : '';
    state.last = l.id;
    save();
    main.innerHTML = `<div class="crumbs"><a href="${href()}">${sprint ? '冲刺首页' : '章节学习'}</a>${icon('right', 16)}<span>${ch.name}</span>
      <a class="notes-jump" href="${lessonLink(l.id)}/notes">${sprint ? '题型卡' : '课文笔记'}${icon('down', 15)}</a>
      <button data-act="contents" aria-controls="contents" aria-expanded="false">${icon('list', 17)}目录</button></div>
  <div class="reader">
    <aside id="contents" aria-label="课程目录">
      <h2>${icon('book')}课程目录</h2>
      ${chapters
        .map(
          (
            c,
          ) => `<details ${c.i === l.i ? 'open' : ''}><summary>${label(c.i)}　${c.name}${icon('down', 16)}</summary>
        ${c.lessons.map((a) => `<a class="lesson-link" href="${lessonLink(a.id)}" ${a === l ? 'aria-current="page"' : ''}><span>${a.j + 1}. ${a.name}</span>${completed(a) ? icon('check', 17) : ''}</a>${a.activity ? `<a class="lesson-link field-link" href="${lessonLink(a.id)}/fieldwork"><span>实践 · ${a.activity.name}</span></a>` : ''}`).join('')}</details>`,
        )
        .join('')}
    </aside>
    <article class="lesson">
      <div class="lesson-heading"><div class="meta">${label(l.i)} · 第${cn(l.j + 1)}节 <span> / </span> ${l.subtitle || `${course.edition}教材 第 ${l.page} 页`}</div>
      <h1>${l.name}</h1></div>
      <p class="lead">${l.lead}</p>
      ${l.scene ? '<div class="en-shortcuts">' : ''}
      ${l.phrases?.length && window.Phrases ? window.Phrases.lesson(l, state, icon) : ''}
      ${geography ? '' : labs.entry(l)}
      ${l.scene ? '</div>' : ''}
      ${l.plate ? '<div id="widget"></div>' : ''}
      ${l.widget ? '<div id="experiment"></div>' : ''}
      ${l.scene ? '<section id="dialogue" aria-label="情景对话" tabindex="-1"></section>' : ''}
      ${l.scene ? `<details class="en-guide"${['worked', 'solution'].includes(anchor) ? ' open' : ''}><summary>本节重点、例题与资料${icon('down', 16)}</summary>` : ''}
      ${geography ? labs.entry(l) : sprint ? sprint.intro(l) : ui.guide.intro(l)}
      ${ui.guide.worked(l)}
      ${l.compare ? `<a class="link geo-compare" href="${l.compare}">${icon('chart',18)}世界气候对照图 · 选两站比一比${icon('right',16)}</a>` : ''}
      ${
        l.reference
          ? `<div class="sources">
      ${!l.summary && workbook ? workbook : !workbook && !geography ? `<small>${l.reference.topics}</small>` : ''}
      ${
        l.summary
          ? `<details class="summary-table"><summary>${icon('grid', 17)}考点速查${workbook ? '与教辅页码' : geography ? '' : ' · '+l.summary.title}${icon('down', 16)}</summary>
        ${workbook ? `<strong>${l.summary.title}</strong>${workbook}` : ''}
        ${geography ? `<div class="geo-priority"><b>优先掌握</b>${l.points.map(([name],i) =>
          l.guide[i].level === 3 ? `<a href="${lessonLink(l.id)}/point-${i}">${name}</a>` : '').join('')}</div>` : ''}
        <div class="study-table"><table><thead><tr>${l.summary.rows[0].map((s) => `<th scope="col">${s}</th>`).join('')}</tr></thead>
        <tbody>${l.summary.rows
          .slice(1)
          .map((row) => `<tr>${row.map((s) => `<td>${s}</td>`).join('')}</tr>`)
          .join('')}</tbody></table></div>
        <button type="button" data-act="cover" aria-pressed="false" class="link">遮住答案自测</button></details>`
          : ''
      }${references}</div>`
          : ''
      }
      ${l.scene ? '</details>' : ''}
      <div class="lesson-tools" id="notes" tabindex="-1"><div class="notebook-actions">
        <strong>${l.points.length} ${sprint ? '张题型卡' : '个知识点'}</strong>
        <button class="link" data-act="hideMeanings" aria-expanded="false">全部展开</button>
        <a class="link" href="${href('recall', 'all~' + l.id)}">${icon('flip', 17)}背卡片</a></div></div>
      ${l.points.map((_, i) => lessonPoint(model.byConcept.get(l.id + '-' + i), i === target)).join('')}
      <div class="tip"><b>${icon('bulb', 18)}易错提醒</b>${l.tip}</div>
      ${sprint ? '' : `<details class="think"><summary><b>想一想</b>${l.think[0]}${icon('down', 18)}</summary><p>${l.think[1]}</p></details>`}
      ${fieldwork(l.activity)}
      ${drills ? `<details class="lesson-more${geography ? ' geo-more' : ''}"><summary>更多练习${icon('down',16)}</summary>
        <div class="lesson-drills">${drills}</div></details>` : ''}
      <div class="lesson-actions"><button class="btn ${completed(l) ? 'tinted' : 'secondary'}" data-act="finish" data-id="${l.id}" aria-pressed="${completed(l)}">${icon('check', 18)}${completed(l) ? '已学完' : '标记学完'}</button>
      ${bundleLinks(l, 'bottom')}</div>
      <a class="next" href="${next ? lessonLink(next.id) : href()}">${next ? '下一节　' + next.name : sprint ? '返回冲刺首页' : '返回章节学习'}${icon('arrow', 18)}</a>
    </article>
  </div>`;
    updateNotesToggle();
    if (l.plate) window.drawPlate($('widget'), l, part, { model, state, save, href, icon, ui });
    if (l.widget) window.renderWidget($('experiment'), l.widget);
    if (l.scene) window.EnglishDialogue.render($('dialogue'), l.scene, { icon, shuffle, art: art(l.i) });
  }
  function updateNotesToggle() {
    const all = main.querySelector('[data-act="hideMeanings"]');
    const expanded = !main.querySelector('.meaning[hidden]');
    all.setAttribute('aria-expanded', String(expanded));
    all.textContent = expanded ? '全部收起' : '全部展开';
  }
  function star(id) {
    const active = state.fav.includes(id);
    return `<button class="star" data-act="star" data-id="${id}" aria-pressed="${active}" aria-label="${active ? '取消收藏' : '收藏知识点'}" title="${active ? '取消收藏' : '收藏知识点'}">${icon('star', 20)}</button>`;
  }
  function pageTitle(ico, title, desc) {
    return `<div class="page-title"><h1>${icon(ico, 28)}${title}</h1>${desc ? `<p>${desc}</p>` : ''}</div>`;
  }
  function empty(ico, title, desc, link, text) {
    return `<div class="panel empty">${icon(ico, 44)}<h2>${title}</h2><p>${desc}</p><a class="btn primary" href="${link}">${text}${icon('arrow', 18)}</a></div>`;
  }
  function conceptRow(c, due, difficult) {
    const part = c.l.atlasParts?.[c.i];
    const flag = due.has(c.id) ? '今日到期' : difficult.has(c.id) ? '需巩固' : '';
    return `<div class="flash">
      <details data-concept="${c.id}" ${allOpen ? 'open' : ''}>
      <summary><span class="flash-number">${String(c.i + 1).padStart(2, '0')}</span>
        <strong>${c.name}${state.notes[c.id] ? icon('pen', 15) : ''}</strong>
        ${sprint ? sprint.badge(c, flag) : ui.guide.card(c, flag)}${icon('down', 18)}
      </summary>
    <div class="flash-body">
        ${sprint ? sprint.detail(c) : `<p>${c.desc}</p>${ui.guide.example(c)}`}
        ${c.guide?.refs.length ? ui.guide.marks(c, false, false) : ''}${recall.noteText(c.id)}
        <div class="flash-actions">${recall.noteButton(c.id, true)}
          ${part ? `<a class="link" href="${lessonLink(c.l.id)}/atlas-${part}">看图</a>` : ''}
          <a class="link" href="${href('recall', 'one~' + c.id)}">${icon('flip', 16)}自测</a>
          ${c.l.topicNumbers ? `<a class="link" href="${href('quiz', 'topic~' + c.id)}">练题${icon('right', 15)}</a>` : ''}
          <a class="link" href="${ui.pointURL(c)}">${sprint ? '专题' : '课文'}${icon('right', 15)}</a>
        </div>
      </div></details>${star(c.id)}
    </div>`;
  }
  function geographyChapter(ch, count, body, open = false) {
    return `<details class="geo-chapter c${ch.i}" data-chapter="${ch.i}" ${open ? 'open' : ''}>
      <summary>${art(ch.i)}<span class="tag">${label(ch.i)}</span><strong>${ch.name}</strong>
        <small>${count}</small>${icon('down', 17)}</summary>
      <div class="geo-chapter-body">${body}</div></details>`;
  }
  function englishChapter(ch, body, count, open = false) {
    const group = count ? `data-chapter="${ch.i}"` : 'name="en-practice"';
    return `<details class="en-chapter" ${group} ${open ? 'open' : ''}>
      <summary>${art(ch.i)}<span>${label(ch.i)}</span><strong>${ch.name}</strong>
        ${count ? `<small>${count} 张</small>` : ''}${icon('down', 17)}</summary>
      ${body}</details>`;
  }
  function cardChapters(list, due, difficult) {
    const groups = new Map();
    for (const p of list) {
      if (!groups.has(p.l)) groups.set(p.l, []);
      groups.get(p.l).push(p);
    }
    const singleChapter = list.every(p => p.l.i === list[0].l.i);
    return chapters
      .map((ch) => {
        const shown = ch.lessons.filter((l) => groups.has(l));
        if (!shown.length) return '';
        const count = shown.reduce((sum, l) => sum + groups.get(l).length, 0);
        const body = `<div class="card-lessons">${shown
          .map(
            (l) => `<section id="cards-${l.id}" class="card-lesson" tabindex="-1">
          <div class="card-heading"><h3><span>第${cn(l.j + 1)}节</span>${l.name}</h3>
          <button class="link" data-act="jumpFilters" title="返回筛选" aria-label="返回知识卡片筛选">${icon('tune', 18)}</button></div>
          ${groups
            .get(l)
            .map((p) => conceptRow(p, due, difficult))
            .join('')}
        </section>`,
          )
          .join('')}</div>`;
        const open = singleChapter || allOpen || list.length <= 12;
        if (sprint) return sprint.topicGroup(ch, count, body, open);
        if (geography) return geographyChapter(ch, count + ' 张', body, open);
        if (course.id === 'english') return englishChapter(ch, body, count, open);
        return `<details class="card-outline practice-chapter c${ch.i}" data-chapter="${ch.i}" ${open ? 'open' : ''}>
          <summary class="practice-title">${art(ch.i)}<span class="tag">${label(ch.i)}</span><h3>${ch.name}</h3>
          <small>${count} 张</small>${icon('down', 17)}</summary>
          <div class="card-chapter${shown.length === 1 ? ' one-lesson' : ''}">
          <div class="card-index">
          ${shown.length > 1 ? `<div class="section-jumps">${shown.map((l) => `<button data-act="jumpLesson" data-id="${l.id}" aria-controls="cards-${l.id}"><span>${l.j + 1}</span>${l.name}</button>`).join('')}</div>` : ''}
        </div>
        ${body}
          </div></details>`;
      })
      .join('');
  }
  function favouriteLabel(n) {
    return icon('star', 17) + (n ? '已收藏 ' + n : '我的收藏');
  }
  function renderCards() {
    const { difficult, due } = model.cardFlags(state);
    const scope = cardScope;
    const mode = onlyFav ? 'fav' : cardMode;
    const filters = {
      all: () => true,
      fav: (p) => state.fav.includes(p.id),
      notes: (p) => !!state.notes[p.id],
      weak: (p) => difficult.has(p.id),
      due: (p) => due.has(p.id),
    };
    const chapterCards = concepts.filter((c) => model.matches(c, scope));
    const available = chapterCards.filter((c) => model.guideMatches(c, guideFilter));
    const list = available.filter(filters[mode]);
    const entries = [
      ['all', '全部'],
      ['weak', '需巩固'],
      ['due', '到期'],
      ['notes', '有笔记'],
    ].map(([id, title]) => [id, title, available.filter(filters[id]).length])
      .filter(([id, , count]) => count || mode === id);
    main.innerHTML =
      '<div class="card-intro">' +
      (sprint ? sprint.cardIntro(mode, scope, guideFilter, list.length)
        : pageTitle('cards', '知识卡片') +
          recall.entry(mode + '~' + scope + (guideFilter === 'all' ? '' : '~' + guideFilter), list.length)) +
      `</div><div class="card-browser"><div class="filters card-filters"><select id="chapter" aria-label="按章节筛选"><option value="all">全部章节</option>${chapters.map((c) => `<optgroup label="${label(c.i)} · ${c.name}"><option value="ch${c.i}" ${cardScope === 'ch' + c.i ? 'selected' : ''}>${label(c.i)} · 整章</option>${c.lessons.map((l) => `<option value="${l.id}" ${cardScope === l.id ? 'selected' : ''}>${l.name}</option>`).join('')}</optgroup>`).join('')}</select>
        ${(sprint || ui.guide).picker(chapterCards, guideFilter)}
        <button class="filter" data-act="onlyFav" aria-pressed="${onlyFav}">${favouriteLabel(available.filter(filters.fav).length)}</button>
        <button class="link end" data-act="openAll" ${list.length ? '' : 'disabled'}>${allOpen ? '全部收起' : '全部展开'} (${list.length})</button></div>
        ${entries.length > 1 ?
          `<div class="card-modes" role="group" aria-label="按复习情况筛选">${entries.map(([id, title, count]) => {
            return `<button aria-pressed="${mode === id}" data-act="cardFilter" data-id="${id}">${title}${count ? ` <span>${count}</span>` : ''}</button>`;
          }).join('')}</div>` : ''}</div>` +
      cardChapters(list, due, difficult) +
      (list.length
        ? ''
        : empty(
            onlyFav ? 'star' : 'cards',
            onlyFav ? '当前范围还没有收藏' : '这个范围暂无符合条件的卡片',
            onlyFav
              ? '点知识点旁的星标，就能把它留在这里。'
              : mode === 'notes'
                ? '可以在课文或卡片里写下自己的理解。'
                : mode === 'weak'
                  ? '答错的考点和没想起的卡片会出现在这里。'
                  : '可先背一组新卡，稍后再来回忆。',
            href('cards'),
            '浏览所有卡片',
          ));
  }
  function renderPractice() {
    const done = questions.filter((q) => state.attempts[q.id]).length;
    const quick = sprint ? sprint.practice() : ui.guide.quick();
    const index = chapters.map((ch) => {
      const lessonRows = ch.lessons.map(l => `<div class="practice-line"><a href="${lessonLink(l.id)}"><em>${String(l.j + 1).padStart(2, '0')}</em>${l.name}</a>
        <div>${bundleLinks(l, 'practice')}</div></div>`).join('');
      const total = questions.filter((q) => q.l.i === ch.i).length;
      const chapterLink = `<a class="link" href="${href('quiz', 'ch' + ch.i)}">${sprint ? '整组' : '整章'}练习 · ${total} 题${icon('arrow', 15)}</a>`;
      if (geography) return geographyChapter(ch, ch.lessons.length+' 节', lessonRows + chapterLink);
      if (course.id === 'english') return englishChapter(ch, lessonRows + chapterLink);
      return `<details class="practice-chapter c${ch.i}" name="drill-chapter">
        <summary class="practice-title">${art(ch.i)}<span class="tag">${label(ch.i)}</span><h3>${ch.name}</h3>
        <small>${ch.lessons.length} 节</small>${icon('down',17)}</summary>
        <div class="practice-groups">${lessonRows}${chapterLink}</div>
      </details>`;
    }).join('');
    main.innerHTML =
      pageTitle('pen', sprint ? '专题练习' : '练习中心') +
      ui.dailyPanel() +
      (state.pending
        ? `<a class="continue panel" href="${href('quiz', 'resume')}">${icon('retry', 18)} 继续上次练习 <span>已完成 ${state.pending.index} / ${state.pending.ids.length} 题</span>${icon('arrow', 18)}</a>`
        : '') +
      `<section class="builder">
      <div class="builder-head"><h2>${icon('shuffle', 21)} 自选练习</h2>${done ? `<span>已练 ${done} / ${questions.length} 题</span>` : ''}</div>
      <div class="builder-fields ${sprint || concepts.some((c) => c.guide) ? 'with-guide' : ''}">
      <label>练习范围<select id="range"><option value="all">全册</option>${chapters.map((c) => `<optgroup label="${label(c.i)} · ${c.name}"><option value="ch${c.i}">${label(c.i)} · 整章</option>${c.lessons.map((l) => `<option value="${l.id}">${l.name}</option>`).join('')}</optgroup>`).join('')}</select></label>
      ${sprint || concepts.some((c) => c.guide) ? `<label>${(sprint || ui.guide).filterLabel}<select id="quiz-guide"></select></label>` : ''}
      <label>题型<select id="kind"></select></label>
      <label>每组题量<select id="amount"></select></label>
      <a id="begin" class="btn primary">开始练习${icon('arrow', 18)}</a>
      </div>
      <p id="pool-info" aria-live="polite"></p>
      ${quick ? `<details class="reading-index extra-practice">
        <summary>${icon('book', 18)}${sprint ? '期末题组' : '按教辅主题练习'}<small>${sprint ? '默写、阅读、作文' : '53 · 必刷题'}</small>${icon('down',16)}</summary>
        ${quick}</details>` : ''}
    </section>
    <div class="section-head"><h2>${icon('book', 23)}${sprint ? '按题型练习' : '同步练习'}</h2></div>
    <div class="practice-index">${index}</div>${resources()}
      <details class="reading-index practice-note"><summary>${icon('file',18)}练习与计分说明${icon('down',16)}</summary>
        <p>客观题自动判分，简答题对照得分点自评。自选练习优先抽取练得少的题。</p>
        ${lessons.some((l) => l.focus?.length) ? `<p>${course.focusHint || '加练集中练优先考点和教辅标记主题。成绩计入学习报告，完成后不会自动将整节标为学完。'}</p>` : ''}
      </details>`;
    const range = $('range'),
      guide = $('quiz-guide'),
      kind = $('kind'),
      amount = $('amount');
    let preferred = 10;
    function update() {
      const selected = guide?.value || 'all';
      const scoped = model.mixPool(range.value);
      if (guide) guide.innerHTML = (sprint || ui.guide).options(scoped, selected);
      const eligible = scoped.filter((q) => model.guideMatches(q.topic, selected));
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
      const pool = eligible.filter((q) => kind.value === 'all' || q.kind === kind.value);
      const n = pool.length;
      const sizes = [5, 10, 20, 30].filter((s) => s < n);
      amount.innerHTML =
        sizes.map((s) => `<option value="${s}">${s} 题</option>`).join('') +
        `<option value="all">全部 ${n} 题</option>`;
      amount.value = sizes.includes(preferred) ? String(preferred) : 'all';
      const unseen = pool.filter((q) => !state.attempts[q.id]).length;
      kind.disabled = amount.disabled = !n;
      const begin = $('begin');
      if (!n) {
        begin.removeAttribute('href');
        begin.setAttribute('aria-disabled', 'true');
        $('pool-info').textContent = '当前范围没有对应标记。试试“全部等级与标记”，或换一个章节。';
        return;
      }
      begin.removeAttribute('aria-disabled');
      const total = new Set(pool.map((q) => q.topic?.id).filter(Boolean)).size;
      $('pool-info').textContent =
        `${total ? total + ' 个考点，' : ''}可练 ${n} 题${unseen === n ? '' : ` · ${unseen} 题未练`}`;
      const parts = ['mix', range.value, kind.value, amount.value];
      if (selected !== 'all') parts.push(selected);
      begin.href = href('quiz', parts.join('~'));
    }
    if (guide) guide.onchange = update;
    range.onchange = kind.onchange = update;
    amount.onchange = () => {
      preferred = Number(amount.value);
      update();
    };
    update();
  }
  function renderMistakes() {
    main.innerHTML = ui.mistakes(param, reviewFilters);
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
    let guided = false;
    if (id === 'daily') {
      guided = true;
      title = '今日练习';
      back = href();
      pool = model.daily(state);
    } else if (id?.startsWith('transfer~') || id?.startsWith('retry~')) {
      guided = true;
      back = href('report');
      const [mode, stamp] = id.split('~');
      const session = state.sessions.find((r) => String(r.stamp) === stamp);
      if (session) {
        title = study.sessionTypes[mode];
        pool =
          mode === 'retry'
            ? session.missed
                .filter((id) => state.errors.includes(id))
                .map((id) => model.byQuestion.get(id))
            : model.transfer(state, session);
      }
    } else if (id === 'weak' || id?.startsWith('topic~')) {
      guided = true;
      back = href('report');
      title = id === 'weak' ? '重点巩固' : '考点练习';
      const point = model.byConcept.get(id.split('~')[1]);
      const groups =
        id === 'weak'
          ? model.weak(state)
          : point
            ? [{ items: questions.filter((q) => q.topic === point) }]
            : model.weak(state).filter((g) => id === 'topic~' + g.id);
      if (point) back = ui.pointURL(point);
      const due = new Set(model.reviews(state).due);
      const priority = (q) =>
        state.errors.includes(q.id) ? 0 : due.has(q) ? 1 : !state.attempts[q.id] ? 2 : 3;
      pool = groups
        .flatMap((g) => g.items)
        .sort(
          (a, b) =>
            priority(a) - priority(b) || (state.attempts[a.id] || 0) - (state.attempts[b.id] || 0),
        )
        .slice(0, 10);
    } else if (id === 'random') {
      pool = questions;
      size = 10;
      title = '随机练习';
    } else if (id === 'errors' || id === 'due' || id?.startsWith('q-')) {
      guided = true;
      const sets = model.reviews(state);
      const tab = id.startsWith('q-')
        ? Object.keys(sets).find((k) => sets[k].some((q) => 'q-' + q.id === id)) || 'open'
        : id === 'due'
          ? 'due'
          : 'open';
      if (id.startsWith('q-')) pool = sets[tab].filter((q) => 'q-' + q.id === id);
      else pool = ui.reviewList(tab, reviewFilters);
      title = tab === 'open' ? '错题重练' : '回访练习';
      back = href('mistakes', tab === 'open' ? '' : tab);
    } else if (study.banks.some((b) => b.id !== 'lesson' && id?.startsWith(b.id + '~'))) {
      const prefix = id.split('~')[0];
      lesson = lessons.find((l) => prefix + '~' + l.id === id);
      pool = questions.filter((q) => q.l === lesson && q.bank === prefix);
      title = prefix === 'case' && lesson ? lesson.caseTitle : study.sessionTypes[prefix];
      if (lesson) back = lessonLink(lesson.id);
    } else if (ch) {
      pool = questions.filter((q) => q.l.i === ch.i);
      title = ch.name;
    } else if (lesson) {
      pool = questions.filter((q) => q.l === lesson && q.bank === 'lesson');
      title = lesson.name;
      back = lessonLink(lesson.id);
    } else if (id?.startsWith('mix~')) {
      const [, range, kind, count, filter = 'all'] = id.split('~');
      pool = model.mixPool(range, kind, filter);
      title =
        filter !== 'all' ? (sprint || ui.guide).names[filter] : kind === 'all' ? '混合练习' : practice.kinds[kind];
      size = count === 'all' ? pool.length : Number(count);
      if (!Number.isSafeInteger(size) || size <= 0) pool = [];
      lesson = lessons.find(
        (l) => l.id === range && kind === 'all' && filter === 'all' && size >= pool.length,
      );
    }
    if (!pool?.length) {
      location.replace(back);
      return;
    }
    let selected;
    if (guided) selected = pool;
    else if (pending) {
      selected = pending.ids.map((qid) => questions.find((q) => q.id === qid));
    } else {
      selected = id.startsWith('case~') ? pool : shuffle(pool);
      if (size && size < pool.length) {
        selected = model.sample(selected, state.attempts, size);
      }
    }
    game = {
      id,
      title,
      back,
      lesson,
      guided,
      items: selected.map((q) => ({ ...practice.prepare(q, shuffle), order: [] })),
      index: pending?.index || 0,
      score: pending?.score || 0,
      missed: pending?.missed?.slice() || [],
      unsure: pending?.unsure?.slice() || [],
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
      const review = !!(game.record?.missed.length || game.record?.unsure.length);
      const day = state.days[study.day()] || {};
      const progress = `今天已答 ${day.answers || 0} 题${day.answers >= state.goal ? '，已达到目标。' : `，距目标还差 ${state.goal - (day.answers || 0)} 题。`}`;
      const feedback = wrong
        ? `${wrong} 道错题已收进错题本。`
        : game.unsure.length
          ? `已安排 ${game.unsure.length} 道题明天回访。`
          : '';
      main.innerHTML = `<div class="quiz-wrap"><section class="result">
        <div class="score">${score} <small>/ ${total}</small></div>
        <h1>${score === total ? '全部答对！' : '本次练习完成'}</h1>
        <p>${feedback}${sprint ? '' : progress}</p>
        ${review ? ui.recap(game.record, true) : ''}
        <div class="actions">
          ${review ? `<a class="link" href="${href('mistakes')}">错题本</a>` : next ? `<a class="btn primary" href="${lessonLink(next.id)}">学习下一节${icon('arrow', 18)}</a>` : `<a class="btn primary" href="${href('practice')}">练习中心</a>`}
          ${!review && !game.guided ? '<button class="btn secondary" data-act="again">再练一组</button>' : ''}
          <a class="link" href="${href('report')}">学习报告</a>
          <a class="link" href="${lesson ? back : href()}">${lesson ? '返回本节' : '回到首页'}</a>
        </div>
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
      <section class="quiz" data-kind="${q.kind}">
      <div class="meta"><span class="question-type">${practice.kinds[q.kind]}</span>${label(q.l.i)} · ${q.l.name}${q.reason ? `<em class="task-reason">${q.reason}</em>` : ''}</div>
      <h2>${practice.prompt(q)}</h2>
      ${practice.media(q)}
      ${practice.render(q, icon)}
      ${
        answered
          ? `<div role="status" class="explain ${q.good ? 'correct' : 'incorrect'}"><strong>${feedback}</strong>${practice.rationale(q)}</div>
          ${sprint ? sprint.provenance(q) : ''}${ui.feedback(q)}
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
    const previous =
      q.kind === 'short'
        ? q.draft
        : q.kind === 'match' || q.kind === 'group'
          ? q.pairs.map(([title], i) => title + ' → ' + values[i]).join('，')
          : values.join(q.kind === 'order' ? ' → ' : '、');
    model.record(state, q, q.good, previous);
    if (q.good) game.score++;
    else game.missed.push(q.id);
    const end = game.index === game.items.length - 1;
    if (end) game.record = model.finish(state, game);
    if (game.lesson && !/^(focus|case)~/.test(game.id) && end && !completed(game.lesson))
      state.done.push(game.lesson.id);
    if (!game.guided) {
      state.pending = end
        ? null
        : {
            id: game.id,
            ids: game.items.map((x) => x.id),
            index: game.index + 1,
            score: game.score,
            missed: game.missed.slice(),
            unsure: game.unsure.slice(),
          };
    }
    save();
    renderHeader();
    renderQuiz();
  }
  function showModal(title, content) {
    modal.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${title}</h2><button aria-label="关闭" data-act="close">${icon('close')}</button></div>${content}`;
    modal.showModal();
  }
  function openBackup() {
    window.studyBackup({
      course,
      model,
      state,
      key,
      modal,
      showModal,
      showToast,
      onRestored() {
        setCourse(course);
        if (route === 'quiz' || route === 'recall') location.replace(href('report'));
        else navigate();
      },
    })();
  }
  function profile() {
    const atlas = model.atlasStatus(state);
    showModal(
      '我的学习记录',
      `<div class="profile">
    <div><img alt="" src="assets/avatar.svg"><b>${course.subject} · ${course.grade} · ${course.edition}</b></div>
    ${shelf.trigger(course)}
    <p>已学 ${doneCount(lessons)} / ${lessons.length} 节</p>${bar(doneCount(lessons), lessons.length)}
    <section><a href="${href('practice')}"><b>${state.answered}</b>累计答题</a>
    <a href="${href('practice')}"><b>${state.answered ? pct(state.correct, state.answered) + '%' : '—'}</b>正确率</a>
    <a href="${href('mistakes')}"><b>${state.errors.length}</b>待复习</a>
    <button data-act="favorites"><b>${state.fav.length}</b>收藏卡片</button></section>
    ${atlas.total ? `<a class="profile-atlas" href="${href('atlas', atlas.missed ? 'missed' : '')}">${icon('leaf', 17)}已掌握 ${atlas.known} / ${atlas.total} 处　${atlas.missed ? '重练 ' + atlas.missed + ' 处' : '查看图鉴'}${icon('right', 16)}</a>` : ''}
    ${labs.profile()}
    <div class="profile-links"><a href="${href('report')}" class="link">${icon('chart', 18)}学习报告</a><button class="link" data-act="plan">${icon('tune', 17)}每日目标</button><button class="link" data-act="backup">${icon('file', 17)}备份与恢复</button></div>
    <small>${$('storage-info').textContent}。标记学完或做完本节随堂练习，即可记录学习进度。</small></div>`,
    );
  }
  function subjectResults(subject, kw, contains) {
    const { lessons, chapters, model } = shelf.get(subject);
    const { concepts } = model;
    const info = shelf.info(subject);
    const prefix = '#/' + subject.id + '/';
    const label = i => subject.sprint ? '专题' + cn(i+1) : '第' + cn(i+1) + '章';
    const rows = lessons
      .filter((l) => contains(l.name) || contains(chapters[l.i].name) || (l.subtitle && contains(l.subtitle)))
      .map((l) => ({ l, title: l.name, desc: label(l.i) + ' · ' + chapters[l.i].name }));
    const points = [];
    const worked = [];
    if (kw) {
      for (const p of concepts) {
        const hit = ui.guide.search(p, contains) || (subject.sprint && window.ChineseSprint.search(subject, p, contains));
        if (hit)
          points.push({
            l: p.l,
            title: p.name,
            desc: p.l.name + ' · ' + hit.desc,
            anchor: hit.anchor + '-' + p.i,
            icon: 'cards',
          });
      }
      points.sort((a, b) => Number(contains(b.title)) - Number(contains(a.title)));
      for (const l of lessons) {
        const w = l.walkthrough;
        if (!w) continue;
        const prompt = ['例题精讲', w.title, w.question, w.wrong].some(contains);
        const solution = [
          ...w.steps.flat(),
          w.answer,
          w.visual?.caption || '',
          ...(w.table || []).flat(),
        ].some(contains);
        if (prompt || solution)
          worked.push({
            l,
            title: '例题精讲 · ' + w.title,
            desc: l.name + ' · ' + w.question,
            anchor: prompt ? 'worked' : 'solution',
            icon: 'bulb',
          });
      }
    }
    const plates = [];
    if (kw)
      for (const l of lessons) {
        if (!l.plate) continue;
        if (contains('互动图鉴' + l.plate.title)) {
          plates.push({
            l,
            title: '图鉴 · ' + l.plate.title,
            desc: l.name,
            anchor: 'atlas-view',
            icon: 'leaf',
          });
        } else {
          for (const part of l.plate.parts)
            if (contains(part.name) || contains('图鉴' + part.name))
              plates.push({
                l,
                title: '图鉴 · ' + part.name,
                desc: l.plate.title + ' · ' + part.desc,
                anchor: 'atlas-' + part.id,
                icon: 'leaf',
              });
        }
      }
    const activities = kw ? lessons.filter(l => l.activity && contains('探究与实践' + l.activity.name))
      .map(l => ({ l, title: '探究与实践 · ' + l.activity.name, desc: l.activity.prompt, icon: 'map', anchor: 'fieldwork' })) : [];
    const scenes = kw ? lessons.flatMap(l => {
      if (!l.scene) return [];
      const { title, turns } = l.scene;
      const hit = turns.find(t => [t.line, t.reply, t.meaning, t.translation, t.note].some(contains));
      return hit || contains('情景对话 跟读 ' + title + l.subtitle)
        ? [{ l, title: '情景对话 · ' + title, desc: (hit || turns[0]).reply, icon: 'book', anchor: 'dialogue' }]
        : [];
    }) : [];
    const tasks = kw ? lessons.filter(l=>l.lab && (contains(info.lab + l.lab.title + l.lab.intro) || contains('互动任务'+l.name)))
      .map(l=>({l, title:info.lab+' · '+l.lab.title, desc:l.lab.intro, icon:info.symbol, url:prefix+'lab/'+l.id})) : [];
    if (kw && [info.name, subject.subject, subject.edition].some(contains)) {
      rows.unshift({title:subject.subject+' · 学习首页',desc:info.scope,icon:'home',url:prefix+'home'});
    }
    if (kw && subject.resources) {
      for (const [url, title, desc, icon] of subject.resources)
        if (contains(title + desc)) rows.push({url, title, desc, icon});
      for (const l of lessons)
        if (l.caseTitle && contains('读图卷' + l.caseTitle + l.caseSkills))
          rows.push({url:prefix+'quiz/case~'+l.id, title:'读图 · '+l.caseTitle, desc:l.caseSkills, icon:'map'});
    }
    const phrases = kw && subject.id === 'english' && window.Phrases ? window.Phrases.search(lessons, contains) : [];
    return [...rows, ...scenes, ...phrases, ...activities, ...tasks, ...plates, ...worked, ...points].map(r=>({
      ...r, subject, url:r.url || prefix + 'lesson/' + r.l.id + (r.anchor ? '/' + r.anchor : ''),
    }));
  }
  function updateResults(value) {
    const key = (s) =>
      s.normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'").replace(/[\s《》·]/g, '');
    const kw = key(value);
    const contains = text => key(text).includes(kw);
    const filter = modal.querySelector('[data-find][aria-pressed="true"]')?.dataset.find || course.id;
    const across = filter === 'all';
    const list = across ? [course, ...shelf.courses.filter(c=>c!==course)] : [shelf.lookup(filter)];
    const found = list.flatMap(c => subjectResults(c, kw, contains));
    if (across && kw) found.sort((a,b) => Number(contains(b.title)) - Number(contains(a.title)));
    $('results').scrollTop = 0;
    $('results').innerHTML = found.length
      ? found
          .map(
            (r) =>
              `<a href="${r.url}" class="subject-${r.subject.id}">${across ? shelf.emblem(r.subject) : icon(r.icon || 'book', 18)}<div><b>${r.title}</b><small>${across ? shelf.info(r.subject).name + ' · ' : ''}${r.desc}</small></div>${icon('right', 16)}</a>`,
          )
          .join('')
      : `<p>没有找到相关内容。${across || shelf.courses.length===1 ? '试试更短的关键词。' : '<button class="search-everywhere link" type="button">搜索全部学科</button>'}</p>`;
    $('results').querySelector('.search-everywhere')?.addEventListener('click',()=>modal.querySelector('[data-find="all"]').click());
  }
  function openSearch() {
    showModal(
      '搜索知识点',
      `<label class="input">${icon('search')}<input type="search" id="query" autocomplete="off" aria-label="搜索课程、图鉴、例题和知识点" placeholder="${course.searchHint || '搜考点、图鉴、例题、53 高频等'}"></label>
        ${shelf.courses.length>1 ? `<div class="subject-filters" role="group" aria-label="按学科搜索">
          <button data-find="all" aria-pressed="false">全部</button>
          ${shelf.courses.map(c=>`<button data-find="${c.id}" class="subject-${c.id}" aria-pressed="${c===course}">${shelf.info(c).name}</button>`).join('')}</div>` : ''}
        <div id="results"></div>`,
    );
    const input = $('query');
    for (const b of modal.querySelectorAll('[data-find]')) {
      b.onclick = () => {
        modal.querySelector('[data-find][aria-pressed="true"]')?.setAttribute('aria-pressed','false');
        b.setAttribute('aria-pressed','true');
        input.placeholder = b.dataset.find === 'all' ? '搜课文、互动任务、图鉴和知识点' : shelf.lookup(b.dataset.find).searchHint || '搜考点、图鉴、例题、53 高频等';
        updateResults(input.value);
        input.focus();
      };
    }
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
  // Filters can remove a card or a corrected question. Keep folds with the item, not its old row.
  function outlineSections() {
    const sections = new Map();
    main.querySelectorAll('details').forEach((el, index) => {
      const card = el.closest('[data-concept]');
      const question = el.closest('[data-question]');
      const key = card
        ? 'card/' + card.dataset.concept + '/' + (card === el ? 'main' : el.classList[0])
        : question
          ? 'question/' + question.dataset.question
          : el.dataset.chapter !== undefined
            ? 'chapter/' + el.dataset.chapter
            : 'section/' + index;
      sections.set(key, el);
    });
    return sections;
  }
  function openSections(sections) {
    return [...sections].filter(([, el]) => el.open).map(([key]) => key);
  }
  function restoreSections(open) {
    const expanded = new Set(open);
    const sections = outlineSections();
    for (const [key, el] of sections) el.open = expanded.has(key);
    return sections;
  }
  // Keep the reading position on this history entry only. New visits start with a clean outline.
  function rememberReading(link) {
    if (!['home', 'practice', 'cards', 'lesson', 'mistakes', 'report'].includes(route)) return;
    const sections = outlineSections();
    const source = link.closest('details');
    const reading = {
      hash: location.hash,
      y: window.scrollY,
      link: main.contains(link) ? link.hash : '',
      top: link.getBoundingClientRect().top,
      section: source && [...sections].find(([, el]) => el === source)?.[0],
      linkClass: link.getAttribute('class'),
      open: openSections(sections),
    };
    if (route === 'cards') reading.filters = { cardScope, cardMode, guideFilter, onlyFav, allOpen };
    if (route === 'mistakes') reading.review = reviewFilters;
    if (route === 'practice')
      reading.selects = Array.from(main.querySelectorAll('.builder select'), (el) => el.value);
    if (route === 'lesson')
      reading.notes = Array.from(main.querySelectorAll('.meaning'), (el) => !el.hidden);
    history.replaceState({ ...history.state, reading }, '');
  }
  function resumeReading(reading) {
    const sections = restoreSections(reading.open);
    if (reading.selects) main.querySelectorAll('.builder select').forEach((el, i) => {
      const value = reading.selects[i];
      if (value === el.value || !Array.from(el.options).some((opt) => opt.value === value)) return;
      el.value = value;
      el.onchange();
    });
    if (reading.notes) {
      main.querySelectorAll('.point-name').forEach((btn, i) => {
        const show = !!reading.notes[i];
        $(btn.getAttribute('aria-controls')).hidden = !show;
        btn.setAttribute('aria-expanded', String(show));
      });
      updateNotesToggle();
    }
    // The hero can now point to the same lesson as a link further down in the chapter list.
    const scope = sections.get(reading.section) || main;
    const link = reading.link && Array.from(scope.querySelectorAll('a')).find(
      (el) => el.hash === reading.link && el.getAttribute('class') === reading.linkClass && el.getClientRects().length,
    );
    if (link) link.focus({ preventScroll: true });
    window.scrollTo(0, link ? link.getBoundingClientRect().top + window.scrollY - reading.top : reading.y);
  }
  function navigate(event) {
    if (typeof releaseLab === 'function') releaseLab();
    releaseLab = null;
    if ($('dialogue') || route === 'phrases') window.EnglishDialogue.stop();
    const withinMap =
      ['atlas', 'lab'].includes(route) &&
      main.querySelector('.trail-map') &&
      location.hash.startsWith(href(route) + '/');
    const previousY = window.scrollY;
    const directoryFocus = document.activeElement?.closest('.en-directory a');
    const mapFocus = withinMap && document.activeElement?.closest('.trail-filter a,.trail-map a');
    modal.close();
    let [, cid, page = 'home', id, anchor] = location.hash.split('/');
    const selected = shelf.lookup(cid);
    if (course !== selected) setCourse(selected);
    // Give the first history entry a stable subject before the learner switches tabs.
    if (!cid || selected.id !== cid) {
      history.replaceState(null, '', href());
      page = 'home';
      id = anchor = undefined;
    }
    if (
      !['mistakes', 'quiz'].includes(page) ||
      (page === 'quiz' && !['errors', 'due'].includes(id) && !id?.startsWith('q-'))
    )
      reviewFilters = { scope: 'all', cause: '' };
    route = page;
    param = id;
    const reading = event && history.state?.reading?.hash === location.hash ? history.state.reading : null;
    if (route === 'mistakes') reviewFilters = reading?.review || { ...reviewFilters, page: 0 };
    const l = lessons.find((l) => l.id === id);
    const pages = new Map((sprint?.nav || nav).map(([key,title])=>[key,title]));
    if (!trail.enabled) pages.delete('atlas');
    if (course.id === 'english' && window.Phrases) pages.set('phrases', '背句学英语');
    if (labs.enabled) pages.set('lab', l?.lab?.title || labs.title);
    if (l) pages.set('lesson', l.name);
    pages.set('recall', '回忆自测');
    pages.set('report', '学习报告');
    pages.set('quiz', '练习');
    if (!pages.has(route)) {
      route = 'home';
      history.replaceState(null, '', href());
    }
    document.title = pages.get(route) + ' · ' + course.subject + ' · 青芽自习室';
    renderHeader();
    main.className = 'wrap page-' + route;
    const atlas = anchor?.match(/^atlas-([a-z]+)$/)?.[1];
    if (route === 'lesson') renderLesson(l, atlas, anchor);
    else if (route === 'phrases') window.Phrases.render({ main, lessons, state, model, save, icon, id, filter: anchor });
    else if (route === 'atlas') {
      trail.render(id);
      main.insertAdjacentHTML('afterbegin', labs.counterpart(false));
    }
    else if (route === 'lab') {
      if (l?.lab) releaseLab = labs.mount(l, anchor);
      else labs.render(id);
    }
    else if (route === 'recall') recall.start(id || 'daily');
    else if (route === 'report') main.innerHTML = ui.report();
    else if (route === 'papers') sprint.papers(id, anchor);
    else if (route === 'cards') {
      if (sprint && id) {
        cardScope = model.concepts.some(p => model.matches(p, id)) ? id : 'all';
        guideFilter = Object.hasOwn(sprint.names, anchor) ? anchor : 'all';
        cardMode = 'all';
        onlyFav = allOpen = false;
      }
      if (reading?.filters) ({ cardScope, cardMode, guideFilter, onlyFav, allOpen } = reading.filters);
      renderCards();
    }
    else if (route === 'practice') renderPractice();
    else if (route === 'mistakes') renderMistakes();
    else if (route === 'quiz') startQuiz(id);
    else renderHome();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
    if (reading) return resumeReading(reading);
    if (directoryFocus && main.querySelector('.en-directory')) {
      window.scrollTo(0, previousY);
      main.querySelector('.en-directory [aria-current]').focus({ preventScroll: true });
    }
    if (withinMap && main.querySelector('.trail-map')) {
      window.scrollTo(0, Math.min(previousY, main.querySelector('.trail-map').offsetTop));
      if (mapFocus)
        main
          .querySelector(
            mapFocus.hasAttribute('data-stop')
              ? '.trail-map [aria-current]'
              : '.trail-filter [aria-current]',
          )
          ?.focus({ preventScroll: true });
    }
    if (route === 'lesson' && atlas && main.querySelector('.atlas')) {
      $('widget').scrollIntoView({ block: 'start' });
    }
    if (route === 'lesson' && ['notes', 'dialogue'].includes(anchor) && $(anchor)) {
      $(anchor).scrollIntoView({ block: 'start' });
      $(anchor).focus({ preventScroll: true });
    }
    if (route === 'lesson' && ['worked', 'solution'].includes(anchor) && $('worked')) {
      $('worked').open = true;
      const target = anchor === 'solution' ? $('worked').querySelector('.solution-steps') : $('worked');
      target.open = true;
      target.scrollIntoView({ block: 'start' });
      target.querySelector('summary').focus({ preventScroll: true });
    }
    if (route === 'lesson' && anchor === 'fieldwork' && $('fieldwork')) {
      $('fieldwork').open = true;
      $('fieldwork').scrollIntoView({ block: 'start' });
      $('fieldwork').querySelector('summary').focus({ preventScroll: true });
    }
    const point = anchor?.match(/^(point|example|refs)-(\d+)$/);
    if (route === 'lesson' && point) {
      const el = $('point-' + point[2]);
      if (point[1] === 'example') el?.querySelector('.explain-case')?.setAttribute('open', '');
      if (point[1] === 'refs') el?.querySelector('.guide-refs')?.setAttribute('open', '');
      el?.scrollIntoView({ block: 'center' });
      el?.classList.add('highlight');
    }
  }
  // A note edit or a removed favourite should not collapse the explanations being compared.
  function refreshCardNotes() {
    const expanded = openSections(outlineSections());
    const y = window.scrollY;
    renderCards();
    restoreSections(expanded);
    window.scrollTo(0, y);
  }
  let pendingToggle = false;
  main.addEventListener(
    'toggle',
    (event) => {
      if (route !== 'cards' || !event.target.matches('details[data-concept],details[data-chapter]') || pendingToggle) return;
      pendingToggle = true;
      requestAnimationFrame(() => {
        pendingToggle = false;
        if (route !== 'cards') return;
        const rows = main.querySelectorAll('[data-concept]');
        if (!rows.length) return;
        const expanded = !main.querySelector('[data-concept]:not([open]),details[data-chapter]:not([open])');
        if (expanded === allOpen) return;
        allOpen = expanded;
        main.querySelector('[data-act="openAll"]').textContent =
          (expanded ? '全部收起' : '全部展开') + ' (' + rows.length + ')';
      });
    },
    true,
  );
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (a) {
      const target = a.getAttribute('href');
      if (target?.startsWith('#/') && target !== location.hash && !e.ctrlKey && !e.metaKey && !e.shiftKey)
        rememberReading(a);
      modal.close();
      if (target === href('cards') && !a.hasAttribute('data-keep')) {
        cardScope = 'all';
        guideFilter = 'all';
        cardMode = 'all';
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
      case 'enlargeFigure': {
        const diagram = btn.closest('figure').querySelector('svg');
        showModal('读图与文字说明', '<div class="geo-zoom" tabindex="0" aria-label="放大图，可横向滚动"></div><p class="geo-alt"></p>');
        const copy = diagram.cloneNode(true);
        copy.removeAttribute('class');
        modal.querySelector('.geo-zoom').append(copy);
        modal.querySelector('.geo-alt').textContent = diagram.getAttribute('aria-label');
        break;
      }
      case 'contents': {
        const open = $('contents').classList.toggle('show');
        btn.setAttribute('aria-expanded', String(open));
        break;
      }
      case 'meaning':
      case 'hideMeanings': {
        const all = main.querySelector('[data-act="hideMeanings"]');
        const hide = all.getAttribute('aria-expanded') === 'true';
        for (const toggle of main.querySelectorAll('[data-act="meaning"]')) {
          if (act === 'meaning' && toggle !== btn) continue;
          const body = $(toggle.getAttribute('aria-controls'));
          body.hidden = act === 'meaning' ? !body.hidden : hide;
          toggle.setAttribute('aria-expanded', String(!body.hidden));
        }
        updateNotesToggle();
        break;
      }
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
      case 'plan':
        showModal('每日计划', ui.planForm());
        break;
      case 'reviewPage': {
        reviewFilters.page = Number(id);
        renderMistakes();
        main.querySelector('.mistake-meta a')?.focus({ preventScroll: true });
        main.querySelector('.mistake')?.scrollIntoView({ block: 'start' });
        break;
      }
      case 'clearFilters':
        reviewFilters = { scope: 'all', cause: '' };
        renderMistakes();
        break;
      case 'mark':
        model.mark(state, id);
        if (!game.unsure.includes(id)) game.unsure.push(id);
        if (game.record) game.record.unsure = game.unsure.slice();
        else if (!game.guided && state.pending) state.pending.unsure = game.unsure.slice();
        save();
        btn.closest('.quiz-followup').outerHTML = ui.feedback(game.items[game.index]);
        showToast('已加入明天的回访');
        break;
      case 'reason':
        showModal('记录错因', ui.noteForm(id));
        break;
      case 'backup':
        openBackup();
        break;
      case 'profile':
        profile();
        break;
      case 'subjects':
        shelf.open(course, state);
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
        cardScope = 'all';
        guideFilter = 'all';
        onlyFav = true;
        if (route === 'cards') renderCards();
        else location.hash = href('cards');
        break;
      case 'star': {
        toggle(state.fav, id);
        if (route === 'cards' && onlyFav) {
          refreshCardNotes();
          break;
        }
        const updated = state.fav.includes(id);
        btn.setAttribute('aria-pressed', String(updated));
        btn.title = updated ? '取消收藏' : '收藏知识点';
        btn.setAttribute('aria-label', btn.title);
        const filter = main.querySelector('.filter');
        if (filter) {
          const count = concepts.filter((p) =>
            state.fav.includes(p.id) && model.guideMatches(p, guideFilter) && model.matches(p, cardScope),
          ).length;
          filter.innerHTML = favouriteLabel(count);
        }
        break;
      }
      case 'cardFilter':
        onlyFav = false;
        allOpen = false;
        cardMode = id;
        renderCards();
        main.querySelector('.card-modes [aria-pressed="true"]')?.focus({ preventScroll: true });
        break;
      case 'jumpLesson': {
        const target = $('cards-' + id);
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'start' });
        break;
      }
      case 'jumpFilters':
        $('chapter').focus({ preventScroll: true });
        main.querySelector('.card-browser').scrollIntoView({ block: 'start' });
        break;
      case 'reveal':
      case 'rate':
      case 'repeatCards':
        recall.act(act, id);
        break;
      case 'note':
        showModal('知识点笔记', recall.noteForm(model.byConcept.get(id)));
        modal.querySelector('textarea').focus();
        break;
      case 'onlyFav':
        cardMode = 'all';
        allOpen = false;
        onlyFav = !onlyFav;
        renderCards();
        main.querySelector('.filter')?.focus({ preventScroll: true });
        break;
      case 'openAll': {
        allOpen = !allOpen;
        for (const group of main.querySelectorAll('details[data-chapter]')) group.open = allOpen;
        const rows = main.querySelectorAll('details[data-concept]');
        for (const row of rows) row.open = allOpen;
        btn.textContent = (allOpen ? '全部收起' : '全部展开') + ' (' + rows.length + ')';
        break;
      }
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
    if (e.target.id === 'review-scope' || e.target.id === 'review-cause') {
      reviewFilters = { scope: $('review-scope').value, cause: $('review-cause').value };
      renderMistakes();
      $(e.target.id)?.focus({ preventScroll: true });
    }
    if (['chapter', 'guide-filter'].includes(e.target.id)) {
      allOpen = false;
      if (e.target.id === 'chapter') cardScope = e.target.value;
      else guideFilter = e.target.value;
      renderCards();
      $(e.target.id)?.focus({ preventScroll: true });
    }
  });
  document.addEventListener('keydown', (e) => {
    if (route === 'recall' && !modal.open) recall.keyboard(e);
    if (
      !modal.open &&
      !e.target.closest('input,select,textarea') &&
      (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key === 'k'))
    ) {
      e.preventDefault();
      openSearch();
    }
  });
  modal.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target,
      data = new FormData(form);
    if (form.id === 'plan-form') {
      state.goal = Number(data.get('goal'));
      state.scope = data.get('scope');
      save();
      modal.close();
      if (route === 'home' || route === 'practice') {
        const line = main.querySelector('.day-line');
        const open = line.querySelector('details').open;
        line.outerHTML = ui.dailyPanel();
        main.querySelector('.day-line details').open = open;
        main.querySelector('.day-goal').focus({ preventScroll: true });
      }
      if (route === 'report') main.innerHTML = ui.report();
      showToast('每日计划已更新');
    } else if (form.id === 'point-form') {
      const id = form.dataset.id,
        p = model.byConcept.get(id);
      const note = data.get('note').trim().slice(0, 500);
      if (note) state.notes[id] = note;
      else delete state.notes[id];
      save();
      modal.close();
      if (route === 'recall') recall.render(false);
      if (route === 'cards') {
        refreshCardNotes();
        main.querySelector(`.flash [data-act="note"][data-id="${id}"]`)?.focus({ preventScroll: true });
      }
      if (route === 'lesson') {
        const el = $('point-' + p.i);
        el.querySelector('.point-note')?.remove();
        el.querySelector('.note-trigger').outerHTML = recall.noteButton(id);
        el.querySelector('.meaning').insertAdjacentHTML('beforeend', recall.noteText(id));
      }
      showToast(note ? '笔记已保存' : '笔记已清空');
    } else if (form.id === 'mistake-form') {
      const id = form.dataset.id,
        r = state.log[id];
      r.cause = data.get('cause');
      r.note = data.get('note').trim().slice(0, 240);
      save();
      modal.close();
      if (route === 'mistakes') renderMistakes();
      else if (route === 'quiz')
        main.querySelector('.quiz-followup').outerHTML = ui.feedback(game.items[game.index]);
      showToast('已记录');
    }
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        modal.close();
    }
  });
  window.addEventListener('hashchange', navigate);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  navigate();
})();
