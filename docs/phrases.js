'use strict';
window.Phrases = (() => {
  const base = '#/english/phrases/';
  const plain = s => s.replace(/[\[\]]/g, '');
  const highlight = s => s.replace('[', '<mark>').replace(']', '</mark>');
  const clean = s => s.normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'")
    .replace(/[,，.。!！?？“”"]/g, ' ').trim().replace(/\s+/g, ' ');
  const good = (state, p) => state.phrases[p.id]?.grade === 'good';
  const due = (state, p) => {
    const r = state.phrases[p.id];
    return r && (r.grade !== 'good' || (r.due && r.due <= window.Study.day()));
  };
  const count = (all, state) => all.filter(p => good(state, p)).length;
  const pick = (all, state) => all.find(p => due(state, p)) ||
    all.find(p => !state.phrases[p.id]) || all[0];
  const link = (p, text, icon) => `<a class="btn primary" href="${base + p.id}">${text}${icon('arrow', 17)}</a>`;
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
  // Familiar words change meaning with their neighbours. Link the two examples both ways.
  const pairs = [
    ['routine-1', 'past-1', 'I’m used to getting up early 是“我习惯早起”。去掉 am，改成 I used to get up early，就成了“我以前常早起”。'],
    ['routine-3', 'travel-4', '火车按时发车是 on time。你在关门前一秒冲上车，刚好赶上是 just in time。'],
    ['write-2', 'write-4', 'to ask 里的 to 引出写信的目的，后接原形。look forward to 里的 to 是介词，所以接 hearing。'],
    ['plans-1', 'plans-2', '同样是提议散步，可以说 How about going for a walk? 也可以说 Why don’t we go for a walk? 留意 going 和 go。'],
  ];

  function entry(lessons, state, icon) {
    const all = lessons.flatMap(l => l.phrases);
    const p = pick(all, state);
    if (!p) return '';
    const review = due(state, p);
    return `<section class="ph-entry">
      <div class="ph-label">${icon('flip', 22)}<h2>背句学英语</h2><small>已背 ${count(all, state)} / ${all.length} 句</small></div>
      <div class="ph-sample">${review
        ? `<strong>${p.meaning}</strong><small>今天复习，先试着说出英文。</small>`
        : `<strong lang="en">${highlight(p.line)}</strong><small>${p.meaning}</small>`}</div>
      ${link(p, review ? '去复习' : '跟读背诵', icon)}
    </section>`;
  }

  function lesson(l, state, icon) {
    const p = pick(l.phrases, state);
    return `<a class="ph-lesson" href="${base + p.id}">${icon('flip', 20)}<strong>背句学英语</strong>
      <span>已背 ${count(l.phrases, state)} / ${l.phrases.length} 句</span>${icon('right', 18)}</a>`;
  }

  function search(lessons, contains) {
    return lessons.flatMap(l => l.phrases.filter(p => [
      '背句学英语 经典句 常见表达 固定搭配', plain(p.line), p.meaning, p.grammar, p.word, p.pattern,
    ].some(contains)).map(p => ({
      l, title: '背句 · ' + plain(p.line), desc: p.meaning + ' · ' + p.pattern, icon: 'flip', url: base + p.id,
    })));
  }

  function render({ main, lessons, state, model, save, icon, id }) {
    const all = lessons.flatMap(l => l.phrases);
    const p = all.find(item => item.id === id) || pick(all, state);
    const current = lessons.find(l => l.phrases.includes(p));
    const number = all.indexOf(p);
    const speech = window.EnglishDialogue;
    const line = plain(p.line);
    const stem = p.word.split(' · ')[0];
    const word = line.match(/[A-Za-z]+/g).find(w => w.toLowerCase().startsWith(stem));
    const practice = { whole: line, chunk: p.line.match(/\[([^\]]+)\]/)[1], word };
    let mode = 'whole';
    const answer = p.gap.match(/\[([^\]]+)\]/)[1];
    const example = plain(p.gap);
    let step = due(state, p) ? 1 : 0;
    let slow = false;
    const reading = readings[current.id];
    const pair = pairs.find(([a, b]) => a === p.id || b === p.id);
    main.innerHTML = `<section class="ph-page">
      <div class="ph-top"><a href="#/english/home">英语首页</a>${icon('right', 15)}
        <a href="#/english/lesson/${current.id}">${current.name}</a></div>
      <div class="ph-heading"><h1>背句学英语</h1><div id="ph-progress"></div></div>
      <div class="ph-layout">
        <section class="ph-paper" aria-label="句子练习">
          <div class="ph-steps"><span>01　跟读拆句</span><span>02　看中文背</span><span>03　换句运用</span></div>
          <div id="ph-body" tabindex="-1"></div>
        </section>
        <aside class="ph-index" aria-label="选句">
          <label for="ph-topic">选一句练习</label>
          <select id="ph-topic">${lessons.map((l, i) =>
            `<option value="${l.id}" ${l === current ? 'selected' : ''}>${i + 1}. ${l.name}</option>`).join('')}</select>
          <div id="ph-list"></div>
          <p>背出原句，再做对换句练习。隔 1 天、3 天、7 天各复习一次。</p>
          <a class="ph-source" href="#/english/lesson/${current.id}">回到课文和情景对话 ${icon('right', 15)}</a>
          ${reading ? `<a class="ph-source ph-reading" href="${reading[0].startsWith('https:') ? reading[0] : cambridge + reading[0]}" target="_blank" rel="noopener">剑桥语法 · ${reading[1]} ↗</a>` : ''}
        </aside>
      </div>
    </section>`;
    const root = main.querySelector('.ph-page');
    const body = root.querySelector('#ph-body');
    root.querySelector('#ph-topic').onchange = e => {
      const list = lessons.find(l => l.id === e.target.value).phrases;
      location.hash = base + pick(list, state).id;
    };
    function progress() {
      const pending = all.filter(item => due(state, item));
      const review = pending.find(item => item !== p) || pending[0];
      root.querySelector('#ph-progress').innerHTML =
        `<b>已背 ${count(all, state)} / ${all.length}</b>` +
        (review ? `<a href="${base + review.id}">待复习 ${pending.length} ${icon('right', 14)}</a>` : '');
      root.querySelector('#ph-list').innerHTML = current.phrases.map(item =>
        `<a href="${base + item.id}" ${item === p ? 'aria-current="page"' : ''}>
          <span>${String(all.indexOf(item) + 1).padStart(2, '0')}</span>
          <span>${item.meaning}</span>
          <small>${due(state, item) ? '复习' : good(state, item) ? '已背' : ''}</small></a>`).join('');
    }
    function rate(grade) {
      model.ratePhrase(state, p.id, grade);
      save();
      progress();
    }
    const listen = () => speech.available() ? `<div class="ph-audio">
      <button data-ph="listen" aria-pressed="false">${speech.sound}听示范</button>
      <button data-ph="slow" aria-pressed="${slow}">慢速</button>
      <small role="status"></small></div>` : '';
    const btn = (act, label, style = 'primary') =>
      `<button type="button" class="btn ${style}" data-ph="${act}">${label}</button>`;
    const field = (label, placeholder) => `<input name="words" lang="en" maxlength="160" autocapitalize="off" autocorrect="off"
      autocomplete="off" spellcheck="false" aria-label="${label}" placeholder="${placeholder}">`;
    const detail = (title, text) => `<div><dt>${title}</dt><dd>${text}</dd></div>`;
    const english = text => `<div class="ph-english" lang="en">${highlight(text)}</div>`;
    function read() {
      return `${english(p.line)}<p class="ph-meaning">${p.meaning}</p>${listen()}
        <dl>${detail('语法', p.grammar)}${detail('搭配', p.pattern)}${detail('单词', p.word)}</dl>
        ${pair ? `<details class="ph-pair"><summary>对比记忆 ${icon('down', 15)}</summary>
          <p>${pair[2]}</p><a class="link" href="${base + (pair[0] === p.id ? pair[1] : pair[0])}">练另一句 ${icon('right', 15)}</a></details>` : ''}
        <div class="ph-actions">${btn('recite', '遮住英文，开始背诵')}${skip()}</div>`;
    }
    function skip() {
      const next = all[(number + 1) % all.length];
      return `<a class="link" href="${base + next.id}">换一句 ${icon('right', 16)}</a>`;
    }
    function recite() {
      const whole = mode === 'whole';
      const blank = '<span class="ph-blank">　</span>';
      const prompt = mode === 'chunk' ? p.line.replace(/\[[^\]]+\]/, blank)
        : line.replace(/[A-Za-z]+/g, w => w === word ? blank : w);
      return `<div class="ph-modes" role="group" aria-label="背诵方式">
        ${[['whole','背整句'], ['chunk','填搭配'], ['word','拼单词']].map(([key, label]) =>
          `<button data-ph="mode" data-mode="${key}" aria-pressed="${key === mode}">${label}</button>`).join('')}
        </div><p class="ph-question">${p.meaning}</p>
        ${whole ? '<p class="ph-tip">先开口说一遍，再对照原句。也可以默写，检查漏掉的词。</p>'
          : `<div class="ph-english" lang="en">${prompt}</div>`}
        <form>${whole ? field('默写英文原句', '在这里默写，或直接口述') : field('补全原句', '填入原句中缺少的' + (mode === 'chunk' ? '短语' : '单词'))}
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
      const rest = [...all.slice(number + 1), ...all.slice(0, number)];
      const next = pick(rest, state);
      const date = r.due ? '下次复习在 ' + r.due + '。' : '三次间隔复习都完成了。';
      const more = rest.some(item => due(state, item) || !state.phrases[item.id]);
      const button = more ? link(next, due(state, next) ? '复习下一句' : '学下一句', icon)
        : '<a class="btn primary" href="#/english/home">返回英语首页</a>';
      return `<b class="ph-result">${passed ? '换句正确 · 已背会' : '对照答案 · 已加入待复习'}</b>
        ${english(p.gap)}<p class="ph-meaning">${p.task}</p>${listen()}
        <p class="ph-why">${p.why}</p>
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
  }
  return { render, entry, lesson, search };
})();
