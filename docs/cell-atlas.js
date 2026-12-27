'use strict';
// One labelled drawing is shared by exploration and the ungraded identification exercise.
(() => {
  const info = {
    wall: [
      '细胞壁',
      '位于细胞膜外，支持和保护植物细胞。',
      '显微镜下，洋葱表皮上像砖墙一样清晰的边界，主要是细胞壁。',
      '图中最外层的厚边界',
    ],
    membrane: [
      '细胞膜',
      '保护细胞，控制物质进出。',
      '细胞壁能起支撑作用，决定哪些物质能进出细胞的主要是细胞膜。',
      '紧贴细胞质的薄边界',
    ],
    cytoplasm: [
      '细胞质',
      '细胞膜以内、细胞核以外的部分。许多生命活动在这里进行。',
      '图中引线指向细胞质的基质。线粒体等结构也属于细胞质的一部分。',
      '各种小结构之间的浅色区域',
    ],
    nucleus: [
      '细胞核',
      '细胞中的遗传物质主要分布在这里。',
      '细胞核通常只占细胞的一部分。典型植物细胞的大液泡常把它挤到一侧。',
      '内有一个深色小点的紫色圆形结构',
    ],
    chloro: [
      '叶绿体',
      '含有叶绿素，是光合作用的场所。',
      '同一株植物中，叶肉细胞常有许多叶绿体，根毛细胞里通常没有。',
      '内部有多组短线的绿色椭圆',
    ],
    vacuole: [
      '液泡',
      '成熟植物细胞中常有一个大液泡，里面的液体叫细胞液。',
      '西瓜的甜味来自细胞液中的糖分。区分结构和液体，相当于区分水杯和杯中的水。',
      '占据细胞中央大部分空间的浅蓝色结构',
    ],
    mito: [
      '线粒体',
      '细胞进行有氧呼吸的主要场所，为生命活动提供能量。',
      '绿色叶肉细胞也有线粒体，在有光时也会进行呼吸作用。',
      '内部有弯曲折线的橙色短棒',
    ],
  };
  // Positions in a 500 x 330 drawing, one horizontal leader per structure.
  const plantLabels = [
    ['wall', 102, 64],
    ['membrane', 117, 124],
    ['nucleus', 156, 187],
    ['chloro', 179, 265],
    ['cytoplasm', 305, 75],
    ['vacuole', 308, 160],
    ['mito', 342, 264],
  ];
  const animalLabels = [
    ['membrane', 116, 111],
    ['nucleus', 200, 183],
    ['cytoplasm', 303, 95],
    ['mito', 322, 218],
  ];
  const definitions = `<defs>
   <radialGradient id="atlas-wall" cx="42%" cy="23%" r="85%"><stop stop-color="#e4f3bf"/><stop offset="1" stop-color="#b0d684"/></radialGradient>
   <radialGradient id="atlas-cyto" cx="57%" cy="42%" r="70%"><stop stop-color="#fffeea"/><stop offset=".85" stop-color="#f2efcd"/><stop offset="1" stop-color="#d4dfa8"/></radialGradient>
   <radialGradient id="atlas-water" cx="33%" cy="25%" r="82%"><stop stop-color="#e3fbfa"/><stop offset=".63" stop-color="#bce8eb"/><stop offset="1" stop-color="#8dced6"/></radialGradient>
   <radialGradient id="atlas-nucleus" cx="30%" cy="25%" r="76%"><stop stop-color="#e0d5fa"/><stop offset="1" stop-color="#a78ed6"/></radialGradient>
   <linearGradient id="atlas-green" x2=".25" y2="1"><stop stop-color="#cced8c"/><stop offset=".62" stop-color="#8dce68"/><stop offset="1" stop-color="#69a94c"/></linearGradient>
   <linearGradient id="atlas-orange" x2=".25" y2="1"><stop stop-color="#ffe2a4"/><stop offset="1" stop-color="#f2a258"/></linearGradient>
   <pattern id="atlas-speckle" width="38" height="37" patternUnits="userSpaceOnUse">
     <g fill="#b2a561" opacity=".39"><circle cx="3" cy="9" r="1.7"/><circle cx="23" cy="6" r="1"/><circle cx="14" cy="23" r="1.1"/><circle cx="33" cy="28" r="1.6"/><circle cx="27" cy="17" r="1.1"/></g>
     <circle cx="5" cy="31" r="2.6" stroke="#b7b974" stroke-width="1" fill="#fff" opacity=".55"/>
   </pattern>
   <g id="atlas-chloro">
     <ellipse rx="24" ry="12" fill="url(#atlas-green)" stroke="#488848" stroke-width="1.8"/>
     <path d="M-19 -3 Q-7 -11 13 -6" fill="none" stroke="#fff" stroke-width="2" opacity=".76"/>
     <path d="M-17 0H17 M-16 -4H-10 M-16 4H-10 M-4 -5H3 M-4 5H3 M10 -4H15 M10 4H15" fill="none" stroke="#40883f" stroke-width="2.5" stroke-linecap="round"/>
   </g>
   <g id="atlas-mito">
     <path d="M-20 -4 Q-15 -15 0 -9 C13 -5 20 -11 22 0 Q23 11 7 11 Q-21 11 -20 -4Z" fill="url(#atlas-orange)" stroke="#c37538" stroke-width="1.8"/>
     <path d="M-15 -1 Q-11 -9 -8 -2 T-2 1 T5 2 T12 2 Q13 -5 17 0" stroke="#b45d2b" stroke-width="1.8" fill="none" stroke-linecap="round"/>
   </g>
 </defs>`;
  const organelles = (name, locations) =>
    `<g data-structure="${name}">${locations.map(([x, y, turn, size = 1]) => `<use href="#atlas-${name}" transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"/>`).join('')}</g>`;
  const nucleus = (
    x,
    y,
    k = 1,
  ) => `<g data-structure="nucleus" transform="translate(${x} ${y}) scale(${k})">
    <circle r="30" fill="url(#atlas-nucleus)" stroke="#8266b0" stroke-width="2.2"/>
    <circle r="26.5" stroke="#70539c" stroke-width="1.2" stroke-dasharray="6 4" fill="none"/>
    <path d="M-18 8C-24 -9 -11 -24 -4 -20S-15 -5 -11 8S3 24 12 16S-2 -12 10 -14Q21 -11 21 1" stroke="#7e5bac" fill="none" opacity=".55" stroke-width="1.5"/>
    <circle cx="4" cy="-2" r="10" fill="#79549e" stroke="#69458f" stroke-width="1.5"/><circle cx="1" cy="-5" r="3" fill="#bba0e3"/>
    <path d="M-18 -16Q-9 -24 1 -23" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="3" opacity=".7"/>
  </g>`;
  function cellBody(d) {
    return `<g data-structure="cytoplasm">
     <path d="${d}" fill="url(#atlas-cyto)"/><path d="${d}" fill="url(#atlas-speckle)"/>
   </g><g data-structure="membrane" fill="none">
     <path d="${d}" stroke="#287d7e" stroke-width="3.4"/>
     <path d="${d}" stroke="transparent" stroke-width="12"/>
   </g>`;
  }
  const plant = `<g data-structure="wall">
     <path d="M102 70 Q102 22 157 20 L340 18 Q390 17 394 65 L400 256 Q402 304 352 309 L160 311 Q107 312 105 266 Z" fill="url(#atlas-wall)" stroke="#538648" stroke-width="3.4"/>
     <path d="M109 70 Q109 29 157 27 L340 25 Q383 24 387 65 L393 256 Q395 297 352 302 L160 304 Q114 305 112 266 Z" fill="none" stroke="#84b060" stroke-width="1.6" stroke-dasharray="16 4"/>
   </g>
   ${cellBody('M116 71 Q116 36 158 34 L340 32 Q377 31 380 65 L386 255 Q388 290 350 295 L161 297 Q120 298 119 266 Z')}
   <g data-structure="vacuole">
     <path d="M164 112 Q166 90 195 86 C234 80 267 88 307 91 Q344 94 341 134 L342 192 Q344 225 310 231 L236 244 Q203 247 200 212 Q196 166 176 153 Q161 143 164 112Z" fill="url(#atlas-water)" stroke="#60a8b6" stroke-width="2.2"/>
     <path d="M178 116 Q178 103 196 99 Q236 94 258 98" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" opacity=".8"/>
     <path d="M327 178 L329 196 Q328 214 304 216 L278 220" fill="none" stroke="#83c6ce" stroke-width="3" stroke-linecap="round"/>
     <g fill="#f4ffff" opacity=".78"><circle cx="204" cy="126" r="4"/><circle cx="219" cy="111" r="2"/><circle cx="284" cy="193" r="3.5"/><circle cx="289" cy="182" r="1.8"/></g>
   </g>
   ${organelles('chloro', [
     [147, 83, -52, 0.9],
     [218, 58, 6, 1.04],
     [345, 59, 20, 0.88],
     [363, 135, 81, 0.92],
     [364, 211, -73, 0.83],
     [179, 265, 17],
     [278, 268, -13, 0.97],
   ])}
   ${nucleus(156, 187)}
   ${organelles('mito', [
     [140, 132, 68, 0.7],
     [278, 53, -24, 0.78],
     [342, 264, -24, 0.95],
     [225, 270, 41, 0.68],
   ])}`;
  const animal = `${cellBody('M104 158 C114 67 184 33 250 33 C334 35 382 85 395 147 C412 219 353 293 278 299 C216 304 153 282 126 242 Q97 201 104 158Z')}
   <g fill="none" stroke="#c9b782" stroke-width="3" stroke-linecap="round" opacity=".8" pointer-events="none">
     <path d="M153 144Q169 104 215 115T270 171M149 137Q174 93 219 105T281 173M176 244Q205 263 246 236T280 189"/>
   </g>
   ${nucleus(200, 183, 1.73)}
   ${organelles('mito', [
     [156, 99, -39, 0.96],
     [237, 73, 5, 0.88],
     [322, 218, -28, 1.35],
     [322, 133, 39, 0.99],
     [248, 263, -17, 0.9],
     [365, 167, 82, 0.84],
   ])}
   <g fill="#fff3cc" stroke="#d5b870" stroke-width="1.8" pointer-events="none">
      <circle cx="302" cy="163" r="7"/><circle cx="285" cy="154" r="5"/><circle cx="153" cy="230" r="4"/><circle cx="331" cy="83" r="6"/>
   </g>`;

  function leader([id, x, y]) {
    const start = x < 250 ? 84 : 416;
    return `<g class="atlas-leader" data-leader="${id}" transform="translate(0 ${y})">
      <path d="M${start} 0H${x}" fill="none" stroke="#fff" stroke-width="5" opacity=".85"/>
      <path d="M${start} 0H${x}" fill="none" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="${x}" r="4" fill="currentColor" stroke="#fff" stroke-width="1.6"/>
    </g>`;
  }
  function label([id, x, y], i) {
    return `<button type="button" class="atlas-label" data-label="${id}" style="${x < 250 ? 'left' : 'right'}:0;top:${(100 * y) / 330}%" data-number="${i + 1}">${info[id][0]}</button>`;
  }
  const shuffled = (items) => {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  window.cellAtlas = (root, isPlant, initial) => {
    const labels = isPlant ? plantLabels : animalLabels;
    const ids = labels.map(([id]) => id);
    let active = ids.includes(initial) ? initial : isPlant ? 'vacuole' : 'nucleus';
    let mode = 'explore',
      queue = [],
      index = 0,
      solved = false;
    const missed = new Set(),
      shown = new Set();
    const title = isPlant ? '成熟叶肉细胞' : '典型动物细胞';
    root.innerHTML = `<section class="atlas" aria-label="${title}互动示意图">
      <div class="atlas-title">
        <h3>${title}</h3>
        <div role="group" aria-label="识图模式"><button type="button" data-atlas="explore" aria-pressed="true">看结构</button><button type="button" data-atlas="quiz" aria-pressed="false">识图自测</button></div>
      </div>
      <div class="atlas-content">
        <figure>
          <div class="atlas-plate">
            <svg viewBox="0 0 500 330" aria-hidden="true">${definitions}${isPlant ? plant : animal}${labels.map(leader).join('')}</svg>
            ${labels.map(label).join('')}
          </div>
          <figcaption>示意图用颜色区分结构，大小未按实际比例绘制。</figcaption>
        </figure>
        <div class="atlas-copy">
          <div role="status" aria-live="polite" aria-atomic="true"></div>
          <div class="atlas-actions"></div>
        </div>
      </div>
    </section>`;
    const get = (s) => root.querySelector(s);
    const buttons = [...root.querySelectorAll('[data-label]')];
    const shapes = [...root.querySelectorAll('[data-structure], [data-leader]')];
    const copy = get('[role="status"]'),
      actions = get('.atlas-actions');
    const explain = (id) => {
      if (!isPlant && id === 'membrane') return '动物细胞没有细胞壁。这张图最外面的一层就是细胞膜。';
      if (!isPlant && id === 'nucleus')
        return '这张图画的是典型动物细胞。也有特例，例如人体成熟的红细胞没有细胞核。';
      if (!isPlant && id === 'mito') return '肌肉收缩需要能量，肌细胞里常含有大量线粒体。';
      return info[id][2];
    };
    function updatePlate() {
      for (const el of root.querySelectorAll('[data-atlas]')) {
        el.setAttribute(
          'aria-pressed',
          String(el.dataset.atlas === (mode === 'explore' ? 'explore' : 'quiz')),
        );
      }
      for (const el of shapes) {
        const id = el.dataset.structure || el.dataset.leader;
        el.classList.toggle('selected', id === active);
      }
      for (const b of buttons) {
        const { label: id, number } = b.dataset;
        const hidden = mode === 'quiz' && !shown.has(id);
        const text = hidden ? '①②③④⑤⑥⑦'[number - 1] : info[id][0];
        b.disabled = mode === 'quiz' && solved;
        b.textContent = text;
        b.setAttribute('aria-label', hidden ? `第 ${number} 处，${info[id][3]}` : text);
        b.setAttribute('aria-pressed', String(active === id));
        b.classList.toggle('unseen', hidden);
        b.classList.toggle('missed', mode === 'quiz' && !solved && shown.has(id));
      }
    }
    function explore(id) {
      mode = 'explore';
      active = id;
      updatePlate();
      copy.innerHTML = `<small>点图或名称，查看结构与功能</small><h4>${info[id][0]}</h4><p>${info[id][1]}</p><p>${explain(id)}</p>`;
      actions.innerHTML = '';
    }
    function ask() {
      shown.clear();
      active = '';
      solved = false;
      updatePlate();
      copy.innerHTML = `<small>第 ${index + 1} / ${queue.length} 处 · 本轮不计入练习成绩</small>
       <h4>请找出${info[queue[index]][0]}</h4>
       <p>点图上的结构或引线旁的序号。</p>`;
      actions.innerHTML = '';
    }
    function begin(pool) {
      mode = 'quiz';
      queue = shuffled(pool);
      index = 0;
      missed.clear();
      ask();
    }
    function select(id) {
      if (mode !== 'quiz') return explore(id);
      if (solved) return;
      active = id;
      shown.add(id);
      const wanted = queue[index];
      solved = id === wanted;
      if (!solved) missed.add(wanted);
      updatePlate();
      copy.innerHTML = `<small>第 ${index + 1} / ${queue.length} 处 · ${solved ? '答对了' : '再试一次'}</small>
       <h4 class="${solved ? '' : 'retry'}">${solved ? '找到了，' + info[id][0] : '这里是' + info[id][0]}</h4>
       <p>${info[id][1]}</p><p>${solved ? explain(id) : '请继续找' + info[wanted][0] + '。'}</p>`;
      if (solved) {
        actions.innerHTML = `<button type="button" class="link" data-step="next">${index + 1 === queue.length ? '看本轮结果' : '下一处'} →</button>`;
        actions.firstElementChild.focus({ preventScroll: true });
      }
    }
    function finish() {
      mode = 'finish';
      active = '';
      updatePlate();
      copy.innerHTML = `<small>本轮完成 · 不计入练习成绩</small><h4>一次找对 ${queue.length - missed.size} / ${queue.length} 处</h4>
       <p>${missed.size ? '再认一遍' + [...missed].map((id) => info[id][0]).join('、') + '。' : '所有结构都认对了。试着说说每个结构的作用。'}</p>`;
      actions.innerHTML = `${missed.size ? '<button type="button" class="link" data-step="missed">只练易错处</button>' : ''}<button type="button" class="link" data-step="repeat">再测一轮</button>`;
      actions.firstElementChild.focus({ preventScroll: true });
    }
    root.querySelector('.atlas').addEventListener('click', (e) => {
      const b = e.target.closest('button, [data-structure]');
      if (!b) return;
      const { atlas, step, label, structure } = b.dataset;
      if (atlas === 'explore') explore(active || ids[0]);
      else if (atlas === 'quiz') {
        if (mode !== 'quiz') begin(ids);
      } else if (label || structure) select(label || structure);
      else if (step) {
        if (step === 'next') {
          index++;
          if (index === queue.length) return finish();
          ask();
        }
        if (step === 'missed') begin([...missed]);
        if (step === 'repeat') begin(ids);
        buttons[0].focus({ preventScroll: true });
      }
    });
    explore(active);
  };
})();
