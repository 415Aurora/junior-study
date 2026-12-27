'use strict';
// 原创示意图。用短引线或字母标出待判断的结构，不按真实比例绘制。
(() => {
  const circle = (x, y, r, fill = '#d7eee4', stroke = '#43826b') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`;
  const line = (path, color = '#3d635a', w = 2) =>
    `<path d="${path}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const text = (x, y, t, size = 15) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="#1c5244" font-weight="600">${t}</text>`;
  const pin = (path, x, y, t) => line(path, '#31463f', 1.6) + text(x, y, t, 21);
  const arrow = (x, y, w) => line(`M${x} ${y}h${w}l-6 -4m6 4-6 4`);
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const nucleus = (x, y, r) =>
    circle(x, y, r, '#ad90dd', '#8060ae') + circle(x - 2, y - 2, r * 0.31, '#714d9e', '#714d9e');
  const cell = (x, y, r) => circle(x, y, r, '#c1e7ea', '#458899') + nucleus(x, y, r / 3);
  const bars = (label, values) =>
    text(180, 24, label) +
    line('M54 40V145H322') +
    values
      .map(
        (n, i) =>
          `<rect x="${82 + i * 89}" y="${145 - n * 10}" width="42" height="${n * 10}" fill="#4caa84" rx="4"/>` +
          text(103 + i * 89, 139 - n * 10, n) +
          text(103 + i * 89, 167, '甲乙丙'[i]),
      )
      .join('');
  const diagrams = {
    scope:
      circle(90, 79, 66, '#fff7d6') +
      circle(270, 79, 66, '#fff7d6') +
      cell(122, 51, 12) +
      cell(270, 79, 12) +
      arrow(161, 79, 38) +
      text(90, 166, '甲') +
      text(270, 166, '乙'),
    'animal-cell':
      `<ellipse cx="180" cy="90" rx="104" ry="72" fill="#c7ebf2" stroke="#318fa4" stroke-width="4"/>
      <path d="M120 100q28-18 30 3t-30 7Z M193 45q28-18 30 3t-30 7Z" fill="#ee9f54"/>` +
      nucleus(207, 103, 32) +
      pin('M90 54H43V37', 43, 29, '①') +
      pin('M220 103H309V85', 309, 77, '②'),
    'plant-cell':
      `<rect x="70" y="12" width="220" height="156" rx="14" stroke="#63915e" stroke-width="7" fill="#e0efb5"/>
      <rect x="117" y="47" width="125" height="92" rx="29" fill="#86d3de" stroke="#449aa5" stroke-width="2"/>
      <g fill="#6aa34d"><ellipse cx="182" cy="31" rx="15" ry="8"/><ellipse cx="265" cy="57" rx="10" ry="17"/><ellipse cx="98" cy="126" rx="9" ry="14"/></g>` +
      nucleus(96, 67, 15) +
      pin('M169 89H41', 26, 96, '①') +
      pin('M265 57H316', 332, 64, '②'),
    division:
      cell(34, 84, 24) +
      arrow(66, 84, 49) +
      text(90, 70, '甲') +
      cell(150, 52, 20) +
      cell(150, 114, 20) +
      arrow(182, 84, 50) +
      text(207, 70, '乙') +
      line('M244 53Q280 26 335 53Q294 70 244 53Z', '#469ca7', 4) +
      nucleus(284, 51, 7) +
      line(
        'M290 107l-20-19-20-2m39 22 28-12 11-14m-37 27-21 27-22-1m24 0-3 16m24-39 43 24',
        '#498797',
        4,
      ) +
      cell(290, 110, 14),
    single:
      repeat(32, (i) => {
        const a = (i * Math.PI) / 16;
        return line(
          `M${168 + 104 * Math.cos(a)} ${92 + 50 * Math.sin(a)}l${12 * Math.cos(a)} ${12 * Math.sin(a)}`,
          '#43848c',
          1.6,
        );
      }) +
      '<ellipse cx="168" cy="92" rx="104" ry="50" fill="#d4eee2" stroke="#458976" stroke-width="2"/>' +
      nucleus(127, 87, 20) +
      circle(211, 100, 20, '#faf6d2') +
      circle(206, 94, 4) +
      circle(219, 100, 4) +
      circle(205, 108, 3) +
      pin('M266 62L302 29H317', 332, 36, '①') +
      pin('M221 107L274 149H304', 321, 156, '②'),
    multi: ['细胞', '①', '②', '植物体']
      .map(
        (s, i) =>
          `<rect x="${6 + i * 91}" y="63" width="72" height="53" rx="10" fill="#dcf1df" stroke="#86b89a"/>` +
          text(42 + i * 91, 96, s, 17) +
          (i < 3 ? arrow(80 + i * 91, 89, 15) : ''),
      )
      .join(''),
    fern:
      line('M63 151L292 19', '#4b8751', 5) +
      repeat(7, (i) => {
        const x = i * 24 + 99,
          y = 130 - i * 13.8;
        return [-1, 1]
          .map(
            (dir) =>
              `<g transform="translate(${x},${y}) rotate(-30) scale(1,${dir * 0.78})"><path d="M0 0Q-9 -29 15 -48Q23 -20 0 0" fill="#8fc26c" stroke="#488a53"/>` +
              [13, 23, 33].map((d) => circle(d / 4, -d, 2.8, '#ad6628', '#945322')).join('') +
              '</g>',
          )
          .join('');
      }) +
      text(260, 160, '叶片背面'),
    seed:
      '<path d="M165 164Q130 145 111 64Q102 8 194 13Q273 14 242 87L193 164Z" fill="#ffe2a4" stroke="#b6863d" stroke-width="4"/><path d="M147 63Q196 77 181 153Q140 145 137 92Z" fill="#a2bc57" stroke="#789238" stroke-width="2"/>' +
      line('M163 137L155 92L170 106M155 92L150 114', '#44713d', 3) +
      pin('M206 56H286', 302, 63, '①') +
      pin('M147 114H73', 58, 121, '②'),
    invertebrate:
      repeat(18, (i) => circle(28 + i * 7, 81 + Math.sin(i * 0.32) * 16, 8, '#f3b798', '#b86e57')) +
      repeat(3, (i) =>
        [-1, 1]
          .map((d) => line(`M260 72l${(i - 1) * 34} ${d * 24}l${(i - 1) * 17} ${d * 16}`, '#60774c', 3))
          .join(''),
      ) +
      line('M233 68L205 44M233 78L205 98', '#54754d') +
      circle(232, 72, 13, '#a1b757') +
      circle(260, 72, 16, '#748c3c') +
      '<ellipse cx="297" cy="72" rx="24" ry="17" fill="#7ca04b"/>' +
      text(88, 151, '甲') +
      text(268, 151, '乙'),
    vertebrate:
      line(
        'M184 10V49L136 81M184 49L232 81M135 78L97 38M232 78L270 38M135 88L104 136M232 88L262 136',
        '#659a94',
        8,
      ) +
      [
        [93, 34],
        [273, 34],
        [99, 138],
        [266, 138],
      ]
        .map(([x, y]) => circle(x, y, 24, '#c3e7ec', '#599ea8'))
        .join('') +
      [135, 232]
        .map(
          (x) =>
            `<ellipse cx="${x}" cy="84" rx="29" ry="38" fill="#efaaa1" stroke="#bf716c" stroke-width="2"/>`,
        )
        .join('') +
      pin('M135 83H52', 33, 90, '甲') +
      pin('M268 139H314', 331, 146, '乙') +
      text(213, 19, '气管'),
    microbes:
      '<rect x="23" y="36" width="76" height="88" rx="37" fill="#d7eadb" stroke="#448053" stroke-width="3"/>' +
      line('M44 62C66 106 87 48 57 56S46 103 65 105S90 81 72 73S43 84 42 98', '#4578bb', 3) +
      cell(179, 76, 44) +
      circle(304, 86, 36, '#ffe2ba', '#ba8246') +
      line('M282 75q9 32 19 5t17 14', '#9960ac', 3) +
      line('M304 50V33') +
      text(304, 23, '蛋白质外壳', 13) +
      text(60, 155, '甲') +
      text(179, 155, '乙') +
      text(304, 155, '丙'),
    'microbes-life': bars('落叶分解量（克）', [5, 9, 3]),
    taxonomy:
      text(180, 23, 'A 科') +
      line('M180 30V45H100V60M180 45H270V60M100 92V113H48V133M100 113H153V133M270 92V133') +
      text(100, 82, 'B 属') +
      text(270, 82, 'C 属') +
      text(48, 154, '甲') +
      text(153, 154, '乙') +
      text(270, 154, '丙'),
    diversity: bars('记录到的植物物种数（种）', [7, 9, 5]),
    conservation:
      '<rect x="8" y="6" width="344" height="168" rx="14" fill="#d8edcd"/><path d="M145 6H215V174H145Z" fill="#829597"/><path d="M180 6V174" stroke="white" stroke-width="2" stroke-dasharray="10 5"/><path d="M111 62Q180 86 249 62V118Q180 94 111 118Z" fill="#92c766" stroke="#488549" stroke-width="3"/>' +
      text(60, 98, '林地') +
      text(300, 98, '林地') +
      text(180, 95, '乙') +
      text(114, 37, '甲') +
      line('M127 32H160'),
  };
  window.studyFigure = (id) =>
    `<svg class="study-figure" role="img" aria-label="读图题配图" viewBox="0 0 360 180">${diagrams[id]}</svg>`;
  window.studyFigure.ids = Object.keys(diagrams);
})();
