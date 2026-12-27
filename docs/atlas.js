'use strict';
// The same plate supports free exploration, naming by position and inference by clues.
(() => {
  const modes = [
    ['explore', '看图解'],
    ['walk', '分步看'],
    ['quiz', '识图自测'],
    ['clue', '猜一猜'],
  ];
  const neutralCaptions = {
    scope: '反光镜式光学显微镜示意图。',
    multi: '右下角为番茄的横切面。',
    microbes: '为便于比较，三个对象的放大倍数不同。',
    'microbes-life': '沿箭头判断图中物质和能量的流动方向。',
    diversity: '图中各生物未按实际比例绘制。',
    invertebrate: '工蜂背面观。',
    conservation: '根据图中各处的特点，判断保护措施与用途。',
  };
  const shuffle = (items) => {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  function leader({ id, x, y, side }) {
    const start = side === 'left' ? 96 : 404;
    return `<g class="atlas-leader" data-leader="${id}" transform="translate(0 ${y})">
      <path d="M${start} 0H${x}" fill="none" stroke="#fff" stroke-width="5" opacity=".85"/>
      <path d="M${start} 0H${x}" fill="none" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="${x}" r="4" fill="currentColor" stroke="#fff" stroke-width="1.6"/>
    </g>`;
  }
  const label = ({ id, name, y, side }, i) =>
    `<button type="button" class="atlas-label${name.length === 5 ? ' long-name' : ''}" data-label="${id}" style="${side}:0;top:${(100 * y) / 330}%" data-number="${i + 1}">${name}</button>`;
  window.drawPlate = (root, l, initial, { model, state, save, href, icon, ui }) => {
    const { title, caption, svg, parts, walk } = l.plate;
    const byId = new Map(parts.map((p) => [p.id, p]));
    const labels = [...parts].sort((a, b) =>
      a.side === b.side ? a.y - b.y : a.side === 'left' ? -1 : 1,
    );
    const ids = parts.map((p) => p.id);
    const defaultId = l.plate.initial || ids[0];
    let active = byId.has(initial) ? initial : defaultId;
    let mode = 'explore',
      queue = [],
      index = 0,
      solved = false,
      finished = false,
      stage = 0;
    const missed = new Set(),
      shown = new Set();
    const record = () => state.atlas[l.id] || { known: [], missed: [] };
    const station = href('atlas', 'ch' + l.i);
    root.innerHTML = `<section class="atlas" aria-label="${title}互动图鉴">
      <div class="atlas-title">
        <h3>${icon('leaf', 18)}${title}</h3>
        <div role="group" aria-label="识图模式">${modes
          .filter(([id]) => id !== 'walk' || walk)
          .map(([id, name]) => `<button type="button" data-atlas="${id}">${name}</button>`)
          .join('')}</div>
      </div>
      <div class="atlas-content">
        <figure>
          <div class="atlas-plate">
            <svg viewBox="0 0 500 330" aria-hidden="true">${svg}<g class="atlas-trace" pointer-events="none"></g>${parts.map(leader).join('')}</svg>
            ${labels.map(label).join('')}
          </div>
          <figcaption>${caption}</figcaption>
        </figure>
        <div class="atlas-copy">
          <div role="status" aria-live="polite" aria-atomic="true"></div>
          <div class="atlas-actions"></div>
        </div>
      </div>
      <div class="atlas-foot"><a href="${station}">${icon('map', 17)}闯关地图</a><span class="atlas-progress"></span><button data-step="resume" hidden>只练易错处</button></div>
    </section>`;
    const get = (s) => root.querySelector(s);
    const buttons = [...root.querySelectorAll('[data-label]')];
    const shapes = [...root.querySelectorAll('[data-structure],[data-leader]')];
    const copy = get('[role=status]'),
      actions = get('.atlas-actions'),
      plate = get('.atlas');
    const safeFocus = (node) => node?.focus({ preventScroll: true });
    function keepInView() {
      const box = get('.atlas-content').getBoundingClientRect();
      const navTop = document.querySelector('.head nav')?.getBoundingClientRect().top;
      const bottom = navTop > innerHeight / 2 ? Math.min(innerHeight, navTop) : innerHeight;
      if (box.top < 0 || box.bottom > bottom) {
        const t = plate.getBoundingClientRect().top;
        const offset = box.bottom - t + 16 <= bottom ? t - 8 : box.top - 10;
        if (Math.abs(offset) > 4) window.scrollBy(0, offset);
      }
    }
    function progress() {
      const { known, missed: wrong } = record();
      get('.atlas-progress').textContent =
        known.length === ids.length ? '本图已通过' : `已掌握 ${known.length} / ${ids.length} 处`;
      const btn = get('[data-step=resume]');
      btn.hidden = mode !== 'explore' || !wrong.length;
      btn.textContent = `重练 ${wrong.length} 处`;
    }
    function update() {
      const testing = mode === 'quiz' || mode === 'clue';
      plate.dataset.mode = finished ? 'finish' : mode;
      get('figcaption').textContent =
        mode === 'walk' ? walk.title : (testing && !finished && neutralCaptions[l.id]) || caption;
      get('.atlas-trace').replaceChildren();
      plate.classList.toggle('is-asking', testing && !finished && !solved);
      for (const b of root.querySelectorAll('[data-atlas]'))
        b.setAttribute('aria-pressed', String(b.dataset.atlas === mode));
      for (const el of shapes) {
        const id = el.dataset.structure || el.dataset.leader;
        el.classList.toggle('selected', id === active);
        el.classList.toggle(
          'peeled',
          mode === 'walk' &&
            l.id === 'seed' &&
            walk.steps.slice(0, stage).some((step) => step.focus === id),
        );
      }
      for (const b of buttons) {
        const { label: id, number } = b.dataset;
        const part = byId.get(id);
        const hidden = testing && !finished && !shown.has(id);
        b.disabled = testing && solved && !finished;
        b.textContent = hidden ? '①②③④⑤⑥⑦⑧⑨'[number - 1] : part.name;
        b.setAttribute('aria-label', hidden ? `第 ${number} 处，${part.hint}` : part.name);
        b.setAttribute('aria-pressed', String(active === id));
        b.classList.toggle('unseen', hidden);
        b.classList.toggle('missed', testing && !finished && !solved && shown.has(id));
      }
      progress();
    }
    function explore(id) {
      mode = 'explore';
      finished = false;
      active = id;
      update();
      const part = byId.get(id);
      const topic = model.byConcept.get(l.id + '-' + part.points[0]);
      copy.innerHTML = `<div class="atlas-tip">${topic?.guide ? ui.guide.card(topic) : '<small>点图或名称，切换讲解</small>'}</div>
        <h4>${part.name}</h4><p>${part.desc}</p>
        <p class="atlas-detail">${part.detail}</p>`;
      actions.innerHTML = topic
        ? `<a href="${ui.pointURL(topic)}">${icon('book', 16)}${topic.name}</a>${topic.l.topicNumbers ? `<a href="${href('quiz', 'topic~' + topic.id)}">练一练${icon('right', 15)}</a>` : ''}`
        : `<button data-step="another">下一处 ${icon('arrow', 17)}</button>`;
    }
    function showStep(n) {
      mode = 'walk';
      stage = n;
      finished = false;
      const { focus, headline, body, trace, color = '#126a47' } = walk.steps[n];
      active = focus;
      update();
      if (trace) {
        get('.atlas-trace').innerHTML =
          `<defs><marker id="flow-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L9 4.5 0 9Z" fill="${color}" stroke="white" stroke-width="1" paint-order="stroke"/></marker></defs>
          <g stroke-linecap="round" fill="none">
          <path stroke="white" stroke-width="6" opacity=".9" d="${trace}"/>
          <path class="atlas-flow" pathLength="100" stroke="${color}" stroke-width="3.3" marker-end="url(#flow-arrow)" d="${trace}"/>
          </g>`;
      }
      const end = n === walk.steps.length - 1;
      copy.innerHTML = `<small>第 ${n + 1} / ${walk.steps.length} 步 · ${byId.get(focus).name}</small>
        <h4>${headline}</h4><p>${body}</p>`;
      actions.innerHTML = `<button data-step="back" ${n === 0 ? 'disabled' : ''}>${icon('left', 15)}上一步</button>
        <button data-step="${end ? 'test' : 'forward'}">${end ? '试试识图' : '下一步'}${icon('right', 15)}</button>`;
    }
    const prompt = () =>
      mode === 'clue' ? byId.get(queue[index]).ask : '请找出' + byId.get(queue[index]).name;
    const count = () => `第 ${index + 1} / ${queue.length} 处`;
    function ask() {
      shown.clear();
      active = '';
      solved = false;
      update();
      copy.innerHTML = `<small>${count()} · ${mode === 'clue' ? '根据线索判断' : '根据名称定位'}</small>
         <h4>${prompt()}</h4><p>点图或序号作答，第一次找对即掌握。</p>`;
      actions.innerHTML = '';
    }
    function begin(which, pool) {
      mode = which;
      finished = false;
      queue = shuffle(pool);
      index = 0;
      missed.clear();
      ask();
    }
    function select(id) {
      if (!byId.has(id)) return;
      if (mode === 'walk') {
        const found = walk.steps.findIndex((x) => x.focus === id);
        if (found !== -1) return showStep(active === id ? stage : found);
        return explore(id);
      }
      if (mode === 'explore' || finished) return explore(id);
      if (solved) return;
      active = id;
      const wanted = queue[index],
        part = byId.get(id);
      solved = id === wanted;
      if (!shown.size) {
        model.identify(state, l.id, wanted, solved);
        save();
      }
      shown.add(id);
      if (!solved) missed.add(wanted);
      update();
      copy.innerHTML = solved
        ? `<small>${count()} · ${missed.has(wanted) ? '已记入易错处' : '一次找对'}</small>
         <h4>找到了，${part.name}</h4><p>${part.desc}</p>`
        : `<small>${count()} · 再试一次</small><h4>${prompt()}</h4>
         <p class="retry"><b>这里是${part.name}。</b>${part.desc}</p>`;
      if (solved) {
        actions.innerHTML = `<button type="button" data-step="next">${index + 1 === queue.length ? '看本轮结果' : '下一处'} ${icon('arrow', 17)}</button>`;
        safeFocus(actions.firstElementChild);
      }
    }
    function finish() {
      finished = true;
      active = '';
      update();
      const { known, missed: pending } = record();
      const all = model.atlasStatus(state).figures;
      const at = all.findIndex((f) => f.l === l);
      const next = [...all.slice(at + 1), ...all.slice(0, at)].find((f) => !f.passed);
      copy.innerHTML = `<small>本轮完成 · 识图进度单独保存</small><h4>一次找对 ${queue.length - missed.size} / ${queue.length} 处</h4>
        <p>${pending.length ? '再认一遍' + pending.map((id) => byId.get(id).name).join('、') + '。' : known.length === ids.length ? '这张图已通过，试着用自己的话讲给同学听。' : '继续认识这张图的其他部分吧。'}</p>`;
      actions.innerHTML = `${pending.length ? '<button data-step="missed">只练易错处</button>' : known.length < ids.length ? '<button data-step="remaining">继续本图</button>' : next ? `<a href="${href('lesson', next.l.id)}/atlas-resume">下一图 ${icon('arrow', 16)}</a>` : `<a href="${station}">查看地图</a>`}
        <button data-step="repeat">再测一轮</button>`;
      safeFocus(actions.firstElementChild);
    }
    function handle(e) {
      const b = e.target.closest('button,[data-structure]');
      if (!b) return;
      const { atlas, step, label, structure } = b.dataset;
      if (atlas === 'explore') explore(active || defaultId);
      else if (atlas === 'walk') showStep(0);
      else if (atlas) {
        if (mode !== atlas || finished) begin(atlas, ids);
      } else if (label || structure) select(label || structure);
      else if (step) {
        if (step === 'forward' || step === 'back') {
          showStep(stage + (step === 'forward' ? 1 : -1));
          return safeFocus(
            actions.querySelector(`[data-step="${step}"]:enabled`) || actions.lastElementChild,
          );
        }
        if (step === 'test') begin('quiz', ids);
        if (step === 'remaining')
          begin(
            mode,
            ids.filter((id) => !record().known.includes(id)),
          );
        if (step === 'another') return explore(ids[(ids.indexOf(active) + 1) % ids.length]);
        if (step === 'next') {
          index++;
          if (index === queue.length) return finish();
          ask();
        }
        if (step === 'missed' || step === 'resume')
          begin(mode === 'clue' ? 'clue' : 'quiz', record().missed);
        if (step === 'repeat') begin(mode, ids);
        safeFocus(buttons[0]);
      }
    }
    const drawing = get('.atlas-plate');
    drawing.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || !e.target.matches('[data-label]')) return;
      const i = buttons.indexOf(e.target);
      const direction = ['ArrowDown', 'ArrowRight'].includes(e.key)
        ? 1
        : ['ArrowUp', 'ArrowLeft'].includes(e.key)
          ? -1
          : 0;
      if (direction) {
        e.preventDefault();
        safeFocus(buttons[(i + direction + buttons.length) % buttons.length]);
      }
    });
    function preview(id) {
      for (const el of [...shapes, ...buttons]) {
        const key = el.dataset.structure || el.dataset.leader || el.dataset.label;
        el.classList.toggle('preview', key === id);
      }
    }
    drawing.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse' || (solved && mode !== 'explore' && mode !== 'walk' && !finished))
        return;
      const target = e.target.closest('[data-structure],[data-label]');
      preview(target?.dataset.structure || target?.dataset.label);
    });
    drawing.addEventListener('pointerleave', () => preview());
    drawing.addEventListener('focusin', (e) => {
      if (e.target.matches(':focus-visible')) preview(e.target.dataset.label);
    });
    drawing.addEventListener('focusout', () => preview());
    plate.addEventListener('click', (e) => {
      if (!e.target.closest('button,[data-structure]')) return;
      preview();
      handle(e);
      keepInView();
    });
    const remaining = ids.filter((id) => !record().known.includes(id));
    if (initial === 'walk' && walk) showStep(0);
    else if (initial === 'missed' && record().missed.length) begin('quiz', record().missed);
    else if (initial === 'resume') begin('quiz', remaining.length ? remaining : ids);
    else if (initial === 'quiz' || initial === 'clue') begin(initial, ids);
    else explore(active);
  };
})();
