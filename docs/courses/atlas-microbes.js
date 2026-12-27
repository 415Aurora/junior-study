'use strict';
(() => {
  const db = (window.BioPlates ||= {});
  // Three different scales. The open section in the capsid shows its contents.
  const granules = (pts, color) =>
    pts.map(([x, y, r = 1.6]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`).join('');
  const rod = 'M294 76 C257 55 282 2 319 22 L380 76 C414 109 377 150 347 128Z';
  const shell = Array.from({ length: 10 }, (_, i) => [
    250 + 63 * Math.sin((i * Math.PI) / 5),
    245 - 63 * Math.cos((i * Math.PI) / 5),
  ]);
  const band = [
    [250, 207],
    [282, 220],
    [291, 257],
    [264, 283],
    [227, 280],
    [212, 250],
    [219, 222],
  ];
  const outline = (pts) => 'M' + pts.join(' ') + 'Z';
  db.microbes = {
    title: '酵母菌、细菌与病毒',
    caption: '左上为酵母菌，右上为细菌，下方为病毒。三图放大倍数不同。',
    initial: 'nucleus',
    svg: `<defs>
    <radialGradient id="microbes-wash"><stop stop-color="#f1edce"/><stop offset="1" stop-color="#e1edda" stop-opacity=".34"/></radialGradient>
    <radialGradient id="microbes-yeast" cx=".3" cy=".33" r=".74"><stop stop-color="#fffbeb"/><stop offset=".76" stop-color="#f3dbae"/><stop offset="1" stop-color="#e2b682"/></radialGradient>
    <linearGradient id="microbes-bac" x1="1" y1=".1" x2=".15" y2=".9"><stop stop-color="#87c7ad"/><stop offset=".45" stop-color="#dcf6db"/><stop offset="1" stop-color="#7cbc9c"/></linearGradient>
    </defs>
    <path fill="url(#microbes-wash)" d="M95 117Q74 56 151 31C236-3 368-2 405 133Q425 215 332 275Q240 347 163 262Q96 205 95 117Z"/>
    <g stroke="#a17746" fill="url(#microbes-yeast)" stroke-width="2.4">
      <ellipse cx="168" cy="102" rx="52" ry="73" transform="rotate(16 168 102)"/>
      <ellipse cx="168" cy="102" rx="46" ry="67" transform="rotate(16 168 102)" stroke-width="1.15"/>
      <g data-structure="bud">
        <path d="M201 51C190 26 212 4 232 10C263 18 241 66 214 66"/>
        <path d="M207 48C197 26 218 11 232 16C255 23 234 61 216 60" fill="none" stroke-width="1.15"/>
        <path d="M205 44 Q213 50 218 63" fill="none" stroke-dasharray="2 3"/>
        <path d="M210 30 Q214 20 225 20" stroke="#fffbe9" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="227" cy="30" r="4" stroke-width="1" fill="#e9c494"/>
      </g>
    </g>
    <g pointer-events="none">
      <ellipse cx="162" cy="77" rx="23" ry="32" transform="rotate(29 162 77)" fill="#b3e7df" stroke="#6fa999" stroke-width="1.7"/>
      <path d="M148 68Q154 53 166 53" stroke="white" stroke-width="4" opacity=".77" fill="none" stroke-linecap="round"/>
      ${granules(
        [
          [130, 107, 3],
          [136, 116],
          [144, 103],
          [140, 126, 3],
          [141, 139],
          [146, 138],
          [161, 149, 2.6],
          [169, 156],
          [186, 146],
          [198, 101],
          [202, 93, 3],
          [196, 72],
          [195, 80],
          [186, 61],
          [163, 43],
          [132, 88],
          [161, 113],
        ],
        '#b98555',
      )}
    </g>
    <g data-structure="nucleus">
      <ellipse cx="178" cy="123" rx="21.5" ry="20" fill="#d7bbde" stroke="#77517c" stroke-width="2"/>
      <ellipse cx="178" cy="123" rx="18" ry="16.8" fill="none" stroke="#92629a" stroke-dasharray="2.5 3"/>
      <circle cx="185" cy="119" r="6.2" fill="#95639d"/>
    </g>
    <g transform="translate(-17 17)">
      <g data-structure="flagellum" fill="none" stroke-linecap="round">
        <path d="M322 32 C369 -5 382 53 414 28 M337 52 C378 21 394 72 416 51 M364 74 C397 63 406 91 419 82" stroke="transparent" stroke-width="15"/>
        <path d="M322 32 C369 -5 382 53 414 28 M337 52 C378 21 394 72 416 51 M364 74 C397 63 406 91 419 82" stroke="#368977" stroke-width="2.4"/>
      </g>
      <path d="${rod}" fill="url(#microbes-bac)" stroke="#437c68" stroke-width="3"/>
      <path d="${rod}" transform="translate(333 76) scale(.90 .92) translate(-333 -76)" fill="none" stroke="#6fad7b" stroke-width="2"/>
      ${granules(
        [
          [294, 45],
          [310, 36],
          [315, 40, 2.4],
          [323, 50],
          [299, 56],
          [305, 69, 2],
          [320, 80],
          [326, 82],
          [351, 109, 2],
          [361, 114],
          [370, 112],
          [377, 103],
          [378, 96],
          [370, 85, 2.4],
          [352, 71],
          [347, 64],
          [335, 60],
        ],
        '#5f9973',
      )}
      <g data-structure="nucleoid">
        <ellipse cx="337" cy="77" rx="43" ry="17" transform="rotate(42 337 77)" fill="transparent"/>
        <path d="M309 47C332 38 305 70 328 74S356 78 347 94S367 111 367 99Q366 81 348 90T326 69T309 47ZM323 56C298 72 340 58 339 75S362 71 358 97S337 81 332 94" fill="none" stroke="#666591" stroke-width="2.6" stroke-linecap="round"/>
      </g>
    </g>
    <g data-structure="coat" fill="#f5d485" stroke="#a96732" stroke-width="1.6" stroke-linejoin="round">
      <path d="${outline(shell)}"/>
      ${shell.map((p, i) => `<path d="${outline([p, shell[(i + 1) % 10], [250, 245]])}" fill="${['#ffdf93', '#edb367', '#e79c51', '#f8cb74', '#ea9b58'][i % 5]}"/>`).join('')}
      <path d="${outline(band)}" fill="#fef4d7" stroke-width="3"/>
      ${shell.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.9" fill="#fce4a1"/>`).join('')}
    </g>
    <g data-structure="material">
      <path d="${outline(band)}" fill="transparent"/>
      <path d="M226 242 C254 223 223 222 243 218 S285 232 270 241 S238 231 241 250 Q244 262 261 251 C285 236 284 262 267 266 S224 272 228 252" stroke="#bd5962" stroke-width="4.6" stroke-linecap="round" fill="none"/>
    </g>`,
    parts: [
      {
        id: 'bud',
        name: '芽体',
        side: 'left',
        x: 222,
        y: 38,
        desc: '酵母菌的母细胞上长出一个小突起。它逐渐长大，可以与母细胞分离，成为新个体。',
        detail:
          '这里的大小两个椭圆代表出芽过程中的母细胞和芽体。蘑菇和酵母菌都属于真菌，形态和繁殖方式却有差别。',
        hint: '左上大椭圆上方的小椭圆',
        ask: '图中哪处小突起长大后可以脱离母细胞，成为新的酵母菌？',
        points: [7],
      },
      {
        id: 'nucleus',
        name: '细胞核',
        side: 'left',
        x: 173,
        y: 124,
        desc: '酵母菌是单细胞真菌，遗传物质主要集中在有核膜包围的细胞核里。',
        detail: '酵母菌和细菌都只有一个细胞。要区分它们，关键是看有没有成形的细胞核。',
        hint: '左上大椭圆里有双层边界的紫色小圆',
        ask: '哪一处有核膜包围，能作为判断酵母菌属于真核生物的依据？',
        points: [0, 3, 8],
      },
      {
        id: 'flagellum',
        name: '鞭毛',
        side: 'right',
        x: 370,
        y: 49,
        desc: '有些细菌有伸出细胞表面的细长鞭毛，能帮助它们运动。',
        detail: '鞭毛只见于部分细菌。看不到鞭毛，仍然可能是细菌。',
        hint: '右上短杆外侧的几条弯曲长丝',
        ask: '这株细菌能借助哪处细长的结构运动？',
        points: [5],
      },
      {
        id: 'nucleoid',
        name: '拟核',
        side: 'right',
        x: 339,
        y: 116,
        desc: '细菌的遗传物质集中在细胞内的一定区域，周围没有核膜包围。',
        detail: '细菌没有成形的细胞核，仍有 DNA。病毒连细胞结构都没有，和细菌不同。',
        hint: '右上短杆内没有膜包围的线团',
        ask: '哪块区域集中了细菌的遗传物质，周围却没有核膜？',
        points: [1, 11],
      },
      {
        id: 'coat',
        name: '蛋白质外壳',
        side: 'left',
        x: 202,
        y: 231,
        desc: '这里画的是一种病毒的蛋白质外壳。外壳保护着内部的遗传物质。',
        detail: '区分病毒和细菌先看有没有细胞结构。图中这个多面体是病毒模型，没有细胞质和细胞核。',
        hint: '下方多面体外层的金黄色拼片',
        ask: '病毒模型中，哪一层由蛋白质组成，保护内部的遗传物质？',
        points: [2, 10],
      },
      {
        id: 'material',
        name: '遗传物质',
        side: 'right',
        x: 261,
        y: 267,
        desc: '病毒的遗传信息由内部的遗传物质携带。图中剖开部分外壳，露出了这条红色的线。',
        detail: '插图为了看清结构使用了不同的放大倍数。不能根据图上直径判断这三者的实际大小。',
        hint: '下方多面体里弯曲的红线',
        ask: '在图示病毒内部，哪一部分携带遗传信息？',
        points: [12],
      },
    ],
  };
})();
