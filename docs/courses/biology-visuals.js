'use strict';
// Original diagrams. Coordinates are in a 340-unit viewBox so labels fit narrow screens.
// These are explanations, separate from the question figures and the graded task bank.
(() => {
  const lessons = window.courses.find((c) => c.id === 'bio7a').chapters.flatMap((c) => c.lessons);
  const ink = '#224638',
    green = '#197554',
    pale = '#e3f3da',
    mint = '#d7f0e5',
    blue = '#186588',
    sky = '#d6eff6',
    rust = '#a4492a',
    peach = '#ffead7',
    grape = '#70438c',
    lilac = '#dfcbed',
    sand = '#fdf4d8',
    line = '#739387';
  const repeat = (n, cb) => Array.from({ length: n }, (_, i) => cb(i)).join('');
  const xy = (x, y, content, turn = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${turn})">${content}</g>`;
  const t = (x, y, s, c = ink, size = 16, weight = 600) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="${weight}" fill="${c}">${s}</text>`;
  const path = (d, c = ink, w = 2, f = 'none', dashes = '') =>
    `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" ${dashes ? 'stroke-dasharray="' + dashes + '"' : ''}/>`;
  const oval = (x, y, rx, ry, fill, c = 'none', w = 1.8) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
  const dot = (x, y, r, fill, c = 'none', w = 1.8) => oval(x, y, r, r, fill, c, w);
  const rect = (x, y, width, height, f, r = 7, c = 'none', w = 1.5) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
  const arrow = (x1, y1, x2, y2, c = green, width = 2.2) => {
    const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    const len = Math.hypot(x2 - x1, y2 - y1);
    return xy(
      x1,
      y1,
      path('M0 0H' + (len - 2), c, width) + xy(len, 0, path('M-7 -4L0 0L-7 4Z', c, 1.2, c)),
      a,
    );
  };
  function add(id, h, alt, caption, svg) {
    const w = lessons.find((l) => l.id === id).walkthrough;
    w.visual = {
      alt,
      caption,
      svg: `<svg role="img" aria-label="${alt}" viewBox="0 0 340 ${h}" stroke-linejoin="round" stroke-linecap="round">${svg}</svg>`,
    };
  }
  // Compare the areas on the slide at the same scale, not the image in the eyepiece.
  add(
    'scope',
    202,
    '同一比例下，两个视野在玻片上覆盖的圆直径之比为四比一，面积之比为十六比一。',
    '比较的是玻片上被看见的范围。直径算一次缩小，面积在两个方向上都要缩小。',
    t(85, 20, '10× 物镜', green) +
      t(255, 20, '40× 物镜', rust) +
      dot(85, 95, 64, pale, green, 2) +
      dot(255, 95, 16, peach, rust, 2) +
      path('M21 95H149 M21 90V100 M149 90V100', green, 2.2) +
      repeat(3, (i) => path('M' + (53 + 32 * i) + ' 91v8', green, 1.4)) +
      path('M239 95H271 M239 90V100 M271 90V100', rust, 2.2) +
      t(85, 79, '直径排 24 个', green, 15) +
      t(255, 66, '直径排 6 个', rust, 15) +
      arrow(163, 95, 207, 95, line) +
      t(255, 141, '面积 × 1/16', rust, 16) +
      t(85, 187, '整圈约 448 个', green) +
      t(255, 187, '整圈约 28 个', rust),
  );
  const nucleus = (x, y, k = 1) =>
    oval(x, y, 9 * k, 7 * k, '#a07bb8', grape, 1.4) + dot(x + 2 * k, y, k * 2.7, grape);
  const cheek = (x, y, a = 0) =>
    xy(
      x,
      y,
      path(
        'M-38 -9Q-28 -36 -6 -30Q18 -39 35 -13Q48 8 22 24Q-8 41 -32 18Q-45 9 -38 -9Z',
        blue,
        1.6,
        '#dff0f4',
      ) + nucleus(-5, 2, 1.25),
      a,
    );
  add(
    'animal-cell',
    184,
    '左边气泡近圆形，边宽而黑，中心透亮。右边上皮细胞轮廓不规则，内部有深色细胞核。',
    '两者都会随装片移动。对照边缘的粗细、轮廓和内部结构，再作判断。',
    rect(6, 5, 158, 173, '#f1f4f4', 13) +
      rect(176, 5, 158, 173, '#edf7fa', 13) +
      t(85, 30, '气泡') +
      t(255, 30, '口腔上皮细胞') +
      dot(85, 89, 41, 'white', '#334444', 6) +
      dot(85, 89, 36, 'white', '#8c9d99', 2) +
      path('M56 85Q60 60 85 59', '#edf1ef', 6) +
      cheek(252, 88, -18) +
      path('M52 115L35 132H20', ink, 1.3) +
      path('M254 95L287 130H317', grape, 1.3) +
      t(85, 161, '粗黑圆边', ink, 15) +
      t(255, 161, '深色细胞核', grape, 15),
  );
  function onion(x, y) {
    return (
      rect(x, y, 68, 43, '#edf3d2', 6, '#5a8444', 2.8) +
      rect(x + 4, y + 4, 60, 35, 'none', 4, green, 1) +
      rect(x + 17, y + 7, 43, 29, sky, 9, '#589ab3', 1.1) +
      nucleus(x + 11, y + 21, 0.58)
    );
  }
  add(
    'plant-cell',
    191,
    '左图洋葱内表皮细胞成排排列，有细胞壁和蓝色表示的大液泡。右图口腔上皮细胞外形不规则。两图都没有叶绿体。',
    '两组都看不到叶绿体。左边有细胞壁和大液泡，右边的细胞没有这两种结构。',
    t(83, 21, '甲 · 洋葱内表皮', green, 15) +
      t(255, 21, '乙 · 口腔上皮', blue, 15) +
      onion(14, 45) +
      onion(82, 45) +
      onion(14, 88) +
      onion(82, 88) +
      cheek(220, 79, 15) +
      cheek(292, 108, -13) +
      path('M14 110H7V148H29', green, 1.4) +
      path('M120 109V146H108', blue, 1.4) +
      t(34, 170, '细胞壁', green, 15) +
      t(119, 170, '大液泡', blue, 15) +
      t(255, 170, '轮廓不规则', blue, 15),
  );
  const cluster = (cx, n, cols) =>
    repeat(n, (i) => {
      const x = cx + ((i % cols) - (cols - 1) / 2) * 22,
        y = 90 + (Math.floor(i / cols) - (n / cols - 1) / 2) * 22;
      return dot(x, y, 9.5, mint, green, 1.25) + dot(x, y, 4, grape);
    });
  add(
    'division',
    187,
    '三个阶段的细胞数依次是三、六、十二，每个细胞中的染色体数始终为十二条。',
    '每个绿色圆代表一个细胞，紫色表示细胞核。每个细胞仍有 12 条染色体。算染色体总数，用细胞数乘 12。',
    t(45, 24, '起初') +
      t(151, 24, '第 1 轮后') +
      t(282, 24, '第 2 轮后') +
      cluster(45, 3, 1) +
      arrow(75, 90, 104, 90, line) +
      cluster(151, 6, 2) +
      arrow(194, 90, 220, 90, line) +
      cluster(282, 12, 4) +
      t(45, 153, '3 个', green) +
      t(151, 153, '6 个', green) +
      t(282, 153, '12 个', green) +
      t(45, 178, '共 36 条', grape, 15) +
      t(151, 178, '共 72 条', grape, 15) +
      t(282, 178, '共 144 条', grape, 15),
  );
  add(
    'single',
    182,
    '起初甲侧有三十八个，乙侧十二个。后来甲侧二十七个，乙侧二十三个。两边总数没有改变。',
    '别只比最后哪一侧多。看同一侧从开始到结束的变化，刺激侧的数量净减了 11 个。',
    t(105, 23, '甲 · 刺激侧', rust) +
      t(267, 23, '乙侧', blue) +
      [38, 27]
        .map((n, i) => {
          const x = 58,
            y = 41 + i * 54,
            w = 5.4 * n;
          return (
            t(28, y + 24, i ? '后来' : '起初', ink, 15) +
            rect(x, y, 270, 36, sky, 3) +
            rect(x, y, w, 36, peach, 3) +
            path(`M${x + w} ${y}v36`, 'white', 3) +
            t(x + w / 2, y + 24, String(n), rust, 17) +
            t(x + w + (270 - w) / 2, y + 24, String(50 - n), blue, 17)
          );
        })
        .join('') +
      t(122, 164, '减少 11 个', rust) +
      t(264, 164, '增加 11 个', blue),
  );

  const badge = (x, y, width, s, bg = mint, c = green, sz = 15) =>
    rect(x - width / 2, y - 16, width, 30, bg, 8) + t(x, y + 5, s, c, sz);
  const vertical = (x, y, b, c = green) => arrow(x, y + 14, x, b - 16, c, 1.7);
  const levels = [
    ['细胞', '胃壁肌细胞', '叶肉细胞'],
    ['组织', '肌肉组织', '薄壁组织'],
    ['器官', '胃', '叶'],
    ['系统', '消化系统', ''],
    ['个体', '人体', '向日葵植株'],
  ];
  add(
    'multi',
    247,
    '两列并排的结构层次，胃和叶同在器官一行。人体在器官与个体之间还有系统，向日葵没有系统这一层次。',
    '横向读，胃和叶都在器官这一层。纵向读，植物从器官直接到个体。',
    rect(4, 103, 332, 39, sand, 9) +
      levels
        .map(([name, a, b], i) => {
          const y = 27 + i * 48;
          return (
            t(34, y + 5, name, i === 2 ? rust : ink, 15) +
            badge(132, y, 116, a, i === 2 ? peach : sky, i === 2 ? rust : blue) +
            (b ? badge(271, y, 116, b, i === 2 ? peach : mint, i === 2 ? rust : green) : '') +
            (i < 4 ? vertical(132, y, y + 48, blue) : '') +
            (i < 3 ? vertical(271, y, y + (i === 2 ? 96 : 48), green) : '')
          );
        })
        .join(''),
  );
  const strand = repeat(
    5,
    (i) =>
      rect(-10, i * 17 - 42, 20, 17, '#ddefb7', 2, green, 1.4) +
      path(`M-7 ${i * 17 - 39}q18 5 0 12`, '#6b9e39', 3),
  );
  function moss(x, y, a) {
    return xy(
      x,
      y,
      path('M0 0 Q-5 -30 0 -63', green, 2.5) +
        repeat(5, (i) => {
          const dy = -8 - 10 * i;
          return xy(
            -2,
            dy,
            path('M0 0Q-13 0 -16 -16Q-2 -14 0 0Z', green, 1.3, '#a0cc66') +
              path('M0 0Q13 0 15 -17Q4 -16 0 0Z', green, 1.3, '#b7d77c'),
          );
        }) +
        path('M0 0l-7 12M0 0l3 14M0 0l9 8', '#91603d', 1.6),
      a,
    );
  }
  function frond() {
    const leaves = repeat(5, (i) => {
      const w = 31 - i * 3;
      const leaf =
        path(`M0 0Q9 -18 ${w} -13Q${w - 2} -3 0 0Z`, '#52863b', 1.5, '#afd97f') +
        dot(w * 0.55, -8, 2.4, '#ab5625');
      return xy(0, -20 - i * 13, leaf + '<g transform="scale(-1 1)">' + leaf + '</g>');
    });
    return (
      leaves +
      path('M0 3V-86', '#4c8043', 2.8) +
      path('M-19 2L18 2', '#8c653b', 6) +
      path('M-12 4l-7 12M-3 4l1 10 -6 6M6 4l5 12M12 4l8 6', '#8c653b', 1.8)
    );
  }
  add(
    'fern',
    201,
    '甲是绿色细丝，无根茎叶分化。乙是矮小的葫芦藓，有假根。丙为蕨叶背面，画出孢子囊群，植物有真根。',
    '三者都能出现在潮湿处。要区分类群，观察有没有真正的根，再找叶背的孢子囊群。',
    t(55, 23, '甲 · 藻类') +
      t(168, 23, '乙 · 苔藓') +
      t(282, 23, '丙 · 蕨类') +
      xy(46, 88, strand, 15) +
      xy(72, 89, strand, 15) +
      moss(158, 122, -17) +
      moss(177, 123, 15) +
      xy(281, 120, frond()) +
      t(55, 163, '细丝状', green, 15) +
      t(55, 185, '无真根', green, 15) +
      t(168, 163, '成片生长', green, 15) +
      t(168, 185, '有假根', green, 15) +
      t(282, 163, '有真根', green, 15) +
      t(282, 185, '叶背有褐点', rust, 15),
  );
  const seed = (x, y, a = 0) =>
    xy(x, y, oval(0, 0, 14, 20, '#fff2c9', '#aa5533', 3) + oval(-3, 0, 6, 15, '#efcf84'), a);
  add(
    'seed',
    205,
    '松子外的硬壳紧贴种子。花生壳内有两颗各带种皮的种子。桃的硬核内还包着一颗有自己种皮的种子。',
    '从内往外找种子本身的边界。花生壳和桃核的内侧，还能找到另有种皮的种子。棕色粗线突出本题要判断的硬层。',
    t(53, 23, '甲 · 松子') +
      t(171, 23, '乙 · 花生') +
      t(285, 23, '丙 · 桃') +
      xy(
        52,
        88,
        path('M0 -46C-22 -20 -36 13 -17 32Q0 48 17 32C36 13 22 -20 0 -46Z', '#864727', 5, '#ffedb8') +
          path('M0 -24C-8 0 -12 19 -2 27Q16 26 9 0Z', 'none', 0, '#e9c786'),
        15,
      ) +
      xy(
        170,
        88,
        path(
          'M-4 -26C-24 -48 -55 -30 -53 -4S-29 38 -8 26Q0 21 9 26C35 42 56 21 53 -3S27 -43 8 -27Q2 -22 -4 -26Z',
          '#864727',
          5,
          '#f9e6bf',
        ) +
          seed(-26, 0, -12) +
          seed(25, 0, 16),
        -18,
      ) +
      xy(
        283,
        88,
        path('M0 -39C-48 -62 -63 9 -3 46Q7 49 30 21C65 -28 22 -55 0 -39Z', '#cc7852', 2, '#ffcc98') +
          path('M1 -38Q1 -49 9 -55', '#608347', 3) +
          oval(0, 0, 22, 31, '#e4b67e', '#864727', 5) +
          seed(0, 0),
      ) +
      t(54, 163, '硬壳', ink, 15) +
      t(170, 163, '花生壳', ink, 15) +
      t(282, 163, '桃核', ink, 15) +
      t(54, 188, '种皮', green, 16) +
      t(170, 188, '果皮', rust, 16) +
      t(282, 188, '果皮的一部分', rust, 15),
  );

  const leg =
    path('M2 0L15 -12L35 0L46 18', green, 4) +
    dot(15, -12, 3.1, mint, green) +
    dot(35, 0, 3.1, mint, green);
  add(
    'invertebrate',
    215,
    '线虫身体不分节，环节动物有许多相似的体节，节肢动物除了身体分节，附肢也有可以弯折的关节。',
    '先看身体是否分节，再看附肢。右边以昆虫为例，放大的是一条有多个关节的足。',
    t(54, 23, '甲 · 线虫动物', ink, 15) +
      t(168, 23, '乙 · 环节动物', ink, 15) +
      t(282, 23, '丙 · 节肢动物', ink, 15) +
      path('M67 40C-11 94 120 107 36 165C148 110 9 91 67 40Z', '#c68c4f', 1.4, '#f3d493') +
      repeat(15, (i) => {
        const y = 45 + i * 7.8,
          x = 166 + 12 * Math.sin(i * 0.43);
        return xy(
          x,
          y,
          oval(0, 0, 15, 6.6, '#f0b8a0', '#aa614d', 1.45) +
            (i % 2 ? path('M-13 4l-6 2M13 4l6 2', '#915440', 1.55) : ''),
          -25 * Math.cos(i * 0.43),
        );
      }) +
      xy(
        280,
        89,
        repeat(3, (i) => {
          const dy = (i - 1) * 9;
          return (
            xy(4, dy, leg, i * 30 - 30) +
            '<g transform="scale(-1 1)">' +
            xy(4, dy, leg, i * 30 - 30) +
            '</g>'
          );
        }) +
          oval(0, 22, 15, 22, '#9dcf66', green) +
          oval(0, 0, 13, 16, '#7bb851', green) +
          dot(0, -23, 11, '#8fbd50', green) +
          path('M-3 -33L-12 -47 M3 -33L12 -47', green, 2),
      ) +
      xy(245, 155, '<g transform="scale(1.5)">' + leg + '</g>') +
      t(54, 200, '不分节', rust, 15) +
      t(168, 200, '体节相似', rust, 15) +
      t(282, 200, '足也分节', green, 15),
  );
  add(
    'vertebrate',
    194,
    '呼气时，后气囊中的空气可流入肺。氧气由肺进入血液，气囊不直接与血液进行气体交换。',
    '蓝箭头表示空气流动，红箭头表示氧气进入血液。这里只画呼气时经过后气囊到肺的一段。',
    t(56, 25, '后气囊', blue) +
      t(171, 25, '肺', green) +
      t(286, 25, '血液', rust) +
      path('M23 71Q31 48 55 49Q88 50 89 93Q89 139 54 142Q22 140 18 104Q15 85 23 71Z', blue, 2.5, sky) +
      path(
        'M146 60Q170 39 193 55Q212 73 199 104Q194 141 170 140Q137 137 137 93Q134 72 146 60Z',
        green,
        2.5,
        mint,
      ) +
      repeat(4, (i) => xy(165 + i * 6, 88, path('M-13 -20Q-5 5 7 31', '#78ae8b', 1.9))) +
      rect(267, 46, 40, 97, '#ffded7', 17, '#b65043', 2) +
      repeat(3, (i) =>
        xy(287, 65 + i * 29, oval(0, 0, 12, 7, '#e68778', '#ac4638', 1.6), i % 2 ? 23 : -15),
      ) +
      arrow(47, 94, 157, 94, blue, 4) +
      arrow(184, 94, 286, 94, '#b6332e', 4) +
      badge(103, 168, 106, '空气流动', sky, blue) +
      badge(243, 168, 126, '氧气进入血液', '#ffe4df', '#a53630'),
  );
  add(
    'microbes',
    206,
    '并列简图，甲用外壳包围遗传物质，没有细胞结构。乙有细胞结构但没有成形的细胞核。丙有一个成形的细胞核。',
    '乙和丙都是一个细胞。找到核膜包围的细胞核，才能把这里的酵母菌和细菌区分开。',
    t(55, 24, '甲 · 病毒', ink, 15) +
      t(169, 24, '乙 · 细菌', ink, 15) +
      t(283, 24, '丙 · 酵母菌', ink, 15) +
      xy(
        55,
        91,
        path('M-38 -14L-20 -36L21 -36L38 -10L32 19L11 36H-15L-36 13Z', '#b77832', 4, sand) +
          path('M-23 0Q-15 -28 -5 -4T12 -4T24 0', grape, 3),
      ) +
      xy(
        168,
        91,
        rect(-34, -48, 68, 96, pale, 33, green, 3.5) +
          rect(-29, -43, 58, 86, '#e6f6ef', 29, green, 1.3) +
          path('M-18 -26C39 8 -25 31 -21 -1S26 -20 18 13S-9 7 -12 20', grape, 2.6) +
          dot(14, -25, 2.4, green) +
          dot(7, 31, 2, green) +
          dot(-20, 18, 1.8, green),
        -12,
      ) +
      oval(281, 91, 41, 51, sky, blue, 3) +
      oval(281, 91, 36, 46, '#e1f5f6', blue, 1.5) +
      nucleus(277, 79, 1.86) +
      oval(291, 112, 11, 13, '#a3d9e4', '#66b8c7', 1.1) +
      t(55, 168, '无细胞结构', rust, 15) +
      t(170, 168, '有细胞结构', green, 15) +
      t(283, 168, '有细胞结构', green, 15) +
      t(170, 190, '无成形的核', grape, 15) +
      t(283, 190, '有成形的核', grape, 15),
  );
  const chartX = (h) => 39 + 45 * h,
    chartY = (v) => 162 - 6.6 * v;
  add(
    'microbes-life',
    224,
    '把时间按真实间隔放在横轴上。相对含量在第六小时最高，第二至第三小时的连线最陡。',
    '横轴每格是 1 小时。看最高读数找最高点，看每小时增加多少找最陡的上升段。',
    t(81, 18, '相对含量', ink, 14) +
      [0, 5, 10, 15, 20]
        .map(
          (v) => t(20, chartY(v) + 5, String(v), ink, 13) + path(`M39 ${chartY(v)}H319`, '#d6e5dd', 1.1),
        )
        .join('') +
      path('M39 30V162H319', ink, 1.6) +
      repeat(7, (h) => path(`M${chartX(h)} 162v5`, ink, 1.5) + t(chartX(h), 184, String(h), ink, 14)) +
      path('M39 148.8L129 96L174 56.4L309 36.6', green, 3.6) +
      path('M129 96L174 56.4', rust, 5) +
      path('M129 96H174V56.4', rust, 1.3, 'none', '4 3') +
      [
        [0, 2],
        [2, 10],
        [3, 16],
        [6, 19],
      ]
        .map(
          ([x, y], i) =>
            dot(chartX(x), chartY(y), 4.7, 'white', i === 1 || i === 2 ? rust : green, 2.6) +
            t(
              chartX(x) + (i === 0 ? 14 : i === 1 ? -13 : 0),
              chartY(y) + (i === 3 ? 24 : -11),
              String(y),
              ink,
              15,
            ),
        )
        .join('') +
      t(236, 97, '1 小时增 6', rust, 15) +
      t(170, 211, '时间（小时）', ink, 15),
  );

  add(
    'taxonomy',
    226,
    '虎与豹从豹属这一层开始相连，沿上方可追溯到猫科。狼属于犬属、犬科。三者到食肉目汇合。',
    '从最下方沿枝条向上走。虎和豹到豹属这一层就能相遇，虎和狼要继续追溯到食肉目。',
    path('M170 32V48H106V63 M170 48H277V63', line, 2.4) +
      path('M106 91V120 M106 147V166H54V187 M106 166H158V187', green, 2.8) +
      path('M277 91V120 M277 147V187', blue, 2.4) +
      badge(170, 21, 102, '食肉目', peach, rust) +
      badge(106, 78, 95, '猫科') +
      badge(277, 78, 95, '犬科', sky, blue) +
      badge(106, 133, 95, '豹属') +
      badge(277, 133, 95, '犬属', sky, blue) +
      badge(54, 201, 80, '虎', pale) +
      badge(158, 201, 80, '豹', pale) +
      badge(277, 201, 80, '狼', sky, blue),
  );
  const grain = (i, active) =>
    xy(
      103 + (i % 4) * 38,
      55 + Math.floor(i / 4) * 35,
      oval(0, 0, 12, 16, active ? sand : '#f7f9f9', active ? '#a36817' : '#b6c9c1', 1.6) +
        t(0, 5, 'ABCDEFGH'[i], active ? '#84541d' : '#8b9f96', 14),
    );
  add(
    'diversity',
    204,
    '八个地方品种用 A 至 H 表示。以前八种都种，现在只种其中两种，水稻物种数仍为一。',
    '每个字母代表同一水稻物种的一个品种。图中用 A、B 示意保留下来的两个品种。',
    t(166, 20, '同一种水稻', green, 16) +
      t(39, 78, '过去') +
      t(39, 159, '现在') +
      repeat(8, (i) => grain(i, true)) +
      xy(
        0,
        81,
        repeat(8, (i) => grain(i, i < 2)),
      ) +
      t(286, 65, '8 个品种', ink, 15) +
      t(286, 89, '1 个物种', green, 15) +
      t(286, 146, '2 个品种', rust, 15) +
      t(286, 170, '1 个物种', green, 15) +
      path('M17 113H323', '#cfded6', 1.5, 'none', '4 4'),
  );
  const camera = (x, y) =>
    xy(
      x,
      y,
      rect(-12, -8, 24, 17, mint, 3, green, 1.5) +
        rect(-7, -11, 8, 4, green, 1.2) +
        dot(2, 0, 5.2, 'white', green, 1.5) +
        dot(2, 0, 2.5, green),
    );
  add(
    'conservation',
    204,
    '去年五台相机拍到四十次，今年十台相机拍到八十次。每台都工作十天，平均每台每天两年都是零点八次。',
    '每个相机图标代表 10 个相机工作日。比较相同工作量下的记录率，才能排除相机投入翻倍的影响。',
    t(120, 23, '每台记录 10 天') +
      t(278, 23, '记录次数') +
      t(32, 63, '去年', ink, 15) +
      repeat(5, (i) => camera(78 + i * 30, 58)) +
      t(278, 64, '40 次', green, 18) +
      t(32, 122, '今年', ink, 15) +
      repeat(10, (i) => camera(78 + (i % 5) * 30, 101 + Math.floor(i / 5) * 31)) +
      t(278, 121, '80 次', green, 18) +
      path('M62 79H321', '#cfded6', 1.3, 'none', '4 4') +
      rect(14, 156, 312, 38, pale, 9) +
      t(170, 181, '40 ÷ 50  =  80 ÷ 100  =  0.8', green, 17),
  );
})();
