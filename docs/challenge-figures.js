'use strict';
// Small, original figures for use at 320 px and up. Alt descriptions locate the
// visual evidence but leave identification of the structures to the reader.
(() => {
  const figures = {};
  const text = (x, y, s, size = 15, color = '#194e43') =>
    `<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-size="${size}" font-weight="600">${s}</text>`;
  const circle = (x, y, r, fill = '#d9efe5', stroke = '#48816a', w = 2) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const path = (d, fill = 'none', stroke = '#43695d', width = 2) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${width}"/>`;
  const oval = (x, y, rx, ry, fill = '#d9efe5', stroke = '#48816a', w = 2) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const label = (x, y, letter, d) =>
    path(d, 'none', '#28463a', 1.8) +
    circle(x, y, 14, '#fff', '#accbbc', 1.2) +
    text(x, y + 5, letter, 16);
  const box = (x, y, w, h, fill = '#ebf5f2', stroke = '#84b9a1', r = 8) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  const arrow = (x, y, w) => path(`M${x} ${y}h${w}l-6 -4m6 4-6 4`);
  function add(id, alt, body, h = 200) {
    figures[id] =
      `<svg class="study-figure challenge-figure" role="img" aria-label="${alt}" viewBox="0 0 360 ${h}"><title>${alt}</title>${body}</svg>`;
  }
  const nucleus = (x, y, r) =>
    circle(x, y, r, '#af94d6', '#714b9f', 1.7) + circle(x + 2, y - 1, r * 0.31, '#63498d', 'none');
  add(
    'scope',
    '圆形视野的中心有十字线。三角形位于竖线左边、横线下方。',
    circle(180, 100, 91, '#fffdf2', '#769589', 4) +
      circle(180, 100, 86, 'none', '#aec2b8', 1) +
      '<path d="M94 100H266M180 14V186" stroke="#90aea2" stroke-width="1.4" stroke-dasharray="4 5"/>' +
      path('M172 100H188 M180 92V108', 'none', '#315846', 2.5) +
      path('M134 121L121 145L147 145Z', '#1a3430', '#142f2a', 1.6) +
      text(44, 104, '左') +
      text(315, 104, '右') +
      text(181, 37, '上') +
      text(181, 176, '下'),
  );
  add(
    'animal-cell',
    '甲轮廓不规则，内部有深紫色块。乙是边缘深黑、中央透亮的圆环。',
    path(
      'M45 62 Q70 28 105 39 Q149 44 151 77 Q173 98 142 123 Q140 155 103 151 Q76 166 54 140 Q25 132 28 97 Q22 77 45 62Z',
      '#e5dbf3',
      '#987eba',
      2.2,
    ) +
      repeat(18, (i) => circle(50 + ((i * 23) % 80), 68 + ((i * 31) % 61), 1.4, '#b8a4ce', 'none')) +
      nucleus(94, 93, 17) +
      circle(267, 95, 57, '#fcfef9', '#293b41', 8) +
      circle(267, 95, 50, 'none', '#adbdc3', 2) +
      text(93, 183, '甲', 18) +
      text(267, 183, '乙', 18),
  );
  const guard =
    path(
      'M176 40C157 19 120 35 107 66Q89 102 111 138C127 165 161 178 175 157C184 142 145 135 145 99C145 65 186 57 176 40Z',
      '#b9df99',
      '#448158',
      2.4,
    ) +
    [
      [131, 59],
      [119, 80],
      [126, 105],
      [128, 131],
      [148, 143],
      [156, 47],
      [160, 154],
    ]
      .map(([x, y]) => oval(x, y, 5, 3.8, '#539751', '#3e8245', 1.4))
      .join('') +
    nucleus(117, 98, 7);
  add(
    'plant-cell',
    '一对绿色肾形结构左右相对。甲引线落在两者中间空隙，乙引线落在右侧肾形结构内部。',
    box(14, 12, 332, 176, '#edf6dd', '#accc9f', 14) +
      path(
        'M14 81 Q60 89 88 70 L112 76 M63 12 Q52 45 88 70 M116 145 Q68 126 54 158 L14 153 M54 158 L62 188 M154 12 L168 49 M211 12 Q199 34 205 59 M190 188 L188 151 M258 62 Q309 86 346 53 M294 69 Q288 34 307 12 M250 133 Q280 129 302 154 L345 150 M302 154 L299 188',
        'none',
        '#aecda1',
      ) +
      oval(180, 99, 34, 56, '#fffef7', '#d7e8cf', 1) +
      guard +
      `<g transform="translate(360 0) scale(-1 1)">${guard}</g>` +
      label(180, 24, '甲', 'M180 38V96') +
      circle(180, 97, 2.5, '#28463a', 'none') +
      label(311, 72, '乙', 'M297 72L225 92'),
  );
  add(
    'division',
    '甲的轮廓从两侧向中央收窄，两侧各有一个深色圆形结构。乙有外框，中间出现一段竖直的分隔。',
    path(
      'M92 74C68 21 14 53 15 96C16 147 66 168 92 117C120 165 169 142 169 94C169 51 116 25 92 74Z',
      '#d8edf2',
      '#477d93',
      2.5,
    ) +
      nucleus(54, 96, 13) +
      nucleus(132, 96, 13) +
      box(200, 41, 143, 111, '#d5e7a8', '#69904f', 8) +
      box(205, 46, 133, 101, '#edf5d8', '#9ebd81', 5) +
      nucleus(235, 96, 13) +
      nucleus(307, 96, 13) +
      path('M271 56V136', 'none', '#669751', 5) +
      path('M269 57V135', 'none', '#acc88f', 1.2) +
      text(92, 181, '甲', 18) +
      text(272, 181, '乙', 18),
  );
  add(
    'single',
    '横放的草履虫轮廓。甲指含几粒食物的圆泡，乙指有放射状小管汇入的圆泡。',
    repeat(62, (i) => {
      const t = (i * Math.PI) / 31;
      if (t > 1.6 && t < 2) return '';
      return path(
        `M${179 + 149 * Math.cos(t)} ${100 + 76 * Math.sin(t)}l${-24 * Math.cos(t) + 4 * Math.sin(t)} ${-24 * Math.sin(t)}`,
        'none',
        '#71b8ac',
        1.5,
      );
    }) +
      path(
        'M42 83C60 30 170 18 264 51C352 81 320 158 229 168Q181 172 157 142 Q140 118 125 144C93 173 16 144 42 83Z',
        '#d9f3e9',
        '#539480',
        2.5,
      ) +
      path(
        'M116 151Q144 93 166 124L192 153Q161 112 150 114Q134 112 116 151Z',
        '#acdbcd',
        '#5f9888',
        1.6,
      ) +
      oval(186, 92, 25, 14, '#b29bd9', '#8255ac') +
      nucleus(211, 106, 6) +
      circle(108, 88, 20, '#e9f6c9', '#8ea64f') +
      [
        [102, 80],
        [98, 92],
        [116, 86],
        [110, 97],
      ]
        .map(([x, y]) => circle(x, y, 3.6, '#709341', 'none'))
        .join('') +
      repeat(9, (i) =>
        path(
          `M255 107l${25 * Math.cos((i * 2 * Math.PI) / 9)} ${25 * Math.sin((i * 2 * Math.PI) / 9)}`,
          'none',
          '#569cbc',
          3,
        ),
      ) +
      circle(255, 107, 12, '#f5faff', '#569cbc') +
      label(64, 32, '甲', 'M73 43L99 75') +
      label(294, 35, '乙', 'M288 47L259 102'),
  );
  add(
    'multi',
    '番茄果实的切面，甲的引线指最外层薄皮，乙的括线包括整个番茄。',
    path(
      'M171 37C102 5 60 61 75 114C86 158 123 164 171 159C232 172 270 141 271 87C275 39 219 12 171 37Z',
      '#f08f64',
      '#bd4832',
      5,
    ) +
      oval(130, 97, 38, 44, '#ffd390', '#cf6340', 4) +
      oval(211, 97, 38, 44, '#ffd390', '#cf6340', 4) +
      path('M170 48 Q155 92 115 104M170 48Q190 92 226 104M171 45V150', 'none', '#ef996c', 13) +
      [
        [112, 83],
        [117, 121],
        [139, 68],
        [140, 127],
        [203, 67],
        [230, 85],
        [225, 126],
        [203, 122],
      ]
        .map(([x, y]) => oval(x, y, 7, 4, '#f8eeac', '#b2944d', 1.3))
        .join('') +
      path(
        'M170 39Q141 39 135 22L159 28L176 9L178 26L205 19L197 33L218 39L178 44Z',
        '#579353',
        '#356839',
        2,
      ) +
      label(34, 36, '甲', 'M48 36L86 46') +
      path('M283 20h7v144h-7M290 91h18') +
      label(319, 91, '乙', 'M309 91H292'),
  );
  add(
    'fern',
    '一段水平丝状结构，两端封闭，中间三道横壁。每一段内有连续的绿色曲带。',
    box(20, 57, 320, 87, '#eff9ec', '#588151', 9) +
      repeat(
        4,
        (i) =>
          `<g transform="translate(${20 + 80 * i} 59)">${
            path('M5 16C23 -7 24 90 43 67S58 -4 75 18', 'none', '#31824e', 10) +
            path('M5 16C23 -7 24 90 43 67S58 -4 75 18', 'none', '#82be69', 5) +
            nucleus(41, 42, 7) +
            circle(16, 22, 2.5, '#317349', 'none') +
            circle(37, 69, 2.5, '#317349', 'none') +
            circle(63, 20, 2.5, '#317349', 'none')
          }</g>`,
      ) +
      repeat(3, (i) => path(`M${100 + 80 * i} 58V143`, 'none', '#4c7f51', 3)) +
      text(100, 29, '横壁', 15) +
      path('M100 35V56') +
      text(232, 177, '绿色曲带', 15) +
      path('M232 160L223 126'),
  );
  add(
    'seed',
    '玉米籽粒纵切图。甲指向籽粒上部的大块浅黄色区域，乙指向偏在右下方的小型绿色结构整体。',
    path(
      'M130 29 Q152 16 197 22Q260 22 251 65Q245 125 200 174Q166 191 142 160 Q115 121 107 69Q101 43 130 29Z',
      '#e8ac42',
      '#a57925',
      2.7,
    ) +
      path(
        'M130 36Q151 24 198 29Q250 28 244 66Q219 85 205 121Q185 151 171 168Q143 160 125 108Q102 54 130 36Z',
        '#fce9ae',
        '#e5c77f',
        1.8,
      ) +
      path('M235 83Q219 141 194 168Q151 175 175 122Q194 80 235 83Z', '#d1e6a3', '#608452', 2) +
      path(
        'M190 158Q198 145 195 113Q185 89 207 103Q221 118 202 123L202 145L198 158Z',
        '#70a86a',
        '#437648',
        1.7,
      ) +
      label(62, 62, '甲', 'M76 62L165 68') +
      path('M243 81H251V171H243') +
      label(302, 126, '乙', 'M288 126H251'),
  );
  add(
    'invertebrate',
    '蚯蚓横放，甲在左端、乙在右端。一段颜色更深、较粗的带状结构位于左侧约四分之一处。',
    path(
      'M36 107C32 78 78 80 128 80H289Q313 81 326 98Q323 120 293 120L110 125Q39 129 36 107Z',
      '#dba58d',
      '#8c5e4e',
      2,
    ) +
      repeat(28, (i) =>
        path(
          `M${49 + i * 9.4} ${i < 3 ? 86 : 81}q-6 19 1 ${i < 2 ? 35 : 43 - i / 6}`,
          'none',
          '#ab6f60',
          1.5,
        ),
      ) +
      path('M96 78Q108 71 124 76Q117 102 126 128Q110 135 96 128Q88 101 96 78Z', '#ac5239', '#7c4030', 2) +
      path('M104 82Q100 100 105 125M114 81Q111 100 116 124', 'none', '#cc8360', 2) +
      path('M60 90Q74 88 88 89M134 91H281', 'none', '#efc2aa', 5) +
      label(26, 49, '甲', 'M28 63L38 99') +
      label(330, 49, '乙', 'M331 63L325 97'),
  );
  add(
    'vertebrate',
    '草食性哺乳动物下颌示意图。甲指最前方扁平锋利的牙，乙指后方排列紧密、咀嚼面宽的牙。',
    path(
      'M47 116Q93 118 130 122Q198 118 279 102L298 57Q306 42 320 47Q335 54 321 85L310 132Q298 174 218 172L121 161Q55 155 47 116Z',
      '#e5cdac',
      '#926f47',
      2.3,
    ) +
      path('M69 126Q42 114 28 76L46 66Q59 101 99 126Q93 143 69 126Z', '#fff9e7', '#997844', 2) +
      repeat(
        5,
        (i) =>
          `<g transform="translate(${156 + i * 26} ${86 - i * 1.6})">${path('M0 27V3L6 -2L13 3L18 -2L24 2V27Q15 47 12 31Q3 46 0 27Z', '#fff9e7', '#997844', 1.8)}${path('M7 6L15 9L20 5', 'none', '#c3a479', 1.5)}</g>`,
      ) +
      label(61, 30, '甲', 'M56 44L40 75') +
      label(219, 31, '乙', 'M219 45L219 93') +
      text(105, 185, '前方 ←', 13),
  );
  add(
    'microbes',
    '甲和乙均长两格且外形长度相同。甲图一格标 2 微米，乙图一格标 200 纳米。',
    repeat(
      2,
      (i) => `<g transform="translate(${i * 176} 0)">${text(92, 28, i ? '乙' : '甲', 18)}
    ${box(31, 50, 122, 34, i ? '#dad1f0' : '#a2d8bc', i ? '#8868ae' : '#428065', 17)}
    ${path('M31 96V104H153V96 M92 96V105 M31 119V128H92V119', 'none', '#36594d', 1.8)}
    ${text(61, 151, i ? '200 纳米' : '2 微米', 15)}</g>`,
    ) + text(180, 181, '下方短线为各图的比例尺', 13),
  );
  add(
    'microbes-life',
    '物质去向图。落叶指向细菌和真菌甲，再指向二氧化碳、水和无机盐等。这些物质被绿色植物乙利用。',
    box(8, 30, 104, 53, '#fff3d9', '#d6b16c') +
      text(60, 62, '落叶') +
      arrow(116, 56, 39) +
      box(161, 20, 187, 76) +
      text(255, 48, '甲', 17) +
      text(255, 75, '许多细菌和真菌') +
      path('M255 96v26l-5 -6m5 6l5 -6') +
      box(161, 128, 187, 58, '#e7f1f8', '#88aec3') +
      text(255, 151, '二氧化碳、水、') +
      text(255, 173, '无机盐等') +
      path('M155 157H116l6 -5m-6 5l6 5') +
      box(8, 119, 104, 69, '#e5f4db', '#8ebd83') +
      text(60, 144, '乙', 17) +
      text(60, 172, '绿色植物'),
  );
  add(
    'taxonomy',
    '从左侧 A 点分到丁和 B，B 点分到丙和 C，C 点连接甲和乙。',
    path(
      'M20 138H54V61H138V31H300M138 61V91H220V67H300M220 91V115H300M54 138V166H300',
      'none',
      '#46876e',
      3,
    ) +
      [
        [54, 138, 'A'],
        [138, 61, 'B'],
        [220, 91, 'C'],
      ]
        .map(([x, y, s]) => circle(x, y, 13, '#ffeece', '#e9b56f') + text(x, y + 5, s, 14))
        .join('') +
      [
        [31, '丙'],
        [67, '甲'],
        [115, '乙'],
        [166, '丁'],
      ]
        .map(([y, s]) => circle(300, y, 5, '#388568') + text(326, y + 5, s, 17))
        .join(''),
  );
  add(
    'diversity',
    '甲是一块宽 128 高 112 的连续林地。乙有两块各宽 64 高 112 的林地，被中间一条灰色道路分开。',
    box(7, 6, 168, 188, '#f6f2e9', '#dcd7c9', 12) +
      box(185, 6, 168, 188, '#f6f2e9', '#dcd7c9', 12) +
      box(28, 44, 128, 112, '#b6dd9e', '#618e55', 0) +
      box(197, 44, 64, 112, '#b6dd9e', '#618e55', 0) +
      box(277, 44, 64, 112, '#b6dd9e', '#618e55', 0) +
      box(261, 34, 16, 133, '#8a999d', '#7c8f98', 0) +
      '<path d="M269 36V164" stroke="#fff" stroke-width="1.8" stroke-dasharray="7 5"/>' +
      text(92, 105, '林地') +
      text(229, 105, '林地') +
      text(309, 105, '林地') +
      text(269, 24, '道路', 12) +
      text(92, 181, '甲') +
      text(269, 181, '乙'),
  );
  const woodland = (x, y, name) =>
    box(x, y, 82, 56, '#a5d58b', '#679257', 13) + text(x + 41, y + 34, name);
  add(
    'conservation',
    '修复前，甲、乙两块绿色林地之间有一段空地。修复后，原来的空地有一条植被带接通两侧。',
    box(5, 6, 350, 86, '#f4f1e9', '#ece5d7', 12) +
      box(5, 106, 350, 86, '#f4f1e9', '#ece5d7', 12) +
      text(45, 54, '修复前') +
      text(45, 154, '修复后') +
      text(212, 55, '空地', 14, '#84715c') +
      woodland(83, 21, '甲') +
      woodland(259, 21, '乙') +
      woodland(83, 121, '甲') +
      woodland(259, 121, '乙') +
      path('M149 129Q211 147 275 129V168Q211 153 149 168Z', '#83b16a', '#608e54', 1.6) +
      text(213, 187, '恢复植被', 13) +
      path('M211 172V152', 'none', '#40534a', 1.5),
  );
  window.challengeFigure = (id) => figures[id];
  window.challengeFigure.ids = Object.keys(figures);
})();
