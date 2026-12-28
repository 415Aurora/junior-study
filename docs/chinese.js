'use strict';
// 仅在语文课程启用。原始文件放在站点外，由本地资料目录选择是否开启离线入口。
window.ChineseSprint = ({ course, chapters, lessons, main, model, ui, icon, href, state }) => {
  const { library, sources, books, basis, papers: exams, brushPages } = course;
  const { concepts, questions } = model;
  const nav = [
    ['home', '冲刺首页', 'home'], ['cards', '答题模板', 'cards'],
    ['practice', '专题练习', 'pen'], ['papers', '原卷资料', 'file'], ['mistakes', '错题本', 'errors'],
  ];
  const isBook = id => /^[bu]/.test(id);
  const archive = location.protocol === 'file:' && new URLSearchParams(location.search).get('archive') === '1';
  const offline = '../../' + encodeURIComponent('语文七上期末资料') + '/';
  const lookup = Object.fromEntries(library.flatMap(s => s.ids.map(id => [id, s])));
  const hasReview = id => archive && course.selfCheck.includes(lookup[id].id);
  const card = p => p.l.cards[p.i];
  const pad = n => String(n).padStart(2, '0');
  const sheet = (scope = 'all', filter = 'all') => href('cards', scope + '/' + filter);
  const quiz = (scope, kind = 'all', amount = 5, filter = 'all') =>
    href('quiz', ['mix', scope, kind, amount, filter].join('~'));
  const lesson = id => href('lesson', id);
  const papersURL = (tab, id) => href('papers', tab + (id ? '/' + id : ''));
  const link = (url, name, cls = 'link') => `<a class="${cls}" href="${url}">${name}${icon('right', 15)}</a>`;
  const external = (url, text) => `<a class="zh-out" target="_blank" rel="noopener noreferrer" href="${ui.escape(url)}">${text} ↗</a>`;
  const print = name => `<button type="button" class="link zh-print" data-zh-print>${icon('file', 16)}打印${name}</button>`;
  const paperIDs = new Set(exams.map(e => e[0]));
  const paperNames = Object.fromEntries(exams.map(([id, name]) => [id, name]));
  const filters = { method: '资料方法', case: '题例拆解', fact: '考点归纳', brush: '必刷题关联', 'from-b01': '必刷题期末专项', score: '上分卷关联', five3: '53 关联', msck: '名师测控关联' };
  const names = { ...filters };
  for (const s of library) {
    const key = 'from-' + s.id;
    names[key] ||= paperNames[s.id] || (s.id[0] === 'b' ? '必刷题 · ' + s.title.split(' · ').at(-1) : s.title);
  }
  const tags = Object.values(basis).map(([, name, desc]) => `<li><b>${name}</b>${desc}</li>`).join('');
  const explain = `<details class="zh-key"><summary>怎么看来源标记？${icon('down', 15)}</summary><ul>${tags}</ul>
    <p>句式、示范和站内练习用自己的话编写，按题意选用。原题、图表和评分细则请打开相应资料核对。</p></details>`;
  const total = (p, key) => model.guideMatches(p.topic || p, key);
  const filtered = key => concepts.filter(p => total(p, key));
  const direct = (id, page = 0, label) => {
    const data = sources[id];
    const hash = page ? '#page=' + page : '';
    if (!archive || !data.file) return '';
    const file = data.file.endsWith('.html') ? offline + '离线阅读/' + lookup[id].id + '.html' + (page ? '#p' + page : '')
      : offline + data.file.split('/').map(encodeURIComponent).join('/') + hash;
    return external(file, label || (page ? '本地第 ' + page + ' 页' : hasReview(id) ? '先做后看' : '离线阅读'));
  };
  const original = (id, label = '查看原资料') => external(sources[id].url, label);
  const see = (id, label = '查看出处') => link(papersURL('index', lookup[id].id), label);
  const supplements = course.companions;
  const editionNames = { five3: '53', msck: '名师测控' };
  const appendix = id => papersURL('companion', id);
  const openPage = (id, pos, label) => {
    const s = sources[id];
    return direct(id, pos, label) || external(s.pageURLs?.[pos - 1] || s.url, label);
  };
  function where(id, pos) {
    const s = sources[id];
    if (s.labels) return s.labels[pos - 1];
    if (s.extract) return `第 ${s.extract} 组 · 名师导学`;
    return s.count === 1 ? s.short : `第 ${pos} 组`;
  }
  function shortLocation(id, pos) {
    const s = sources[id];
    if (s.number) return `${s.region} ${s.number} · ${s.short}`;
    const prefix = s.brand === 'five3' ? (s.region === '初中试卷' ? '53 试卷' : '53') : s.region;
    return prefix + ' · ' + where(id, pos);
  }
  function supplementLinks(c) {
    if (!c.extra.length) return '';
    const select = c.extra.slice().sort(([a], [b]) => {
      const priority = id => sources[id].extract || id === 'f02' ? 0 : sources[id].number ? 1 : 2;
      return priority(a) - priority(b);
    });
    const first = select[0];
    const second = select.find(([id]) => sources[id].brand !== sources[first[0]].brand) || select[1];
    return `<div class="zh-match"><b>配套选页</b>${[first, second].filter(Boolean).map(([id, pos]) =>
      openPage(id, pos, shortLocation(id, pos))).join('')}</div>`;
  }
  function citation(c, id) {
    const s = sources[id];
    const pins = c.extra.filter(([src]) => id === src);
    const jump = pins.map(([,pos]) => openPage(id, pos, where(id, pos))).join('');
    return `<li><b>${s.title}</b><small>${s.site} · ${s.scope}</small>
      ${s.brand ? `<small>${s.note}</small>` : ''}<div class="zh-meta">
      ${s.brand ? jump : direct(id) + original(id, isBook(id) ? '官方书库' : '看原文')}
      ${isBook(id) ? link(papersURL('books'), '下载官方答案包') : see(id, '资料说明')}</div></li>`;
  }
  function supplementLocation(c, id) {
    const pins = c.extra.filter(([src]) => id === src);
    return pins.length ? pins.map(([, pos]) => where(id, pos)).join('、') + '　' + sources[id].note : c.locate;
  }
  const quick = [
    ['情境默写', 'c-poemfill', 'fill'], ['断句翻译', 'c-translate'], ['品词赏句', 'r-words'],
    ['多则材料', 'r-info'], ['名著推荐', 'l-booktalk'], ['作文结构', 'w-pattern'],
  ];
  const packs = [
    ['综合练习', '全册选 10 题', quiz('all', 'all', 10)],
    ['默写过关', '古诗词 10 题', quiz('ch1', 'fill', 10)],
    ['阅读表达', '现代文简答 5 题', quiz('ch4', 'short')],
    ['作文构思', '提纲与选材 5 题', quiz('ch5', 'short')],
  ];
  function home(hero, labs) {
    const nMethod = filtered('method').length;
    const ongoing = state.pending;
    const last = lessons.find(l => l.id === state.last);
    const actions = `<a class="btn primary" href="${ongoing ? href('quiz', 'resume') : quiz('all', 'all', 10)}">${ongoing ? '继续练习' : '先练 10 题'}${icon('arrow', 18)}</a>
        <a class="btn secondary" href="${sheet('all', 'method')}">${icon('cards', 18)}看答题模板</a>`;
    main.innerHTML = hero(actions) + `
    <div class="zh-paths">
      ${labs.enabled ? `<a href="${href('lab')}">${icon(labs.symbol,23)}<div><strong>${labs.title}</strong><span>圈点、断句、理思路 · ${state.labs.length}/${lessons.length}</span></div>${icon('right',18)}</a>` : ''}
      <a href="${papersURL('exams')}">${icon('file', 23)}<div><strong>期末原卷</strong><span>${exams.length} 份试卷与选段</span></div>${icon('right', 18)}</a>
      <a href="${papersURL('books')}">${icon('book', 23)}<div><strong>教材教辅</strong><span>必刷题、上分卷与答案</span></div>${icon('right', 18)}</a>
      <a href="${papersURL('methods')}">${icon('search', 23)}<div><strong>原文模板</strong><span>${course.originals.length} 处原文与页码</span></div>${icon('right', 18)}</a>
    </div>
    <section class="zh-topics">
      <div class="section-head"><h2>${icon('layers', 24)}按题型突破</h2>
        <span>${concepts.length} 张题型卡 · ${questions.length} 道练习</span>
        ${last ? link(lesson(last.id), '上次看到 · ' + last.name) : ''}</div>
      <div class="zh-fast"><a class="zh-brand-home" href="${appendix()}">53 与名师测控 · 期末专项</a>${quick.map(([name, id]) => `<a href="${lesson(id)}">${name}</a>`).join('')}</div>
      <div class="zh-grid">${chapters.map(chapter).join('')}</div>
    </section>
    <div class="zh-bottom"><span>${nMethod} 张卡转述资料中明确总结的方法，其余按原题解析或考点整理。配套练习为另编。</span>
      ${link(papersURL('index'), '查全部出处')}${link(papersURL('score'), '对照原卷评分')}${link(href('report'), '查看练习报告')}</div>`;
  }
  function chapter(ch) {
    const scope = 'ch' + ch.i;
    const done = questions.filter(q => q.l.i === ch.i && state.attempts[q.id]).length;
    const n = ch.lessons.reduce((sum, l) => sum + l.quiz.length, 0);
    return `<section class="zh-unit zh-${ch.id}">
      <div class="zh-unit-head"><span>${pad(ch.i + 1)}</span><h3>${ch.name}</h3>
      <a class="link" href="${quiz(scope, 'all', 10)}">练 10 题${icon('arrow', 15)}</a></div>
      <p>${ch.summary}</p><div class="zh-list">${ch.lessons.map(l =>
        `<a href="${lesson(l.id)}"><span>${state.done.includes(l.id) ? icon('check',15) : ''}${l.name}</span>
        <small>${l.cards.length} 卡</small>${icon('right', 15)}</a>`).join('')}</div>
      <div class="zh-tally"><span>已练 ${done} / ${n} 题</span>${link(sheet(scope), '按卡片看')}</div>
    </section>`;
  }
  function options(list, active) {
    const opt = key => {
      const n = list.filter(p => total(p, key)).length;
      return `<option value="${key}" ${active === key ? 'selected' : !n ? 'disabled' : ''}>${names[key]} (${n})</option>`;
    };
    const extra = !Object.hasOwn(filters, active) && Object.hasOwn(names, active) ? opt(active) : '';
    return `<option value="all">全部来源</option>${Object.keys(filters).map(opt).join('')}${extra}`;
  }
  function picker(list, active) {
    return `<select id="guide-filter" aria-label="按方法来源筛选">${options(list, active)}</select>`;
  }
  function badge(p, flag = '') {
    const [type, name, desc] = basis[card(p).basis];
    return `<span class="rank-line zh-badge">${flag ? `<em>${flag}</em>` : ''}<small class="zh-${type}" title="${desc}">${name}</small></span>`;
  }
  function intro(l) {
    const sources = course.originals.filter(item => item[4] === l.id);
    return `<section class="zh-intro">
      <div class="zh-fast">${l.cards.map((c,i) => `<a href="${lesson(l.id)}/point-${i}">${c.name}</a>`).join('')}</div>
      <div class="zh-meta zh-read-original"><b>读原资料</b>${sources.map(item => methodLink(item, item[1])).join('')}</div>
      <div class="zh-meta">${print('本节')}${link(papersURL('index', l.id), '本节原资料')}${course.rubrics.some(r => r[3] === l.id) ? link(papersURL('score', l.id), '查评分细则') : ''}${explain}</div>
    </section>`;
  }
  function detail(p, lessonMode = false) {
    const c = card(p);
    return `<div class="zh-detail">
      <div class="zh-ask">${lessonMode ? badge(p) : ''}<strong>${c.ask}</strong></div>
      <p>${c.method}</p><div class="zh-frame"><b>${c.basis === '考点' ? '速记' : '答题框架'}</b><span>${c.frame}</span></div>
      <p class="zh-trap"><b>易错点</b>${c.pitfall}</p>
      ${ui.guide.example(p)}
      ${supplementLinks(c)}
      <details class="guide-refs zh-refs"><summary>${icon('book', 15)}来源与定位 · ${c.refs.length} 份${icon('down', 15)}</summary>
        <p>${c.locate}</p><ol>${c.refs.map(id => citation(c, id)).join('')}</ol>
      </details>
      <small class="zh-paper-locator">${c.locate}</small>
      ${lessonMode ? `<a class="link zh-target" href="${href('quiz', 'topic~' + p.id)}">${icon('pen', 15)}练这类题 · ${c.drills.length} 题${icon('right', 15)}</a>` : ''}
    </div>`;
  }
  function cardIntro(mode, scope, filter, count) {
    const group = mode + '~' + scope + '~' + filter;
    return `<div class="page-title"><h1>${icon('cards', 27)}答题模板与考点</h1>
      <p>点开题型看框架、易错点、示范和原资料位置。</p></div>
      <div class="zh-card-tools">${link(papersURL('methods'), '读资料原文')}${link(appendix(), '53 与名师测控')}${explain}${count ? `<div class="zh-meta">${print('筛选结果')}<a class="btn primary" href="${href('recall', group)}">${icon('flip',17)}自测 ${Math.min(count,5)} 张</a></div>` : ''}</div>`;
  }
  function practice() {
    return `<div class="zh-packs">${packs.map(([title,n,url]) => `<a href="${url}"><strong>${title}</strong><span>${n}</span>${icon('arrow', 17)}</a>`).join('')}</div>
      <p class="zh-note">按来源抽取同类自编题。想做原题，可打开<a class="link" href="${papersURL('exams')}">期末原卷</a>。</p>`;
  }
  function provenance(q) {
    const c = card(q.topic);
    const id = q.src || c.refs[0];
    return `<div class="zh-from">${icon('file', 15)}<span>${q.src ? '参照题型另编' : '配套练习'} · ${q.locate || c.locate}</span>
      ${isBook(id) ? link(papersURL('index', id), '教辅定位') : see(id)}</div>`;
  }

  function examList() {
    return `<div class="zh-shelf-head"><h2>按卷练习</h2>${print('选卷清单')}</div>
      <p class="zh-note">2025—2026 学年第一学期期末，部分地区卷面标为 2026 年。PDF 可直接打开，网页预览可能缺图，完整附件以原站权限为准。${archive ? '“先做后看”打开本地题面，点绿色条可展开原资料答案。' : ''}题型练习是另编题。</p>
      <div class="zh-exams">${exams.map(([id, name, format, note, section, page]) => {
        const source = sources[id];
        const intro = lookup[id].notes;
        const hasPDF = format.startsWith('PDF');
        return `<article class="zh-exam"><div class="zh-row"><h3>${name}</h3>
          <small class="${format.includes('无答案') || format.includes('节选') ? 'zh-alert' : ''}">${format}</small></div>
          <p>${note}</p>
          ${id === 'p01' ? `<p class="zh-caution">题号提示　${source.note}</p>` : ''}
          <details><summary>${source.site} · 资料说明${icon('down', 14)}</summary>${intro.map(n => `<p>${n}</p>`).join('')}</details>
          <div class="zh-meta">${direct(id)}${original(id, hasPDF ? '打开 PDF' : '看原卷')}
            ${page ? external(source.url + '#page=' + page, '答案第 ' + page + ' 页') : ''}
            ${id === 'p01' ? external(source.url + '#page=11', '作文评分表') : ''}
            ${link(lesson(section), '看题型')}${link(sheet('all', 'from-' + id), '相关卡片')}</div>
        </article>`;
      }).join('')}</div>`;
  }
  function bookList() {
    return `<div class="zh-shelf-head"><h2>教材与配套资料</h2>${print('教辅索引')}</div>
      <p class="zh-note">按人教版统编语文六三学制修订本核对范围。《朝花夕拾》为重点导读，《西游记》为自主阅读。${original('t02', '人教社修订说明')}</p>
      <div class="zh-exams">${books.map((b, i) =>
        `<article class="zh-exam"><h3>${b.title}</h3><p>${b.note}</p>
         <div class="zh-meta">${b.url ? external(b.url, b.label) : `<small>${b.label}</small>`}
         ${b.brand ? link(appendix(b.brand), '查原页与期末专项') + link(sheet('all',b.brand), '关联题型卡') : ''}${b.more ? external(b.more[1], b.more[0]) : ''}${b.catalog ? external(b.catalog[1], b.catalog[0]) : ''}${i === 2 ? link(papersURL('score'), '逐题查给分') : ''}</div></article>`).join('')}</div>
      <section class="zh-brush"><div class="zh-shelf-head"><h2>《上分卷》期末复习突破</h2>
        ${link(papersURL('score'), '10 道题评分细则')}</div>
        <div class="zh-meta">${external(books[2].url,'下载官方答案包 · ZIP')}${link(sheet('all','score'), '上分卷关联卡')}${link(quiz('all','all',10,'score'),'同考点练 10 题')}</div>
        <div class="zh-pages">${['u01','u02','u03'].map((id,i) =>
          `<div><b>${['期末','拓展','单元'][i]}</b><div><strong>${sources[id].title.split(' · ').at(-1)}</strong><p>${sources[id].note}</p></div>
            <div class="zh-meta">${direct(id)}${see(id,'看定位')}</div></div>`).join('')}</div>
      </section>
      <section class="zh-brush"><div class="zh-shelf-head"><h2>《必刷题》期末专项页码表</h2>
          ${link(sheet('all', 'from-b01'), '相关题型卡')}</div>
        <p class="zh-note">官方图书答案包内打开《期末专项+新考向》PDF，按印刷页 D59—D64 查找。先在书上做题，再对照答案里的分步解析。</p>
        <div class="zh-meta">${external(books[1].url, '下载官方答案包 · ZIP')}${direct('b01')}${link(quiz('all','all',10,'from-b01'), '同考点练 10 题')}</div>
        <div class="zh-pages">${brushPages.map(([code, name, desc, sid], i) =>
          `<div><b>${code}</b><div><strong>${name}</strong><p>${desc}</p></div>
           <div class="zh-meta">${direct('b01', i + 1)}${link(lesson(sid), '看方法')}${link(quiz(sid), '练 5 题')}</div></div>`
        ).join('')}</div>
        <div class="zh-shelf-head"><h3>单元与教材习题答案</h3>${link(sheet('all','brush'), '全部关联卡')}</div>
        <div class="zh-list">${library.filter(s => s.id[0] === 'b' && s.id !== 'b01').map(s =>
          `<div class="zh-row"><div><strong>${s.title.split(' · ').at(-1)}</strong><p>${s.note}</p></div>
          <div class="zh-meta">${direct(s.id)}${see(s.id, '资料说明')}</div></div>`).join('')}</div>
      </section>`;
  }
  const searchKey = text => text.normalize('NFKC').toLowerCase().replace(/[\s《》()·，。、—-]/g, '');
  function sourceEntry(s, selected) {
    const key = 'from-' + s.id;
    const matching = filtered(key);
    const amount = questions.filter(q => total(q, key)).length;
    const notes = s.notes.map(n => `<p>${n}</p>`).join('');
    const primary = isBook(s.id) ? '官方书库' : s.file?.endsWith('.pdf') ? '打开 PDF' : '打开原文';
    return `<article class="zh-source" id="zh-${s.id}">
      <div class="zh-row"><div><small>${s.ids.join(' / ').toUpperCase()} · ${s.site} · ${s.scope}</small><h3>${s.title}</h3></div>
        <span>${s.file ? s.file.split('.').pop().toUpperCase() : '在线'}</span></div>
      ${notes}
      <div class="zh-meta">${direct(s.id)}${original(s.id, primary)}
      ${s.brand ? link(appendix(s.brand), editionNames[s.brand] + '专栏') : ''}${isBook(s.id) ? link(papersURL('books'), '官方答案下载') : ''}
      ${matching.length ? link(sheet('all', key), '看关联卡 · ' + matching.length) : ''}
      ${amount ? link(quiz('all', 'all', 5, key), '练同类题 · ' + Math.min(5, amount)) : ''}</div>
      ${matching.length ? `<details ${selected ? 'open' : ''}><summary>定位到考点与原题号${icon('down',14)}</summary>
        <div class="zh-locations">${matching.map(p => `<a href="${lesson(p.l.id)}/refs-${p.i}"><b>${p.name}</b><span>${supplementLocation(card(p),s.id)}</span>${icon('right', 14)}</a>`).join('')}</div>
      </details>` : ''}
    </article>`;
  }
  function libraryIndex(anchor) {
    const item = Object.hasOwn(lookup, anchor) ? lookup[anchor] : null;
    const section = lessons.find(l => l.id === anchor);
    const tags = [
      ['all','全部资料'], ['exam', '期末卷与节选'], ['book', '教材与教辅'], ['five3','53 选页'], ['msck','名师测控选页'],
      ...(archive ? [['review', '先做后看']] : []), ...chapters.map(c=>[c.id,c.name]),
    ];
    const facet = tags.map(([id, name]) => `<option value="${id}">${name}</option>`).join('');
    main.insertAdjacentHTML('beforeend', `<div class="zh-shelf-head"><h2>${item ? '资料详情' : section ? section.name + ' · 资料' : '按题型查原资料'}</h2>
       ${item || section ? link(papersURL('index'), '全部资料') : print('资料清单')}</div>
       ${!item && !section ? `<div class="zh-discover">
         <label>${icon('search', 17)}<input type="search" id="zh-query" placeholder="输入题型、地区、来源代码或页码" aria-label="检索资料"></label>
         <select id="zh-group" aria-label="按专题筛选资料">${facet}</select>
         <span aria-live="polite" id="zh-count"></span></div>` : ''}
       <p class="zh-note">同一网址的多处题型定位合并展示。两套理想树教辅按配套 PDF 分册展示。通用复习讲义只取适用的方法，教材范围以本册为准。</p>
       <div id="zh-results"></div>`);
    const query = main.querySelector('#zh-query');
    const group = main.querySelector('#zh-group');
    const count = main.querySelector('#zh-count');
    const data = library.map(s => {
      const ps = filtered('from-' + s.id);
      const words = [...s.ids, s.title, s.site, s.scope, ...s.notes, paperNames[s.id], ...ps.flatMap(p =>
        [supplementLocation(card(p),s.id), p.name, p.l.name, p.ask, chapters[p.l.i].name]), ...(s.labels || []), s.group];
      const groups = new Set(ps.map(p => chapters[p.l.i].id));
      if (s.brand) {
        groups.add('book');
        groups.add(s.brand);
        words.push(s.region, s.brand === 'five3' ? '五三 5·3' : '名师测控');
        if (s.id === 'f01' || s.id === 'f03') words.push(...supplements.sync.map(([name,p,d]) => name + ' P' + p + ' D' + d));
        if (s.id === 'f02') words.push(...supplements.heavy.map(([p,name]) => 'C' + p + name));
        if (s.id === 'f04') words.push(...supplements.tests.map(([name,p,d]) => name + p + ' 答' + d));
      }
      if (paperIDs.has(s.id)) groups.add('exam');
      if (hasReview(s.id)) { groups.add('review'); words.push('先做后看'); }
      if (isBook(s.id) || s.id[0] === 't' || s.id === 'l01') groups.add('book');
      const html = sourceEntry(s, !!item);
      return { s, ps, groups, text: searchKey(words.join(' ')), html };
    });
    function update() {
      const kw = searchKey(query?.value || '');
      const filter = group?.value || 'all';
      const shown = data.filter(row =>
        (!item || row.s === item) && (!section || row.ps.some(p => p.l.id === section.id)) &&
        row.text.includes(kw) && (filter === 'all' || row.groups.has(filter)));
      if (count) count.textContent = shown.length + ' / ' + data.length + ' 条';
      main.querySelector('#zh-results').innerHTML = shown.map(row => row.html).join('') ||
        '<p class="zh-note">没有匹配资料。可缩短关键词，或将专题改为“全部资料”。</p>';
    }
    if (query) query.oninput = update;
    if (group) group.onchange = update;
    update();
  }
  function methodLink(item, label) {
    const [id,,title,position] = item;
    const src = sources[id];
    const isPage = src.file.endsWith('.pdf');
    if (archive) {
      if (isPage) return direct(id, position, label);
      return external(offline + '离线阅读/' + lookup[id].id + '.html#p' + position, label || '直达原文');
    }
    if (isBook(id)) return link(papersURL('books'), label ? label + ' · 教辅' : '官方答案');
    const fragment = isPage ? '#page=' + position : '#:~:text=' + encodeURIComponent(title);
    return external(src.url + fragment, label || '看原文');
  }
  function originalList() {
    const groups = ['现代文阅读', '古诗文', '积累与名著', '考场作文', '教辅方法与分层示例'];
    return `<div class="zh-shelf-head"><h2>查原文方法、考点表和例题</h2>${link(appendix(), '53 与名师测控 · 方法配练')}${print('原文索引')}</div>
      <p class="zh-note">在资料中查原有的栏目、表格和例题。${archive ? '点“直达原文”可读保存的网页段落，PDF 可直达文件内页。' : '网页若未自动跳转，请在原文中查找列出的栏目名。教辅请先从官方答案包打开对应分册。'}“看题型”进入本站的转述与练习。</p>
      ${groups.map((title, n) => {
        const list = course.originals.filter(([id]) => isBook(id) ? n === 4 : id[0] === 'rclw'[n]);
        return `<section class="zh-originals"><h3>${title}</h3>
          ${list.map(item => {
            const [id, name, locate, , section] = item;
            const src = sources[id];
            return `<div class="zh-origin"><div><b>${name}</b><small>${src.scope}</small></div>
              <div><span>${locate}</span><small>${src.title}</small></div>
              <div class="zh-meta">${methodLink(item)}${link(lesson(section), '看题型')}${see(id, '出处')}</div></div>`;
          }).join('')}</section>`;
      }).join('')}`;
  }
  function scoring(anchor) {
    const list = course.rubrics;
    const section = lessons.find(l => l.id === anchor && list.some(row => row[3] === l.id));
    const panels = ['A', 'B'].map((volume, i) => {
      const page = i ? 6 : 1;
      const rows = list.filter(([vol, , , l]) => vol === volume && (!section || section.id === l));
      if (!rows.length) return '';
      return `<section class="zh-score-part">
        <div class="zh-shelf-head"><h3>卷 ${11 + i} · 期末${i ? '提优验收' : '基础诊断'}卷（${volume} 卷）</h3>
          <div class="zh-meta"><span>第二部分 PDF 第 ${page} 页</span>${direct('u01',page)}</div></div>
        <div class="zh-exams">${rows.map(([vol, n, name, id, items, note]) => {
          const max = items.reduce((amount, [,pts]) => amount + pts, 0);
          return `<fieldset class="zh-exam zh-rubric" data-max="${max}" data-rule="${vol+n}">
            <legend>第 ${n} 题　${name}</legend>
            ${items.map(([criterion,pts]) => `<label><input type="checkbox" value="${pts}"><span>${criterion}</span><b>${pts} 分</b></label>`).join('')}
            <p>${note}</p>
            <div class="zh-tally"><output aria-live="polite">已覆盖 0 / ${max} 分</output>${link(lesson(id), '复习此题型')}</div>
          </fieldset>`;
        }).join('')}</div>
      </section>`;
    }).join('');
    main.insertAdjacentHTML('beforeend', `<div class="zh-shelf-head"><h2>${section ? section.name : '按给分点自查'}</h2>
      ${section ? link(papersURL('score'), '全部细则') : print('检查表')}</div>
      <p class="zh-note">对照理想树《初中上分卷》2025 秋七上语文人教版第二部分的评分旁栏。拿出自己做的原卷，逐题勾选完整答到的要点。分值只适用于对应题目，自查结果不计入站内成绩，离开本页会重置。</p>
      <div class="zh-meta">${external(books[2].url,'下载官方配套答案 · ZIP')}${direct('u01')}${link(sheet('all','score'), '关联题型卡')}</div>
      ${panels}`);
    for (const field of main.querySelectorAll('.zh-rubric')) {
      field.addEventListener('change', () => {
        const options = Array.from(field.querySelectorAll('input'));
        let earned = options.reduce((sum, el) => sum + (el.checked ? +el.value : 0), 0);
        if (field.dataset.rule === 'B10' && !options.at(-1).checked) earned = Math.min(2, earned);
        field.querySelector('output').textContent = `已覆盖 ${earned} / ${field.dataset.max} 分`;
      });
    }
  }
  function pageTable(title, rows, tone, nodes) {
    return `<section class="zh-directory"><div class="zh-row"><h3>${title}</h3><small>目录定位</small></div>
      <div class="zh-meta">${nodes}</div>
      <table><thead><tr><th>栏目</th><th>题目</th><th>解析</th><th>同类题</th></tr></thead><tbody>
      ${rows.map(([name,p,d,id]) => `<tr><td>${name}</td><td>${tone ? 'P' : ''}${p}</td><td>${tone ? 'D' : ''}${d}</td>
      <td>${link(id === 'all' ? quiz('all','all',10) : lesson(id), id === 'all' ? '混练' : '看卡')}</td></tr>`).join('')}
      </tbody></table></section>`;
  }
  function syncDirectory() {
    const { sync, tests, pointers, heavy } = supplements;
    return `<div class="zh-shelf-head"><h2>53 · 期末查页</h2>${print('页码表')}</div>
      <p class="zh-note">以下是印刷起始页，期末部分已核到目录。主书用 P，答案册用 D，重难点册用 C。《初中试卷》另编页码。表内“看卡”和“混练”打开站内同类题。</p>
      <div class="zh-contents">
      ${pageTable('初中同步 · 九专项与检测',sync,true,openPage('f01',3,'主书目录')+openPage('f03',2,'答案目录'))}
      ${pageTable('初中试卷 · 梳理与期末卷',tests,false,openPage('f04',4,'试卷目录')+openPage('f04',2,'名著工具卡'))}
      </div>
      <details class="zh-pointers"><summary>主书微课题号 · ${pointers.length} 个定位</summary>
        <p class="zh-note">对应目录的题号和题型。带 D 编号的条目可查到相关解析选页。${openPage('f01',3,'看索引原页')}</p>
        <div class="zh-pinlist">${pointers.map(([page,n,name,answer]) =>
          `<div><b>${page} · ${n}</b>${name} ${answer ? answer.split('、').map(part => {
            const num = +part.slice(1);
            return openPage(num < 9 ? 'f03' : 'f06', num < 9 ? num + 2 : num - 8, part);
          }).join(' ') : ''}</div>`).join('')}</div></details>
      <details class="zh-pointers"><summary>重难点册 · C8 以后的目录选项</summary>
      <div class="zh-pinlist">${heavy.map(([n,name])=>`<div><b>C${n}</b>${name}</div>`).join('')}</div>
      ${openPage('f02',2,'看重难点目录')}</details>`;
  }
  function supplementItem(s) {
    const label = s.labels ? `${s.labels.length} 张书影` : s.extract ? '导学节选' :
      s.hasKey ? (archive ? '先做后看' : '带参考答案') : ['h34','h97'].includes(s.id) ? '范文与点评' :
      s.number < 99 ? '导图与题面' : '仅题面';
    const pos = s.number ? `${s.region} · 站点 ${s.number}` : s.region;
    const links = s.labels ? `<details><summary>逐页定位 ${icon('down',14)}</summary>
      <div class="zh-leaves">${s.labels.map((title,i) => openPage(s.id, i + 1, title)).join('')}</div></details>` : '';
    const kind = s.extract ? '看导学' : s.hasKey && archive ? '先做后看' : '打开选页';
    return `<article class="zh-exam zh-extra-item" data-material="${s.id}"><div class="zh-row"><small>${pos}</small><small>${label}</small></div>
        <h3>${s.short}</h3><p>${s.note}</p>${links}
        <div class="zh-meta">${openPage(s.id, 1, kind)}${see(s.id,'查出处与题型')}${link(sheet('all','from-'+s.id),'看关联卡')}</div></article>`;
  }
  function companionList(anchor) {
    const { pairs, listings } = supplements;
    const key = Object.hasOwn(editionNames, anchor) ? anchor : 'pairs';
    const modes = [['pairs','按题型配练'],['five3','53 · 选页与页码'],['msck','名师测控 · 分区专项']];
    const items = library.filter(s => s.brand === key);
    const title = key === 'pairs' ? '读方法，再做同类题' : key === 'msck' ? '名师测控 · 期末专项与导学' : '53 · 试读与解析选页';
    const tips = {
      pairs: '先读教辅原页，再独立完成右侧的练习。导读是按资料整理的提示，标签区分书中方法、考点梳理与例题解析。',
      five3: '试读封面标 2025 秋，部分网页标题用 2026 版。下方收录同步册、重难点册、解析册和试卷册的公开选页，期末部分可从目录查页。',
      msck: '按 2025 年七上人教版各地区专版选取。页码为站点页序，第三方转录可能有误，请对照同地区纸书。湖北有些练习缺少答案。',
    };
    const allRows = key === 'pairs' ? pairs.map(([group,name,kind,tip,src,i,where,dst,j,there]) => ({
      group, type: kind, words: [name, kind, tip, where, there, sources[src].title, sources[dst].title],
      html: `<article class="zh-pair"><div class="zh-pair-copy"><small>${group}　·　${kind}</small><h3>${name}</h3><p>${tip}</p></div>
        <div><b>先读</b>${openPage(src,i,where)}</div><div><b>再练</b>${openPage(dst,j,there)}</div></article>`,
    })) : items.map(s => ({
      group: s.group, type: s.region, html: supplementItem(s), words: [s.title, s.group, s.note, s.region, s.id, ...(s.labels || [])],
    }));
    const menu = (id, label, entries) => `<select id="${id}" aria-label="${label}"><option value="">${label}</option>
      ${[...new Set(entries)].map(v=>`<option>${v}</option>`).join('')}</select>`;
    main.insertAdjacentHTML('beforeend', `<section class="zh-companion">
      <div class="zh-modes">${modes.map(([id,name]) => `<a href="${appendix(id)}" ${key===id?'aria-current="page"':''}>${name}</a>`).join('')}</div>
      <div class="zh-shelf-head"><h2>${title}</h2>${print('本页')}</div>
      <p class="zh-note">${tips[key]}${archive ? ' 链接优先打开本机选页。' : ' 链接打开来源网页，按题号或页脚定位。'}</p>
      <div class="zh-meta zh-addons">${key==='pairs' ? '' : link(sheet('all',key),'关联题型卡') + link(quiz('all','all',10,key),'站内同类题 10 道')}
      ${archive ? external(offline+'教辅专项.html','本地教辅目录')+external(offline+'打印版/53与名师测控期末查题表.pdf','打印查题表 PDF') : ''}</div>
      <div class="zh-discover zh-companion-filters">
        <label>${icon('search',17)}<input type="search" id="zh-supplement-query" placeholder="${key==='five3'?'搜 D15、名著、重音……':'搜标题、断句、邀请函……'}" aria-label="在本栏中查找"></label>
        ${key==='five3' ? '' : menu('zh-supplement-group','全部题型',allRows.map(r=>r.group))}
        ${menu('zh-supplement-type',key==='pairs'?'方法与例题':key==='five3'?'全部分册':'全部地区',allRows.map(r=>r.type))}
        <span id="zh-supplement-count" aria-live="polite"></span>
      </div>
      <div id="zh-companion-items" class="${key==='pairs'?'zh-pairs':'zh-exams'}"></div>
      ${key==='five3'?syncDirectory():''}
      ${key==='msck'?`<details class="zh-pointers"><summary>另有 ${listings.length} 条目录线索 · 仅在线</summary>
        <p class="zh-note">学科网标注为 2025—2026 学年七上统编版。只核到题名，正文可能需要登录或验证，未计入本地资料。</p>
        <div class="zh-leaves">${listings.map(([region,title,url])=>external(url,region+' · '+title)).join('')}</div>
        </details>`:''}</section>`);
    const input = main.querySelector('#zh-supplement-query');
    const group = main.querySelector('#zh-supplement-group');
    const type = main.querySelector('#zh-supplement-type');
    function refresh() {
      const kw = searchKey(input.value);
      const selected = allRows.filter(row => (!group?.value || group.value === row.group)
        && (!type.value || type.value === row.type) && searchKey(row.words.join(' ')).includes(kw));
      main.querySelector('#zh-supplement-count').textContent = `${selected.length} / ${allRows.length} ${key === 'pairs' ? '组' : '条'}`;
      main.querySelector('#zh-companion-items').innerHTML = selected.map(r => r.html).join('') ||
        '<p class="zh-note">没有匹配项。请缩短关键词或放宽筛选范围。</p>';
    }
    input.oninput = refresh;
    if (group) group.onchange = refresh;
    type.onchange = refresh;
    refresh();
  }
  function papers(tab, anchor) {
    const tabs = [['exams','期末原卷'],['methods','原文模板'],['companion','53 与名师测控'],['books','教材与教辅'],['score','评分细则'],['index','全部出处']];
    const current = tabs.some(t => t[0] === tab) ? tab : 'exams';
    main.innerHTML = `<div class="page-title"><h1>${icon('file', 27)}原卷与复习资料</h1>
      <p>2025 秋人教版 · 七年级语文上册</p></div>
      <div class="zh-tabs">${tabs.map(([k, text]) => `<a href="${papersURL(k)}" ${current === k ? 'aria-current="page"' : ''}>${text}</a>`).join('')}
      ${archive ? link(offline + '开始复习.html', '本地资料目录') + external(offline + '打印版/七上语文期末题型与答题框架.pdf', '打印复习册 PDF') : ''}</div>
      ${current === 'exams' ? examList() : current === 'books' ? bookList() : current === 'methods' ? originalList() : ''}`;
    if (current === 'companion') companionList(anchor);
    if (current === 'index') libraryIndex(anchor);
    if (current === 'score') scoring(anchor);
  }
  return { nav, home, detail, badge, intro, cardIntro, practice, provenance, papers,
    filterLabel: '资料来源', names, options, picker };
};
// 其他学科的搜索也可定位语文题型，不改变当前学习进度。
window.ChineseSprint.search = (course, p, contains) => {
  const c = p.l.cards[p.i];
  const detail = [c.ask, c.frame, c.pitfall].find(contains);
  if (detail) return { anchor: 'point', desc: detail };
  const hit = c.extra.find(([id, pos]) => { const s = course.sources[id]; return [s.title, s.note, s.labels?.[pos - 1] || ''].some(contains); });
  if (hit) return { anchor: 'refs', desc: course.sources[hit[0]].title };
  if (contains(c.locate) || c.refs.some(id => contains(course.sources[id].title)
    || course.papers.some(([key,name])=>contains(name+'卷') && course.library.find(s=>s.id===key)?.ids.includes(id))))
    return { anchor: 'refs', desc: c.locate };
};
// 打印当前筛选结果，结束后恢复屏幕上的遮挡和折叠状态。
(() => {
  const isChinese = () => document.documentElement.dataset.course === 'zh7a';
  let reset = null;
  function beforePrint() {
    if (!isChinese() || reset) return;
    const open = Array.from(document.querySelectorAll('#main details[data-concept]:not([open]), #main .explain-case:not([open])'));
    const show = Array.from(document.querySelectorAll('#main .meaning[hidden]'));
    open.forEach(d => { d.open = true; });
    show.forEach(d => { d.hidden = false; });
    reset = () => {
      open.forEach(d => { d.open = false; });
      show.forEach(d => { d.hidden = true; });
      reset = null;
    };
  }
  document.addEventListener('input', event => {
    if (!isChinese() || !event.target.matches('#response textarea[name="draft"]')) return;
    const out = event.target.form?.querySelector('.zh-word-count');
    if (out) out.textContent = Array.from(event.target.value.replace(/\s/g, '')).length + ' 字 · 含标点，不计空白';
  });
  window.addEventListener('beforeprint', beforePrint);
  window.addEventListener('afterprint', () => reset?.());
  document.addEventListener('click', event => {
    if (isChinese() && event.target.closest('[data-zh-print]')) window.print();
  });
})();
