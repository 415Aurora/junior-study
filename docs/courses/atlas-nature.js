'use strict';
// Original illustrations in the same 500 × 330 coordinate system as the atlas.
(() => {
  const db = (window.BioPlates ||= {});
  const repeat = (n, render) => Array.from({ length: n }, (_, i) => render(i)).join('');
  const place = (id, x, y, angle = 0, sx = 1, sy = sx) =>
    `<use href="#${id}" transform="translate(${x} ${y}) rotate(${angle}) scale(${sx} ${sy})"/>`;
  const mirror = (drawing) => drawing + `<g transform="translate(500 0) scale(-1 1)">${drawing}</g>`;

  // A frond consists of a blade and a stipe. Only the underground axis is the rhizome.
  const pinnae = [
    [195, 161, 0.85],
    [191, 143, 1.08],
    [186, 124, 1.12],
    [182, 106, 1.05],
    [179, 88, 0.93],
    [177, 72, 0.8],
    [177, 57, 0.65],
    [179, 46, 0.5],
    [181, 37, 0.31],
  ]
    .map(
      ([x, y, k], i) =>
        place('fern-pinna', x, y, -(16 + i * 3), k, k * 0.73) +
        place('fern-pinna', x, y - 5, 15 + i * 3, -k * 0.95, k * 0.78),
    )
    .join('');
  const roots = [
    'M164 240Q167 252 151 260T120 287M148 264Q133 262 120 272M138 271Q134 290 124 298',
    'M183 244C162 258 185 276 157 304M172 273Q159 282 157 294M163 256Q154 270 155 279',
    'M197 245Q208 254 196 273T187 309M197 274Q198 292 206 297M197 264Q181 274 179 296',
    'M222 244Q210 257 221 269T230 311M227 290Q231 294 242 301M216 261Q227 264 232 281',
    'M240 242C252 259 234 277 266 305M246 269Q257 278 274 273M249 285Q248 304 253 311',
    'M260 242Q271 257 284 268T304 304M281 266Q294 268 309 281M273 263Q270 281 285 295',
    'M280 239Q289 255 311 259T356 288M312 260Q317 283 334 293M325 265Q341 264 355 273',
    'M301 237Q321 247 337 248T369 265M336 248Q347 257 352 265',
  ];
  db.fern = {
    title: '蕨的根、茎和叶',
    caption: '右上是叶背的放大图，虚线表示地面。',
    svg: `<defs>
      <linearGradient id="fern-leaf" x2=".12" y2="1"><stop stop-color="#b6d678"/><stop offset=".55" stop-color="#6fa557"/><stop offset="1" stop-color="#387845"/></linearGradient>
      <linearGradient id="fern-reverse" x1="0" y1="0" x2=".1" y2="1"><stop stop-color="#88b96f"/><stop offset=".53" stop-color="#e0e9a9"/><stop offset="1" stop-color="#93bd62"/></linearGradient>
      <linearGradient id="fern-wood" x2="0" y2="1"><stop stop-color="#ae9750"/><stop offset=".45" stop-color="#aa793e"/><stop offset="1" stop-color="#704329"/></linearGradient>
      <linearGradient id="fern-earth" x2="0" y2="1"><stop stop-color="#f1e7cd"/><stop offset="1" stop-color="#eed9ab" stop-opacity="0"/></linearGradient>
      <g id="fern-pinna" stroke-linejoin="round">
        <path d="M0 0Q3 -7 10 -10L9 -6Q15 -12 21 -12L19 -8Q25 -13 31 -11L29 -8Q35 -12 41 -10L39 -7Q46 -10 53 -7L50 -5Q60 -7 70 -1Q58 4 49 4L51 6Q42 8 37 5L38 8Q31 8 26 5L27 9Q20 9 16 5L17 9Q8 8 0 0Z" fill="url(#fern-leaf)" stroke="#3b7e47" stroke-width=".85"/>
        <path d="M0 0Q28 -3 66 -1M5 0L8 -7M12 -1L19 -9M19 -1L29 -9M29 -1L40 -9M38 -1L50 -6M7 0L15 6M16 -1L25 6M26 -1L36 6M36 -1L48 4" fill="none" stroke="#d4e6a0" stroke-width="1" opacity=".86" stroke-linecap="round"/>
      </g>
      <g id="fern-sorus">
        <ellipse rx="5.6" ry="5" fill="#916033" stroke="#774326" stroke-width=".85"/>
        ${repeat(7, (i) => `<circle cx="3.1" r="1.95" transform="rotate(${(i * 360) / 7})" fill="#d8903a" stroke="#9b5d25" stroke-width=".65"/>`)}
        <circle r="2.3" fill="#f4bd59" stroke="#b06a2d"/>
      </g>
    </defs>
    <g pointer-events="none">
      <path d="M109 219 Q148 215 191 218T285 216T390 218L383 289 Q356 309 287 301T172 309T109 284Z" fill="url(#fern-earth)"/>
      <path d="M108 218Q161 215 213 218T304 216T392 218" stroke="#b69e74" stroke-width="1.6" stroke-dasharray="5 5" fill="none"/>
      <g fill="#b1976c" opacity=".55">${repeat(54, (i) => `<circle cx="${112 + ((i * 53) % 277)}" cy="${224 + ((i * 37) % 61)}" r="${0.6 + (i % 3) * 0.5}"/>`)}</g>
    </g>
    <g data-structure="roots" fill="none" stroke-linecap="round">
      ${roots.map((d) => `<path d="${d}" stroke="transparent" stroke-width="10"/><path d="${d}" stroke="#936b40" stroke-width="2"/>`).join('')}
      <path d="M175 240Q151 242 143 255M211 245Q215 262 203 265M239 243Q233 264 245 282M292 237Q308 244 310 253M161 256Q162 266 148 278M265 282Q272 293 276 305M332 285Q349 290 355 298" stroke="#b48a52" stroke-width="1.3"/>
    </g>
    <g data-structure="rhizome" stroke-linejoin="round">
      <path d="M139 239Q143 231 165 232L188 232Q194 227 202 228L236 229Q248 225 257 228L282 226Q298 222 316 230Q308 241 289 243L259 246Q252 251 241 247L215 249Q202 252 195 247L170 247Q152 249 139 239Z" fill="url(#fern-wood)" stroke="#744a29" stroke-width="1.9"/>
      <path d="M165 233Q171 242 167 247M187 232Q192 238 188 246M211 232Q216 240 211 248M240 231Q244 241 239 246M272 229Q278 235 272 244M292 227Q297 235 294 241" stroke="#603f28" fill="none" stroke-width="2"/>
      <path d="M148 237Q161 233 187 236M208 234L236 234M259 232L302 230" stroke="#debe67" stroke-width="2" stroke-linecap="round"/>
      <path d="M158 233Q156 224 151 222Q166 225 165 233M214 230Q219 220 230 219Q224 222 225 231M282 227Q284 220 293 220L288 226" fill="#a37541" stroke="#744a29"/>
    </g>
    <g data-structure="stipe" stroke-linecap="round" fill="none">
      <path d="M203 232Q208 201 193 155" stroke="transparent" stroke-width="15"/>
      <path d="M203 232Q208 201 193 155" stroke="#376b3f" stroke-width="8.5"/>
      <path d="M202 227Q205 201 192 157" stroke="#8cba59" stroke-width="4.5"/>
      <path d="M202 210L196 170" stroke="#d3df90" stroke-width="1.7"/>
    </g>
    <g data-structure="blade">
      ${pinnae}${place('fern-pinna', 181, 44, -72, 0.45, 0.44)}
      <path d="M195 162Q167 69 183 35" stroke="#497f3e" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M194 161Q166 69 182 35" stroke="#c7dc71" stroke-width="1.65" fill="none" stroke-linecap="round"/>
    </g>
    <g data-structure="fiddle" stroke-linecap="round" stroke-linejoin="round">
      <path d="M254 230C263 203 245 164 277 150C306 139 319 164 306 180C295 193 276 184 281 171Q285 163 293 169" stroke="#4e813c" stroke-width="11" fill="none"/>
      <path d="M254 230C263 203 245 164 277 150C306 139 319 164 306 180C295 193 276 184 281 171Q285 163 293 169" stroke="#a9ca59" stroke-width="7" fill="none"/>
      <path d="M253 225C260 198 246 167 275 150Q303 141 308 160M283 182Q290 188 299 184" stroke="#ecf2ab" stroke-width="2.2" fill="none"/>
      <path d="M254 203Q241 195 246 184Q254 189 254 203M259 190Q261 178 270 179Q270 188 259 190M254 176Q247 160 253 158Q260 162 254 176M265 153Q262 143 268 140L273 149" fill="#87b65a" stroke="#51823b" stroke-width="1.3"/>
    </g>
    <g data-structure="sori" transform="translate(326 65) rotate(-35)">
      <path d="M-76 2Q-55 -11 -61 -20L-51 -18Q-41 -30 -29 -26L-23 -31L-4 -26L5 -30Q30 -24 41 -18L49 -19Q64 -10 79 0L49 14L50 18L29 19L22 24L2 24L-7 29L-22 25L-35 27L-49 20L-55 21Q-54 7 -76 2Z" fill="url(#fern-reverse)" stroke="#588849" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-79 1Q0 -4 74 0M-45 0L-30 -23M-20 -1L-5 -24M3 -1L22 -20M29 -1L44 -14M-43 1L-30 22M-20 0L-6 24M3 0L20 20M29 0L44 14" stroke="#578549" stroke-width="1.8" fill="none"/>
      ${[-42, -20, 0, 21, 41].map((x, i) => place('fern-sorus', x, -12 + (i === 4 ? 4 : 0), 0, i === 4 ? 0.75 : 1) + place('fern-sorus', x, 11 - (i === 4 ? 4 : 0), 0, i === 4 ? 0.75 : i === 2 ? 1.55 : 1)).join('')}
    </g>`,
    parts: [
      {
        id: 'blade',
        name: '叶片',
        side: 'left',
        x: 177,
        y: 75,
        desc: '许多小片组成了羽毛状的叶片。叶片能接受阳光，进行光合作用。',
        detail: '海带也有扁平的部分，却没有真正的根、茎、叶。蕨有这些器官，还有输导组织。',
        hint: '左上方展开的绿色羽状部分',
        ask: '哪一大片展开的绿色结构主要接受阳光、制造有机物？',
        points: [2, 0],
      },
      {
        id: 'stipe',
        name: '叶柄',
        side: 'left',
        x: 202,
        y: 184,
        desc: '叶柄把叶片连接到茎上，支撑叶片，里面有运输水分和养料的输导组织。',
        detail: '从大片绿色部分向下找，一直追到地下横着的茎。这一段细长的柄仍属于叶。',
        hint: '绿色羽状部分下面直立的细长柄',
        ask: '连接展开的叶片和地下茎的细长部分在哪里？',
        points: [],
      },
      {
        id: 'sori',
        name: '孢子囊群',
        side: 'right',
        x: 333,
        y: 74,
        desc: '叶背的一个褐色小点常是许多孢子囊聚成的群。孢子在孢子囊里面形成。',
        detail: '孢子囊成熟后可以散出孢子。蕨用孢子繁殖，不形成种子。',
        hint: '右上放大图中成行的黄褐色斑点',
        ask: '叶背哪一处聚集着许多能产生孢子的囊状结构？',
        points: [13, 3],
      },
      {
        id: 'fiddle',
        name: '幼叶',
        side: 'right',
        x: 311,
        y: 169,
        desc: '许多蕨类植物的新叶尖端卷曲，像一个弯钩，长大时逐渐展开。',
        detail: '顺着弯钩向下看，它与左边展开的大叶都从同一条地下茎上长出。',
        hint: '右侧顶端卷曲的嫩绿色部分',
        ask: '哪一部分正在发育，将来可以展开成羽毛状？',
        points: [],
      },
      {
        id: 'rhizome',
        name: '根状茎',
        side: 'right',
        x: 287,
        y: 234,
        desc: '图中横卧在地下、能长出根和叶的粗壮部分属于茎。',
        detail: '粗壮的部分上有芽，还连着叶柄。这些是判断它属于茎的重要线索。',
        hint: '虚线下方横卧的粗褐色部分',
        ask: '地下哪一部分既能向上长叶，又能向下长根？',
        points: [10],
      },
      {
        id: 'roots',
        name: '根',
        side: 'left',
        x: 148,
        y: 264,
        desc: '蕨有真正的根，能固定植株，也能从土壤中吸收水和无机盐。',
        detail: '葫芦藓的假根主要用于固定。对比两者时，不能只看它们都生长在阴湿处。',
        hint: '地下向四周伸展的细分枝',
        ask: '哪一部分深入土壤吸收水和无机盐？',
        points: [8, 1],
      },
    ],
  };

  const peachSkin =
    'M248 90C280 73 309 72 333 88C381 119 387 193 354 237Q327 276 288 294Q263 305 249 314Q244 310 231 307C154 287 110 214 128 142C140 92 177 66 212 75Q227 79 248 90Z';
  const peachFlesh =
    'M248 101C281 82 305 81 329 97C369 124 376 191 345 232Q318 267 283 284Q260 294 248 303C171 283 119 215 139 143C151 99 182 77 211 86Q227 89 248 101Z';
  db.seed = {
    title: '桃的果皮和种子',
    initial: 'pit',
    caption: '桃的纵剖面。为便于观察，薄层画得稍厚。',
    svg: `<defs>
      <linearGradient id="seed-blade" x1="0" y1=".6" x2=".9" y2="0"><stop stop-color="#357451"/><stop offset=".5" stop-color="#6daa69"/><stop offset="1" stop-color="#adcc73"/></linearGradient>
      <linearGradient id="seed-skin" x1=".05" y1=".5" x2=".82" y2=".02"><stop stop-color="#de6254"/><stop offset=".47" stop-color="#fb9560"/><stop offset=".74" stop-color="#f17946"/><stop offset="1" stop-color="#cf4c45"/></linearGradient>
      <radialGradient id="seed-mesocarp" cx="50%" cy="51%" r="53%"><stop stop-color="#dd6537"/><stop offset=".39" stop-color="#ff9861"/><stop offset=".61" stop-color="#ffd17e"/><stop offset=".88" stop-color="#ffe4a1"/><stop offset="1" stop-color="#ffc681"/></radialGradient>
      <linearGradient id="seed-pit" x1=".25" y1=".05" x2=".7" y2=".9"><stop stop-color="#b45a2d"/><stop offset=".31" stop-color="#d7893e"/><stop offset=".74" stop-color="#ad5d2a"/><stop offset="1" stop-color="#8f4728"/></linearGradient>
      <linearGradient id="seed-coat" x1=".4" y1="0" x2=".5" y2="1"><stop stop-color="#b75f3c"/><stop offset=".5" stop-color="#964330"/><stop offset="1" stop-color="#652d21"/></linearGradient>
      <linearGradient id="seed-kernel" x2="1" y2=".23"><stop stop-color="#f8cf83"/><stop offset=".5" stop-color="#fff5c7"/><stop offset="1" stop-color="#f7d689"/></linearGradient>
      <pattern id="seed-grain" width="30" height="25" patternUnits="userSpaceOnUse">
        <g fill="#fffbdb" opacity=".6"><circle cx="5" cy="4" r="1.4"/><circle cx="14" cy="17" r="1"/><circle cx="23" cy="10" r="1.6"/></g>
        <circle cx="27" cy="22" r="1" fill="#df9b58" opacity=".45"/>
      </pattern>
      <path id="seed-fibre" d="M-2 -64Q-10 -78 2 -93Q7 -86 5 -76" stroke="#fff1ae" fill="none" stroke-width="2.4" stroke-linecap="round"/>
      <path id="seed-hollow" d="M0 -6Q-5 -2 -2 4Q0 9 2 5Q4 1 0 -6Z" fill="#864322" stroke="#e3a351" stroke-width="1.25"/>
    </defs>
    <g pointer-events="none">
      <path d="M244 88Q252 63 226 36" fill="none" stroke="#825432" stroke-width="11" stroke-linecap="round"/>
      <path d="M245 87Q253 63 229 36" fill="none" stroke="#bc9251" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M245 63Q265 48 286 43" fill="none" stroke="#526b3d" stroke-width="4"/>
      <path d="M260 54Q276 24 296 23L294 19Q316 12 332 17L333 14Q357 14 389 26Q371 30 353 46L351 43Q333 58 310 59L311 56Q283 64 260 54Z" fill="url(#seed-blade)" stroke="#497b45" stroke-width="1.5"/>
      <path d="M261 54Q293 34 379 26M274 47L291 29M292 41L307 22M311 36L328 20M335 32L349 22M278 46Q293 52 304 52M293 41L322 49M312 36L339 44M335 32L353 36" fill="none" stroke="#e3eead" stroke-width="1.5" stroke-linecap="round"/>
    </g>
    <g data-structure="outer">
      <path d="${peachSkin}" fill="url(#seed-skin)" stroke="#b84f34" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="${peachSkin}" fill="url(#seed-grain)"/>
      <path d="M140 125Q158 81 198 79M265 87Q302 68 332 93" stroke="#ffe6aa" opacity=".7" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    </g>
    <g data-structure="flesh">
      <path d="${peachFlesh}" fill="url(#seed-mesocarp)" stroke="#ffbc79" stroke-width="1.4"/>
      <path d="${peachFlesh}" fill="url(#seed-grain)" opacity=".65"/>
      <g opacity=".48">${repeat(24, (i) => place('seed-fibre', 250, 194, 15 * i, 0.7 + (i % 4) * 0.1, 1 + (i % 3) * 0.03))}</g>
      <path d="M161 129Q181 93 214 104M154 138L151 149" stroke="#fff6cd" stroke-width="7" stroke-linecap="round" fill="none" opacity=".8"/>
      <path d="M166 223Q184 259 221 274M294 268Q321 247 336 220M295 99Q331 95 348 141" fill="none" stroke="#fff1b1" stroke-width="4" stroke-linecap="round" opacity=".6"/>
      <path d="M247 125L237 109L235 121Q208 111 197 104L206 130L187 123Q194 137 202 144L171 143L190 165L172 178L188 187L174 217L195 214L187 240L207 235L209 258L224 257L226 269L241 264L251 286L262 267L286 271L281 251L304 254L299 233L322 239L311 212L328 191L311 177L326 156L311 155L315 133L297 138L309 112L279 125L282 105Z" fill="#dc793a" opacity=".23"/>
    </g>
    <g data-structure="pit">
      <path d="M249 121Q269 108 281 126L286 125L296 143L295 149Q313 179 305 202L308 207Q300 228 289 241L288 245L273 255L270 262Q257 266 250 278Q241 267 225 261L223 256L207 243L208 239Q195 226 195 216L190 206L194 201Q188 175 202 151L201 146L215 126L220 128Q231 112 249 121Z" fill="url(#seed-pit)" stroke="#853f25" stroke-width="2"/>
      <path d="M247 124Q211 142 202 183T232 250M265 124Q302 161 296 193T263 255M206 181C206 154 232 126 247 128M203 204Q207 230 228 244M291 148Q302 166 301 191" fill="none" stroke="#f0b963" stroke-width="2" opacity=".83" stroke-linecap="round"/>
      ${[
        [221, 137, 35],
        [239, 127, 61],
        [261, 123, 101],
        [278, 133, -41],
        [205, 162, 22],
        [218, 154, 25],
        [288, 153, -25],
        [295, 170, -15],
        [199, 183, 8],
        [211, 191, -11],
        [290, 196, 10],
        [300, 195, 6],
        [202, 213, -18],
        [216, 219, -29],
        [294, 218, 12],
        [282, 232, 43],
        [222, 239, -42],
        [232, 251, -56],
        [261, 257, 45],
        [246, 257, -39],
        [272, 247, 41],
        [284, 172, -17],
        [210, 172, -9],
      ]
        .map(([x, y, a]) => place('seed-hollow', x, y, a))
        .join('')}
    </g>
    <g data-structure="coat">
      <path d="M247 133C224 137 213 168 217 194Q219 222 251 250Q281 226 283 189C285 155 268 130 247 133Z" fill="url(#seed-coat)" stroke="#542c20" stroke-width="2"/>
      <path d="M242 139Q221 148 221 184M279 177Q277 212 258 234" fill="none" stroke="#e39667" stroke-width="2"/>
    </g>
    <g data-structure="embryo">
      <path d="M249 146C230 148 224 173 227 190C229 205 238 221 251 236Q271 212 273 186C274 166 269 146 249 146Z" fill="url(#seed-kernel)" stroke="#edac64" stroke-width="1.8"/>
      <path d="M248 155Q235 165 235 181M237 195Q239 206 246 210" stroke="#fffde1" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M251 231Q243 222 246 214L251 217Q250 208 257 207Q257 217 251 231Z" fill="#d2b259" stroke="#b48642" stroke-width="1.1"/>
    </g>`,
    parts: [
      {
        id: 'outer',
        name: '外果皮',
        side: 'left',
        x: 148,
        y: 108,
        desc: '桃子表面带细毛的薄皮是外果皮。它由子房壁的外层发育而来，能保护果实内部。',
        detail: '桃的子房壁发育成果皮，胚珠发育成种子。削掉薄皮后，多汁的桃肉和坚硬的核还属于果皮。',
        hint: '桃最外侧的一圈红色薄层',
        ask: '桃子表面带有细毛，削下来的是哪一层？',
        points: [12],
      },
      {
        id: 'flesh',
        name: '中果皮',
        side: 'left',
        x: 169,
        y: 181,
        desc: '平时吃的桃肉是中果皮。它位于薄薄的外果皮和坚硬的内果皮之间，厚而多汁。',
        detail: '桃的种子被果皮包着，说明桃属于被子植物。吃桃肉和吃花生仁，吃到的分别是果皮和种子。',
        hint: '红色薄层以内宽厚的橙黄色部分',
        ask: '平时吃的多汁桃肉属于哪一层？',
        points: [13, 2],
      },
      {
        id: 'pit',
        name: '内果皮',
        side: 'left',
        x: 230,
        y: 252,
        desc: '桃的硬核是木质化的内果皮。它和外果皮、中果皮都由子房壁发育而来。',
        detail: '桃核和松子的外壳都很硬，却属于不同结构。松子的硬壳是种皮，桃的硬核里面还包着一粒种子。',
        hint: '中央带有凹纹的浅棕色厚层',
        ask: '哪一层由子房壁发育而来，又硬得像木头？',
        points: [4],
      },
      {
        id: 'coat',
        name: '种皮',
        side: 'right',
        x: 272,
        y: 151,
        desc: '硬核里面是种子，种子表面那层棕褐色的薄皮叫种皮，能保护里面的胚。',
        detail: '松子和桃的种子都有种皮。区分裸子植物和被子植物，要看种子外有没有果皮包被。',
        hint: '贴在浅黄色部分外面的深褐色薄层',
        ask: '硬核内部，哪一层薄皮直接包裹并保护着胚？',
        points: [0, 3],
      },
      {
        id: 'embryo',
        name: '胚',
        side: 'right',
        x: 252,
        y: 216,
        desc: '胚是新植物的幼体，由受精卵发育而来。图中桃仁的大部分就是胚。',
        detail: '萌发后，胚根发育成根，胚芽发育成茎和叶。肥厚的子叶也属于胚。',
        hint: '整个纵剖面最中心的浅黄色部分',
        ask: '一粒种子中，哪一部分能发育成新植株？',
        points: [8],
      },
    ],
  };

  // Dorsal view of a worker bee. All three leg pairs attach to the thorax.
  const beeLegs = mirror(`<g stroke="#533d30" stroke-linejoin="round" stroke-linecap="round">
    <path d="M229 116Q211 101 189 94L176 65L165 54L158 44M219 144L182 165L155 196L133 205L120 207M230 163L200 190L183 232L181 257L166 277" stroke-width="6" fill="none"/>
    <path d="M189 93Q179 93 171 64L178 61Q188 72 189 93ZM184 165Q176 184 156 200L152 193Q165 171 184 165ZM200 190Q202 220 190 235L175 230Q181 203 200 190Z" fill="#785337" stroke-width="2.3"/>
    <path d="M228 116Q205 98 189 94M218 143L183 165M229 161L201 189M182 234L180 254" fill="none" stroke-width="11"/>
    <path d="M225 111L196 95M216 142L185 162M226 161L201 184M177 238L176 252M174 70L182 85M165 180L156 193M194 199Q183 216 182 225" fill="none" stroke="#bb8551" stroke-width="3.3"/>
    <path d="M168 56L158 44L160 40M158 44L152 42M151 197L118 208L114 205M118 208L115 212M179 258L165 278L159 280M165 278L164 284" fill="none" stroke-width="2.3"/>
    <path d="M171 58L163 62M166 54L160 57M163 48L157 51M148 195L151 202M141 198L144 205M133 201L135 209M185 259L177 254M181 265L173 259M176 271L169 266M172 276L166 272" stroke-width="1.7"/>
    <path d="M196 207L200 202M194 215L199 210M192 221L197 218M189 226L195 224M190 198L190 193M185 205L185 200M182 212L181 207M178 221L177 214M174 229L173 223M179 237L172 233M178 243L171 240M177 249L170 246M172 176L172 170M166 182L166 176M160 189L160 183M174 71L168 68M176 77L170 75" stroke-width="1.1"/>
    <path d="M181 230L188 232M180 224L188 226M182 218L190 221M185 212L191 215M188 207L193 209" stroke="#d5a563" stroke-width="1.4"/>
  </g>`);
  const beeWings = mirror(`<g stroke-linejoin="round" stroke-linecap="round">
    <path d="M222 135C188 133 162 124 139 132C115 145 130 162 150 165Q181 168 223 150Z" fill="url(#invertebrate-membrane)" stroke="#657f7d" stroke-width="1.8"/>
    <path d="M218 146L177 149L141 143M177 149L166 160L145 163M166 160L156 146L155 136M190 144L179 158" fill="none" stroke="#729391" stroke-width="1.3"/>
    <path d="M218 117C193 104 162 79 133 72Q106 66 106 92C107 118 133 140 166 143Q190 144 217 141Z" fill="url(#invertebrate-membrane)" stroke="#566e70" stroke-width="2"/>
    <path d="M217 118Q163 92 130 79Q117 76 111 85M215 126L182 119L157 104L130 101L111 88M182 119L172 129L147 125L130 101M174 129L160 142M147 125L136 134M188 134L218 136M188 134L172 129M165 108L171 97M157 104L149 84M130 101L129 79M130 101L121 112L108 103M142 118L121 112" fill="none" stroke="#638384" stroke-width="1.45"/>
    <path d="M142 129Q119 117 114 102M150 135Q171 141 192 138M133 84L118 83M178 111L195 119" fill="none" stroke="#fffef4" stroke-width="2.7" opacity=".82"/>
  </g>`);
  const beeAbdomen =
    'M250 158C217 158 197 197 204 232Q210 278 250 308Q290 278 296 232C303 197 283 158 250 158Z';
  const beeFuzz = repeat(48, (i) => {
    const a = (i * 7.5 * Math.PI) / 180;
    const x = Math.round(250 + Math.cos(a) * 37);
    const y = Math.round(134 + Math.sin(a) * 40);
    const length = 5 + ((i * 3) % 7);
    return `M${x} ${y}l${Math.round(Math.cos(a) * length - 2)} ${Math.round(Math.sin(a) * length + 2)}`;
  });
  db.invertebrate = {
    title: '蜜蜂成虫的身体分部',
    initial: 'thorax',
    caption: '工蜂背面观。找找足和翅都长在哪一段。',
    svg: `<defs>
      <linearGradient id="invertebrate-membrane" x1=".4" y1="0" x2=".55" y2="1"><stop stop-color="#d1e7de"/><stop offset=".47" stop-color="#f2f5ee"/><stop offset="1" stop-color="#bad8db"/></linearGradient>
      <linearGradient id="invertebrate-bands"><stop stop-color="#563b2e"/><stop offset=".3" stop-color="#6f5441"/><stop offset=".77" stop-color="#392f2b"/><stop offset="1" stop-color="#261e20"/></linearGradient>
      <linearGradient id="invertebrate-honey"><stop stop-color="#cc752c"/><stop offset=".35" stop-color="#ffe293"/><stop offset=".72" stop-color="#efad42"/><stop offset="1" stop-color="#ac5521"/></linearGradient>
      <radialGradient id="invertebrate-fur" cx=".41" cy=".39" r=".64"><stop stop-color="#52392a"/><stop offset=".4" stop-color="#905225"/><stop offset=".68" stop-color="#e59832"/><stop offset=".83" stop-color="#f4ba53"/><stop offset="1" stop-color="#9f5e26"/></radialGradient>
      <radialGradient id="invertebrate-eye" cx=".31" cy=".29" r=".75"><stop stop-color="#82968a"/><stop offset=".55" stop-color="#354e4d"/><stop offset="1" stop-color="#202326"/></radialGradient>
      <clipPath id="invertebrate-edge"><path d="${beeAbdomen}"/></clipPath>
    </defs>
    <g data-structure="legs">${beeLegs}</g>
    <g data-structure="abdomen">
      <path d="${beeAbdomen}" fill="url(#invertebrate-bands)"/>
      <g clip-path="url(#invertebrate-edge)">
        <path d="M201 174Q250 209 299 174V195Q250 229 201 195ZM198 211Q250 245 302 211V230Q250 266 198 230ZM203 244Q250 277 297 244V261Q250 294 203 261ZM220 279Q250 300 280 279V289Q250 310 220 289Z" fill="url(#invertebrate-honey)"/>
        <path d="M201 193Q250 227 299 193M198 228Q250 264 302 228M203 259Q250 292 297 259M220 287Q250 308 280 287" stroke="#fff3b0" stroke-width="2.2" opacity=".7" fill="none"/>
        <path d="M201 199Q250 232 299 199M198 234Q250 269 302 234M203 265Q250 297 297 265" stroke="#f6cb76" opacity=".65" fill="none" stroke-width="4" stroke-dasharray=".8 2.1"/>
        <path d="M232 177Q198 222 237 281" stroke="#fffbe3" stroke-width="8" opacity=".18" fill="none" stroke-linecap="round"/>
      </g>
      <path d="${beeAbdomen}" fill="none" stroke="#463125" stroke-width="2.1"/>
      <path d="M250 306V316" stroke="#463125" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <g data-structure="head">
      <path d="M239 63L235 48Q247 46 251 55Q255 46 265 48L261 63Z" fill="#ac7637" stroke="#543821" stroke-width="1.7"/>
      <path d="M250 51C232 51 216 65 218 81S234 101 250 101S280 97 282 81C284 65 268 51 250 51Z" fill="url(#invertebrate-bands)" stroke="#3d2c25" stroke-width="2"/>
      ${mirror(`<g transform="rotate(14 227 77)">
        <ellipse cx="227" cy="77" rx="10.5" ry="17.6" fill="url(#invertebrate-eye)" stroke="#212429" stroke-width="1.5"/>
        <path d="M221 77Q221 68 227 65" fill="none" stroke="#f5f7db" stroke-width="2.3" stroke-linecap="round"/>
        <circle cx="221" cy="81" r="1.1" fill="#fff"/>
      </g>
      <path d="M244 53Q236 65 245 73M237 91L244 88" fill="none" stroke="#f3bb56" stroke-width="3.5" stroke-dasharray="1 1.2"/>`)}
      <g stroke="#c79352" stroke-width=".9" fill="#202525"><circle cx="250" cy="74" r="2.9"/><circle cx="243.5" cy="81" r="3.2"/><circle cx="256.5" cy="81" r="3.2"/></g>
    </g>
    <g data-structure="antennae">
      ${mirror(`<g fill="none" stroke-linecap="round">
        <path d="M245 64L229 25Q201 30 181 48" stroke="transparent" stroke-width="15"/>
        <path d="M245 64L229 25Q201 30 181 48" stroke="#3c2a21" stroke-width="5"/>
        <path d="M245 64L229 25" stroke="#af6b34" stroke-width="1.8"/>
        <path d="M227 25Q202 29 182 48" stroke="#c48f51" stroke-width="3.2" stroke-dasharray="1 4.5" stroke-linecap="butt"/>
        <circle cx="229" cy="25" r="3.5" fill="#563529"/><circle cx="181" cy="48" r="3.3" fill="#483531"/>
      </g>`)}
    </g>
    <g data-structure="wings">${beeWings}</g>
    <g data-structure="thorax">
      <path d="M250 89C224 89 207 108 207 136C207 164 225 178 250 178S293 164 293 136C293 108 276 89 250 89Z" fill="url(#invertebrate-fur)" stroke="#83501e" stroke-width="2.1"/>
      <path d="${beeFuzz}" fill="none" stroke="#a66027" stroke-width="2.2" stroke-linecap="round"/>
      <path d="${beeFuzz}" fill="none" stroke="#fcd578" stroke-width="2" stroke-linecap="round" transform="rotate(-3 250 134)"/>
      ${mirror(`<path d="M248 99Q218 104 220 137M231 160Q236 166 248 167M224 111L221 118M214 136L217 142M219 149L224 154M224 155L229 157M236 104L232 111M246 108L242 115" fill="none" stroke="#ffe499" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M228 135Q226 143 232 149M235 126L234 138M242 128L242 138M237 147L239 152M246 143L246 148M227 121L225 129M245 160L239 158" stroke="#dc8f36" fill="none" stroke-width="1.7" stroke-linecap="round"/>`)}
    </g>`,
    parts: [
      {
        id: 'antennae',
        name: '触角',
        side: 'left',
        x: 202,
        y: 35,
        desc: '蜜蜂头部有一对分节的触角，能感知气味，还能感受触碰。',
        detail: '比较节肢动物时可以先数触角。蜜蜂有一对，蜘蛛没有，虾通常有两对。',
        hint: '最上端向两边弯折的一对细长结构',
        ask: '蜜蜂靠头顶哪一对结构感知花香？',
        points: [13],
      },
      {
        id: 'head',
        name: '头部',
        side: 'right',
        x: 272,
        y: 68,
        desc: '头部有复眼、触角和口器等。蜜蜂能用复眼寻找花朵，用口器吸食花蜜。',
        detail: '蜜蜂访花时，身体沾上花粉，再把花粉带到另一朵花的柱头上，就可能帮助植物传粉。',
        hint: '前端带有两个深色椭圆的部分',
        ask: '复眼和取食用的口器都位于身体哪一段？',
        points: [9],
      },
      {
        id: 'thorax',
        name: '胸部',
        side: 'left',
        x: 231,
        y: 125,
        desc: '胸部位于头和腹之间，是昆虫的运动中心。蜜蜂的三对足和两对翅都长在这里。',
        detail: '后足看起来靠近腹部。顺着后足往回找，能看到它的根部在胸部后端。',
        hint: '身体中间长满金黄色绒毛的部分',
        ask: '沿着足和翅往回找，它们都长在身体哪一段？',
        points: [7],
      },
      {
        id: 'wings',
        name: '翅',
        side: 'right',
        x: 347,
        y: 143,
        desc: '蜜蜂有一对较大的前翅和一对较小的后翅。飞行时，两侧的前后翅分别连在一起振动。',
        detail:
          '多数昆虫成虫有两对翅，苍蝇却只有一对能飞的翅，工蚁甚至没有翅。识别昆虫还要看身体分部和足。',
        hint: '向身体两侧伸展的两对半透明薄片',
        ask: '哪两对结构展开后能帮助蜜蜂飞行？',
        points: [],
      },
      {
        id: 'legs',
        name: '足',
        side: 'left',
        x: 157,
        y: 193,
        desc: '蜜蜂成虫有三对分节的足，可以行走。图中工蜂的后足较宽，能帮助携带花粉。',
        detail: '蜜蜂和蜘蛛都属于节肢动物。蜘蛛有四对步足，和只有三对足的昆虫不同。',
        hint: '身体两侧各有三条弯曲、有节的深褐色结构',
        ask: '哪三对附肢用来行走，也能帮助区分蜜蜂和蜘蛛？',
        points: [2],
      },
      {
        id: 'abdomen',
        name: '腹部',
        side: 'right',
        x: 269,
        y: 230,
        desc: '腹部可以看出一节节的外骨骼，内部容纳着大部分消化器官和生殖器官等。',
        detail: '外骨骼能保护身体、减少水分散失。分节的硬壳在体表，蜜蜂体内没有脊柱，属于无脊椎动物。',
        hint: '身体后端有深浅相间横纹的部分',
        ask: '身体哪一段有明显的环状体节，容纳着生殖器官？',
        points: [6, 0],
      },
    ],
  };

  // The cutaway and magnified view are one target, even on a small screen.
  const gillFilaments = repeat(18, (i) => {
    const t = i / 17;
    const bulge = Math.sin(t * Math.PI);
    const x = Math.round(140 + 12 * bulge);
    const y = Math.round(34 + 45 * t);
    const u = Math.round(174 + 23 * bulge + 3 * (i % 2));
    const v = Math.round(22 + 70 * t);
    const d = `M${x} ${y}Q${x + 25} ${y + 2} ${u} ${v}`;
    return `<path d="${d}" stroke="#b95043" stroke-width="3"/><path d="${d}" stroke="#ffab87" stroke-width="1.1"/>`;
  });
  const fin = (outline, rays, light) => `
    <path d="${outline}" fill="url(#vertebrate-fan)" stroke="#4a7472" stroke-width="1.9"/>
    <path d="${rays}" stroke="#427171" stroke-width="1.35" fill="none" opacity=".87"/>
    <path d="${light}" stroke="#f4f1bb" stroke-width="1.6" fill="none" opacity=".85"/>`;
  const fishBody =
    'M115 177Q133 144 177 126C217 104 250 98 290 129Q318 152 340 151Q349 174 339 199Q319 197 287 226C243 264 159 260 117 198Z';
  const lateralLine = 'M205 159Q228 153 253 157T333 174';
  db.vertebrate = {
    title: '鲫鱼的鳃、侧线和鳍',
    caption: '左上为局部放大图，蓝色箭头表示水流方向。',
    svg: `<defs>
      <linearGradient id="vertebrate-scales" x2="0" y2="1"><stop stop-color="#35726d"/><stop offset=".24" stop-color="#55978f"/><stop offset=".48" stop-color="#8bb6a2"/><stop offset=".72" stop-color="#d2ce9c"/><stop offset=".93" stop-color="#fff1c7"/><stop offset="1" stop-color="#dfc695"/></linearGradient>
      <linearGradient id="vertebrate-fan" x1=".13" x2=".87" y1=".84" y2=".25"><stop stop-color="#3c706d"/><stop offset=".48" stop-color="#88b49c"/><stop offset="1" stop-color="#d3d8a7"/></linearGradient>
      <linearGradient id="vertebrate-cover" x1=".2" y1="0" x2=".6" y2="1"><stop stop-color="#498378"/><stop offset=".56" stop-color="#c8c592"/><stop offset="1" stop-color="#fff0ba"/></linearGradient>
      <radialGradient id="vertebrate-iris" cx=".48" cy=".4" r=".5"><stop stop-color="#fff3c7"/><stop offset=".65" stop-color="#f7cf75"/><stop offset="1" stop-color="#bb7b35"/></radialGradient>
      <pattern id="vertebrate-imbricate" patternUnits="userSpaceOnUse" width="24" height="16">
       <path d="M0 0Q15 8 0 16M12 -8Q27 0 12 8Q27 16 12 24" fill="none" stroke="#244f4c" stroke-width="1.2" opacity=".55"/>
       <path d="M3 4Q7 7 3 12M15 -4Q19 0 15 4M15 12Q19 16 15 20" fill="none" stroke="#f0f7be" stroke-width="1.3" opacity=".71"/>
      </pattern>
    </defs>
    <g fill="none" stroke-linejoin="round" stroke-linecap="round">
      <g pointer-events="none">
        <path d="M132 90L163 187L187 187L193 87Z" fill="#e4e8da" opacity=".72"/>
        <path d="M132 90L163 187M193 87L187 187" stroke="#89a89a" stroke-dasharray="3 4" stroke-width="1.3"/>
        ${fin('M221 238Q241 278 272 290Q267 264 253 235Z', 'M229 244L265 284M235 244L266 277M241 244L265 269M246 244L263 260', 'M237 257L259 281')}
        ${fin('M275 225Q298 243 330 246Q314 227 314 207Z', 'M284 224L320 243M291 221L316 236M297 217L317 231M304 213L315 225', 'M290 228L308 238')}
      </g>
      <g data-structure="dorsal">
        ${fin(
          'M207 117Q231 73 247 54Q248 66 255 70Q255 76 263 77Q264 83 270 84Q273 90 281 90Q289 96 296 95Q296 102 301 106Q301 114 306 119L310 148Z',
          'M214 115L246 56M223 112L254 71M231 113L262 78M242 113L269 85M251 114L279 91M261 116L288 94M271 119L295 97M281 126L299 106M292 131L303 118',
          'M225 100L245 66M241 103L258 84M259 108L273 95M271 112L285 99M287 121L296 112',
        )}
      </g>
      <g data-structure="tail">
        ${fin(
          'M329 155C352 154 362 122 391 113Q388 145 366 176Q389 204 393 238C366 230 352 201 329 197Q339 176 329 155Z',
          'M334 158Q358 153 385 120M335 161Q367 153 385 129M335 165Q366 159 381 142M338 169Q363 166 376 155M338 173L369 168M338 177L367 178M338 181L371 185M338 186Q366 189 378 196M337 190Q368 197 384 211M335 194Q365 202 388 224M338 196Q366 213 387 234',
          'M357 147Q373 134 384 122M354 160L374 150M351 177L365 177M360 193L375 200M355 208L384 230',
        )}
      </g>
      <g pointer-events="none">
        <path d="${fishBody}" fill="url(#vertebrate-scales)" stroke="#356461" stroke-width="2"/>
        <path d="${fishBody}" fill="url(#vertebrate-imbricate)"/>
        <path d="M160 134Q198 133 207 167Q209 202 182 233Q147 227 116 197L114 178Q129 153 160 134Z" fill="url(#vertebrate-cover)"/>
        <path d="M115 177Q133 144 177 126M117 198Q138 225 175 240" stroke="#356461" stroke-width="1.8"/>
        <path d="M190 125Q202 117 217 117M226 115Q257 110 282 130M245 243Q274 235 293 216M134 204Q140 213 152 215" stroke="#fff3c0" stroke-width="3" opacity=".64"/>
        <path d="M189 145C208 159 206 207 175 225M153 180Q157 199 149 206" stroke="#6b826a" stroke-width="2.4"/>
        <path d="M176 136C187 141 195 151 196 159M173 218Q190 208 193 197" stroke="#feebad" stroke-width="2"/>
        <circle cx="146" cy="161" r="14.5" fill="url(#vertebrate-iris)" stroke="#33504e" stroke-width="2"/>
        <circle cx="146" cy="161" r="9" fill="#192d31"/>
        <circle cx="142.8" cy="157" r="3.8" fill="#fff"/>
        <circle cx="151" cy="165" r="1.6" fill="#acdacf"/>
        <path d="M129 164L126 167" stroke="#35524e" stroke-width="2.7"/>
      </g>
      <g data-structure="mouth">
        <path d="M108 177Q113 170 120 170Q124 177 142 184L136 192Q119 193 117 199Q110 198 108 192L116 186Z" fill="#b16856" stroke="#4f6651" stroke-width="1.6"/>
        <path d="M109 177Q122 178 137 188M109 192Q117 196 136 189" stroke="#f8d195" stroke-width="5"/>
      </g>
      <g data-structure="gills">
        <path d="M169 145C198 158 200 186 175 211Q167 215 155 209Q180 186 160 148Z" fill="#963d34" stroke="#80513a" stroke-width="2"/>
        <path d="M166 151L179 155M168 156L184 162M169 161L187 168M170 166L189 174M171 171L189 180M171 176L189 186M171 181L186 191M169 186L183 196M167 191L180 202M165 196L176 206M162 201L171 210" stroke="#ef8d76" stroke-width="3"/>
        <path d="M159 148Q180 186 155 209" stroke="#ffc49b" stroke-width="4"/>
        <circle cx="163" cy="57" r="44" fill="#fff8e9" stroke="#8ea397" stroke-width="1.7"/>
        ${gillFilaments}
        <path d="M136 28Q166 54 136 85" stroke="#943e35" stroke-width="11"/>
        <path d="M136 28Q166 54 136 85" stroke="#df7864" stroke-width="7"/>
        <path d="M134 28Q163 54 134 84" stroke="#ffba96" stroke-width="2.3"/>
      </g>
      <g data-structure="lateral">
        <path d="${lateralLine}" stroke="transparent" stroke-width="16"/>
        <path d="${lateralLine}" stroke="#f9eeaa" stroke-width="5"/>
        <path d="${lateralLine}" stroke="#234d48" stroke-width="3.5" stroke-dasharray=".9 5.3"/>
      </g>
      <g data-structure="pectoral">
        ${fin(
          'M193 202Q215 201 247 221Q245 248 232 258Q218 245 192 218Q186 211 193 202Z',
          'M195 206Q226 212 242 223M194 209Q222 217 244 230M195 212Q217 221 241 237M195 214L238 244M196 217L235 251',
          'M211 220L237 235M210 228L231 246M212 211L233 220',
        )}
      </g>
      <g pointer-events="none">
        <path d="M106 184Q130 184 161 185M151 177L161 185L151 192M182 190Q185 221 150 231M158 221L150 231L163 233" stroke="#f6f9ea" stroke-width="7.5"/>
        <path d="M106 184Q130 184 161 185M151 177L161 185L151 192M182 190Q185 221 150 231M158 221L150 231L163 233" stroke="#147ca7" stroke-width="3.9"/>
        <path d="M135 260Q143 254 151 260T167 260M119 273Q127 267 135 273T151 273M312 274Q321 268 330 274T348 274M328 287Q337 281 346 287T364 287" stroke="#90c5c1" stroke-width="2.2"/>
        <circle cx="136" cy="227" r="4" stroke="#80c5d5" stroke-width="1.8"/><circle cx="159" cy="251" r="2.9" fill="#80c5d5"/>
      </g>
    </g>`,
    parts: [
      {
        id: 'gills',
        name: '鳃丝',
        side: 'left',
        x: 177,
        y: 54,
        desc: '鳃丝细而多，扩大了气体交换面积。水中的氧进入鳃丝内的毛细血管，血液中的二氧化碳进入水中。',
        detail: '鳃丝里有丰富的毛细血管，所以常呈鲜红色。水流过鳃丝后，溶解的氧气减少，二氧化碳增多。',
        hint: '左上方放大图中成排的红色细丝',
        ask: '水流经哪里时，水中的氧能进入血液？',
        points: [4],
      },
      {
        id: 'dorsal',
        name: '背鳍',
        side: 'right',
        x: 247,
        y: 73,
        desc: '背鳍位于鱼身体的背面。游泳时，背鳍等能帮助鱼保持身体平衡。',
        detail: '从前方看，鲫鱼只有一个背鳍，沿背部中线伸展。胸鳍则在身体两侧各有一个。',
        hint: '身体上方竖起的扇形薄片',
        ask: '哪一片鳍位于身体上方，帮助鱼保持平衡？',
        points: [],
      },
      {
        id: 'lateral',
        name: '侧线',
        side: 'right',
        x: 282,
        y: 162,
        desc: '侧线分布在鱼身体两侧，能感知周围水的流动和振动。',
        detail: '水浑浊时，附近动物游动引起的水流变化仍能被感知。侧线有感觉作用，鳃负责气体交换。',
        hint: '体侧从前向后延伸的一列深色小点',
        ask: '水中光线很暗，鱼能靠体侧哪一结构感知水流变化？',
        points: [0],
      },
      {
        id: 'mouth',
        name: '口',
        side: 'left',
        x: 118,
        y: 174,
        desc: '鲫鱼用口摄取食物，呼吸时水也由口进入，再流经鳃，最后从鳃盖后缘流出。',
        detail: '淡水里的鲫鱼和海里的带鱼都会用口摄食。即使没有食物，鲫鱼也会张口让水流过鳃。',
        hint: '身体最前端两片浅黄的唇之间',
        ask: '鲫鱼呼吸时，水先从哪里进入体内？',
        points: [],
      },
      {
        id: 'tail',
        name: '尾鳍',
        side: 'right',
        x: 381,
        y: 229,
        desc: '尾鳍位于身体末端，能帮助鱼控制方向。躯干部和尾部的摆动与各种鳍的协调配合使鱼游动。',
        detail: '鱼前进的动力主要来自躯干部和尾部的摆动。流线型的身体和体表的黏液还能减小水的阻力。',
        hint: '身体最右端上下分叉的一片薄扇',
        ask: '身体末端哪一片鳍能随尾部摆动，帮助控制方向？',
        points: [5],
      },
      {
        id: 'pectoral',
        name: '胸鳍',
        side: 'left',
        x: 225,
        y: 240,
        desc: '胸鳍在鳃盖后方，左右各一个，能帮助鱼保持平衡、改变方向。',
        detail: '从侧面只能清楚地看到一侧的胸鳍。鱼转弯或减速时，两侧胸鳍会参与调节。',
        hint: '紧靠红色区域后方、斜向右下伸出的扇形薄片',
        ask: '哪一对鳍紧靠鳃盖后方，能帮助鱼转向和减速？',
        points: [],
      },
    ],
  };
})();
