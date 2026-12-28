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
    return `<section class="ph-entry">
      <div class="ph-label">${icon('flip', 22)}<h2>背句学英语</h2><small>已背 ${count(all, state)} / ${all.length} 句</small></div>
      <div class="ph-sample"><small>第 ${p.level} 级 · ${rank(p).title}　${type(p)}</small>${review
        ? `<strong>${p.meaning}</strong><small>今天复习，先试着说出英文。</small>`
        : `<strong lang="en">${highlight(p.line)}</strong><small>${p.meaning}</small>`}</div>
      ${link(p, review ? '去复习' : state.phrasePath ? '继续背句' : '分级背诵', icon, scope)}
    </section>`;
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

  function render({ main, lessons, state, model, save, icon, id, filter }) {
    const follow = document.activeElement?.closest('#ph-body a, #ph-topic, #ph-list a, .ph-ladder a');
    const { all, items, current: p, scope, today } = route(lessons, state, id, filter);
    const current = lessons.find(l => l.id === p.topic);
    const level = rank(p);
    const group = items.filter(item => item.level === p.level);
    const scene = group.filter(item => item.topic === p.topic);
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
    const choose = cards => book.pick(cards, state, today);
    function remember(card) {
      state.phrasePath = { id: card.id, filter: scope };
      save();
    }
    if (state.phrasePath?.id !== p.id || state.phrasePath.filter !== scope) remember(p);

    const scopes = Object.entries(filters).map(([key, name]) => {
      const cards = all.filter(item => item.level === p.level && book.matches(item, key));
      const same = cards.filter(item => item.topic === p.topic);
      const target = same.includes(p) ? p : choose(same);
      return `<a data-scope="${key}" href="${url(target, key)}" ${scope === key ? 'aria-current="true"' : ''}>${name} <small>${cards.length}</small></a>`;
    }).join('');
    main.innerHTML = `<section class="ph-page">
      <div class="ph-top"><a href="#/english/home">英语首页</a>${icon('right', 15)}
        <a href="#/english/lesson/${current.id}">${current.name}</a></div>
      <div class="ph-heading"><h1>背句学英语</h1><div id="ph-progress"></div></div>
      <div class="ph-levels" role="group" aria-label="按难度选级"></div>
      <div class="ph-path">
        <p>${level.goal}</p>
        <div class="ph-scopes" role="group" aria-label="按表达类型筛选">${scopes}</div>
      </div>
      <div class="ph-layout">
        <section class="ph-paper" aria-label="句子练习">
          <div class="ph-steps"><span>01　跟读拆句</span><span>02　看中文背</span><span>03　换句运用</span></div>
          <div class="ph-context"><span>${type(p)} · 本级第 ${number + 1} / ${group.length} 句</span>
            <button type="button" id="ph-choose">选场景 ${icon('down', 14)}</button></div>
          <div id="ph-body" tabindex="-1"></div>
        </section>
        <aside class="ph-index" aria-label="选句">
          <label for="ph-topic">第 ${p.level} 级 · 选场景</label>
          <select id="ph-topic"></select>
          <div id="ph-list"></div>
          <details class="ph-links ph-ladder ph-reading">
            <summary>同场景 · 五级${type(p)}对照 ${icon('down', 15)}</summary>
            ${across.map(item =>
              `<a href="${url(item, scope)}" ${item === p ? 'aria-current="true"' : ''}>
                <small>${item.level} 级</small><span lang="en">${highlight(item.line)}</span></a>`).join('')}
            <a class="ph-source" href="english-phrase-print.html#all/${current.id}" target="_blank" rel="noopener">打印这个场景的 25 句 ↗</a>
          </details>
          <p>先背原句，再换场景练习。答对后隔 1 天、3 天、7 天各复习一次。</p>
          <a class="ph-source" href="english-phrase-print.html#${p.level}" target="_blank" rel="noopener">打印第 ${p.level} 级练习册 · 12 页 ↗</a>
          <a class="ph-source" href="#/english/lesson/${current.id}">回到课文和情景对话 ${icon('right', 15)}</a>
          <details class="ph-links ph-reading"><summary>语法与用法参考 ${icon('down', 15)}</summary>
          <a class="ph-source" href="${level.url}" target="_blank" rel="noopener">剑桥语法 · ${level.reading} ↗</a>
          ${reading ? `<a class="ph-source" href="${reading[0].startsWith('https:') ? reading[0] : cambridge + reading[0]}" target="_blank" rel="noopener">剑桥语法 · ${reading[1]} ↗</a>` : ''}
          </details>
        </aside>
      </div>
    </section>`;
    const root = main.querySelector('.ph-page');
    const body = root.querySelector('#ph-body');
    const topic = root.querySelector('#ph-topic');
    root.querySelector('#ph-choose').onclick = () => {
      topic.focus({ preventScroll: true });
      topic.scrollIntoView({ block: 'center' });
    };
    topic.onchange = () => {
      const selected = group.filter(item => item.topic === topic.value);
      location.hash = url(choose(selected), scope);
    };
    function progress() {
      const reviews = all.filter(pending);
      const review = reviews.find(item => item !== p) || reviews[0];
      root.querySelector('#ph-progress').innerHTML =
        `<b>已背 ${count(all, state)} / ${all.length}</b>` +
        (review ? `<a href="${url(review, book.matches(review, scope) ? scope : 'all')}">待复习 ${reviews.length} ${icon('right', 14)}</a>` : '');
      root.querySelector('.ph-levels').innerHTML = levels.map(({ level: n, title }) => {
        const list = items.filter(item => item.level === n);
        const done = count(list, state);
        return `<a data-level="${n}" href="${url(n === p.level ? p : choose(list), scope)}"
          ${n === p.level ? 'aria-current="step"' : ''} aria-label="第 ${n} 级，${title}，已背 ${done} / ${list.length} 句">
          <span><b>${n} 级</b><strong>${title}</strong></span>
          <span class="ph-bar"><i style="width:${100 * done / list.length}%"></i></span>
          <small>${done} / ${list.length}</small></a>`;
      }).join('');
      topic.innerHTML = lessons.map((l, i) => {
        const list = group.filter(item => item.topic === l.id);
        return `<option value="${l.id}" ${l === current ? 'selected' : ''}>${i + 1}. ${l.name}　${count(list, state)}/${list.length}</option>`;
      }).join('');
      const list = scope === 'classic' ? group : scene;
      root.querySelector('#ph-list').innerHTML = list.map(item =>
        `<a href="${url(item, scope)}" ${item === p ? 'aria-current="page"' : ''}>
          <span>${String(group.indexOf(item) + 1).padStart(2, '0')}</span>
          <span>${item.meaning}</span>
          <small>${pending(item) ? '复习' : good(state, item) ? '已背' : item.classic && scope === 'all' ? '经典' : ''}</small></a>`).join('');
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
      return `${english(p.line)}<p class="ph-meaning">${p.meaning}</p>
        ${source ? `<a class="ph-attribution" target="_blank" rel="noopener" href="${source[1]}">${source[0]} ↗</a>` : ''}${listen()}
        <dl>${detail('语法', p.grammar)}${detail('搭配', p.pattern)}${detail('单词', p.word)}</dl>
        ${other ? `<details class="ph-pair"><summary>对比记忆 ${icon('down', 15)}</summary>
          <p>${pair[2]}</p><a class="link" href="${url(other, scope)}">练另一句 · 第 ${other.level} 级 ${icon('right', 15)}</a></details>` : ''}
        <div class="ph-actions">${btn('recite', '遮住英文，开始背诵')}${skip()}</div>`;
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
        ${whole ? '<p class="ph-tip">先开口说一遍，再对照原句。也可以默写，检查漏掉的词。</p>'
          : `<div class="ph-english" lang="en">${prompt}</div>`}
        <form>${whole ? field('默写英文原句', '在这里默写，或直接口述', line.length > 38) : field('补全原句', '填入原句中缺少的' + (mode === 'chunk' ? '短语' : '单词'))}
          <div class="ph-actions"><button class="btn primary" type="submit">${whole ? '说完了，核对原句' : '检查答案'}</button>
          ${btn('hint', '提示首字母', 'secondary')}</div>
          <p class="ph-hint" role="status"></p>
        </form>
        <div class="ph-actions">${btn('again', '没记住，再学一遍', 'tinted')}${skip()}</div>`;
    }
    function compare(typed) {
      return `<p class="ph-meaning">${p.meaning}</p>${english(p.line)}${listen()}
        <p class="ph-tip">${typed ? '默写与原句一致，试着把这个说法用到新场景。' : '对照原句检查一下，尤其留意标出的部分。'}</p>
        <div class="ph-actions">${btn('apply', typed ? '换句运用' : '背出来了，换句运用')}${btn('again', '再背一次', 'secondary')}</div>`;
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
      root.classList.toggle('ph-testing', step === 1 || step === 3);
      root.querySelectorAll('.ph-steps span').forEach((el, i) => {
        const stage = step === 0 ? 0 : step <= 2 ? 1 : 2;
        if (i === stage) el.setAttribute('aria-current', 'step');
        else el.removeAttribute('aria-current');
      });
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
        e.target.value.trim() ? '核对默写' : '说完了，核对原句';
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
    // Keep the next card in view on a narrow screen, even after the site resets scrolling.
    if (follow && matchMedia('(max-width: 800px)').matches) requestAnimationFrame(() => {
      if (root.isConnected) root.querySelector('.ph-paper').scrollIntoView();
    });
  }
  return { render, entry, lesson, search };
})();
