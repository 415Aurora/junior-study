'use strict';
(() => {
  const tabs = (names, index = 0) =>
    `<div class="tabs">${names.map((name, i) => `<button data-tab="${i}" aria-pressed="${i === index}">${name}</button>`).join('')}</div>`;
  function setTabs(root, update) {
    root.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.onclick = () => {
        btn.parentNode
          .querySelectorAll('button')
          .forEach((b) => b.setAttribute('aria-pressed', b === btn));
        update(Number(btn.dataset.tab));
      };
    });
    update(0);
  }
  function scope(root) {
    root.innerHTML = `<h3>试一试 · 调整显微镜倍数</h3>
    <div class="widget-row"><div class="lens">
      <svg viewBox="0 0 168 168" role="img" aria-label="模拟显微镜中细胞的大小和数量变化">
        <defs><pattern id="cells" width="74" height="48" patternUnits="userSpaceOnUse">
          <rect width="74" height="48" fill="#edf7d3"/>
          <g fill="#d6eeb5" stroke="#75a462" stroke-width="1.3">
            <rect x="0" y="0" width="74" height="24" rx="6"/>
            <rect x="-37" y="24" width="74" height="24" rx="6"/>
            <rect x="37" y="24" width="74" height="24" rx="6"/>
          </g>
          <g fill="#7d679c"><ellipse cx="18" cy="10" rx="4" ry="3.5"/><ellipse cx="55" cy="35" rx="4" ry="3.5"/></g>
        </pattern></defs>
        <rect width="168" height="168" fill="url(#cells)"/>
      </svg></div>
      <div class="instrument">
        <div><label>目镜<select id="eye"><option>5</option><option selected>10</option><option>15</option></select>×</label>
        <label>物镜<select id="objective"><option>4</option><option selected>10</option><option>40</option></select>×</label></div>
        <output aria-live="polite"></output><p>保持照明不变，比较视野里能看到多少个细胞。</p>
      </div></div>`;
    const eye = root.querySelector('#eye'),
      obj = root.querySelector('#objective');
    function update() {
      const n = eye.value * obj.value;
      root.querySelector('output').textContent = eye.value + ' × ' + obj.value + ' = ' + n + ' 倍';
      root
        .querySelector('#cells')
        .setAttribute('patternTransform', 'translate(84 84) scale(' + n / 130 + ') translate(-18 -10)');
      root.querySelector('.lens svg').style.filter =
        'brightness(' + Math.min(1.06, 1.06 - n * 0.0006) + ')';
    }
    eye.onchange = obj.onchange = update;
    update();
  }
  function cell(root, plant) {
    const parts = [
      [
        '细胞膜',
        '调节物质进出，保护细胞内部。',
        plant ? 'M43 39V160H207V39Z' : 'M28 100a97 75 0 1 0 194 0a97 75 0 1 0-194 0',
        '#3b8db2',
      ],
      [
        '细胞核',
        '储存细胞中大部分遗传信息。',
        plant ? 'M54 95a19 19 0 1 0 38 0a19 19 0 1 0-38 0' : 'M65 95a32 32 0 1 0 64 0a32 32 0 1 0-64 0',
        '#9174cd',
      ],
      [
        '线粒体',
        '有氧呼吸的主要场所，为细胞提供能量。',
        plant
          ? 'M60 58q16-19 23-5t-22 14Z M144 148q16-19 23-5t-22 14Z'
          : 'M140 59q26-26 35-7t-32 20Z M96 148q26-26 35-7t-32 20Z M166 123q26-26 35-7t-32 20Z',
        '#e6904b',
      ],
    ];
    if (plant)
      parts.push(
        ['细胞壁', '位于细胞膜外，保护和支持细胞。', 'M34 30H216V169H34Z', '#599646'],
        [
          '液泡',
          '含有细胞液，溶有糖类和色素等物质。',
          'M99 68Q102 56 130 58L162 61Q181 65 179 99T159 128L115 132Q91 129 97 98Z',
          '#67beca',
        ],
        [
          '叶绿体',
          '利用光能合成有机物，绿色叶肉细胞中常见。',
          'M58 141a14 8 0 1 0 28 0a14 8 0 1 0-28 0 M181 69a9 16 0 1 0 18 0a9 16 0 1 0-18 0 M180 135a9 15 0 1 0 18 0a9 15 0 1 0-18 0',
          '#6bb345',
        ],
      );
    const draw = (i) =>
      `<path data-part="${i}" d="${parts[i][2]}" fill="${i === 0 ? '#eef7dc' : parts[i][3]}" stroke="${parts[i][3]}" stroke-width="${i === 3 ? 6 : 3}" stroke-linejoin="round"/>`;
    root.innerHTML = `<h3>认一认 · ${plant ? '叶肉' : '动物'}细胞示意图</h3>
    <div class="widget-row">
      <svg viewBox="0 0 250 200" role="img" aria-label="${plant ? '植物' : '动物'}细胞的主要结构">
        ${plant ? draw(3) : ''}${draw(0)}${plant ? draw(4) + draw(5) : ''}${draw(1)}${draw(2)}
        <circle cx="${plant ? 70 : 90}" cy="94" r="${plant ? 7 : 11}" fill="#674996" pointer-events="none"/>
      </svg>
      <div class="instrument">${tabs(parts.map((p) => p[0]))}<p aria-live="polite"></p></div>
    </div>`;
    const buttons = root.querySelectorAll('button');
    root
      .querySelectorAll('[data-part]')
      .forEach((shape) => (shape.onclick = () => buttons[Number(shape.dataset.part)].click()));
    setTabs(root, (i) => {
      root
        .querySelectorAll('[data-part]')
        .forEach((shape) => shape.classList.toggle('lit', Number(shape.dataset.part) === i));
      root.querySelector('p').textContent = parts[i][0] + ' · ' + parts[i][1];
    });
  }
  function divide(root) {
    root.innerHTML = `<h3>算一算 · 每个细胞每轮分裂一次</h3>
    <div class="widget-row"><div class="dots" aria-hidden="true"></div>
      <div class="instrument"><label>分裂轮数 <input aria-label="分裂轮数" type="range" min="0" max="5" value="2"></label><output></output><p>从一个细胞开始，每轮数量翻一倍。</p></div>
    </div>`;
    const range = root.querySelector('input');
    range.oninput = () => {
      const n = 2 ** Number(range.value);
      root.querySelector('.dots').innerHTML = '<i></i>'.repeat(n);
      root.querySelector('output').textContent = range.value + ' 轮后，共 ' + n + ' 个细胞';
    };
    range.oninput();
  }
  function taxonomy(root) {
    const ranks = ['界', '门', '纲', '目', '科', '属', '种'];
    const common = ['动物界', '脊索动物门', '哺乳纲', '食肉目'];
    const rows = [
      common.concat('猫科', '豹属', '虎'),
      common.concat('猫科', '豹属', '豹'),
      common.concat('犬科', '犬属', '狼'),
    ];
    root.innerHTML = `<h3>比一比 · 寻找共同的分类单位</h3>${tabs(['虎和豹', '虎和狼'])}<div class="taxonomy"></div><p aria-live="polite"></p>`;
    setTabs(root, (i) => {
      root.querySelector('.taxonomy').innerHTML = ranks
        .map(
          (r, j) =>
            `<div class="${rows[0][j] === rows[i + 1][j] ? 'same' : ''}"><b>${r}</b><span>${rows[0][j]}</span><span>${rows[i + 1][j]}</span></div>`,
        )
        .join('');
      root.querySelector('p').textContent = i
        ? '虎和狼共同所属的最小分类单位是食肉目。'
        : '虎和豹同属豹属，亲缘关系更近。';
    });
  }
  window.renderWidget = (root, id) => {
    const widgets = {
      scope,
      animal: (r) => cell(r, false),
      plant: (r) => cell(r, true),
      divide,
      taxonomy,
    };
    if (widgets[id]) widgets[id](root);
  };
})();
