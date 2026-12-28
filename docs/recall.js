'use strict';
window.studyRecall = ({ state, model, main, ui, icon, label, bar, href, star, save }) => {
  const { day } = window.Study;
  let deck;
  function noteButton(id, full = false) {
    const title = state.notes[id] ? '编辑笔记' : '写笔记';
    return `<button class="${full ? 'link' : 'note-trigger'}" title="${title}" aria-label="${title}" data-act="note" data-id="${id}">${icon('pen', full ? 16 : 17)}${full ? title : ''}</button>`;
  }
  const noteText = (id) =>
    state.notes[id]
      ? `<p class="saved-note point-note">${icon('pen', 15)}${ui.escape(state.notes[id])}</p>`
      : '';
  function noteForm(p) {
    return `<form id="point-form" data-id="${p.id}" class="study-form">
      <p>${p.name} · ${p.l.name}</p>
      <label>我的理解<textarea maxlength="500" rows="6" name="note" placeholder="用自己的话写一遍，或者记下一个容易混淆的地方。">${ui.escape(state.notes[p.id] || '')}</textarea></label>
      <p>可在知识卡片里筛选“有笔记”。清空后保存即可删除这条笔记。</p>
      <button class="btn primary">保存笔记${icon('check', 17)}</button>
    </form>`;
  }
  function entry(mode, n) {
    const goal = state.days[day()]?.cards || 0;
    const due = model.cardFlags(state).due.size;
    const available = model.cardQueue(state);
    const next = available.length ? 'daily' : due ? 'due' : 'all';
    return `<section class="recall-entry">
      <div><h2>每日背卡 <span>${goal} / 5 张</span></h2>
      ${bar(Math.min(goal, 5), 5)}
      ${due || goal >= 5 ? `<p>${due ? `${due} 张到期` : '今日已达标'}</p>` : ''}</div>
      <div class="actions">
      ${n && mode !== 'all~all' ? `<a class="btn secondary" href="${href('recall', mode)}">背筛选结果 · ${Math.min(n, 5)} 张</a>` : ''}
      <a class="btn primary" href="${href('recall', next)}">${available.length ? (goal ? '继续背卡' : '开始背卡') : due ? '复习到期卡' : '再背一组'}${icon('arrow', 16)}</a>
      </div></section>`;
  }
  function start(mode) {
    const items = model.cardQueue(state, mode);
    if (!items.length) {
      location.replace(href('cards'));
      return;
    }
    deck = { mode, items, results: [], index: 0, shown: false };
    render();
  }
  function complete() {
    const { results, items, mode } = deck;
    const difficult = items.filter((p, i) => results[i] !== 'good');
    const due = model.cardFlags(state).due.size;
    const goal = state.days[day()]?.cards || 0;
    const canRepeat = items.length > 1 && mode !== 'daily' && mode !== 'due' && mode !== 'weak';
    return `<section class="panel result deck-complete"><div class="score">${icon('leaf', 45)}</div>
      <h1>本组 ${items.length} 张已完成</h1>
      <p>记住了 ${items.length - difficult.length} 张 · 还需巩固 ${difficult.length} 张</p>
      ${difficult.length ? `<div class="revisit-cards"><b>明天再回忆</b>${difficult.map((p) => `<a href="${ui.pointURL(p)}">${p.name}${icon('right', 15)}</a>`).join('')}</div>` : ''}
      <p>今天已背 ${goal} 张。${due ? `还有 ${due} 张到期。` : '后续回忆会按掌握情况安排。'}</p>
      <div class="actions">
      ${difficult.length ? `<button class="btn primary" data-act="repeatCards">重看这 ${difficult.length} 张</button>` : due ? `<a class="btn primary" href="${href('recall', 'due')}">继续回忆</a>` : `<a class="btn primary" href="${href('practice')}">去做练习</a>`}
      <a class="btn secondary" href="${href('recall', canRepeat ? mode : 'all')}">再背一组</a></div>
      <a class="link" href="${href('report')}">查看学习报告${icon('arrow', 16)}</a>
    </section>`;
  }
  function render(reset = true) {
    const { items, index, shown } = deck,
      p = items[index];
    const back = `<a class="link" data-keep href="${href('cards')}">${icon('left', 16)}知识卡片</a>`;
    const header = `<div class="quiz-head">${back}<strong>回忆自测</strong><span>${Math.min(index + 1, items.length)} / ${items.length}</span></div>${bar(index, items.length)}`;
    if (reset) window.scrollTo(0, 0);
    if (!p) {
      main.innerHTML = `<div class="quiz-wrap">${header}${complete()}</div>`;
      main.focus({ preventScroll: true });
      return;
    }
    const front = `<div class="recall-prompt">
      <div class="recall-tag">${icon('bulb', 19)}${p.reason}</div>
      <h1>${p.ask || '试着解释一下「' + p.name + '」。'}</h1>
      ${!shown ? `<p>想一想，用自己的话说一遍。</p><button data-act="reveal" class="btn primary">${icon('flip', 18)}查看答案</button>` : ''}</div>`;
    const answer = `<div class="recall-answer">
      <div class="recall-answer-head"><h2>${p.name}</h2>${noteButton(p.id, true)}</div>
      ${ui.guide.marks(p)}<p>${p.desc}</p>${p.l.cards ? `<p class="zh-frame">${p.l.cards[p.i].frame}</p>` : ''}${ui.guide.example(p)}${noteText(p.id)}
      <a href="${ui.pointURL(p)}" class="link">课本讲解${icon('right', 15)}</a></div>`;
    const ratings = `<section class="rate-card"><h2>刚才想起来了吗？</h2><div>
      ${[
        ['again', '没想起'],
        ['hard', '不太确定'],
        ['good', '记住了'],
      ]
        .map(
          ([id, name], i) =>
            `<button class="rating ${id}" data-act="rate" data-id="${id}"><kbd>${i + 1}</kbd>${name}</button>`,
        )
        .join('')}</div>
      <p>没想起或不确定的卡片，明天会再复习。</p></section>`;
    main.innerHTML = `<div class="quiz-wrap">${header}
      <article class="panel recall-card c${p.l.i} ${shown ? 'revealed' : ''}">
      <div class="recall-meta"><span>${label(p.l.i)} · ${p.l.name}</span>${star(p.id)}</div>
      ${front}${shown ? answer : ''}
      </article>${shown ? ratings : '<p class="recall-hint">按空格键翻面，按 1、2、3 自评</p>'}
      </div>`;
    if (reset) main.focus({ preventScroll: true });
    if (shown && reset) {
      const block = main.querySelector('.recall-answer');
      if (main.querySelector('.rate-card').getBoundingClientRect().bottom > innerHeight - 80)
        block.scrollIntoView({ block: 'start' });
    }
  }
  function act(action, id) {
    if (!deck) return;
    if (action === 'repeatCards') {
      const items = deck.items.filter((p, i) => deck.results[i] !== 'good');
      deck = { mode: 'weak', items, index: 0, shown: false, results: [] };
      render();
      return;
    }
    const p = deck.items[deck.index];
    if (!p) return;
    if (action === 'reveal' && !deck.shown) {
      deck.shown = true;
      render();
      return;
    }
    if (action === 'rate' && deck.shown && ['again', 'hard', 'good'].includes(id)) {
      model.rateCard(state, p.id, id);
      save();
      deck.results.push(id);
      deck.index++;
      deck.shown = false;
      render();
    }
  }
  function keyboard(e) {
    if (
      !deck ||
      e.repeat ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target.closest('input,textarea,select,button,a,summary')
    )
      return;
    if (!deck.shown && e.code === 'Space') {
      e.preventDefault();
      act('reveal');
    }
    if (deck.shown && ['1', '2', '3'].includes(e.key))
      act('rate', ['again', 'hard', 'good'][Number(e.key) - 1]);
  }
  return { start, render, entry, noteButton, noteText, noteForm, act, keyboard };
};
