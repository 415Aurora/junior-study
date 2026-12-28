'use strict';
// Keep catalogue data in memory. Read a fresh, validated record when a course is opened.
window.subjectShelf = ({ icon, showModal, storageWarning }) => {
  const preference = 'qingya.subject.v1';
  const catalog = new Map();
  const unsaved = new Map();
  const details = {
    bio7a: { name: '生物', scope: '苏教版 · 七年级上册', lab: '互动图鉴', symbol: 'leaf' },
    zh7a: { name: '语文', scope: '人教版 · 七上期末冲刺', lab: '读写工坊', symbol: 'brush' },
    english: { name: '英语', scope: '生活英语 · 通用', lab: '英语小镇', symbol: 'chat' },
    geo7a: { name: '地理', scope: '湘教版 · 七年级上册', lab: '地理实验', symbol: 'compass' },
  };
  const order = Object.keys(details);
  const courses = window.courses
    .slice()
    .sort(
      (a, b) =>
        (order.includes(a.id) ? order.indexOf(a.id) : order.length) -
        (order.includes(b.id) ? order.indexOf(b.id) : order.length),
    );
  const info = (c) =>
    details[c.id] || { name: c.subject, scope: c.grade + ' · ' + c.edition, symbol: 'book' };

  // Prepare the small vector panoramas after first paint. Never preload the larger
  // biology paintings, voice bundle or any images on a metered data-saver request.
  if (typeof window.Image === 'function' && !window.navigator.connection?.saveData) {
    window.addEventListener('load', () => {
      const warm = () => {
        for (const c of courses) {
          if (c.id === document.documentElement.dataset.course && document.querySelector('.hero')) continue;
          for (const path of [c.cover, c.illustrations]) {
            if (!/^assets\/[\w-]+\.svg$/.test(path)) continue;
            const image = new Image();
            image.fetchPriority = 'low';
            image.src = path;
          }
        }
      };
      if (window.requestIdleCallback) window.requestIdleCallback(warm);
      else setTimeout(warm, 0);
    }, { once: true });
  }
  // Tiny field-guide illustrations also serve as landmarks in the switcher.
  const drawings = {
    bio7a: `<path fill="#cae5a9" d="M4 36C-1 19 16 4 38 7c6 17-8 39-34 29Z" stroke="none"/>
      <g fill="#69ad59"><path d="M32 3Q34 17 20 20Q17 6 32 3Z"/><path d="M7 10Q21 10 18 25Q5 25 7 10Z"/></g>
      <path d="M19 32Q23 17 39 20Q35 35 19 32Z" fill="#299277"/>
      <path d="M12 41Q24 21 26 13M17 31 12 19M17 33Q21 29 31 25" fill="none"/>
      <circle cx="6" cy="30" r="3.2" fill="#fac659" stroke="none"/>`,
    zh7a: `<path d="M2 12Q11 7 21 13Q31 8 40 12V37Q31 33 21 38Q10 33 2 37Z" fill="#e3b576"/>
      <path d="M4 9Q13 6 21 12Q30 7 38 10V33Q29 30 21 35Q12 30 4 33Z" fill="#fff4d4"/>
      <path d="M21 12V35M8 16l8 1M8 21l8 1M8 26l4 .5M25 27l8-1" fill="none"/>
      <path d="M24 23 26 16 38 2Q41 0 42 5L30 20Z" fill="#dc7450"/><path d="m24 23 2-7 4 4Z" fill="#6c3524"/>`,
    english: `<path d="M22 13H36Q42 13 42 20V30Q42 35 37 35L38 41 29 35H20Q14 35 14 29V20Q14 13 22 13Z" fill="#ffcf76"/>
      <path d="M10 4H23Q32 4 32 13V19Q32 26 24 26H14L5 32 7 26Q2 25 2 19V12Q2 4 10 4Z" fill="#aadbea"/>
      <path d="M10 20V10M17 10V20M10 15H17M23 14V20" stroke-width="2.7" fill="none"/>
      <circle cx="23" cy="10" r="1.55" stroke="none" fill="currentColor"/>`,
    geo7a: `<circle cx="22" cy="22" r="19" fill="#efc27d"/><circle cx="22" cy="22" r="15.5" fill="#e5f5e9"/>
      <path d="M22 7V11M22 33V37M7 22h4M33 22h4" fill="none"/>
      <path d="M15 34 19 20 29 10 25 24Z" fill="#277c87"/><path d="M19 20 29 10 25 24Z" fill="#ed7951"/>
      <circle cx="22" cy="22" r="2.2" fill="#fff7df"/>`,
  };
  const emblem = (c) =>
    drawings[c.id]
      ? `<svg class="subject-emblem" aria-hidden="true" width="36" height="36" viewBox="0 0 44 44" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">${drawings[c.id]}</svg>`
      : icon('book', 28);

  function lookup(id) {
    if (!id) {
      try {
        id = localStorage.getItem(preference);
      } catch {
        /* First visit in a restricted browser. */
      }
    }
    return courses.find((c) => c.id === id) || courses[0];
  }
  function get(c) {
    if (!catalog.has(c.id)) {
      const dictionary = window.SubjectLabs?.[c.id] || {};
      const chapters = c.chapters.map((ch, i) => ({
        ...ch,
        i,
        lessons: ch.lessons.map((l, j) => ({ ...l, i, j, lab: dictionary[l.id] })),
      }));
      const lessons = chapters.flatMap((ch) => ch.lessons);
      const model = window.Study.create(lessons, window.Practice.normalize);
      catalog.set(c.id, { chapters, lessons, model, key: 'qingya.study.v1.' + c.id });
    }
    return catalog.get(c.id);
  }
  function load(c) {
    const { model, key } = get(c);
    if (unsaved.has(key)) return unsaved.get(key);
    let raw;
    try {
      raw = JSON.parse(localStorage.getItem(key));
    } catch {
      storageWarning();
    }
    return model.restore(raw);
  }
  function save(key, state) {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      unsaved.delete(key);
      return true;
    } catch {
      unsaved.set(key, state);
      storageWarning();
      return false;
    }
  }
  function activate(c) {
    try {
      localStorage.setItem(preference, c.id);
    } catch {
      storageWarning();
    }
    return { ...get(c), state: load(c) };
  }

  function trigger(c) {
    return courses.length < 2
      ? ''
      : `<button class="subject-toggle" data-act="subjects" aria-haspopup="dialog" aria-controls="modal" aria-label="切换学科，当前为${info(c).name}" title="切换学科与查看进度">
        ${info(c).name}${icon('down', 15)}</button>`;
  }
  function strip(c) {
    if (courses.length < 2) return '';
    return `<div class="subject-strip">
      <div class="course-links" role="group" aria-label="切换学科">
        ${courses.map((item) => `<a class="subject-${item.id}" href="#/${item.id}/home" ${item === c ? 'aria-current="page"' : ''}>${emblem(item)}<span>${info(item).name}</span></a>`).join('')}
      </div>
      <button class="all-progress link" data-act="subjects" aria-haspopup="dialog">${icon('chart', 17)}各科进度${icon('right', 15)}</button>
    </div>`;
  }
  function shortcut(record, reviews, tasks, atlas, lab) {
    if (record.pending) return ['quiz/resume', '继续练习'];
    if (reviews.open.length) return ['mistakes/open', '待订正 ' + reviews.open.length];
    if (reviews.due.length) return ['mistakes/due', '待回访 ' + reviews.due.length];
    if (record.lastLab && !record.labs.includes(record.lastLab))
      return ['lab/' + record.lastLab, '上次互动'];
    if (record.last) return ['lesson/' + record.last, '接着读'];
    if (record.labs.length) {
      const index = tasks.findIndex(l => l.id === record.lastLab) + 1;
      const next = [...tasks.slice(index), ...tasks.slice(0, index)].find(l => !record.labs.includes(l.id));
      return next ? ['lab/' + next.id, '下一项'] : ['lab/all', '再练一次'];
    }
    if (tasks.length) return ['lab', lab];
    if (atlas.missed) return ['atlas/missed', '重练易错处'];
    if (atlas.known) return ['atlas', '继续识图'];
    if (atlas.total) return ['atlas', lab];
  }
  function open(c, state) {
    let total = 0;
    const rows = courses
      .map((item) => {
        const { name, scope, lab } = info(item);
        const { lessons, model } = get(item);
        const record = item === c ? state : load(item);
        const today = record.days[window.Study.day()]?.answers || 0;
        const atlas = model.atlasStatus(record);
        const tasks = lessons.filter(l => l.lab);
        const progress = [];
        if (record.labs.length) progress.push(`${lab} ${record.labs.length} / ${tasks.length} 项`);
        if (atlas.known || atlas.missed) progress.push(`识图 ${atlas.known} / ${atlas.total} 处`);
        total += today;
        const base = '#/' + item.id + '/';
        const resume = shortcut(record, model.reviews(record), tasks, atlas, lab);
        return `<div class="subject-row subject-${item.id}">
        <a class="subject-pick" href="${base}home" ${item === c ? 'aria-current="true"' : ''}>
          ${emblem(item)}<div><div><b>${name}</b>${item === c ? '<span>当前</span>' : ''}<small>${scope}</small></div>
          <p><span>已学 ${record.done.length}/${lessons.length} 节</span><span>今日 ${today}/${record.goal} 题</span></p>
          ${progress.length ? `<p class="subject-activity">${progress.map(text => `<span>${text}</span>`).join('')}</p>` : ''}</div>
          ${icon('right', 17)}
        </a>
        ${resume ? `<a class="subject-resume" href="${base}${resume[0]}" aria-label="${name}，${resume[1]}">${resume[1]}${icon('arrow', 14)}</a>` : ''}
      </div>`;
      })
      .join('');
    showModal(
      '切换学科',
      `<div class="subjects">
      <p class="subject-today">今天共练习了 <b>${total}</b> 道题</p>
      ${rows}<p class="subject-note">点学科名进首页，点右侧链接直接学习。进度分科保存，下次会回到上次学习的学科。</p></div>`,
    );
    const picker = document.querySelector('#modal .subjects');
    const links = [...picker.querySelectorAll('.subject-pick')];
    picker.querySelector('[aria-current]')?.focus({ preventScroll: true });
    picker.onkeydown = (e) => {
      if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const row = e.target.closest('.subject-row');
      if (!row) return;
      e.preventDefault();
      const current = row.querySelector('.subject-pick');
      if (e.key === 'ArrowLeft') return current.focus();
      if (e.key === 'ArrowRight') return row.querySelector('.subject-resume')?.focus();
      const index = links.indexOf(current) + (e.key === 'ArrowDown' ? 1 : -1);
      const next = links[(index + links.length) % links.length];
      const action = e.target.closest('.subject-resume') && next.parentElement.querySelector('.subject-resume');
      (action || next).focus();
    };
  }
  return { trigger, strip, lookup, activate, save, open, courses, info, get, emblem };
};
