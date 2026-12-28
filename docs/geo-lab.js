'use strict';
// 七上地理的操作练习。所有地点、观测值和统计量都是课堂模型。
(() => {
  const labs = {};
  (window.SubjectLabs ||= {}).geo7a = labs;
  const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
  const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const degree = Math.PI / 180;
  const paper = '#fffdf1',
    ink = '#194850',
    lake = '#1b727f',
    pine = '#296454',
    gold = '#f1bc61',
    rust = '#a64423',
    coral = '#d8693b';
  const rect = (x, y, w, h, fill, r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`;
  const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const line = (d, stroke = ink, w = 2, fill = 'none', dash = '') =>
    `<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="${fill}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
  const area = (d, fill) => line(d, 'none', 0, fill);
  const group = (x, y, content, scale = 1, angle = 0) =>
    `<g transform="translate(${x} ${y}) scale(${scale}) rotate(${angle})">${content}</g>`;
  const label = (x, y, msg, size = 20, fill = ink, halo = true, anchor = 'middle') =>
    `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" font-weight="600" fill="${fill}" ${halo ? `paint-order="stroke" stroke="${paper}" stroke-width="4" stroke-opacity=".95"` : ''}>${msg}</text>`;
  const spot = (x, y, active = true) =>
    (active
      ? `<circle class="geolab-pulse" cx="${x}" cy="${y}" r="14" fill="none" stroke="${coral}" stroke-width="2"/>`
      : '') +
    dot(x, y, active ? 14 : 9, paper) +
    dot(x, y, active ? 10 : 6, active ? coral : lake) +
    dot(x, y, 3, paper);
  const grad = (name) => `url(#geolab-${name})`;

  // SVG 只在当前实验中使用，每次挂载为其渐变分配独立的 ID。
  let diagram = 0;
  function canvas(key) {
    const gradient = (name, a, b) =>
      `<linearGradient id="${key}${name}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    return `<svg class="geolab-scene" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 236" role="img" stroke-linejoin="round" stroke-linecap="round">
        <defs>
          ${gradient('sky', '#c7e7e3', '#fff2ce')}
          ${gradient('water', '#a3ddda', '#5caeb3')}
          ${gradient('land', '#dce7ae', '#83b496')}
          ${gradient('rock', '#f7d899', '#d39062')}
          ${gradient('chart', '#eff7ee', '#f8f2de')}
          <clipPath id="${key}paper"><path d="M4 6L69 3 85 6 132 2 228 4 341 2 412 6 477 3 475 80 479 126 476 182 478 230 401 233 371 230 255 234 123 230 48 234 2 231 5 167 2 93Z"/></clipPath>
        </defs>
        <g clip-path="url(#${key}paper)" class="geolab-art"></g>
      </svg>`;
  }
  const cloud = (x, y, s = 1) =>
    group(x, y, area('M-42 0Q-29 -9 -22 -6Q-11 -25 4 -12Q17 -20 26 -6L44 0Z', '#fffff1d6'), s);
  const sky = () =>
    rect(0, 0, 480, 236, grad('sky')) + cloud(76, 43, 0.95) + cloud(400, 59, 1.3) + cloud(198, 25, 0.6);
  const valley = () =>
    sky() +
    area(
      'M0 125L56 80 71 87 112 61 171 113 204 93 284 132 359 74 387 94 439 66 480 98V236H0Z',
      '#a9cec1',
    ) +
    area('M0 154L67 104 126 128 185 107 263 156 314 124 358 138 428 102 480 127V236H0Z', '#74aa98') +
    area('M0 164Q102 124 231 158T480 149V236H0Z', grad('land'));
  const tree = (x, y, s = 1, c = pine) =>
    group(
      x,
      y,
      line('M0 0V-17', '#6b5338', 3) +
        area('M0 -38L-8 -22L-5 -23L-12 -8L-2 -11L12 -8L5 -23L9 -21Z', c) +
        area('M0 -38L-6 -20L-2 -21L-9 -10L0 -12Z', '#deea8a65'),
      s,
    );
  const copse = (x, y, s = 1) =>
    group(x, y, tree(-13, 1, 0.7, '#478974') + tree(12, 4, 0.85, '#589074') + tree(0, 4, 1.2), s);
  const cottage = (x, y, s = 1) =>
    group(
      x,
      y,
      area('M-20 0V-17L-9 -29L2 -17V0Z', paper) +
        rect(1, -17, 22, 17, '#dfba78') +
        area('M-23 -16L-10 -32H13L27 -16H1L-10 -27L-19 -16Z', coral) +
        rect(-13, -11, 7, 11, ink) +
        rect(7, -13, 6, 7, lake) +
        rect(15, -13, 5, 7, lake),
      s,
    );
  const boat = (x, y, s = 1) =>
    group(
      x,
      y,
      area('M-24 -5H24L16 2H-17Z', '#80533b') +
        area('M1 -43V-8H-18Z', paper) +
        area('M5 -36V-8H19Z', gold) +
        line('M-32 7H1M10 7H27M-10 12H16', paper, 2),
      s,
    );
  const arrow = (x, y, angle, s = 1, color = rust) =>
    group(x, y, line('M0 18V-18M-10 -7L0 -18L10 -7', color, 4), s, angle);
  const water = (x, y, w, h) =>
    rect(x, y, w, h, grad('water')) +
    many(7, (i) =>
      line(
        `M${x + (((i * 31) % 75) * w) / 100} ${y + (h * (i + 1)) / 8}h${w * 0.1}m6 0h${w * 0.035}`,
        '#ffffed99',
        2,
      ),
    );

  const scale = (name, min, max, step, start, unit = '') => ({
    name,
    min,
    max,
    step,
    start,
    format: typeof unit === 'function' ? unit : (v) => v + unit,
  });
  const choices = (name, options, start = 0) => ({
    name,
    options,
    start,
    min: 0,
    max: options.length - 1,
    step: 1,
    format: (v) => options[v],
  });
  function control(c, i) {
    const buttons = c.options
      ?.map((name, j) => `<button type="button" data-value="${j}">${name}</button>`)
      .join('');
    const shift = (n) =>
      `<button type="button" class="geolab-step" data-shift="${n}" aria-label="${c.name}${n < 0 ? '减一格' : '加一格'}">${n < 0 ? '−' : '＋'}</button>`;
    const compact = buttons && (c.name.length <= 2 || c.options.length === 2) ? ' geolab-compact' : '';
    return `<div class="geolab-control${compact}" role="group" aria-label="${c.name}" data-geolab="${i}">
      <span class="geolab-name">${c.name}</span>
      ${
        buttons
          ? `<div class="geolab-options">${buttons}</div>`
          : `<div class="geolab-range">
        ${shift(-1)}<input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.start}" aria-label="${c.name}"/>${shift(1)}
        <strong class="geolab-readout"></strong>
      </div>`
      }
    </div>`;
  }

  // 读数和图像由同一组参数产生。所有直接在图上进行的操作也可用下方按钮或键盘完成。
  function task(id, { title, intro, controls, draw, hint, target, feedback, why, point, drag }) {
    labs[id] = {
      title,
      intro,
      mount(root, { complete }) {
        const key = `geolab-${++diagram}-`;
        root.innerHTML = `<div class="geolab-body">
        <figure class="geolab-figure">
          ${canvas(key)}
          <figcaption><span class="geolab-caption" aria-live="polite" aria-atomic="true"></span><small>模拟示意</small></figcaption>
        </figure>
        <div class="geolab-tools">${controls.map(control).join('')}</div>
        <div class="geolab-buttons">
          <button type="button" class="geolab-check">核对结果</button>
          <button type="button" class="geolab-hint" aria-expanded="false">看提示</button>
          <button type="button" class="geolab-reset">重新操作</button>
        </div>
        <p class="geolab-clue" hidden>${hint}</p>
        <p class="geolab-feedback" role="status"></p>
      </div>`;
        const find = (s) => root.querySelector('.geolab-' + s);
        const svg = find('scene'),
          plot = find('art'),
          readout = find('caption'),
          msg = find('feedback'),
          showHint = find('hint'),
          clue = find('clue'),
          check = find('check');
        const fields = [...root.querySelectorAll('[data-geolab]')];
        const initial = controls.map((c) => c.start);
        let now = initial,
          recorded = false;
        function render(values) {
          now = values;
          const [art, desc] = draw(...now);
          plot.innerHTML = art.replaceAll('url(#geolab-', `url(#${key}`);
          if (readout.textContent !== desc) readout.textContent = desc;
          svg.setAttribute('aria-label', desc);
          fields.forEach((el, i) => {
            const value = now[i],
              c = controls[i],
              input = el.querySelector('input');
            if (input) {
              input.value = value;
              input.setAttribute('aria-valuetext', c.format(value));
              el.querySelector('.geolab-readout').textContent = c.format(value);
              el.querySelectorAll('[data-shift]').forEach(
                (b) => (b.disabled = Number(b.dataset.shift) < 0 ? value === c.min : value === c.max),
              );
            } else {
              el.querySelectorAll('button').forEach((b, j) =>
                b.setAttribute('aria-pressed', String(j === value)),
              );
            }
          });
          msg.textContent = '';
          delete msg.dataset.correct;
          check.disabled = false;
          check.textContent = '核对结果';
        }
        function update(values) {
          const next = controls.map(({ min, max, step }, i) =>
            clamp(min + Math.round(((values[i] ?? now[i]) - min) / step) * step, min, max),
          );
          if (next.some((n, i) => now[i] !== n)) render(next);
        }
        fields.forEach((el, i) => {
          el.addEventListener('input', (e) => update({ [i]: Number(e.target.value) }));
          el.addEventListener('click', (e) => {
            const b = e.target.closest('button');
            if (!b) return;
            const { value, shift } = b.dataset;
            update({ [i]: Number(value ?? now[i] + controls[i].step * Number(shift)) });
          });
        });
        if (point) {
          svg.dataset.gesture = drag || 'tap';
          const move = (e) => {
            const box = svg.getBoundingClientRect();
            update(
              point(
                ((e.clientX - box.left) * 480) / box.width,
                ((e.clientY - box.top) * 236) / box.height,
                ...now,
              ),
            );
          };
          if (drag) {
            svg.addEventListener('pointerdown', (e) => {
              if (e.button !== 0 || !e.isPrimary) return;
              svg.setPointerCapture(e.pointerId);
              move(e);
            });
            svg.addEventListener('pointermove', (e) => {
              if (svg.hasPointerCapture(e.pointerId)) move(e);
            });
          } else svg.addEventListener('click', move);
        }
        showHint.onclick = () => {
          clue.hidden = !clue.hidden;
          showHint.setAttribute('aria-expanded', String(!clue.hidden));
          showHint.textContent = clue.hidden ? '看提示' : '收起提示';
          if (!clue.hidden) clue.scrollIntoView({ block: 'nearest' });
        };
        find('reset').onclick = () => {
          if (!clue.hidden) showHint.click();
          render(initial);
          msg.textContent = '已恢复到起始状态，可以再试一次。';
        };
        check.onclick = () => {
          const index = target.findIndex((v, i) => v !== now[i]);
          msg.dataset.correct = String(index < 0);
          msg.textContent = index < 0 ? '完成了！' + why : feedback[index];
          if (index < 0) {
            check.textContent = '已完成';
            check.disabled = true;
            if (!recorded) {
              recorded = true;
              complete();
            }
          }
          msg.scrollIntoView({ block: 'nearest' });
        };
        render(initial);
      },
    };
  }

  // 第一章 · 先观察环境，再把量读准。
  const uses = ['种水稻', '植树造林', '养淡水鱼'];
  const fish = (x, y, s = 1) =>
    group(x, y, area('M-14 0L-27 -9V9ZM-16 0Q0 -19 19 0Q0 19 -16 0Z', coral) + dot(10, -2, 2, ink), s);
  const crops = (x, y, s = 1) =>
    group(
      x,
      y,
      many(3, (i) =>
        group(
          -16 + i * 16,
          2,
          line('M0 0Q0 -16 4 -27M-1 -6L-9 -18M1 -10L10 -20', pine, 3) +
            area('M1 -22Q8 -34 16 -19Q9 -24 1 -22Z', '#c48d21'),
        ),
      ),
      s,
    );
  function plan(x, y, v) {
    return group(
      x,
      y,
      dot(0, 0, 34, '#fffdf1ef') +
        [crops(0, 12), copse(0, 18, 0.9), fish(5, 0, 1.15)][v] +
        label(0, 56, uses[v], 19),
    );
  }
  task('around', {
    title: '给河谷安排生产',
    intro: '山坡陡，河谷平坦且灌溉方便，深塘常年有淡水。三处各安排一种合适的生产活动。',
    controls: ['山坡', '河谷', '深塘'].map((name, i) => choices(name, uses, [0, 2, 1][i])),
    target: [1, 0, 2],
    hint: '种水稻需要平整、便于灌溉的田地。看看另外两种活动分别需要什么环境。',
    feedback: [
      '陡坡开垦易流失水土。换一种有助于保持水土的活动。',
      '大片平坦的谷地有灌溉渠，哪种作物能用好这两个条件？',
      '深塘有稳定的淡水水面，适宜安排水产养殖。',
    ],
    why: '陡坡育林、河谷种稻、深塘养鱼，都利用了当地的地形和水源条件。这就叫因地制宜。',
    point: (x, y, a, b, c) => {
      const i = x < 151 ? 0 : x < 320 ? 1 : 2;
      return { [i]: ([a, b, c][i] + 1) % 3 };
    },
    draw: (a, b, c) => [
      valley() +
        area('M0 16Q51 35 101 97T190 226L0 237Z', '#508679') +
        area('M0 51L49 68L133 186L183 230H0Z', '#7fa56a') +
        copse(20, 126, 0.85) +
        copse(108, 189, 0.75) +
        tree(69, 195, 1.3) +
        area('M106 145L268 122L366 167L294 236H155Z', '#cbda89') +
        line(
          'M116 159L276 134L338 161M126 174L286 150L333 174M142 192L291 170L319 185M152 213L310 189M185 137L249 233M265 125L156 141L219 236',
          paper,
          3,
        ) +
        line('M311 110Q334 128 302 148T350 203', '#77c0c4', 11) +
        area('M318 154Q378 114 460 140L485 152V244H265Q254 217 308 198T318 154Z', grad('water')) +
        line('M294 221h27m15 -9h13M408 153h36M431 192h34m-58 24h37', paper, 2) +
        cottage(287, 122, 0.8) +
        cottage(256, 125, 0.7) +
        tree(453, 145, 0.8) +
        label(81, 28, '山坡') +
        label(230, 67, '河谷') +
        label(394, 77, '深塘') +
        plan(81, 77, a) +
        plan(230, 116, b) +
        plan(394, 127, c),
      '点图中任一区域可切换用途，也可以直接在下方安排。',
    ],
  });

  task('maps', {
    title: '拉开一把地图尺',
    intro: '图上比例尺为 1∶50 000。把直尺从车站拉到灯塔，量出两地的直线距离，再换算成千米。',
    controls: [scale('图上长度', 0, 8, 1, 2, ' 厘米'), scale('实际距离', 0, 8, 0.5, 1, ' 千米')],
    target: [6, 3],
    hint: '比例尺 1∶50 000 表示图上 1 厘米相当于实地 50 000 厘米，也就是 0.5 千米。',
    feedback: [
      '直尺左端固定在车站圆心。让橙色游标的虚线穿过灯塔圆心。',
      '先把一厘米换成实地千米数，再乘你量出的格数。',
    ],
    why: '图上量得 6 厘米，实际直线距离为 6 × 0.5 ＝ 3 千米。屏幕缩放时，标尺与地图会同步缩放。',
    drag: 'x',
    point: (x) => [(x - 60) / 45],
    draw: (n, d) => {
      const at = 60 + n * 45;
      return [
        rect(0, 0, 480, 236, grad('land')) +
          area('M257 -14Q240 47 339 85T301 153L245 195L217 248H496V-11Z', grad('water')) +
          area('M289 -15Q262 34 384 76T364 147Q461 98 405 74T289 -15', '#fff9e97a') +
          line('M6 16L144 208M24 166L201 44L257 9M25 96H245L298 115M143 6L202 91L273 174', paper, 10) +
          line('M31 167L206 45L256 11', gold, 2, 'none', '9 6') +
          copse(152, 61, 0.7) +
          copse(275, 110, 0.6) +
          cottage(226, 142, 0.7) +
          cottage(134, 153, 0.5) +
          boat(423, 125, 0.9) +
          group(
            330,
            98,
            area('M-10 0L-6 -37H6L10 0Z', paper) +
              rect(-8, -25, 16, 7, coral) +
              rect(-6, -41, 12, 8, gold) +
              area('M-11 -40H11L0 -49Z', rust),
          ) +
          group(
            60,
            95,
            rect(-23, -22, 46, 22, '#d3b47e') +
              rect(-15, -17, 30, 13, lake) +
              area('M-26 -22H26L19 -32H-19Z', rust),
          ) +
          arrow(438, 50, 0, 0.85, ink) +
          label(438, 26, '北', 18) +
          label(58, 51, '车站') +
          label(328, 30, '灯塔') +
          rect(46, 158, 389, 65, '#fffcdded', 4) +
          rect(60, 161, n * 45, 26, '#ffdb8c') +
          many(
            9,
            (i) => line(`M${60 + i * 45} 159v21`, ink, 2) + label(60 + i * 45, 202, i, 19, ink, false),
          ) +
          line('M60 96V158M330 96V158', ink, 1.6, 'none', '4 4') +
          line(`M60 96H${at}V159`, rust, 3, 'none', '8 5') +
          spot(60, 96, false) +
          spot(330, 96, false) +
          line(`M${at} 149l-8 -12h16Z`, rust, 1, coral) +
          spot(at, 96) +
          label(240, 222, '图上厘米', 17, ink, false),
        `每大格表示图上 1 厘米。当前量得 ${n} 厘米，你估算实地为 ${d} 千米。`,
      ];
    },
  });

  // 第二章 · 以格线为坐标，以日影为量尺。
  const lon = (v) => (v === 0 ? '0°' : Math.abs(v) + '°' + (v < 0 ? 'W' : 'E'));
  const lat = (v) => (v === 0 ? '0°' : Math.abs(v) + '°' + (v < 0 ? 'S' : 'N'));
  task('globe', {
    title: '把帆船开到约定地点',
    intro: '船长收到的会合坐标是西经 40°、北纬 20°。拖动小船，或用下方的经纬度标尺定位。',
    controls: [scale('经度', -80, 80, 20, 20, lon), scale('纬度', -60, 60, 20, -20, lat)],
    target: [-40, 20],
    hint: '先找 0° 经线与赤道。这里上北下南，左西右东，每格相差 20°。W 表示西经，N 表示北纬。',
    feedback: [
      '左右移动改变经度。会合地点在 0° 经线以西两格。',
      '上下移动改变纬度。会合地点在赤道以北一格。',
    ],
    why: '40°W 与 20°N 的交点就是会合点，位于北半球。判断东西半球还要看 20°W 与 160°E 组成的经线圈。',
    drag: 'xy',
    point: (x, y) => [(x - 255) / 2.3, (116 - y) / 1.4],
    draw: (east, north) => {
      const x = 255 + 2.3 * east,
        y = 116 - 1.4 * north;
      return [
        water(0, 0, 480, 236) +
          line(
            'M75 42Q155 12 168 58T280 76Q384 38 470 80M120 155Q220 194 290 149T470 171',
            '#e3f5da6b',
            16,
          ) +
          many(
            9,
            (i) =>
              line(`M${71 + i * 46} 24V207`, i === 4 ? ink : '#fffdf1af', i === 4 ? 2.1 : 1.6) +
              (i % 2 === 0 || i * 20 - 80 === east ? label(71 + i * 46, 225, lon((i - 4) * 20), 17) : ''),
          ) +
          many(
            7,
            (i) =>
              line(`M64 ${32 + i * 28}H446`, i === 3 ? ink : '#fffdf1af', i === 3 ? 2.1 : 1.6) +
              label(33, 38 + i * 28, lat((3 - i) * 20), 17),
          ) +
          line(`M${x} 24V207M64 ${y}H446`, rust, 2.5, 'none', '5 5') +
          label(x >= 250 ? 102 : 408, 109, '赤道', 17) +
          boat(x, y - 8, north === 60 ? 0.45 : 0.65) +
          spot(x, y),
        `船位为 ${lon(east)}、${lat(north)}。橙色虚线相交处是定位点。`,
      ];
    },
  });

  const seasons = ['春分', '夏至', '秋分', '冬至'];
  task('motion', {
    title: '用日影读四季',
    intro: '在北纬 40° 的水平地面上立一根 1 米长的竖杆。切换二分二至日，找出正午影子最短的那一天。',
    controls: [scale('观测纬度', -40, 40, 20, 0, lat), choices('节气', seasons, 3)],
    target: [40, 1],
    hint: '先固定观测地点，再比较不同节气的影长。正午太阳越高，杆影就越短。',
    feedback: [
      '把观测纬度调到 40°N。纬度变了，四季的影长也会变。',
      '在 40°N 看看太阳直射点北移后，正午的太阳会更高还是更低。',
    ],
    why: '夏至日太阳直射北回归线附近。这时北纬 40° 的正午太阳高度约 73.5°，1 米竖杆在水平地面上的影子约长 0.30 米。',
    draw: (place, day) => {
      const direct = [0, 23.5, 0, -23.5][day],
        angle = (place - direct) * degree,
        offset = Math.tan(angle),
        tip = 240 + offset * 68;
      const sunX = 240 - 105 * Math.sin(angle),
        sunY = 134 - 105 * Math.cos(angle);
      return [
        valley() +
          rect(0, 202, 480, 34, '#b7ca85') +
          dot(sunX, sunY, 25, '#fff2ad96') +
          dot(sunX, sunY, 17, gold) +
          line(
            `M${sunX} ${sunY}L${tip} 202M${240 - 156 * Math.sin(angle)} ${202 - 156 * Math.cos(angle)}L240 202`,
            '#ce841e',
            2.5,
            'none',
            '6 4',
          ) +
          line(`M240 202H${tip}`, ink, 8) +
          line('M240 202V134', rust, 6) +
          dot(240, 134, 5, coral) +
          spot(tip, 202, false) +
          label(offset >= 0 ? 201 : 279, 176, '1 米', 19) +
          label(33, 223, '南') +
          label(447, 223, '北') +
          label(54, 32, seasons[day]) +
          label(401, 33, `太阳高度 ${90 - Math.abs(place - direct)}°`, 18, rust),
        `太阳直射 ${direct === 0 ? '赤道' : lat(direct)}。正午太阳高度 ${90 - Math.abs(place - direct)}°，杆影长约 ${Math.abs(offset).toFixed(2)} 米。`,
      ];
    },
  });

  // 第三章 · 海陆、地形与地层。
  task('oceans', {
    title: '当岬角变成海岛',
    intro:
      '沿岬角做一道剖面。把海面调到刚好完全淹没陆桥的最低一档，保持山顶露出水面，再确定新水道的类型。',
    controls: [scale('海面升高', 0, 8, 1, 0, ' 米'), choices('新水道', ['人工运河', '天然海峡'])],
    target: [4, 1],
    hint: '陆桥高出原海面 3 米，水位需要超过 3 米。人们挖掘的水道与自然形成的狭窄水道名称不同。',
    feedback: [
      '当水面与陆桥齐平时，还不能算完全淹没。寻找首次出现贯通水面的那一档。',
      '新水道自然形成，连接陆桥两侧海域。回想海峡与运河的区别。',
    ],
    why: '海面升高 4 米后，陆桥被淹没，岬角高处成了四面环水的岛屿。两海域之间形成的天然狭窄水道是海峡。',
    draw: (n, k) => {
      const waterY = 194 - 18 * n;
      const state =
        n < 3
          ? '陆地相连'
          : n === 3
            ? '海面与陆桥齐平'
            : n < 7
              ? '岛屿出现'
              : n === 7
                ? '海面到达山顶'
                : '山顶也已淹没';
      return [
        sky() +
          area('M0 10L50 21L129 80L189 140H250L324 68L364 99L436 218H480V240H0Z', grad('rock')) +
          line('M0 10L50 21L129 80L189 140H250L324 68L364 99L436 218', pine, 6) +
          line('M16 194H462', lake, 2, 'none', '6 5') +
          line('M211 140V194M324 68V194', ink, 1.5, 'none', '4 4') +
          `<g opacity=".79">${water(0, waterY, 480, 239 - waterY)}</g>` +
          line(`M0 ${waterY}H480`, lake, 3) +
          line('M219 109V137', ink, 1.5) +
          label(62, 95, '大陆') +
          label(219, 102, '陆桥', 19) +
          label(218, 174, '3 米', 18) +
          label(324, 52, '7 米', 19) +
          label(75, 220, '原海面', 18, ink) +
          label(421, waterY - 9, `＋${n} 米`, 19, lake),
        `${state}。陆桥顶与原海面相差 3 米，右侧山顶高出原海面 7 米。`,
      ];
    },
  });

  task('relief', {
    title: '画出一座不对称的山',
    intro:
      '两侧山麓相距 3 000 米，海拔均为 0 米。调出一座高 400 米的山，让西坡相邻等高线的间距为东坡的两倍。',
    controls: [
      scale('山顶距西麓', 500, 2500, 250, 1000, ' 米'),
      scale('山顶海拔', 200, 500, 100, 300, ' 米'),
    ],
    target: [2000, 400],
    hint: '先把山高调到 400 米。两侧等高距相同，山顶向东移，西坡变长，西侧等高线间距变大。',
    feedback: [
      '让西坡占整段水平距离的三分之二，东坡占三分之一。',
      '把山高调到 400 米，再比较两侧的线距。',
    ],
    why: '西坡水平距离 2 000 米，东坡 1 000 米。等高距均为 100 米，两侧线距分别为 500 米和 250 米，所以西坡缓、东坡陡。',
    drag: 'x',
    point: (x) => [(x - 60) / 0.12],
    draw: (west, h) => {
      const apex = 60 + 0.12 * west,
        top = 207 - 0.135 * h,
        steps = h / 100,
        east = 3000 - west;
      const xWest = (i) => 60 + ((apex - 60) * i) / steps,
        xEast = (i) => 420 - ((420 - apex) * i) / steps;
      return [
        rect(0, 0, 480, 236, grad('chart')) +
          many(
            steps,
            (i) =>
              `<ellipse cx="${(xWest(i) + xEast(i)) / 2}" cy="65" rx="${(xEast(i) - xWest(i)) / 2}" ry="${52 * (1 - i / steps)}" stroke="${pine}" stroke-width="1.7" fill="${['#b2ce97', '#c9d993', '#eedb91', '#e6b16a', '#e89b70'][i]}"/>`,
          ) +
          line('M60 65H420', ink, 1.6, 'none', '4 4') +
          line(`M60 207L${apex} ${top}L420 207Z`, pine, 2, grad('land')) +
          many(steps, (i) =>
            line(`M${xWest(i)} 65V${207 - 13.5 * i}H${xEast(i)}V65`, '#6f725b', 1.3, 'none', '4 5'),
          ) +
          line(`M${apex} 63V207`, rust, 2, 'none', '5 5') +
          spot(apex, 65) +
          spot(apex, top, false) +
          label(27, 72, '西') +
          label(452, 72, '东') +
          label(apex, top - 15, `${h}米`, 19, rust) +
          label(26, 206, '0', 19) +
          label((60 + apex) / 2, 228, `${west}米`, 18) +
          label((420 + apex) / 2, 228, `${east}米`, 18),
        `上图等高距 100 米，下图为东西向剖面。西坡水平距离 ${west} 米，东坡 ${east} 米。`,
      ];
    },
  });

  function strata(x, motion) {
    const colors = ['#dec292', '#c48257', '#f1c876', '#e9a16b', '#a9583d'];
    const terrain = (start, end, y, dx) =>
      motion === 2
        ? `M${start} ${y}H43C76 ${y} 77 ${y - 52} 109 ${y - 52}S145 ${y} 169 ${y}H${end}`
        : `M${start} ${y}H${end + dx}`;
    const part = (s, e, offset) =>
      many(5, (i) => area(terrain(s, e, 123 + i * 17, offset) + `V226H${s}Z`, colors[i])) +
      line(terrain(s, e, 123, offset), pine, 5);
    const arrowPair =
      motion === 1
        ? line('M26 51h51M139 51h51', '#7e9285', 4)
        : arrow(55, 51, motion === 2 ? 90 : -90, 1.2) + arrow(159, 51, motion === 2 ? -90 : 90, 1.2);
    return group(
      x,
      0,
      arrowPair +
        (motion === 0
          ? area('M63 228L96 128H118L150 228Z', coral) +
            part(2, 107, -15) +
            part(122, 212, 0) +
            line('M106 209v-50M94 174l12 -15 12 15', paper, 4)
          : part(2, 212, 0) + (motion === 1 ? line('M107 124V226', '#774a38', 2, 'none', '3 4') : '')) +
        label(107, 26, x === 19 ? '甲地' : '乙地') +
        label(107, 215, ['张裂', '相对静止', '挤压'][motion], 20),
    );
  }
  task('plates', {
    title: '推一推，地层会怎样',
    intro: '分别改变两处大陆板块的相对运动。让甲地的地壳裂开、岩浆上升，让乙地的地层弯曲隆起。',
    controls: ['甲地', '乙地'].map((name) => choices(name, ['背离', '不动', '靠拢'], 1)),
    target: [0, 2],
    hint: '观察剖面中的条带和箭头。一处需要向两边拉开，一处需要从两侧向中间推。',
    feedback: [
      '甲地需要给上升的岩浆留出空间，试试让两侧板块相互远离。',
      '乙地要出现褶皱山脉，两边的大陆板块应怎样相对运动？',
    ],
    why: '大陆板块背离时可形成裂谷，挤压时地层可能褶皱、隆起成山。图中放大了漫长地质时期内的变化。',
    draw: (a, b) => [
      sky() + strata(19, a) + strata(249, b),
      '箭头表示板块相对运动方向。下方彩色条带代表不同岩层。',
    ],
  });

  // 第四章 · 观察居民与聚落，把条件放回地点。
  task('people', {
    title: '还原小镇的人口账本',
    intro:
      '小镇这一年的平均人口为 10 万人，出生率 14‰，自然增长人数为 500 人。调整出生和死亡人数，补全记录。',
    controls: [scale('出生人数', 0, 2000, 100, 800, ' 人'), scale('死亡人数', 0, 2000, 100, 1100, ' 人')],
    target: [1400, 900],
    hint: '10 万人的千分之一是 100 人。自然增长人数只计算出生人数减去死亡人数。',
    feedback: [
      '把 14‰ 乘以 10 万人，算出出生人数。留意千分号。',
      '出生人数已经正确。从出生人数中减去自然增长人数，得到死亡人数。',
    ],
    why: '这一年出生 1 400 人，死亡 900 人。自然增长率为 14‰ − 9‰ ＝ 5‰，对应自然增长 500 人，迁入和迁出另算。',
    draw: (birth, death) => {
      const diff = birth - death,
        sign = diff > 0 ? '＋' : '';
      return [
        rect(0, 0, 480, 236, grad('chart')) +
          label(24, 34, '小镇年报', 21, ink, false, 'start') +
          label(455, 34, '每小格为 100 人', 18, ink, false, 'end') +
          [birth, death]
            .map((n, i) =>
              group(
                0,
                69 + i * 54,
                label(44, 6, ['出生', '死亡'][i], 20, ink, false) +
                  many(20, (j) =>
                    rect(77 + j * 15, -13, 12, 26, j < n / 100 ? [lake, '#ad6544'][i] : '#d4decc', 2),
                  ) +
                  label(421, 6, `${n / 100}‰`, 23, i ? rust : lake, false),
              ),
            )
            .join('') +
          area('M0 214Q172 169 305 208L480 181V236H0Z', '#aecfa1') +
          copse(50, 209, 0.8) +
          cottage(111, 206, 1.1) +
          cottage(153, 209, 0.73) +
          tree(192, 209) +
          label(340, 179, '自然增长人数', 18) +
          label(340, 212, `${sign}${diff} 人`, 26, diff > 0 ? pine : rust),
        `出生率 ${birth / 100}‰，死亡率 ${death / 100}‰，自然增长率 ${sign}${diff / 100}‰。`,
      ];
    },
  });

  const places = [
    [58, 70, '甲', '山坡较陡，离道路较远'],
    [229, 150, '乙', '低平河滩，紧靠水源'],
    [325, 91, '丙', '河旁高台，地平，通公路'],
    [428, 166, '丁', '坡脚平地，离河流和公路较远'],
  ];
  task('settlements', {
    title: '在河谷里选村址',
    intro: '先把河流水位调到汛期最高，再点选一处村址。要地势平坦、近水、通公路，并避开模拟淹没区。',
    controls: [
      choices('河流水位', ['平水期', '涨水时', '汛期最高']),
      choices(
        '模拟村址',
        places.map((p) => p[2]),
        1,
      ),
    ],
    target: [2, 2],
    hint: '模拟汛期的蓝色水面会向低洼处扩展。注意橙色公路在哪里经过。',
    feedback: [
      '平常露出水面的河滩，汛期未必露出。先把水位调到最高。',
      '对照四处的地形、与公路的距离和水面范围。靠近河流的平坦高台有哪些优势？',
    ],
    why: '丙地旁边是公路，地势平坦，靠近河流且高于模拟水面。乙地平时靠近水源，汛期却会被淹没。',
    point: (x, y) => {
      const d = places.map(([a, b]) => Math.hypot(x - a, y - b));
      return { 1: d.indexOf(Math.min(...d)) };
    },
    draw: (level, site) => {
      const [x, y, name, desc] = places[site];
      const river = 'M196 -34C382 66 68 79 178 151Q229 183 282 260';
      return [
        rect(0, 0, 480, 236, grad('land')) +
          area('M0 0H146Q51 54 92 121L124 250H0Z', '#86b78d') +
          many(4, (i) =>
            line(
              `M${120 - i * 14} -5Q${18 - i * 14} 60 ${79 - i * 14} 136L${121 - i * 14} 236`,
              '#62936d',
              1.9,
            ),
          ) +
          line('M412 -17Q313 50 350 97T367 245', paper, 12) +
          line('M412 -17Q313 50 350 97T367 245', '#ce8d41', 6) +
          copse(114, 56, 0.95) +
          tree(64, 191, 1.2) +
          tree(414, 103, 0.93) +
          copse(460, 119, 0.95) +
          copse(309, 218, 0.8) +
          line(river, '#f9e4aa', 90) +
          line(river, '#6fb6c8', [24, 46, 88][level]) +
          line(river, '#cff5ed', 3, 'none', '10 17') +
          label(435, 33, '公路', 19, rust) +
          label(138, 218, '河流', 19, lake) +
          places
            .map(
              ([a, b, t], i) =>
                dot(a, b, 18, i === site ? rust : paper) +
                label(a, b + 7, t, 20, i === site ? paper : ink, false),
            )
            .join('') +
          cottage(x, y - 20, 0.75) +
          (site === 1 && level === 2 ? line('M202 129q7 -4 13 0t13 0t13 0t13 0', lake, 4) : ''),
        `${name}地，${desc}。${site === 1 && level === 2 ? '已进入淹没区。' : '当前水面未到此处。'}`,
      ];
    },
  });

  task('culture', {
    title: '为古桥设计一块路牌',
    intro: '导览员面向正北。请让读中文或英语的游客都能找到东边的古桥，同时保留老墙原貌。',
    controls: [
      choices('牌面文字', ['中文', '英语', '中英双语']),
      choices('指路箭头', ['向左', '向前', '向右', '向后'], 1),
      choices('安装方式', ['墙上凿孔', '独立立杆']),
    ],
    target: [2, 2, 1],
    hint: '面向北方时，右手边是东方。试着让更多游客看得懂，并避免损伤原来的建筑。',
    feedback: [
      '只用一种文字，另一部分游客可能难以读懂。',
      '先面向北，再想正东在哪一边。',
      '凿孔可能损伤老墙。试试无需接触老墙的安装方法。',
    ],
    why: '中文和英语并列、箭头朝右、单独立杆。这样既能帮助两类游客辨认方向，也能保留老墙上的砖石与纹理。',
    draw: (lang, direction, post) => {
      const words = ['古桥', 'Old Bridge', '古桥 · Old Bridge'][lang];
      return [
        valley() +
          water(242, 169, 245, 70) +
          area('M275 205Q352 83 466 205H434Q358 139 311 205Z', '#d8c290') +
          line('M273 192Q353 74 467 192', '#73573d', 5) +
          line('M281 196Q357 88 461 196', paper, 3) +
          area('M0 86H216V208H0Z', '#dfcfad') +
          many(7, (i) =>
            line(
              `M0 ${90 + i * 16}H216M${24 + (i % 2) * 20} ${90 + i * 16}v16m44 -16v16m44 -16v16m44 -16v16`,
              '#b4a583',
              1.4,
            ),
          ) +
          area('M-10 70H205L229 89H-10Z', '#43675c') +
          (post ? rect(178, 112, 14, 111, '#765737', 3) : '') +
          group(
            post ? 184 : 115,
            post ? 131 : 139,
            rect(-105, -32, 210, 64, paper, 5) +
              line('M-105 -32H105V32H-105Z', ink, 2) +
              label(-22, 7, words, lang === 2 ? 18 : 20, ink, false) +
              arrow(78, 0, [-90, 0, 90, 180][direction], 1.1, rust) +
              (post ? '' : dot(-97, -23, 3, rust) + dot(97, -23, 3, rust)),
          ) +
          label(107, 54, '老墙') +
          label(360, 118, '古桥') +
          label(443, 27, '北') +
          arrow(443, 56, 0, 0.9, ink),
        `路牌显示“${words}”，箭头${['向左', '向前', '向右', '向后'][direction]}，${post ? '立在独立支杆上' : '固定在老墙上'}。`,
      ];
    },
  });

  // 第五章 · 用风标、双轴图和年轮分别呈现方向、数量与季节节律。
  const points = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
  task('weather', {
    title: '给气象站画风标',
    intro: '山口的风把旗面吹向东南，风力为 5 级。转动左侧风杆，调整长尾和短尾数量。',
    controls: [
      scale('风杆指向', 0, 7, 1, 2, (v) => points[v]),
      scale('长风尾', 0, 3, 1, 1, ' 道'),
      choices('短风尾', ['无', '一道']),
    ],
    target: [7, 2, 1],
    hint: '风杆带风尾的一端指向风吹来的方向。一道长风尾表示 2 级，一道短风尾表示 1 级。',
    feedback: [
      '旗面顺风飘向东南。风从与东南相对的哪一方吹来？',
      '每道长风尾记 2 级。5 级里有几组完整的 2 级？',
      '两道长风尾共 4 级。剩下的 1 级应该怎么画？',
    ],
    why: '西北风吹向东南，风杆带尾的一端指向西北。两长一短对应 2 ＋ 2 ＋ 1 ＝ 5 级。',
    point: (x, y) =>
      x < 254 ? { 0: (Math.round(Math.atan2(x - 125, 118 - y) / degree / 45) + 8) % 8 } : {},
    draw: (d, n, k) => [
      rect(0, 0, 480, 236, grad('chart')) +
        dot(125, 118, 88, paper) +
        many(
          8,
          (i) =>
            group(125, 118, line('M0 -81V-9', '#a4c6b9', 1.5, 'none', '4 5'), 1, i * 45) +
            label(
              125 + 101 * Math.sin(i * 45 * degree),
              125 - 101 * Math.cos(i * 45 * degree),
              points[i],
              19,
              d === i ? rust : ink,
              false,
            ),
        ) +
        (n + k
          ? group(
              125,
              118,
              line('M0 0V-72', ink, 5) +
                many(n, (i) => line(`M0 ${i * 12 - 71}l31 -11`, rust, 4)) +
                (k ? line(`M0 ${n * 12 - 71}l15 -5`, rust, 4) : ''),
              1,
              d * 45,
            ) + spot(125, 118, false)
          : dot(125, 118, 11, ink) + dot(125, 118, 8, paper)) +
        group(
          357,
          117,
          label(0, -77, '风吹向东南', 20) +
            line('M-57 -48L35 44M-54 -23L10 41M-26 -40L25 11', lake, 3) +
            arrow(33, 42, 135, 1, lake) +
            label(0, 87, `长 ${n} 道 · 短 ${k} 道`, 18, rust, false),
        ),
      n + k
        ? `风杆指向${points[d]}，长短风尾共表示 ${2 * n + k} 级。点罗盘可直接选方向。`
        : '当前为静风，风标画空心圆。加上风尾再调整风向。',
    ],
  });

  task('rainfall', {
    title: '补上七月的气温和降水',
    intro:
      '气象站最冷月是 1 月，最热月是 7 月。气温年较差 24℃，7 月降水量为 1 月的 4 倍。补全橙色阴影中的一列。',
    controls: [scale('7 月均温', 0, 40, 1, 16, ' ℃'), scale('7 月降水', 0, 200, 10, 40, ' 毫米')],
    target: [28, 120],
    hint: '1 月平均气温 4℃，降水量 30 毫米。年较差是最热月与最冷月的平均气温之差。',
    feedback: [
      '红点看左轴。用 1 月均温加上 24℃，得出最热月均温。',
      '蓝柱看右轴。7 月的柱子应为 1 月柱高的四倍。',
    ],
    why: '7 月均温为 4 ＋ 24 ＝ 28℃，降水量为 30 × 4 ＝ 120 毫米。读双轴图时先确认单位。',
    draw: (t, r) => {
      const temp = [4, 6, 9, 15, 20, 25, t, 27, 22, 17, 11, 6],
        rain = [30, 40, 50, 70, 95, 130, r, 110, 80, 65, 45, 25];
      const x = (i) => 75 + 30 * i;
      return [
        rect(0, 0, 480, 236, grad('chart')) +
          rect(239, 31, 32, 166, '#f6d999') +
          many(
            5,
            (i) =>
              line(`M59 ${196 - i * 40}H421`, '#afcabe', 1.3) +
              label(37, 203 - i * 40, i * 10, 18, rust, false) +
              label(446, 203 - i * 40, i * 50, 18, lake, false),
          ) +
          many(
            12,
            (i) =>
              rect(x(i) - 10, 196 - rain[i] * 0.8, 20, rain[i] * 0.8, i === 6 ? lake : '#79b8ca', 2) +
              label(x(i), 219, i + 1, 17, ink, false),
          ) +
          line(temp.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${196 - v * 4}`).join(' '), rust, 3) +
          many(12, (i) => dot(x(i), 196 - temp[i] * 4, 4, rust)) +
          spot(x(6), 196 - t * 4) +
          label(53, 22, '气温 / ℃', 18, rust, false) +
          label(382, 22, '降水量 / 毫米', 18, lake, false) +
          label(444, 222, '月', 17, ink, false),
        `1 月为 4℃、30 毫米。7 月暂填 ${t}℃、${r} 毫米。`,
      ];
    },
  });

  task('factors', {
    title: '带着温度计上山',
    intro:
      '山脚海拔 300 米，气温 24℃。把营地移至海拔 1 800 米，按每升高 100 米气温下降 0.6℃ 估算营地气温。',
    controls: [scale('营地海拔', 300, 2800, 100, 800, ' 米'), scale('估算气温', 8, 24, 1, 22, ' ℃')],
    target: [1800, 15],
    hint: '先求营地与山脚的海拔差，再看其中有几个 100 米。气温从山脚向上递减。',
    feedback: [
      '题目中 1 800 米指营地海拔，不是相对山脚的高度。',
      '海拔差为 1 500 米，共 15 个 100 米。用 24℃ 减去 15 × 0.6℃。',
    ],
    why: '海拔差 1 500 米，估计降温 9℃，营地约 15℃。这是简化估算，实际气温还受天气、坡向等影响。',
    drag: 'x',
    point: (x) => [300 + (x - 57) * 10],
    draw: (h, t) => {
      const x = 57 + (h - 300) * 0.1,
        y = 197 - (h - 300) * 0.064;
      return [
        valley() +
          area('M0 197H57L307 37L369 151L426 201V236H0Z', '#5c9181') +
          area('M57 197L307 37L235 217L0 234L0 197Z', '#95b581') +
          area('M244 77L307 37L336 89L310 74L295 92L289 69Z', paper) +
          line(`M57 197L${x} ${y}`, paper, 4, 'none', '7 6') +
          line(`M${x} ${y}H380V197H57`, ink, 1.8, 'none', '4 4') +
          dot(57, 197, 5, rust) +
          label(104, 224, '300 米 · 24℃', 18) +
          tree(171, 195, 0.7) +
          copse(215, 181, 0.9) +
          tree(240, 137, 0.72) +
          group(
            x,
            y,
            area('M-21 0L0 -28L22 0Z', gold) +
              area('M-10 0L0 -18L10 0Z', rust) +
              line('M-24 0H24', ink, 2),
          ) +
          label(h < 900 ? x + 33 : x - 33, y - 12, `${h}米`, 18, ink, true, h < 900 ? 'start' : 'end') +
          rect(422, 50, 18, 133, paper, 9) +
          rect(427, 178 - 7 * (t - 8), 8, 12 + 7 * (t - 8), coral, 4) +
          dot(431, 189, 16, paper) +
          dot(431, 189, 11, coral) +
          many(5, (i) => line(`M410 ${178 - 28 * i}h7`, rust, 2)) +
          label(431, 37, `${t}℃`, 21, rust),
        `从山脚爬升 ${h - 300} 米。按你的读数，营地气温比山脚低 ${24 - t}℃。`,
      ];
    },
  });

  task('climates', {
    title: '拨动南北半球的气候年轮',
    intro: '把观测站移到南半球，让它呈现夏季炎热干燥、冬季温和多雨的地中海气候。最冷月应当恰好最湿。',
    controls: [choices('所处半球', ['北半球', '南半球']), scale('最多雨的月', 1, 12, 1, 4, ' 月')],
    target: [1, 7],
    hint: '年轮沿顺时针方向读月份。红线越外，气温越高。蓝条越长，降水越多。南半球 1 月是夏季。',
    feedback: [
      '先把观测站移到南半球，看看气温峰值怎样变化。',
      '先找红线最靠近圆心的月份，再把最长的蓝条转到这一月。',
    ],
    why: '南半球的 1 月炎热少雨，7 月温和多雨。判断地中海气候要看雨季与高温期是否错开。',
    point: (x, y) =>
      x < 254 ? { 1: ((Math.round(Math.atan2(x - 128, 118 - y) / degree / 30) + 12) % 12) + 1 } : {},
    draw: (south, wet) => {
      const hot = south ? 1 : 7,
        cold = south ? 7 : 1;
      const annual = (i) => Math.cos((i + 1 - hot) * 30 * degree);
      const rain = (i) => Math.round(68 + 60 * Math.cos((i + 1 - wet) * 30 * degree));
      const temp = (i) => Math.round(18 + 10 * annual(i));
      const pos = (i, d) => [128 + d * Math.sin(i * 30 * degree), 118 - d * Math.cos(i * 30 * degree)];
      return [
        rect(0, 0, 480, 236, grad('chart')) +
          dot(128, 118, 86, paper) +
          many(12, (i) =>
            group(
              128,
              118,
              rect(-8, -17 - rain(i) * 0.49, 16, rain(i) * 0.49, i + 1 === wet ? lake : '#8cc7d1', 2),
              1,
              i * 30,
            ),
          ) +
          line(many(12, (i) => (i ? 'L' : 'M') + pos(i, 19 + temp(i) * 2).join(' ')) + 'Z', rust, 3) +
          many(12, (i) => {
            const [x, y] = pos(i, 101);
            return (
              dot(...pos(i, 19 + temp(i) * 2), 3, rust) +
              label(x, y + 6, i + 1, 19, i + 1 === wet ? lake : ink, false)
            );
          }) +
          label(128, 125, '月', 18, ink, false) +
          label(361, 40, '红线看冷暖', 19, rust, false) +
          label(361, 70, `${hot} 月最热 · 28℃`, 19, ink, false) +
          label(361, 99, `${cold} 月最冷 · 8℃`, 19, ink, false) +
          label(361, 148, '蓝条看降水', 19, lake, false) +
          label(361, 177, `${wet} 月最多雨`, 20, ink, false) +
          label(361, 206, '128 毫米', 19, ink, false),
        `最热月为 ${hot} 月，有 ${rain(hot - 1)} 毫米降水。最冷月为 ${cold} 月，有 ${rain(cold - 1)} 毫米降水。`,
      ];
    },
  });

  // 第六章 · 使用同一口径对照数据，尝试安排一次跨国合作。
  task('development', {
    title: '把教育差距画出来',
    intro:
      '去年甲、乙两地适龄儿童入学率分别为 95% 和 80%。今年甲地不变，乙地有 1 200 名适龄儿童。让乙地入学率比甲地低 5 个百分点。',
    controls: [
      scale('乙地适龄儿童', 1000, 1400, 100, 1000, ' 人'),
      scale('其中已入学', 720, 1200, 20, 800, ' 人'),
    ],
    target: [1200, 1080],
    hint: '先求今年乙地的目标入学率，再乘今年适龄儿童人数。比较地区差距时应统一年份和指标。',
    feedback: [
      '题目给出的是今年的适龄儿童总人数。先把分母调到 1 200 人。',
      '95% 减去 5 个百分点，目标是 90%。将 1 200 乘以 90% 试试。',
    ],
    why: '1 080 ÷ 1 200 ＝ 90%，入学率差距从 15 个百分点缩小到 5 个。教育只是一个方面，综合比较还要参考收入、医疗等指标。',
    draw: (total, students) => {
      const rate = (students * 100) / total,
        valid = students <= total,
        display = (v) => Number(v.toFixed(1));
      return [
        rect(0, 0, 480, 236, grad('chart')) +
          line('M48 42H429M48 107H429M48 172H429', '#b7c9bb', 1.5, 'none', '6 5') +
          label(47, 27, '100%', 16, ink, false) +
          label(24, 115, '50%', 16, ink, false) +
          label(27, 178, '0', 16, ink, false) +
          [
            [95, 80],
            [95, valid ? rate : 0],
          ]
            .map(([a, b], i) =>
              group(
                142 + 190 * i,
                0,
                rect(-59, 172 - a * 1.3, 54, a * 1.3, lake, 3) +
                  rect(6, 172 - b * 1.3, 54, b * 1.3, '#ce8950', 3) +
                  label(-32, 162 - a * 1.3, '95%', 18, ink, false) +
                  label(33, 162 - b * 1.3, valid || !i ? `${display(b)}%` : '?', 18, rust, false) +
                  label(-32, 195, '甲', 17, lake, false) +
                  label(33, 195, '乙', 17, rust, false) +
                  label(0, 220, i ? '今年' : '去年', 19, ink, false),
              ),
            )
            .join(''),
        valid
          ? `乙地今年入学率约 ${display(rate)}%，两地相差约 ${display(Math.abs(95 - rate))} 个百分点。`
          : '已入学人数超过适龄儿童人数，当前数据无效，请重新调整。',
      ];
    },
  });

  const routes = [
    [
      [5, 800],
      [3, 1200],
      [1, 2500],
    ],
    [
      [4, 600],
      [2, 1000],
      [1, 1700],
    ],
  ];
  const modes = ['海运', '铁路', '空运'];
  const bicycle = (x, y) =>
    group(
      x,
      y,
      [-26, 26].map((a) => dot(a, 0, 17, ink) + dot(a, 0, 14, paper)).join('') +
        line('M-26 0L-10 -22H16L-1 0H-26M-1 0L-13 -29M26 0L12 -31H22M-19 -29H-8', rust, 3.5) +
        dot(-1, 0, 4, ink),
    );
  task('cooperation', {
    title: '安排自行车的跨国运输',
    intro:
      '甲国车架和乙国轮胎同时出发，全部到达丙国后才能开始组装。组装用 2 天，请在 6 天内完工，总运费不超过 1 900 元。',
    controls: [choices('甲国车架', modes), choices('乙国轮胎', modes, 2)],
    target: [1, 0],
    hint: '两批货同时出发，只需等用时较长的一批。把运输时间控制在 4 天内，再逐项比较总运费。',
    feedback: [
      '车架海运用时 5 天，空运一项就要 2 500 元。试着兼顾时间和费用。',
      '车架按时抵达后，检查剩下的运费预算够轮胎走哪条路线。',
    ],
    why: '车架走铁路 3 天，轮胎走海运 4 天。等 4 天收齐零件，再组装 2 天，恰好 6 天完工。总运费为 1 800 元。',
    draw: (a, b) => {
      const legs = [routes[0][a], routes[1][b]];
      const days = Math.max(legs[0][0], legs[1][0]),
        cost = legs[0][1] + legs[1][1];
      return [
        rect(0, 0, 480, 236, grad('chart')) +
          area('M0 2H107L121 61L81 119L129 199L90 236H0Z', '#d0e0a8') +
          area('M380 0L412 62L355 130L400 222L389 236H480V0Z', grad('land')) +
          legs
            .map(([d, fee], i) =>
              group(
                0,
                79 + 89 * i,
                cottage(47, 8, 0.89) +
                  label(49, -34, i ? '乙 · 轮胎' : '甲 · 车架', 18) +
                  line(
                    `M81 0H273L335 ${i ? -44 : 44}`,
                    i ? lake : rust,
                    3,
                    'none',
                    [a, b][i] === 2 ? '5 6' : '',
                  ) +
                  arrow(319, i ? -32 : 32, i ? 54 : 126, 0.78, i ? lake : rust) +
                  label(184, -13, `${modes[[a, b][i]]} · ${d}天 · ${fee}元`, 18) +
                  many(
                    d,
                    (j) => dot(110 + j * 38, 0, 6, i ? lake : rust) + dot(110 + j * 38, 0, 2, paper),
                  ),
              ),
            )
            .join('') +
          spot(336, 123, false) +
          line('M345 123H409', ink, 3) +
          bicycle(417, 118) +
          label(405, 55, '丙 · 组装', 19) +
          label(410, 160, '再用 2 天', 19) +
          label(244, 219, `收齐零件 ${days} 天  ·  共用 ${days + 2} 天  ·  ${cost} 元`, 20),
        `车架 ${legs[0][0]} 天、${legs[0][1]} 元，轮胎 ${legs[1][0]} 天、${legs[1][1]} 元。共 ${days + 2} 天、${cost} 元。`,
      ];
    },
  });
})();
