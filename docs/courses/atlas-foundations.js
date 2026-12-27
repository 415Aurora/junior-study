'use strict';
// Original plates for the first two chapters. Positions refer to a 500 × 330 viewBox.
(() => {
  const db = (window.BioPlates ||= {});
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
  const turn = (x, y, angle, shape, scale = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${shape}</g>`;
  const use = (id, x, y, angle = 0, scale = 1) =>
    `<use href="#${id}" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"/>`;
  const stops = (colors) =>
    colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('');
  const linear = (id, colors, direction = '') =>
    `<linearGradient id="${id}" ${direction}>${stops(colors)}</linearGradient>`;
  const radial = (id, colors) =>
    `<radialGradient id="${id}" cx="33%" cy="26%" r="81%">${stops(colors)}</radialGradient>`;

  // A straight-tube school microscope with a reflecting mirror.
  const enamel = 'url(#scope-enamel)';
  const steel = 'url(#scope-steel)';
  const brass = 'url(#scope-brass)';
  const focusWheel = (x, y, r) =>
    turn(
      x,
      y,
      0,
      `
    <circle r="31" fill="#204843" stroke="#173832" stroke-width="1.5"/>
    <circle r="28" fill="url(#scope-dial)" stroke="#cba568" stroke-width="3.5" stroke-dasharray="2.25 2.15"/>
    <circle r="24" fill="none" stroke="#ddb979" stroke-width="1.6"/>
    <circle r="20" fill="none" stroke="#b7d8ce" stroke-width="1.2" opacity=".64"/>
    <circle r="10" fill="#224c48" stroke="#153c38" stroke-width="1.2"/>
    <circle r="6.6" fill="#d2b984" stroke="#ead5a5" stroke-width="1.4"/>
    <path d="M-3 2L3 -2" stroke="#846b43" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M-14 -14Q-5 -23 8 -17" fill="none" stroke="#e4fff1" stroke-linecap="round" stroke-width="2.5" opacity=".53"/>`,
      r / 31,
    );
  const objective = (x, y, angle, height, ring) =>
    turn(
      x,
      y,
      angle,
      `
    <rect x="-10" y="-7" width="20" height="${height - 3}" rx="2.5" fill="${steel}" stroke="#33504e" stroke-width="1.5"/>
    <path d="M-10 ${height - 12}L-6.5 ${height - 5}H6.5L10 ${height - 12}Z" fill="${enamel}" stroke="#294841" stroke-width="1.3"/>
    <rect x="-5.6" y="${height - 5}" width="11.2" height="5" rx="1" fill="#2d4547"/>
    <ellipse cy="${height}" rx="4.2" ry="1.3" fill="#6ab2bd"/>
    <path d="M-9 12H9M-9 ${height - 19}H9" stroke="#314e49" stroke-width="1.2"/>
    <path d="M-9 8H9" stroke="${ring}" stroke-width="5"/>
    <path d="M-5 13V${height - 21}" stroke="white" stroke-width="1.7" opacity=".73"/>`,
    );
  db.scope = {
    title: '光学显微镜的结构',
    caption: '反光镜式显微镜示意图，正对通光孔的是正在使用的物镜。',
    svg: `<defs>
      ${linear('scope-enamel', ['#285b53', '#699e89', '#457c70', '#295c56', '#1d4845'])}
      ${linear('scope-steel', ['#728986', '#d3e2dc', '#fcfff8', '#adc4bd', '#657e79'])}
      ${linear('scope-brass', ['#ad7840', '#eed295', '#ffedba', '#d6ac65', '#956e36'])}
      ${linear('scope-glass', ['#ecffff', '#a0cbd4', '#def3ed', '#72a2af'], 'x2=".34" y2="1"')}
      ${linear('scope-arm', ['#61907c', '#397467', '#1d4e46'], 'x2=".84" y2=".5"')}
      ${radial('scope-dial', ['#7aa993', '#30665f', '#193f40'])}
    </defs>
    <ellipse cx="259" cy="306" rx="129" ry="10" fill="#d7dfd0" opacity=".52"/>
    <g stroke-linejoin="round" stroke-linecap="round">
      <g stroke="#244943" stroke-width="1.8">
        <path d="M134 300Q131 307 141 309H358Q370 308 370 302L365 292L149 290Z" fill="#234f49"/>
        <path d="M134 300Q139 282 159 281L262 276L287 240H330L355 278Q369 284 370 300Z" fill="url(#scope-arm)"/>
        <path d="M145 294Q151 286 164 286L265 282L286 254M143 300H358" fill="none" stroke="#96beaa" stroke-width="2.2"/>
        <path d="M284 265L292 213C333 179 352 102 296 78L233 80V52H290C348 51 381 95 368 165Q360 207 329 237L322 268Q310 284 284 265Z" fill="url(#scope-arm)"/>
        <path d="M286 211C341 162 339 94 301 84L281 75H238V89H273Q332 99 284 187L264 211Z" fill="#214f4c"/>
        <path d="M238 57H289Q364 59 363 137Q363 177 339 209" fill="none" stroke="#a0c9b2" stroke-width="3"/>
        <path d="M328 211L315 226L313 255" fill="none" stroke="#568e77" stroke-width="1.8"/>
        <path d="M227 52V96H252V52Z" fill="${brass}"/>
        <path d="M237 54V92M245 52V94" stroke="#9d7139" stroke-width="1.1"/>
        <rect x="184" y="45" width="47" height="63" rx="5" fill="${enamel}"/>
        <path d="M193 56V98" stroke="#bee0ce" stroke-width="2.3"/>
        <rect x="182" y="47" width="51" height="7" rx="3" fill="${brass}" stroke="#755836" stroke-width="1.2"/>
        <rect x="182" y="99" width="51" height="10" rx="2" fill="${steel}"/>
        <path d="M233 64H263M233 72H263" fill="none" stroke="#a3bca8" stroke-width="1.5"/>
        <path d="M270 217V232H248L239 223H188L182 214" fill="#35675e"/>
        <ellipse cx="204" cy="230" rx="31" ry="5.6" fill="#1b4140"/>
        <path d="M180 217H235L228 229H184Z" fill="${enamel}"/>
        <rect x="188" y="231" width="34" height="7" rx="2" fill="${brass}"/>
        <path d="M307 231L278 236V263H230" fill="none" stroke="#365e54" stroke-width="8"/>
        <path d="M301 230L277 234V261H236" fill="none" stroke="#90b4a1" stroke-width="1.6"/>
        <circle cx="304" cy="250" r="17" fill="#1f4f49" stroke="#64957f" stroke-width="3"/>
        <circle cx="304" cy="250" r="7" fill="#a3b3a1"/>
        <path d="M301 252L307 248"/>
      </g>
      <g data-structure="eye">
        <rect x="192" y="24" width="31" height="23" rx="3" fill="${steel}" stroke="#36544e" stroke-width="1.5"/>
        <rect x="186" y="19" width="43" height="18" rx="4" fill="#193d3c" stroke="#143a35" stroke-width="1.6"/>
        ${repeat(11, (i) => `<path d="M${190 + i * 3.5} 26V33" stroke="#60877a" stroke-width="1.3"/>`)}
        <ellipse cx="207.5" cy="20" rx="21.5" ry="4.7" fill="#355955" stroke="#143a35" stroke-width="1.6"/>
        <ellipse cx="207.5" cy="20" rx="15" ry="2.8" fill="#9ed6d7"/>
        <path d="M197 20Q201 19 211 19" stroke="#f2ffff" stroke-width="1.5" fill="none"/>
      </g>
      <g data-structure="objectives">
        ${objective(174, 128, 32, 38, '#bb614b')}
        ${objective(240, 128, -27, 47, '#d8a640')}
        ${objective(207.5, 130, 0, 61, '#537eb6')}
      </g>
      <g data-structure="turret" stroke-linejoin="round">
        <path d="M159 119Q161 107 185 107H232Q252 108 256 119L253 129Q218 140 163 130Z" fill="${enamel}" stroke="#224943" stroke-width="1.8"/>
        <path d="M160 116Q205 124 255 116L255 124Q210 133 162 124Z" fill="${brass}" stroke="#785736" stroke-width="1.1"/>
        ${repeat(17, (i) => `<path d="M${167 + i * 5} ${118 + 3.7 * Math.sin((i * Math.PI) / 16)}v5" stroke="#775b3c" stroke-width="1.2" opacity=".69"/>`)}
      </g>
      <g data-structure="coarse">${focusWheel(304, 78, 31)}</g>
      <g data-structure="fine">${focusWheel(331, 145, 17)}</g>
      <g data-structure="stage" stroke="#21433e" stroke-linejoin="round">
        <path d="M129 207H294V219H129Z" fill="url(#scope-arm)" stroke-width="1.6"/>
        <path d="M129 207L141 196H283L294 207Z" fill="#629281" stroke-width="1.6"/>
        <ellipse cx="207" cy="202" rx="13" ry="3.8" fill="#1e4740"/>
        <path d="M168 205L174 198H239L245 205Z" fill="#bde4e7" fill-opacity=".78" stroke="#cde7e3" stroke-width=".9"/>
        <ellipse cx="207" cy="202" rx="5.4" ry="1.7" fill="#91a959" stroke="none"/>
        <path d="M148 199L185 202M267 199L233 202" stroke-width="3.7" stroke="#c8d9cf"/>
        <ellipse cx="148" cy="199" rx="5" ry="2.4" fill="#e1c088"/>
        <ellipse cx="267" cy="199" rx="5" ry="2.4" fill="#e1c088"/>
      </g>
      <g data-structure="mirror" transform="translate(208 262) rotate(-15)">
        <ellipse rx="33" ry="18" fill="${brass}" stroke="#745e40" stroke-width="1.6"/>
        <ellipse rx="28" ry="14" fill="url(#scope-glass)" stroke="#435e59" stroke-width="1.7"/>
        <path d="M-20 7L-1 -11M-8 10L12 -10" stroke="#fff" stroke-width="3.7" opacity=".8"/>
        <circle cx="31" r="3" fill="#c4e0d3" stroke="#345b53" stroke-width="1.2"/>
      </g>
    </g>`,
    parts: [
      {
        id: 'eye',
        name: '目镜',
        side: 'left',
        x: 199,
        y: 34,
        desc: '靠近眼睛的镜头，把物镜形成的像进一步放大。',
        detail: '目镜上标着 10×，物镜上标着 40×，总放大倍数就是 10 × 40 ＝ 400 倍。',
        hint: '镜筒顶端带深色短环的镜头',
        ask: '哪个镜头靠近观察者的眼睛？',
        points: [1],
      },
      {
        id: 'turret',
        name: '转换器',
        side: 'left',
        x: 179,
        y: 116,
        desc: '装有多个物镜的旋转部件，转动它能让不同的物镜对准通光孔。',
        detail: '换物镜要转动这个部件。镜臂上的两个调焦旋钮负责调整距离。',
        hint: '镜筒下端连接三个镜头的金色转盘',
        ask: '要把另一个物镜转到通光孔正上方，应转动哪一处？',
        points: [12],
      },
      {
        id: 'objectives',
        name: '物镜',
        side: 'left',
        x: 207.5,
        y: 180,
        desc: '靠近标本的镜头，先将标本放大成像。',
        detail: '总放大倍数越大，通常看到的范围越小。低倍镜下能看到的一整排细胞，换高倍后可能只剩几个。',
        hint: '转盘下方三支长短不同的镜头',
        ask: '哪一组镜头最靠近标本，能首先把标本放大成像？',
        points: [9],
      },
      {
        id: 'mirror',
        name: '反光镜',
        side: 'left',
        x: 193,
        y: 263,
        desc: '把外界的光反射到通光孔方向，照亮标本。',
        detail: '它改变光的传播方向。调节亮度不会改变目镜和物镜的放大倍数。',
        hint: '下方略微倾斜的浅蓝色椭圆',
        ask: '这台显微镜用哪一处把外界的光反射向标本？',
        points: [6],
      },
      {
        id: 'coarse',
        name: '粗调旋钮',
        side: 'right',
        x: 313,
        y: 78,
        desc: '粗准焦螺旋能较大幅度地改变物镜与标本的距离。',
        detail:
          '这台显微镜上较大的旋钮负责粗调。换成高倍物镜后，物镜前端通常离标本更近，应避免大幅度调焦。',
        hint: '镜臂上方边缘有齿纹的大轮',
        ask: '哪个旋钮能大幅度改变物镜与标本间的距离？',
        points: [0],
      },
      {
        id: 'fine',
        name: '细调旋钮',
        side: 'right',
        x: 331,
        y: 145,
        desc: '细准焦螺旋能小幅度调焦，让物像更清晰。',
        detail: '物像已经出现，只是边缘模糊，适合微调。细调不会把视野边缘的物像移到中央。',
        hint: '大轮下方的小轮',
        ask: '物像已经出现，想让模糊的边缘更清楚，应微调哪一处？',
        points: [7],
      },
      {
        id: 'stage',
        name: '载物台',
        side: 'right',
        x: 268,
        y: 212,
        desc: '承放玻片标本的平台，中间有通光孔。',
        detail:
          '玻片在平台上向左移，普通光学显微镜视野中的物像就向右移。跟着玻片一起移动的污点，通常在玻片上。',
        hint: '镜头与下方椭圆之间横放的平台',
        ask: '放置玻片标本时，哪一处起承托作用？',
        points: [2, 8],
      },
    ],
  };
  // The two lower examples are enlarged separately. A cell and the group of cells
  // beneath it have different roles in the illustration.
  const roundCell = `
    <circle r="30" fill="url(#division-cytoplasm)" stroke="#347666" stroke-width="2"/>
    <path d="M-24 3Q-25 -17 -8 -23" fill="none" stroke="white" opacity=".8" stroke-width="3.3" stroke-linecap="round"/>
    <circle cx="1" cy="1" r="12.3" fill="url(#division-nucleus)" stroke="#72619f" stroke-width="1.5"/>
    <circle cx="4.6" cy="2.2" r="4.2" fill="#755599"/>
    <path d="M-6 -2Q-3 -7 2 -6" fill="none" stroke="#f1def6" stroke-width="2.3" stroke-linecap="round"/>
    <g fill="#608e72" opacity=".65">
      <circle cx="-16" cy="14" r="2"/><circle cx="19" cy="4" r="1.7"/><circle cx="8" cy="-20" r="1.5"/>
      <circle cx="14" cy="19" r="1.3"/><circle cx="-12" cy="-13" r="1.8"/><circle cx="-5" cy="20" r="1.1"/>
    </g>
    <g fill="#e7b575" stroke="#bc7c45" stroke-width=".9">
      <ellipse cx="18" cy="-10" rx="5.5" ry="2.7" transform="rotate(47 18 -10)"/>
      <ellipse cx="-15" cy="6" rx="4.2" ry="2.5" transform="rotate(-41 -15 6)"/>
    </g>`;
  const spindle = `
    <path d="M-59 1C-44 0 -20 -12 -3 -11C21 -11 37 -1 60 -1C38 1 19 11 2 11C-24 11 -39 0 -59 1Z" fill="url(#division-spindle)" stroke="#b56454" stroke-width="1.55" stroke-linejoin="round"/>
    <path d="M-32 -2Q-2 -11 28 -3M-31 3Q-3 10 32 2" stroke="#fff0d5" stroke-width="1.4" fill="none"/>
    <path d="M-39 0L-18 0M15 0L38 0" stroke="#bb685b" stroke-width="1" stroke-linecap="round"/>
    <ellipse rx="13" ry="4.2" fill="#905779" stroke="#855075" stroke-width="1.15"/>
    <path d="M-8 -1Q-3 -3 4 -1" stroke="#d4a2b9" stroke-width="1.2" fill="none"/>`;
  const neuron = `
    <g fill="none" stroke="#645798" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-6 -5L-20 -18L-21 -29M-20 -18L-34 -20M-21 -25L-27 -30M-12 -1L-27 2L-43 -5M-27 2L-37 10M-34 -1L-39 -9"/>
      <path d="M-6 6L-19 20L-33 21M-19 20L-18 30M-23 20L-29 28M5 10L12 24L8 31M12 24L20 26"/>
      <path d="M5 -10L14 -23L22 -25M14 -23L13 -32M8 -14L26 -13M19 -13L24 -7"/>
      <path d="M12 2C32 0 36 16 54 13L62 5M54 13L67 17M55 13L60 23"/>
    </g>
    <g fill="none" stroke="#8f83bc" stroke-width="5.2" stroke-linecap="round"><path d="M22 4L30 7M37 11L46 13"/></g>
    <path d="M-3 -13C3 -11 5 -11 12 -19L8 -10Q9 -4 19 0Q10 2 8 7Q6 12 12 21L2 13Q-3 9 -15 16L-9 7Q-12 1 -23 2L-12 -3Q-12 -8 -18 -16L-9 -11Z" fill="url(#division-neuron)" stroke="#675399" stroke-width="1.6" stroke-linejoin="round"/>
    <circle r="6.3" fill="#9674ba" stroke="#654d96" stroke-width="1.2"/><circle cx="-1.5" cy="-1.6" r="2.2" fill="#e4d1f0"/>`;
  db.division = {
    title: '从细胞到组织',
    caption: '上排从左向右，再看下方的两种分化结果。图中省略了多轮分裂和中间步骤。',
    svg: `<defs>
      ${radial('division-cytoplasm', ['#fffde5', '#c3e7c6', '#81c3ae'])}
      ${radial('division-nucleus', ['#f2dafa', '#b5a4d8', '#9071b7'])}
      ${linear('division-spindle', ['#fbccac', '#ec9782', '#e47c71'], 'x2="0" y2="1"')}
      ${radial('division-neuron', ['#f1d8ef', '#c7b6e8', '#a094d2'])}
      <g id="division-cell">${roundCell}</g>
      <g id="division-muscle">${spindle}</g>
      <g id="division-neuron-cell">${neuron}</g>
    </defs>
    <g stroke-linejoin="round" stroke-linecap="round">
      <g data-structure="growth">
        ${use('division-cell', 132, 52, -26, 0.6)}
        <path d="M153 49H164V44L176 52L164 60V55H153Z" fill="#4d8d77"/>
        ${use('division-cell', 213, 52, 0, 1.12)}
      </g>
      <g data-structure="division">
        <path d="M252 52H261Q269 52 274 42T288 34H297M261 52Q270 52 276 66T293 80H328" fill="none" stroke="#518c78" stroke-width="4.3"/>
        <path d="M286 27L298 34L286 41ZM318 73L330 80L318 87Z" fill="#518c78"/>
        ${use('division-cell', 324, 37, 0, 0.79)}
        ${use('division-cell', 358, 80, -28, 0.79)}
      </g>
      <g data-structure="change">
        <path d="M326 88Q300 114 257 114C213 114 193 123 177 141M257 114Q296 114 311 128" fill="none" stroke="#648678" stroke-width="3.7"/>
        <path d="M174 144L179 130L188 139ZM314 131L299 127L308 118Z" fill="#648678"/>
        <path d="M157 171Q150 162 157 153M195 146Q202 155 199 164" fill="none" stroke="#c5765f" stroke-width="1.2" opacity=".36"/>
        ${use('division-muscle', 177, 163, -14, 1.06)}
        ${use('division-neuron-cell', 318, 168, -4, 1.09)}
      </g>
      <g fill="none" stroke="#7d907d" opacity=".75" stroke-width="1.8" stroke-dasharray="3 4" pointer-events="none">
        <path d="M170 187L134 229M186 182L218 228M310 204L276 230M332 203L368 223"/>
      </g>
      <g data-structure="muscle">
        <path d="M111 251Q151 229 219 222L239 279Q179 315 119 310Z" fill="#f9d1b8" opacity=".36"/>
        ${use('division-muscle', 171, 240, -13, 0.96)}
        ${use('division-muscle', 131, 258, -13, 0.41)}
        ${use('division-muscle', 207, 243, -13, 0.59)}
        ${use('division-muscle', 174, 261, -13, 1.08)}
        ${use('division-muscle', 137, 279, -13, 0.47)}
        ${use('division-muscle', 214, 264, -13, 0.52)}
        ${use('division-muscle', 180, 283, -13, 1.04)}
        ${use('division-muscle', 149, 302, -13, 0.5)}
        ${use('division-muscle', 215, 288, -13, 0.48)}
      </g>
      <g data-structure="nerve">
        <path d="M264 236Q309 212 384 232L391 289Q335 318 274 301Z" fill="#ddd0f0" opacity=".36"/>
        <g fill="none" stroke="#8c77b2" stroke-width="1.5" opacity=".7">
          <path d="M274 247Q293 274 315 262T375 254M262 277L299 281Q318 268 338 279T390 283M268 257L291 265L302 290M333 239Q338 256 355 272"/>
          <path d="M300 231Q337 246 327 267L308 296M377 235Q383 254 360 268T352 296"/>
        </g>
        ${use('division-neuron-cell', 291, 251, 12, 0.78)}
        ${use('division-neuron-cell', 358, 246, 152, 0.71)}
        ${use('division-neuron-cell', 333, 284, -15, 0.76)}
        ${use('division-neuron-cell', 292, 293, -22, 0.55)}
        <g fill="#9a82bf" opacity=".84">
          <circle cx="267" cy="266" r="2.9"/><circle cx="313" cy="278" r="2.8"/><circle cx="341" cy="235" r="2.6"/>
          <circle cx="349" cy="263" r="2.6"/><circle cx="377" cy="265" r="3"/><circle cx="325" cy="252" r="2.3"/>
        </g>
      </g>
    </g>`,
    parts: [
      {
        id: 'growth',
        name: '细胞生长',
        side: 'left',
        x: 131,
        y: 52,
        desc: '同一个细胞从周围获取营养物质，体积逐渐增大。',
        detail: '先数个数，再比大小。从一个小细胞变成一个较大的细胞，数量仍然是一个。',
        hint: '上排左侧，一小一大两个圆形图案及中间的箭头',
        ask: '哪个过程让单个细胞体积增大，细胞数量保持不变？',
        points: [0, 12],
      },
      {
        id: 'division',
        name: '细胞分裂',
        side: 'right',
        x: 329,
        y: 37,
        desc: '一个细胞分成两个子细胞，细胞数量增加。',
        detail:
          '通常，体细胞分裂前遗传物质先复制，分裂时再平均分配。每个子细胞的染色体数目与原细胞相同。',
        hint: '上排右侧，箭头分叉后出现两个大小相近的圆形图案',
        ask: '从一个细胞变成两个子细胞，图中哪一步使细胞数增加？',
        points: [1, 5, 7],
      },
      {
        id: 'change',
        name: '细胞分化',
        side: 'left',
        x: 161,
        y: 167,
        desc: '原来相似的细胞逐渐在形态、结构和功能上出现差异。',
        detail:
          '图中有的细胞呈长梭形，适合收缩，有的长出突起，适合传递信息。它们通常仍保有相同的一套遗传信息。',
        hint: '中间一排，分支箭头通向梭形和有突起的两种细胞',
        ask: '哪一步让原来相似的细胞出现不同的形态和分工？',
        points: [2, 11],
      },
      {
        id: 'muscle',
        name: '肌肉组织',
        side: 'left',
        x: 168,
        y: 262,
        desc: '许多肌细胞共同构成肌肉组织，能够收缩和舒张。',
        detail: '图中画的是排列成束的平滑肌细胞。胃壁里的平滑肌有助于搅拌食物，整个胃还含有其他组织。',
        hint: '左下方，许多粉红色梭形细胞紧密排列',
        ask: '哪一类组织能通过收缩和舒张帮助胃搅拌食物？',
        points: [3],
      },
      {
        id: 'nerve',
        name: '神经组织',
        side: 'right',
        x: 358,
        y: 246,
        desc: '神经组织能感受刺激、传导兴奋。图中突出的分支有助于神经细胞相互联系。',
        detail: '一个神经细胞属于细胞层次。许多神经细胞和支持它们的细胞等共同组成神经组织。',
        hint: '右下方，许多带有突起的紫色细胞相互连接',
        ask: '哪一类组织能感受刺激、传导兴奋？',
        points: [8],
      },
    ],
  };

  // Run the cilia along the same Bézier arcs as the outer membrane.
  const outline = [
    [184, 31],
    [141, 34],
    [123, 83],
    [132, 133],
    [141, 187],
    [188, 229],
    [255, 263],
    [303, 288],
    [342, 303],
    [357, 284],
    [378, 255],
    [351, 200],
    [325, 159],
    [306, 129],
    [278, 82],
    [248, 57],
    [228, 40],
    [205, 28],
    [184, 31],
  ];
  const membrane = `M${outline[0]}C${outline.slice(1).join(' ')}Z`;
  const cilia = [29, 40, 24, 33, 28, 16]
    .map((count, i) => {
      const [a, b, c, d] = outline.slice(i * 3, i * 3 + 4);
      const coords = (t) =>
        [0, 1].map((k) => {
          const u = 1 - t;
          return u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
        });
      return repeat(count, (j) => {
        const t = j / count;
        const [x, y] = coords(t);
        const [xx, yy] = coords(t + 0.001);
        const theta = Math.atan2(yy - y, xx - x);
        const dx = Math.cos(theta),
          dy = Math.sin(theta);
        const len = 12 + 1.5 * Math.sin(23 * t) + Math.cos(47 * t);
        const f = (r, s) => `${(x - dy * r + dx * s).toFixed(1)} ${(y + dx * r + dy * s).toFixed(1)}`;
        return `M${f(0, 0)}Q${f(len * 0.64, 1.1)} ${f(len, i < 3 ? 5 : -5)}`;
      });
    })
    .join('');
  const contractile = `
    ${repeat(7, (i) =>
      turn(
        0,
        0,
        51.43 * i,
        `
      <path d="M-1.6 -9Q-5 -13 -2 -19L0 -29L2 -19Q5 -13 1.6 -9Z" fill="#bff4f2" stroke="#347e91" stroke-width="1.3"/>
      <path d="M-1 -13L0 -21" fill="none" stroke="#fcffff" stroke-width="1.4"/>`,
      ),
    )}
    <circle r="12.2" fill="url(#single-water)" stroke="#2c7588" stroke-width="2"/>
    <path d="M-8 -2Q-7 -7 -2 -8" stroke="#fff" stroke-width="3" fill="none"/>
    <circle cx="6" cy="4" r="2" fill="#b9eeee"/>`;
  const foodBubble = `
    <circle r="15.8" fill="url(#single-food)" stroke="#9a6735" stroke-width="1.7"/>
    <path d="M-12 -3Q-10 -11 -2 -12" stroke="#fffbe2" stroke-width="3" fill="none"/>
    <g fill="#bd6c33" stroke="#ac6334" stroke-width=".7">
      <ellipse cx="-5" cy="4" rx="4.3" ry="2.1" transform="rotate(-23)"/>
      <circle cx="7" cy="1" r="2.7"/><circle cx="-4" cy="-5" r="2.4"/>
    </g>
    <g fill="#687c39"><circle cx="3" cy="-6" r="2.3"/><circle cx="3" cy="8" r="2.4"/><circle cx="-8" cy=".5" r="1.7"/></g>`;
  db.single = {
    title: '草履虫怎样生活',
    caption: '一个细胞就能完成多种生命活动。找一找食物、氧气和多余的水各从哪里进出。',
    svg: `<defs>
      ${radial('single-plasma', ['#f5f7c9', '#b6e3cc', '#69b5a9'])}
      ${radial('single-water', ['#f8ffff', '#b8e5ee', '#5cbed8'])}
      ${radial('single-food', ['#fff8c8', '#f9d798', '#e7a355'])}
      ${radial('single-core', ['#edcdf2', '#ad90c6', '#8468a8'])}
      ${linear('single-mouth', ['#69b297', '#e7f4b8', '#75bfaa', '#468781'], 'x2=".8" y2=".2"')}
      <pattern id="single-dust" width="37" height="43" patternUnits="userSpaceOnUse" patternTransform="rotate(-31)">
        <g fill="#2f7667" opacity=".58">
          <circle cx="3" cy="5" r="1.2"/><circle cx="26" cy="39" r="1.4"/><circle cx="11" cy="20" r="2"/>
          <ellipse cx="33" cy="29" rx="1.6" ry="2.1"/><circle cx="9" cy="31" r=".9"/>
        </g>
        <g fill="#faffdc" opacity=".68"><circle cx="24" cy="14" r="2.5"/><circle cx="17" cy="30" r="1.4"/><circle cx="16" cy="5" r="1"/></g>
      </pattern>
      <g id="single-contractile">${contractile}</g>
      <g id="single-food-bubble">${foodBubble}</g>
    </defs>
    <g stroke-linejoin="round" stroke-linecap="round">
      <g pointer-events="none" stroke="#81b8ae" stroke-width="1.3" fill="none" opacity=".6">
        <path d="M138 201Q162 242 204 261M169 250Q182 261 196 268M272 43Q296 62 316 96M301 57Q313 69 322 85"/>
        <circle cx="321" cy="104" r="4.6"/><circle cx="331" cy="92" r="2.2"/><circle cx="178" cy="273" r="5.1"/>
      </g>
      <g data-structure="cilia">
        <path d="${membrane}" fill="none" stroke="transparent" stroke-width="29"/>
        <path d="${cilia}" fill="none" stroke="#3d8a81" stroke-width="1.5"/>
      </g>
      <g data-structure="membrane">
        <path d="${membrane}" fill="url(#single-plasma)" stroke="#245d59" stroke-width="2.6"/>
        <path d="${membrane}" fill="url(#single-dust)"/>
        <path d="M184 37C148 41 130 85 138 132C148 185 194 226 257 258C301 281 338 296 352 280C371 255 344 200 320 162C303 136 271 81 244 61C228 48 204 34 184 37Z" fill="none" stroke="#549c85" stroke-width="2.5"/>
        <path d="M175 42Q138 60 143 119M150 153Q166 186 192 206M204 41Q224 46 240 60" fill="none" stroke="#ffffe2" stroke-width="4" opacity=".81"/>
        <path d="M231 234Q310 284 343 277M346 268Q354 240 310 172" fill="none" stroke="#307e74" stroke-width="3.4" opacity=".41"/>
        <path d="M159 90Q152 118 162 149M203 219Q219 231 239 240M282 229Q292 213 287 203" fill="none" stroke="#408578" stroke-dasharray="1 6" stroke-width="3.2" opacity=".5"/>
      </g>
      <g data-structure="water">
        ${use('single-contractile', 187, 69, -9)}
        ${use('single-contractile', 314, 245, 9, 0.95)}
      </g>
      <g data-structure="nucleus">
        <path d="M191 124C189 105 211 98 224 114C232 123 225 133 234 137C252 144 243 164 228 162C208 159 193 143 191 124Z" fill="url(#single-core)" stroke="#695187" stroke-width="2"/>
        <path d="M197 121Q196 111 208 110" fill="none" stroke="#f8e3f6" stroke-width="3.5"/>
        <g fill="#765587" opacity=".72">
          <circle cx="202" cy="130" r="2.5"/><circle cx="218" cy="121" r="3"/><circle cx="214" cy="145" r="2.4"/>
          <circle cx="231" cy="154" r="2.6"/><circle cx="235" cy="145" r="1.9"/>
        </g>
        <circle cx="240" cy="124" r="8.6" fill="url(#single-core)" stroke="#685184" stroke-width="1.7"/>
        <circle cx="238" cy="121" r="2.6" fill="#f3dced"/>
      </g>
      <g data-structure="mouth">
        <path d="M239 78C274 95 323 170 294 198Q281 212 257 207C286 190 272 131 239 78Z" fill="url(#single-mouth)" stroke="#387b6e" stroke-width="1.9"/>
        <path d="M256 100C282 130 308 185 270 201Q307 194 292 147" fill="#337372" opacity=".88"/>
        <path d="M253 103Q295 183 264 204M265 101Q279 117 294 145" fill="none" stroke="#f5ffd4" stroke-width="2.8"/>
        <g fill="none" stroke="#2f7b67" stroke-width="1.5">
          <path d="M261 118L272 121M265 127L277 130M269 136L282 140M273 146L286 150M276 156L288 159M277 166L289 169M277 176L288 178M274 186L284 187M269 196L276 196"/>
        </g>
        <g fill="#ac6534" stroke="#8f5731" stroke-width=".8">
          <circle cx="248" cy="91" r="2.8"/><circle cx="259" cy="96" r="2"/>
          <circle cx="275" cy="120" r="3"/><ellipse cx="285" cy="148" rx="2.5" ry="4.6"/>
          <circle cx="281" cy="184" r="3"/><circle cx="269" cy="201" r="2.5"/>
        </g>
      </g>
      <g data-structure="food">
        ${use('single-food-bubble', 170, 121, -36, 0.73)}
        ${use('single-food-bubble', 204, 190, 32, 1.1)}
        ${use('single-food-bubble', 251, 241, -15, 0.86)}
        ${use('single-food-bubble', 246, 207, 18, 0.61)}
      </g>
      <g data-structure="pore">
        <path d="M342 258Q359 255 364 254L362 275Q355 272 337 272Z" fill="#b6dec0"/>
        <path d="M346 254Q352 260 363 256M340 270Q353 267 362 275" fill="none" stroke="#245d59" stroke-width="2.4"/>
        <path d="M344 264L370 266" fill="none" stroke="#37756a" stroke-width="5.4"/>
        <g fill="#b87a4d" stroke="#845137" stroke-width="1">
          <circle cx="339" cy="262" r="3.7"/><circle cx="347" cy="265" r="2.6"/>
          <circle cx="377" cy="269" r="2.7"/><circle cx="379" cy="257" r="2.4"/><circle cx="388" cy="275" r="3"/>
        </g>
      </g>
    </g>`,
    parts: [
      {
        id: 'cilia',
        name: '纤毛',
        side: 'left',
        x: 124,
        y: 97,
        desc: '体表的纤毛有节律地摆动，让草履虫在水里游动。',
        detail:
          '草履虫遇到不利刺激可以改变游动方向。这是应激性。反射需要神经系统参与，草履虫没有神经系统。',
        hint: '身体轮廓外面一圈密集弯曲的短线',
        ask: '草履虫靠什么有节律地摆动，在水中游动？',
        points: [9, 7],
      },
      {
        id: 'membrane',
        name: '表膜',
        side: 'left',
        x: 151,
        y: 174,
        desc: '包裹身体的表膜保护细胞，控制物质进出。水中的氧气经表膜进入，二氧化碳也经这里排出。',
        detail: '把草履虫和植物细胞对照一下。两者都有细胞膜，草履虫没有细胞壁。',
        hint: '短毛内侧，围住整个身体的一圈深绿色边界',
        ask: '水中的氧气主要通过哪一层结构进入体内？',
        points: [4],
      },
      {
        id: 'mouth',
        name: '口沟',
        side: 'right',
        x: 275,
        y: 201,
        desc: '附近的纤毛摆动形成水流，把细菌等微小食物送入口沟。',
        detail: '草履虫能取食细菌，也会被其他水生动物吃掉。单细胞生物也能参与食物链。',
        hint: '身体右侧从前向后逐渐加深、弯向内部的凹槽',
        ask: '细菌等食物随水流先进入哪一道凹槽？',
        points: [12, 11],
      },
      {
        id: 'food',
        name: '食物泡',
        side: 'left',
        x: 251,
        y: 241,
        desc: '食物在口沟深处被包裹，形成食物泡。食物泡在细胞质中移动，里面的食物逐渐被消化。',
        detail: '看泡里有什么。装有食物颗粒的泡参与消化，周围带放射状收集管的泡负责排出多余的水。',
        hint: '细胞内多个橙黄色圆泡，里面有不同颜色的小颗粒',
        ask: '食物进入后，在哪些圆泡里逐渐被消化？',
        points: [1],
      },
      {
        id: 'pore',
        name: '胞肛',
        side: 'right',
        x: 358,
        y: 266,
        desc: '食物中不能消化的残渣，从胞肛排到体外。',
        detail: '辨别出口要看排出的物质。食物残渣走胞肛，多余的水主要走伸缩泡，二氧化碳经表膜扩散出去。',
        hint: '身体右下方边缘，几颗棕色小粒正通过的开口',
        ask: '不能消化的食物残渣最终从哪里排出？',
        points: [6],
      },
      {
        id: 'water',
        name: '伸缩泡',
        side: 'right',
        x: 187,
        y: 69,
        desc: '放射状的收集管把体内多余的水送进伸缩泡，伸缩泡收缩时把水排出体外。',
        detail: '在淡水中，水会不断进入草履虫体内。伸缩泡反复充水、排水，有助于维持体内水分平衡。',
        hint: '身体两端各一个蓝色圆泡，周围有放射状细管',
        ask: '体内多余的水经收集管汇入哪种结构后排出？',
        points: [2],
      },
      {
        id: 'nucleus',
        name: '细胞核',
        side: 'right',
        x: 218,
        y: 135,
        desc: '草履虫的同一个细胞里有大核和小核，两种核都含有遗传物质。',
        detail: '看到两个核，能判定有两个细胞吗？两个核都在同一层表膜内，一只草履虫仍然是一个细胞。',
        hint: '中央相邻的一大一小两块紫色结构',
        ask: '哪个结构有大小两种，都含有遗传物质？',
        points: [5, 0],
      },
    ],
  };

  // Tomato leaflets face different directions along each compound leaf.
  const leaflet = (x, y, angle, size, tone = 'dark') => use(`multi-leaf-${tone}`, x, y, angle, size);
  const blade = (tone) => `
    <g id="multi-leaf-${tone}">
      <path d="M0 0Q6 -8 9 -9L9 -6Q13 -14 21 -15L18 -10Q25 -17 34 -16L31 -12L44 -12L41 -9Q55 -9 64 -2Q57 -1 50 5L51 7Q44 10 36 9L38 12Q29 15 23 11L24 14Q13 13 10 8L11 11Q5 9 0 0Z" fill="url(#multi-${tone})" stroke="#356233" stroke-width="1.5"/>
      <path d="M1 0Q31 -4 63 -2Q57 -1 50 5L51 7Q44 10 36 9L38 12Q29 15 23 11L24 14Q13 13 10 8L11 11Q5 9 1 0Z" fill="#195333" opacity=".26"/>
      <path d="M-5 0Q28 -4 60 -2" fill="none" stroke="#ccdb86" stroke-width="1.45"/>
      <path d="M7 -1Q14 -4 19 -12M15 -2Q23 -5 29 -13M28 -2Q34 -4 41 -10M41 -2Q46 -5 53 -6M5 0L11 6M12 -1Q17 7 22 10M22 -1Q29 6 36 9M34 -2Q40 4 46 6M45 -2L51 2" stroke="#d2df9d" stroke-width="1.2" opacity=".75" fill="none"/>
      <path d="M10 4L16 10M23 4L27 11M32 3L39 8M39 1L47 5M24 -8Q27 -12 31 -13M38 -7L43 -10" fill="none" stroke="#365d36" opacity=".52" stroke-width="1.3"/>
    </g>`;
  const flower = `
    <path d="M-11 -5L-26 -14L-8 -12L-4 -28L6 -12L23 -18L15 -3L24 14L5 10L-3 25L-9 11L-22 15Z" fill="#588440" stroke="#487535" stroke-width="1.4"/>
    ${repeat(5, (i) =>
      turn(
        0,
        0,
        72 * i,
        `
      <path d="M-7 -1Q-13 -12 -4 -22L0 -32Q7 -25 9 -16Q11 -6 4 2Z" fill="url(#multi-petal)" stroke="#a57426" stroke-width="1.3"/>
      <path d="M-3 -4L-2 -17M0 -9L2 -25M4 -4Q9 -9 6 -18" fill="none" stroke="#df8f26" stroke-width="1.1"/>
      <path d="M-5 -12Q-6 -16 0 -25" stroke="#fffbe3" stroke-width="1.9" fill="none" opacity=".84"/>`,
      ),
    )}
    <ellipse cy="1" rx="10" ry="8" fill="#b27426"/>
    <path d="M-9 -2Q-5 -12 6 -8L8 -5L3 7L0 9L-4 6Z" fill="#f1a528" stroke="#aa6b1c" stroke-width="1.7"/>
    <path d="M-5 -5L-2 4M0 -6L1 5M4 -5L3 2" stroke="#ffdc6b" stroke-width="2" fill="none"/>
    <path d="M0 7L-3 11" stroke="#6a7333" stroke-width="3.2"/>`;
  const calyx = `
    <path d="M0 -31Q13 -39 30 -32Q15 -33 10 -28Q19 -28 27 -18Q12 -24 5 -24L3 -10Q-2 -20 -6 -24L-28 -16Q-22 -27 -11 -29Q-16 -34 -30 -31Q-18 -40 -4 -32L-4 -39L1 -40Z" fill="url(#multi-dark)" stroke="#3c6c35" stroke-width="1.7"/>
    <path d="M-2 -33L1 -20M-7 -30L-18 -23M5 -29L18 -23" stroke="#b7d582" stroke-width="1.4" fill="none"/>`;
  const tomato = (gradient) => `
    <path d="M0 -30C29 -48 52 -21 43 10C37 34 21 42 0 41C-23 43 -44 25 -45 0C-46 -23 -27 -44 0 -30Z" fill="url(#multi-${gradient})" stroke="${gradient === 'ripe' ? '#a1452d' : '#5d782f'}" stroke-width="1.8"/>
    <path d="M23 -29C43 -15 41 9 32 18Q24 28 6 33M0 34Q-10 34 -19 29" stroke="#8b341f" stroke-width="2.2" opacity=".28" fill="none"/>
    <path d="M-30 -21Q-39 -8 -35 4M-11 -18Q-21 -2 -16 16" fill="none" stroke="#fff7ca" stroke-width="2.5" opacity=".29"/>
    <path d="M-27 -19Q-32 -16 -32 -11" stroke="#fff5b8" stroke-width="5.8" fill="none" opacity=".75"/>
    <circle cx="-34" cy="-4" r="2" fill="#fff3bc" opacity=".77"/>
    <path d="M7 -24Q21 -14 16 8M31 -15Q38 -3 32 7" stroke="#903020" stroke-width="1.4" fill="none" opacity=".18"/>
    ${calyx}`;
  const section = (angle, art) => turn(336, 258, angle, art);
  db.multi = {
    title: '一株番茄的六种器官',
    caption: '沿着茎找出三种营养器官，再看花和果实。右下角是番茄果实的横切面。',
    svg: `<defs>
      ${linear('multi-dark', ['#9ebc61', '#649246', '#35724e'], 'x2="0" y2="1"')}
      ${linear('multi-light', ['#d2d775', '#94b459', '#588a41'], 'x2=".3" y2="1"')}
      ${linear('multi-stem', ['#608f39', '#c2d877', '#689749', '#326c37'])}
      ${linear('multi-root', ['#a66e37', '#f4cc75', '#c98242'])}
      ${linear('multi-petal', ['#fff5a1', '#ffdb49', '#f0a01d'], 'x2="0" y2="1"')}
      ${radial('multi-ripe', ['#ffab65', '#f4653d', '#c63a29'])}
      ${radial('multi-green', ['#eef099', '#a3c64e', '#688638'])}
      ${radial('multi-piece', ['#ffd59c', '#f9804c', '#dc462f'])}
      ${radial('multi-seed', ['#fff8d0', '#fbe485', '#ebbe54'])}
      ${blade('dark')}${blade('light')}
      <g id="multi-blossom">${flower}</g>
      <g id="multi-ripe-fruit">${tomato('ripe')}</g>
      <g id="multi-green-fruit">${tomato('green')}</g>
      <g id="multi-pip">
        <ellipse cx="0" cy="0" rx="8" ry="6" fill="transparent"/>
        <path d="M-7 0Q0 -8 5 -4Q10 1 4 4Q-3 5 -7 0Z" stroke="#a6602d" stroke-width="1.2" fill="url(#multi-seed)"/>
        <path d="M-2 -1L3 -2" stroke="#fffada" stroke-width="1.8"/>
      </g>
    </defs>
    <g stroke-linejoin="round" stroke-linecap="round">
      <g pointer-events="none">
        <path d="M118 229Q153 221 180 224Q200 219 223 222Q255 219 284 228Q247 237 213 235Q144 238 118 229Z" fill="#b8955a" opacity=".22"/>
        <g fill="none" stroke="#a27a44" stroke-width="1.5" opacity=".8">
          <path d="M114 228Q127 226 140 227M153 225Q170 221 188 224M233 224Q246 220 258 225M265 224L281 226"/>
          <path d="M128 235L133 234M156 239L159 238M237 239L241 238M258 233L268 231M130 254L131 254M180 246L182 246M142 276L144 276"/>
        </g>
        <ellipse cx="334" cy="305" rx="50" ry="6" fill="#8a733e" opacity=".12"/>
      </g>
      <g data-structure="root">
        <g fill="none" stroke="#a87749" stroke-width="1.35">
          <path d="M205 234Q184 238 171 262T151 289M185 248Q169 257 157 262L147 263M170 264Q165 276 154 282M205 251Q182 270 179 296L172 304M183 280Q174 280 170 291M207 265Q185 287 189 307"/>
          <path d="M214 234Q250 239 266 264M249 246L267 249L279 257M257 253Q259 268 272 276M215 251Q247 262 244 282T254 304M244 273Q254 278 256 286L265 292M209 263Q239 288 232 302M208 275Q219 292 216 311"/>
          <path d="M170 245Q157 266 132 267M163 255Q148 250 139 254M157 259Q152 264 150 271M223 256Q245 287 242 293M226 255Q253 256 259 270"/>
        </g>
        <g fill="#d4a161" stroke="#976338" stroke-width="1.2">
          <path d="M211 230Q186 232 175 241T140 247Q158 250 177 245T210 235Z"/>
          <path d="M204 247Q175 257 161 281Q181 261 206 252Z"/>
          <path d="M213 233Q241 231 260 249Q241 237 215 239Z"/>
          <path d="M211 247Q237 254 245 269Q239 262 228 259Q230 269 236 275L220 257L209 253Z"/>
          <path d="M207 266Q191 282 194 295Q195 283 211 272Z"/>
        </g>
        <path d="M206 219Q210 231 204 244Q200 251 205 266C210 277 207 283 204 291L205 314Q205 298 210 291Q216 280 212 269C204 249 216 245 217 228L218 219Z" fill="url(#multi-root)" stroke="#936038" stroke-width="1.6"/>
        <path d="M212 228Q213 233 208 243T210 267" fill="none" stroke="#ffdf9c" stroke-width="2.2"/>
      </g>
      <g data-structure="stem">
        <path d="M206 224Q203 205 209 184C222 147 204 136 219 104Q232 76 213 42L217 41Q239 78 228 105C214 133 233 146 219 186Q212 206 218 224Z" stroke="#426731" stroke-width="1.8" fill="url(#multi-stem)"/>
        <path d="M211 223Q209 204 216 183C228 143 209 138 223 105Q235 79 215 42" stroke="#cfe586" stroke-width="2.2" fill="none"/>
        <path d="M225 92Q233 63 263 57Q293 47 315 67M262 57L268 40M291 53Q310 34 325 31M302 57Q327 46 353 62M218 127Q251 96 274 107Q293 98 319 121M271 106L269 133M319 121L319 132M230 120L243 97" stroke="#356836" stroke-width="6" fill="none"/>
        <path d="M225 92Q233 63 263 57Q293 47 315 67M262 57L268 40M291 53Q310 34 325 31M302 57Q327 46 353 62M218 127Q251 96 274 107Q293 98 319 121M271 106L269 133M319 121L319 132M230 120L243 97" stroke="#a2c366" stroke-width="3" fill="none"/>
        <path d="M213 219L210 213M206 208L201 205M208 195L204 191M210 184L205 180M219 179L223 176M222 164L226 161M214 150L209 146M223 143L228 138M228 128L231 123M218 111L214 106M227 107L233 103M214 54L210 50M220 49L224 43M230 76L233 71M256 110L259 104M251 61L250 56M286 104L288 99" fill="none" stroke="#54813a" stroke-width="1.15" opacity=".83"/>
        <path d="M207 192L217 196M213 135Q219 138 224 135M219 106L228 109" stroke="#587c38" stroke-width="1.4" fill="none"/>
      </g>
      <g data-structure="leaf">
        <path d="M224 107Q197 88 153 76M208 97L195 73M186 88L172 105M175 84L157 88M214 187Q195 166 158 170M205 180L190 192M185 171L167 184M218 56L209 45M216 49L224 39M218 183Q229 181 240 183M247 185L269 200" stroke="#447535" stroke-width="4.7" fill="none"/>
        <path d="M224 107Q197 88 153 76M208 97L195 73M186 88L172 105M175 84L157 88M214 187Q195 166 158 170M205 180L190 192M185 171L167 184M218 56L209 45M216 49L224 39M218 183Q229 181 240 183M247 185L269 200" stroke="#b8d179" stroke-width="1.7" fill="none"/>
        ${leaflet(213, 49, -135, 0.65, 'light')}
        ${leaflet(220, 45, -52, 0.53)}
        ${leaflet(225, 65, -32, 0.42, 'light')}
        ${leaflet(200, 81, -119, 0.74)}
        ${leaflet(180, 85, -145, 0.77, 'light')}
        ${leaflet(163, 80, -163, 0.88)}
        ${leaflet(162, 86, 153, 0.89, 'light')}
        ${leaflet(177, 98, 129, 0.81)}
        ${leaflet(201, 96, 104, 0.63, 'light')}
        ${leaflet(208, 101, 151, 0.36)}
        ${leaflet(243, 96, -27, 0.61)}
        ${leaflet(159, 169, 176, 0.77, 'light')}
        ${leaflet(175, 176, 148, 0.92)}
        ${leaflet(199, 186, 135, 0.7, 'light')}
        ${leaflet(200, 179, -147, 0.51)}
        ${leaflet(234, 182, 36, 0.78)}
        ${leaflet(227, 182, 68, 0.52, 'light')}
      </g>
      <g data-structure="flower">
        <path d="M314 34Q321 17 341 26Q330 40 314 34ZM346 59Q360 50 374 68Q354 74 346 59Z" fill="url(#multi-light)" stroke="#4f7a36" stroke-width="1.8"/>
        <path d="M314 34L327 28L324 33L334 34M347 59L359 60L355 63L366 67" fill="none" stroke="#446e36" stroke-width="1.8"/>
        ${use('multi-blossom', 267, 48, 19, 0.84)}
        ${use('multi-blossom', 315, 68, 8, 1.08)}
      </g>
      <g data-structure="fruit">
        ${use('multi-green-fruit', 268, 144, -7, 0.65)}
        ${use('multi-ripe-fruit', 317, 161, 6, 0.93)}
        <circle cx="336" cy="258" r="47" fill="url(#multi-piece)" stroke="#a43c29" stroke-width="2.3"/>
        <circle cx="336" cy="258" r="43" fill="none" stroke="#ffa87a" stroke-width="2"/>
        ${repeat(3, (i) =>
          section(
            -15 + i * 120,
            `
          <path d="M8 -7Q16 -37 31 -22C48 -4 35 27 25 29Q13 29 7 8Q3 1 8 -7Z" fill="#b83822" stroke="#d65232" stroke-width="2"/>
          <path d="M9 -5Q17 -30 28 -21C44 -7 32 24 23 24Q17 24 10 12Q13 8 12 6L7 1Z" fill="#ffab4f"/>
          <path d="M10 0Q15 -16 20 -12L18 -6Q24 -7 28 -3L19 2Q26 11 21 14Q12 11 8 4Z" fill="#ffd198"/>
          <path d="M2 -3Q11 12 24 31Q8 16 -3 6Z" fill="#ffe1a5" opacity=".7"/>`,
          ),
        )}
        <circle cx="336" cy="258" r="10" fill="#ffe3ba"/>
        <path d="M333 253Q338 252 340 256M338 259L334 263" fill="none" stroke="#ed9563" stroke-width="1.7"/>
      </g>
      <g data-structure="seed">
        ${repeat(3, (i) =>
          section(
            -15 + i * 120,
            `
          ${use('multi-pip', 22, -15, -52, 0.89)}
          ${use('multi-pip', 26, -1, -2, 1.15)}
          ${use('multi-pip', 26, 11, 43, 0.93)}
          ${use('multi-pip', 19, 17, 71, 0.72)}`,
          ),
        )}
      </g>
    </g>`,
    parts: [
      {
        id: 'root',
        name: '根',
        side: 'left',
        x: 207,
        y: 254,
        desc: '根把植株固定在土壤中，还从土壤里吸收水和无机盐。它属于营养器官。',
        detail: '地下长的未必都是根。甘薯食用的部分主要是膨大的根，马铃薯有芽眼，属于茎。',
        hint: '土面以下，向四周和下方延伸的棕黄色分支',
        ask: '哪种器官把番茄植株固定在土里，还吸收水和无机盐？',
        points: [9],
      },
      {
        id: 'stem',
        name: '茎',
        side: 'left',
        x: 218,
        y: 150,
        desc: '茎支撑枝叶、花和果实。茎里的输导组织连接根和叶等器官。',
        detail: '导管把根吸收的水和无机盐送到叶等部位，筛管把叶制造的有机物运到正在长大的果实。',
        hint: '植株中间向上伸展、长出分枝的绿色长轴',
        ask: '哪种营养器官支撑枝叶，还在根和叶之间运输物质？',
        points: [10],
      },
      {
        id: 'leaf',
        name: '叶',
        side: 'left',
        x: 141,
        y: 74,
        desc: '叶是番茄进行光合作用、制造有机物的主要器官，也参与蒸腾作用和气体交换。',
        detail: '一片叶里，表皮起保护作用，叶脉里有输导组织。几种组织按一定次序组合，整片叶就属于器官。',
        hint: '枝条上边缘有锯齿、表面有网状细纹的绿色薄片',
        ask: '番茄主要靠哪个器官接受光照、制造有机物？',
        points: [0],
      },
      {
        id: 'flower',
        name: '花',
        side: 'right',
        x: 316,
        y: 68,
        desc: '番茄花是生殖器官。传粉和受精后，雌蕊中的子房逐渐发育成果实。',
        detail: '把六种器官分成两组。根、茎、叶是营养器官，花、果实、种子是生殖器官。',
        hint: '枝头呈星形展开的黄色部分和旁边尚未展开的绿色尖芽',
        ask: '哪个生殖器官里有雄蕊和雌蕊，能发生传粉？',
        points: [1],
      },
      {
        id: 'fruit',
        name: '果实',
        side: 'right',
        x: 329,
        y: 159,
        desc: '整个番茄是果实，里面包着种子。果实保护种子，也有助于种子传播。',
        detail:
          '果实的表皮属于保护组织，果肉主要由薄壁组织构成，筋络里有输导组织。一个番茄果实是器官，整株番茄才是植物体。',
        hint: '枝上青色和红色的圆球，右下方还画出了切面',
        ask: '子房发育成哪种器官，把许多种子包在里面？',
        points: [8],
      },
      {
        id: 'seed',
        name: '种子',
        side: 'right',
        x: 361,
        y: 250,
        desc: '受精后，胚珠发育成种子，种子里的胚由受精卵发育而来。',
        detail:
          '一个番茄里为什么常有许多粒种子？同一个子房里有多个胚珠，受精后，每个胚珠都可能发育成一粒种子。',
        hint: '右下方切面里一粒粒浅黄色的扁圆形小颗粒',
        ask: '胚珠发育成什么？它的内部有新植株的幼体。',
        points: [4],
      },
    ],
  };
})();
