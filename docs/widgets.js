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
  window.renderWidget = (root, id, part) => {
    const widgets = {
      scope,
      animal: (r) => window.cellAtlas(r, false, part),
      plant: (r) => window.cellAtlas(r, true, part),
      divide,
      taxonomy,
    };
    if (widgets[id]) widgets[id](root);
  };
})();
