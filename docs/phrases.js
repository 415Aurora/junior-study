'use strict';
window.Phrases = (() => {
  const base = '#/english/phrases/';
  const book = window.EnglishPhraseBook;
  const { levels, filters, plain, good } = book;
  const highlight = s => s.replace('[', '<mark>').replace(']', '</mark>');
  const clean = s => s.normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'").replace(/café/g, 'cafe')
    .replace(/[,，.。!！?？:：;；“”"]/g, ' ').trim().replace(/\s+/g, ' ');
  const count = (all, state) => all.filter(p => good(state, p)).length;
  const url = (p, filter) => base + p.id + (filter && filter !== 'all' ? '/' + filter : '');
  const link = (p, text, icon, filter) =>
    `<a class="btn primary" href="${url(p, filter)}">${text}${icon('arrow', 17)}</a>`;
  const rank = p => levels[p.level - 1];
  const type = p => p.classic ? '经典句' : '常用表达';
  function route(lessons, state, id, filter) {
    const today = window.Study.day();
    const mode = filter || (!id && state.phrasePath?.filter);
    const scope = Object.hasOwn(filters, mode) ? mode : 'all';
    const all = book.path(lessons);
    const items = all.filter(p => book.matches(p, scope));
    const current = items.find(p => p.id === id) || book.resume(items, state, today);
    return { all, items, current, scope, today };
  }
  const cambridge = 'https://dictionary.cambridge.org/grammar/british-grammar/';
  const readings = {
    clarify: ['mind', '用 mind 礼貌提问'],
    routine: ['time', '准时和及时'],
    cafe: ['too-enough', 'too … to 的用法'],
    travel: ['time', 'on time 和 in time'],
    past: ['https://dictionary.cambridge.org/us/grammar/british-grammar/be-and-be-', 'used to 和 be used to'],
    plans: ['suggestions', '提出建议'],
    write: ['word-patterns-look-forward-to', 'look forward to 后接什么'],
  };

  function entry(lessons, state, icon) {
    const { all, current: p, scope, today } = route(lessons, state);
    if (!p) return '';
    const review = book.due(state, p, today);
    const label = review ? '复习背句' : state.phrasePath ? '继续背句' : '分级背诵';
    return `<span class="ph-entry"><a class="btn secondary" href="${url(p, scope)}"
      title="第 ${p.level} 级 · ${rank(p).title}，已背 ${count(all, state)} / ${all.length} 句">
      ${icon('flip', 18)}${label}</a></span>`;
  }

  function lesson(l, state, icon) {
    const p = book.resume(l.phrases, state, window.Study.day());
    return `<a class="ph-lesson" href="${url(p)}">${icon('flip', 20)}<strong>背句学英语</strong>
      <span>已背 ${count(l.phrases, state)} / ${l.phrases.length} 句</span>${icon('right', 18)}</a>`;
  }

  function search(lessons, contains) {
    const topics = new Map(lessons.map(l => [l.id, l]));
    return book.path(lessons).filter(p => [
      '背句学英语 固定搭配', type(p), p.classic ? book.literary(p) ? '文学名句' : '谚语 格言' : '常见表达',
      rank(p).title, '第' + p.level + '级',
      plain(p.line), p.meaning, p.grammar, p.word, p.pattern, book.sources[p.id]?.[0] || '',
    ].some(contains)).map(p => ({
      l: topics.get(p.topic), title: p.level + ' 级 · ' + plain(p.line),
      desc: type(p) + ' · ' + p.meaning + ' · ' + p.pattern, icon: 'flip', url: url(p),
    }));
  }

  // Filtering is a preview. A learner can cancel without losing a draft or changing the next review.
  function openPicker(dialog, lessons, all, current, scope, state, today, icon) {
    let level = current.level;
    let filter = scope;
    let scene = current.topic;
    dialog.innerHTML = `<div class="ph-picker-inner">
      <div class="dialog-head"><h2 id="ph-picker-title">选级与选句</h2>
        <button type="button" aria-label="关闭" data-close>${icon('close', 20)}</button></div>
      <div class="ph-levels" role="group" aria-label="难度"></div>
      <p class="ph-goal"></p>
      <div class="ph-scopes" role="group" aria-label="类型"></div>
      <select id="ph-topic" aria-label="场景"></select>
      <div id="ph-list" aria-label="句子列表"></div></div>`;
    const topic = dialog.querySelector('#ph-topic');
    const list = dialog.querySelector('#ph-list');
    function update() {
      const cards = all.filter(item => item.level === level);
      const selected = cards.filter(item => book.matches(item, filter));
      dialog.querySelector('.ph-levels').innerHTML = levels.map(({ level: n, title }) => {
        const group = all.filter(item => item.level === n && book.matches(item, filter));
        const done = count(group, state);
        return `<button data-level="${n}" aria-pressed="${n === level}" aria-label="第 ${n} 级，${title}，已背 ${done} / ${group.length} 句">
          <b>${n} 级</b><span>${title}</span><small>${done} / ${group.length}</small></button>`;
      }).join('');
      const { title, goal } = levels[level - 1];
      dialog.querySelector('.ph-goal').innerHTML = `<b>${title} · </b>${goal}`;
      dialog.querySelector('.ph-scopes').innerHTML = Object.entries(filters).map(([key, name]) =>
        `<button data-scope="${key}" aria-pressed="${key === filter}">${name} <small>${cards.filter(item => book.matches(item, key)).length}</small></button>`
      ).join('');
      topic.hidden = filter === 'classic';
      topic.innerHTML = lessons.map((l, i) =>
        `<option value="${l.id}" ${l.id === scene ? 'selected' : ''}>${i + 1}. ${l.name}</option>`
      ).join('');
      const lines = topic.hidden ? selected : selected.filter(item => item.topic === scene);
      list.innerHTML = lines.map(item => `<a href="${url(item, filter)}" ${item === current ? 'aria-current="page"' : ''}>
        <span>${String(selected.indexOf(item) + 1).padStart(2, '0')}</span><span>${item.meaning}</span>
        <small>${book.due(state, item, today) ? '复习' : good(state, item) ? '已背' : item.classic && filter === 'all' ? '经典' : ''}</small></a>`).join('');
      list.scrollTop = 0;
      const active = list.querySelector('[aria-current]');
      if (active) list.scrollTop = active.offsetTop - list.clientHeight / 2 + active.offsetHeight / 2;
    }
    topic.onchange = () => { scene = topic.value; update(); };
    dialog.onclick = e => {
      if (filter === scope && e.target.closest('#ph-list [aria-current]')) {
        // The page router reloads same-hash links. Keep this exercise and its draft.
        e.preventDefault();
        e.stopPropagation();
      }
      if (e.target === dialog || e.target.closest('[data-close], #ph-list a')) return dialog.close();
      const choice = e.target.closest('[data-level], [data-scope]');
      if (!choice) return;
      if (choice.dataset.level) {
        level = Number(choice.dataset.level);
        const group = all.filter(item => item.level === level && book.matches(item, filter));
        scene = level === current.level ? current.topic : book.pick(group, state, today).topic;
      } else filter = choice.dataset.scope;
      update();
      dialog.querySelector(choice.dataset.level ? '.ph-levels [aria-pressed=true]' : '.ph-scopes [aria-pressed=true]').focus({ preventScroll: true });
    };
    dialog.onkeydown = e => e.stopPropagation();
    dialog.showModal();
    update();
  }

  function render({ main, lessons, state, model, save, icon, id, filter }) {
    const { all, items, current: p, scope, today } = route(lessons, state, id, filter);
    const current = lessons.find(l => l.id === p.topic);
    const level = rank(p);
    const group = items.filter(item => item.level === p.level);
    const number = group.indexOf(p);
    const speech = window.EnglishDialogue;
    const line = plain(p.line);
    const practice = { whole: line, chunk: book.blank(p.line), word: book.vocabulary(p) };
    let mode = 'whole';
    const answer = book.blank(p.gap);
    const example = plain(p.gap);
    let step = book.due(state, p, today) ? 1 : 0;
    let slow = false;
    const reading = readings[current.id];
    const source = book.sources[p.id];
    const pair = book.contrasts.find(([a, b]) => a === p.id || b === p.id);
    const other = pair && items.find(item => item.id === (pair[0] === p.id ? pair[1] : pair[0]));
    const parallel = current.phrases.filter(item => item.classic === p.classic);
    const slot = parallel.filter(item => item.level === p.level).indexOf(p);
    const across = levels.map(t => parallel.filter(item => item.level === t.level)[slot]);
    const pending = item => book.due(state, item, today);
    function remember(card) {
      state.phrasePath = { id: card.id, filter: scope };
      save();
    }
    if (state.phrasePath?.id !== p.id || state.phrasePath.filter !== scope) remember(p);

    main.innerHTML = `<section class="ph-page" data-id="${p.id}" data-level-now="${p.level}" data-filter="${scope}">
      <div class="ph-heading">
        <a href="#/english/home" aria-label="返回英语首页" title="返回英语首页">${icon('left', 21)}</a>
        <h1>背句学英语</h1><div id="ph-progress"></div>
      </div>
      <section class="ph-paper" aria-label="句子练习">
        <div class="ph-context">
          <span>${p.level} 级 · ${scope === 'all' ? level.title : filters[scope]} <small>${number + 1} / ${group.length}</small></span>
          <button type="button" id="ph-choose" aria-haspopup="dialog" aria-controls="ph-picker">${icon('list', 17)}选级与选句</button>
        </div>
        <div id="ph-body" tabindex="-1"></div>
      </section>
      <dialog id="ph-picker" aria-labelledby="ph-picker-title"></dialog>
    </section>`;
    const root = main.querySelector('.ph-page');
    const body = root.querySelector('#ph-body');
    root.querySelector('#ph-choose').onclick = () => {
      speech.stop();
      openPicker(root.querySelector('#ph-picker'), lessons, all, p, scope, state, today, icon);
    };
    function progress() {
      const reviews = all.filter(pending);
      const review = reviews.find(item => item !== p) || reviews[0];
      root.querySelector('#ph-progress').innerHTML =
        `<span>已背 ${count(all, state)} / ${all.length}</span>` +
        (review ? `<a href="${url(review, book.matches(review, scope) ? scope : 'all')}">待复习 ${reviews.length} ${icon('right', 14)}</a>` : '');
    }
    function rate(grade) {
      model.ratePhrase(state, p.id, grade);
      remember(grade === 'good' ? book.next(items, p, state, today) || p : p);
      progress();
    }
    const listen = () => speech.available() ? `<div class="ph-audio">
      <button data-ph="listen" aria-pressed="false">${speech.sound}听示范</button>
      <button data-ph="slow" aria-pressed="${slow}">慢速</button>
      <small role="status"></small></div>` : '';
    const btn = (act, label, style = 'primary') =>
      `<button type="button" class="btn ${style}" data-ph="${act}">${label}</button>`;
    const field = (label, placeholder, long = false) => {
      const attrs = `name="words" lang="en" maxlength="220" autocapitalize="off" autocorrect="off"
        autocomplete="off" spellcheck="false" aria-label="${label}" placeholder="${placeholder}"`;
      return long ? `<textarea rows="3" ${attrs}></textarea>` : `<input ${attrs}>`;
    };
    const detail = (title, text) => `<div><dt>${title}</dt><dd>${text}</dd></div>`;
    const english = text => `<div class="ph-english" lang="en">${highlight(text)}</div>`;
    function read() {
      const panels = [['explain', '句子讲解'], ['ladder', '五级对照'], ['resources', '资料与打印']];
      return `<div class="ph-focus">${english(p.line)}<p class="ph-meaning">${p.meaning}</p>
        ${listen()}</div>
        <div class="ph-actions">${btn('recite', '开始背诵')}${skip()}</div>
        <div class="ph-tools" role="group" aria-label="拓展学习">
          ${panels.map(([id, name]) => `<button data-ph="panel" aria-expanded="false" aria-controls="ph-${id}">${name}${icon('down', 14)}</button>`).join('')}
        </div>
        <section id="ph-explain" class="ph-panel" aria-label="句子讲解" hidden>
          <dl>${detail('语法', p.grammar)}${detail('搭配', p.pattern)}${detail('单词', p.word)}</dl>
          ${other ? `<div class="ph-pair"><b>对比记忆</b>
            <p>${pair[2]}</p><a class="link" href="${url(other, scope)}">练另一句 · 第 ${other.level} 级 ${icon('right', 15)}</a></div>` : ''}
        </section>
        <section id="ph-ladder" class="ph-ladder ph-panel" aria-label="同场景五级对照" hidden>
          ${across.map(item =>
            `<a href="${url(item, scope)}" ${item === p ? 'aria-current="true"' : ''}>
              <small>${item.level} 级</small><span lang="en">${highlight(item.line)}</span></a>`).join('')}
        </section>
        <section id="ph-resources" class="ph-panel" aria-label="资料与打印" hidden>
          <a class="ph-source" href="#/english/lesson/${current.id}">课文与对话 · ${current.name} ${icon('right', 15)}</a>
          ${source ? `<a class="ph-source ph-attribution" target="_blank" rel="noopener" href="${source[1]}">${source[0]} ↗</a>` : ''}
          <a class="ph-source" href="${level.url}" target="_blank" rel="noopener">剑桥语法 · ${level.reading} ↗</a>
          ${reading ? `<a class="ph-source" href="${reading[0].startsWith('https:') ? reading[0] : cambridge + reading[0]}" target="_blank" rel="noopener">剑桥语法 · ${reading[1]} ↗</a>` : ''}
          <a class="ph-source" href="english-phrase-print.html#${p.level}" target="_blank" rel="noopener">打印第 ${p.level} 级 · 60 句 ↗</a>
          <a class="ph-source" href="english-phrase-print.html#all/${current.id}" target="_blank" rel="noopener">打印当前场景 · 25 句 ↗</a>
          <p class="ph-tip">换句答对后，隔 1 天、3 天、7 天各复习一次。</p>
        </section>`;
    }
    function skip() {
      const next = group[(number + 1) % group.length];
      return `<a class="link" href="${url(next, scope)}">换一句 ${icon('right', 16)}</a>`;
    }
    function recite() {
      const whole = mode === 'whole';
      const blank = '<span class="ph-blank">　</span>';
      const prompt = mode === 'chunk' ? p.line.replace(/\[[^\]]+\]/, blank)
        : line.replace(/[A-Za-z]+/g, w => w === practice.word ? blank : w);
      return `<div class="ph-modes" role="group" aria-label="背诵方式">
        ${[['whole','背整句'], ['chunk','填搭配'], ['word','拼单词']].map(([key, label]) =>
          `<button data-ph="mode" data-mode="${key}" aria-pressed="${key === mode}">${label}</button>`).join('')}
        </div><p class="ph-question">${p.meaning}</p>
        ${whole ? '<p class="ph-tip">先试着说出来，也可以默写。</p>'
          : `<div class="ph-english" lang="en">${prompt}</div>`}
        <form>${whole ? field('默写英文原句', '默写英文原句（选填）', line.length > 38) : field('补全原句', '填入原句中缺少的' + (mode === 'chunk' ? '短语' : '单词'))}
          <div class="ph-actions"><button class="btn primary" type="submit">${whole ? '核对原句' : '检查答案'}</button>
          ${btn('hint', '提示首字母', 'secondary')}</div>
          <p class="ph-hint" role="status"></p>
        </form>
        <div class="ph-actions">${btn('again', '再看原句', 'tinted')}${skip()}</div>`;
    }
    function compare(typed) {
      return `<p class="ph-meaning">${p.meaning}</p>${english(p.line)}${listen()}
        <p class="ph-tip">${typed ? '默写与原句一致，试着把这个说法用到新场景。' : '对照原句检查一下，尤其留意标出的部分。'}</p>
        <div class="ph-actions">${btn('apply', typed ? '换句运用' : '背会了，换句运用')}${btn('again', '再背一次', 'secondary')}</div>`;
    }
    function apply() {
      return `<p class="ph-question">${p.task}</p>
        <div class="ph-english" lang="en">${p.gap.replace(/\[[^\]]+\]/, '<span class="ph-blank">　</span>')}</div>
        <form><label>${p.cue}${field('填写缺少的英文', '补上空缺的部分')}</label>
          <div class="ph-actions"><button type="submit" class="btn primary">检查答案</button>
          ${btn('answer', '看答案', 'secondary')}</div>
          <p class="ph-hint" role="status"></p></form>`;
    }
    function result(passed) {
      const r = state.phrases[p.id];
      const next = book.next(items, p, state, today);
      const date = r.due ? '下次复习在 ' + r.due + '。' : '三次间隔复习都完成了。';
      const finished = passed && group.every(item => good(state, item) && !pending(item));
      const label = next && next.level !== p.level
        ? (next.level > p.level ? '进入' : '回到') + '第 ' + next.level + ' 级'
        : next && pending(next) ? '复习下一句' : '学下一句';
      const button = next ? link(next, label, icon, scope)
        : '<a class="btn primary" href="#/english/home">返回英语首页</a>';
      return `<b class="ph-result">${passed ? '换句正确 · 已背会' : '对照答案 · 已加入待复习'}</b>
        ${english(p.gap)}<p class="ph-meaning">${p.task}</p>${listen()}
        <p class="ph-why">${p.why}</p>
        ${finished ? `<p class="ph-finish">${icon('check', 18)}第 ${p.level} 级 · ${scope === 'all' ? '全部句子' : filters[scope]}已背完（${group.length} 句）</p>` : ''}
        <p class="ph-tip">${passed ? date : '遮住答案后再试一次，做对后再记为已背。'}</p>
        <div class="ph-actions">${passed ? button : btn('apply', '重新填空')}
          ${btn('read', '回看原句', 'secondary')}${passed ? '' : skip()}</div>`;
    }
    function show(next, focus = true, typed = false) {
      speech.stop();
      step = next;
      if (step !== 1) mode = 'whole';
      root.dataset.step = ['read', 'recite', 'compare', 'apply', 'result', 'result'][step];
      body.innerHTML = [read, recite, () => compare(typed), apply, () => result(true), () => result(false)][step]();
      if (focus) {
        body.focus({ preventScroll: true });
        if (body.getBoundingClientRect().top < 0) root.querySelector('.ph-paper').scrollIntoView();
      }
    }
    function speak(button) {
      return speech.speak(button, step >= 4 ? example : line, body.querySelector('[role="status"]'), slow);
    }
    body.onclick = event => {
      const button = event.target.closest('[data-ph]');
      if (!button) return;
      switch (button.dataset.ph) {
        case 'listen': return speak(button);
        case 'slow': {
          slow = !slow;
          button.setAttribute('aria-pressed', slow);
          const playing = body.querySelector('.speaking');
          if (playing) { speech.stop(); speak(playing); }
          break;
        }
        case 'panel': {
          const open = button.getAttribute('aria-expanded') !== 'true';
          for (const tab of body.querySelectorAll('[data-ph=panel]')) {
            const active = tab === button && open;
            tab.setAttribute('aria-expanded', String(active));
            body.querySelector('#' + tab.getAttribute('aria-controls')).hidden = !active;
          }
          if (open) body.querySelector('.ph-panel:not([hidden])').scrollIntoView({ block: 'nearest' });
          break;
        }
        case 'recite': show(1); break;
        case 'mode':
          if (mode === button.dataset.mode) return;
          mode = button.dataset.mode;
          show(1);
          body.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
          break;
        case 'hint':
          body.querySelector('.ph-hint').textContent = practice[mode].replace(/[a-zA-Z]+/g, word =>
            word[0] + '·'.repeat(word.length - 1));
          break;
        case 'again': rate('again'); show(step === 2 ? 1 : 0); break;
        case 'read': show(0); break;
        case 'apply': show(3); break;
        case 'answer': rate('again'); show(5); break;
      }
    };
    body.onkeydown = e => {
      if (e.target.matches('textarea') && !e.isComposing && e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        e.target.form.requestSubmit();
      }
    };
    body.oninput = e => {
      if (step === 1 && mode === 'whole') body.querySelector('[type=submit]').textContent =
        e.target.value.trim() ? '核对默写' : '核对原句';
    };
    body.onsubmit = e => {
      e.preventDefault();
      const input = e.target.elements.words;
      const value = clean(input.value);
      if (step === 1 && mode === 'whole' && !input.value.trim()) return show(2);
      const target = clean(step === 1 ? practice[mode] : answer);
      if (value === target) {
        if (step === 1 && mode !== 'whole') {
          mode = 'whole';
          show(1);
          body.querySelector('.ph-hint').textContent = '填对了！这次不看英文，把整句说出来。';
          return;
        }
        if (step === 1) return show(2, true, true);
        rate('good');
        return show(4);
      }
      if (value) rate('again');
      const words = target.split(' ');
      const actual = value.split(' ');
      const i = words.findIndex((word, n) => word !== actual[n]);
      const feedback = !value ? '请先写下英文。' : i === -1
        ? '末尾多了词，试着精简一下。'
        : `对照本句，第 ${i + 1} 个词以 ${words[i][0].toUpperCase()} 开头。再试一次。`;
      body.querySelector('.ph-hint').textContent = feedback;
      input.focus();
    };
    progress();
    show(step, false);
  }
  return { render, entry, lesson, search };
})();
