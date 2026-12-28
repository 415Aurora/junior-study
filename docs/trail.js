'use strict';
// A panorama shared by the six chapter stops. On phones the route turns back on itself.
(() => {
  const wide = [
    [110, 140],
    [302, 83],
    [498, 142],
    [696, 92],
    [890, 143],
    [1088, 79],
  ];
  const compact = [
    [64, 74],
    [210, 50],
    [356, 81],
    [356, 195],
    [210, 172],
    [64, 204],
  ];
  const track = (d) => `<g stroke-linecap="round" fill="none">
    <path d="${d}" stroke="#8da767" stroke-width="21" opacity=".4"/>
    <path d="${d}" stroke="#fff5c8" stroke-width="18"/>
    <path d="${d}" stroke="#86754c" stroke-width="2.1" stroke-dasharray="4 10"/>
  </g>`;
  function pine(x, y, s = 1, color = '#447c5e') {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <path stroke="#735a41" stroke-width="4" d="M0 0v-29"/>
      <path fill="${color}" d="M0 -91L-13 -61 -7 -62 -20 -39 -12 -41 -27 -12Q-4 -8 27 -12L12 -41 20 -39 7 -62 13 -61Z"/>
      <path fill="#144f49" opacity=".27" d="M0 -91L13 -61 7 -62 20 -39 12 -41 27 -12 0 -9Z"/>
      <path stroke="#c0d596" stroke-width="1.5" d="M-1 -36L-12 -27M-1 -51L-8 -46M-1 -65L-5 -62"/>
    </g>`;
  }
  const grove = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    ${pine(-19, 3, 0.63, '#65985e')}${pine(0, 0, 0.93)}${pine(22, 5, 0.56, '#82a859')}
  </g>`;
  const meadow = (
    x,
    y,
    s = 1,
  ) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0Q-8 -17 -20 -19Q-10 -2 -6 0M2 0Q5 -26 17 -25Q11 -5 2 0M-1 0Q-9 -13 -6 -28" fill="#689452" stroke="#73994f" stroke-width="2"/>
  <circle cx="-6" cy="-29" r="5" fill="#ffdb6a"/><circle cx="-6" cy="-29" r="2" fill="#d98b39"/><circle cx="18" cy="-23" r="4" fill="#fffef2"/><circle cx="18" cy="-23" r="1.7" fill="#eaae37"/></g>`;
  const sky = (w, sunX, sunY, r) => `<path d="M0 0H${w}V228H0Z" fill="#e0f1e9"/>
    <circle cx="${sunX}" cy="${sunY}" r="${r + 12}" fill="#f9efb9" opacity=".44"/><circle cx="${sunX}" cy="${sunY}" r="${r}" fill="#ffdb82"/>
    <g fill="#fffef4" opacity=".93">
    <path d="M-12 44Q3 34 25 35Q48 4 82 29Q107 26 127 44Z"/>
    <path transform="translate(${w * 0.51} 3) scale(.72)" d="M-12 44Q3 34 25 35Q48 4 82 29Q107 26 127 44Z"/>
    <path d="M${w - 126} 27q18-11 42-9 20-12 39 0 23-3 37 9Z"/></g>
    <g stroke="#357359" stroke-width="2.4" fill="none" stroke-linecap="round">
      <path d="M${Math.round(w * 0.33)} 36q11-3 17 7 6-11 17-10m5-10q8 0 12 5 5-7 13-7"/>
    </g>`;
  const hut = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cy="2" rx="39" ry="7" fill="#64834e" opacity=".32"/>
    <path fill="#b88150" d="M-23 0v-29h48V0Z"/><path fill="#f0bf75" d="M-23 0v-29l17-18 17 18V0Z"/>
    <path fill="#7b5542" d="M-13 0v-17h10V0Z"/><path fill="#fcf4ce" d="M14-18h7v9h-7Z"/>
    <path d="M-6-47h24l17 22H11Z" fill="#b65f3e"/><path d="M-30-25l24-23 20 23" fill="none" stroke="#915341" stroke-width="5"/>
    <path d="M-5-46v-24" stroke="#7b5542" stroke-width="2"/><path d="M-5-69l21 5-21 6Z" fill="#d16a39"/>
  </g>`;
  const wideTrack = () => track('M-20 173Q36 130 110 140C217 153 216 83 302 83S411 144 498 142S604 89 696 92S795 147 890 143S1000 79 1088 79Q1163 82 1222 39');
  const smallTrack = () => track('M-16 52Q12 72 64 74C131 77 152 48 210 50S307 80 356 81C416 83 420 185 356 195S271 171 210 172S132 207 64 204Q24 202 -22 260');
  function panorama() {
    return `<svg class="sky-wide" aria-hidden="true" viewBox="0 0 1200 260" preserveAspectRatio="none">
      ${sky(1200, 984, 55, 33)}
      <path d="M0 113L151 48 241 84 385 47 492 101 610 55 734 91 822 59 928 100 1085 53 1200 79V215H0Z" fill="#c1decf"/>
      <path d="M0 103Q87 69 192 100T425 107Q599 70 713 115T1018 93L1200 68V236H0Z" fill="#98c7ad"/>
      <path d="M0 113Q111 142 229 118T437 115Q610 164 712 133T921 109Q1022 140 1200 99V260H0Z" fill="#a9ce8d"/>
      ${grove(221, 109, 0.58)}${grove(417, 112, 0.55)}${grove(790, 127, 0.58)}${grove(55, 121, 0.8)}${pine(22, 139, 0.62)}
      <path d="M0 165Q280 132 406 152T704 143Q878 119 953 148Q1074 185 1200 110V260H0Z" fill="#c6df9a"/>
      <path fill="#8abeba" d="M-20 251Q154 171 283 201T648 213Q753 185 811 217T1118 244V274H0Z"/>
      <path fill="none" stroke="#d9eece" stroke-width="3" stroke-linecap="round" d="M91 220h38m-19 9h49m6-15h37m164 9h41m38 12h31m211-9h27m2-9h39"/>
      <path d="M0 199Q154 219 210 219Q290 217 370 254Q546 269 681 238Q794 222 908 230Q1078 241 1200 191V260H0Z" fill="#acd080"/>
      ${wideTrack()}
      ${pine(2, 232, 1.16)}${pine(36, 229, 0.74, '#579062')}${grove(584, 222, 0.72)}${grove(1154, 176, 0.95)}
      ${hut(1022, 207, 1.08)}${pine(1061, 206, 0.63)}
      ${meadow(76, 251, 0.89)}${meadow(260, 246, 0.68)}${meadow(340, 191, 0.64)}${meadow(649, 247, 0.82)}${meadow(797, 240, 0.55)}${meadow(956, 208, 0.53)}${meadow(1135, 235, 0.83)}
    </svg>
    <svg class="sky-small" aria-hidden="true" viewBox="0 0 420 292" preserveAspectRatio="none">
      ${sky(420, 295, 46, 21)}
      <path fill="#beded1" d="M0 97L111 46 210 92 279 59 348 74 420 40V170H0Z"/>
      <path fill="#91c4a2" d="M0 88Q103 56 193 88T420 73V189H0Z"/>
      <path fill="#bfdb98" d="M0 89Q89 116 163 96T420 117V292H0Z"/>
      ${grove(12, 96, 0.61)}${grove(287, 88, 0.49)}
      <path fill="#a6cc83" d="M0 189Q92 147 215 161T420 149V292H0Z"/>
      <path fill="#89bfaf" d="M-10 136Q123 175 210 142T427 147V164Q308 130 228 158T0 150Z"/>
      <path fill="#c6df9c" d="M0 155Q122 206 242 168T420 173V292H0Z"/>
      ${smallTrack()}
      <path fill="#a4c87c" d="M0 273Q77 255 152 265T329 264Q377 251 421 244V292H0Z"/>
      ${grove(134, 187, 0.48)}${grove(286, 181, 0.53)}${pine(408, 272, 0.78)}${hut(147, 264, 0.67)}
      ${meadow(23, 285, 0.5)}${meadow(251, 266, 0.64)}${meadow(330, 284, 0.48)}
    </svg>`;
  }
  const coords = (i) =>
    `--x:${wide[i][0] / 12}%;--y:${wide[i][1] / 2.6}%;--mx:${compact[i][0] / 4.2}%;--my:${compact[i][1] / 2.92}%`;

  window.studyTrail = ({ model, state, chapters, icon, href, label, main }) => {
    const enabled = chapters.some((c) => c.lessons.some((l) => l.plate));
    let recentStation;
    function item({ l, known, missed, total, passed }, review) {
      const lesson = href('lesson', l.id);
      const action = review ? 'missed' : passed ? 'clue' : 'resume';
      const actionName = review
        ? '再认一遍'
        : passed
          ? '看线索猜一猜'
          : known.length
            ? '继续闯关'
            : '开始闯关';
      return `<article class="plate-item">
        <a class="plate-cover" href="${lesson}/atlas-view" aria-label="看图解 · ${l.plate.title}">
          <svg viewBox="50 0 400 330" aria-hidden="true">${l.plate.svg}</svg>
          <span>${String(l.i + 1).padStart(2, '0')} · ${String(l.j + 1).padStart(2, '0')}</span>
        </a>
        <h3><a href="${lesson}/atlas-view">${l.plate.title}</a></h3>
        <p>${l.name}</p>
        <div class="plate-go">
          <span class="${passed ? 'passed' : ''}">${passed ? icon('check', 16) + ' 已通过' : review ? '待重练 ' + missed.length + ' 处' : '已掌握 ' + known.length + ' / ' + total + ' 处'}</span>
          <a href="${lesson}/atlas-${action}">${actionName}${icon('arrow', 16)}</a>
        </div>
      </article>`;
    }
    function render(id) {
      const all = model.atlasStatus(state);
      const stops = chapters.map((c) => model.atlasStatus(state, c.lessons));
      const selected = chapters.find((c) => 'ch' + c.i === id);
      const fallback = stops.findIndex((s) => s.passed < s.figures.length);
      if (selected) recentStation = selected.i;
      const i =
        selected?.i ?? (id && recentStation !== undefined ? recentStation : Math.max(0, fallback));
      recentStation = i;
      const ch = chapters[i],
        current = 'ch' + i;
      const mode = ['all', 'missed'].includes(id) ? id : current;
      const review = mode === 'missed';
      const data = review
        ? all.figures.filter((f) => f.missed.length)
        : mode === 'all'
          ? all.figures
          : stops[i].figures;
      const map = chapters.length === wide.length;
      const title = review ? '易错处重练' : mode === 'all' ? '全册图鉴' : ch.name;
      const eyebrow = review
        ? '只练上次没能一次找对的地方'
        : mode === 'all'
          ? `共 ${data.length} 幅`
          : `${label(i)}　·　已通过 ${stops[i].passed} / ${data.length} 幅`;
      main.innerHTML = `<div class="trail-heading">
        <div><h1>互动图鉴</h1><p>选一站，点图看讲解，或直接闯关。</p></div>
        <div class="trail-tally"><b>${all.passed}</b> / ${all.figures.length} 幅已通过
          <span>已掌握 ${all.known} / ${all.total} 处</span></div>
      </div>
      <div class="trail-map${map ? '' : ' simple'}" role="group" aria-label="章节地图，所有站点均可进入">
        ${map ? panorama() : ''}
        ${chapters
          .map((c, j) => {
            const s = stops[j],
              pass = s.passed === s.figures.length;
            return `<a data-stop="${j}" href="${href('atlas', 'ch' + j)}" style="${map ? coords(j) : ''}"
             aria-label="${label(j)}，${c.name}，已通过 ${s.passed} / ${s.figures.length} 幅" ${mode === 'ch' + j ? 'aria-current="step"' : ''} class="${pass ? 'passed' : ''}">
             <strong>${pass ? icon('check', 22) : j + 1}</strong><span>${c.station || c.name}</span></a>`;
          })
          .join('')}
      </div>
      <div class="trail-section">
        <div><small>${eyebrow}</small><h2>${title}</h2></div>
        <div class="trail-filter" role="group" aria-label="图鉴范围">
          ${[
            [current, '本章'],
            ['all', '全部图鉴'],
            ['missed', '易错处 ' + all.missed],
          ]
            .map(
              ([key, name]) =>
                `<a href="${href('atlas', key)}" ${key === mode ? 'aria-current="true"' : ''}>${name}</a>`,
            )
            .join('')}
        </div>
      </div>
      <div class="plate-gallery">${data.map((f) => item(f, review)).join('')}</div>
      ${!data.length ? `<div class="trail-empty">${icon('leaf', 28)}<p>还没有需要重练的地方。</p><a class="link" href="${href('atlas', current)}">回到${ch.station || ch.name}${icon('arrow', 17)}</a></div>` : ''}
      <p class="trail-help">${icon('bulb', 17)}每处第一次找对就记为掌握，全部掌握即通过本图。答错可在“易错处”重练，识图进度单独保存。</p>`;
    }
    const tracks = () => `<svg class="sky-wide" aria-hidden="true" viewBox="0 0 1200 260" preserveAspectRatio="none">${wideTrack()}</svg>
      <svg class="sky-small" aria-hidden="true" viewBox="0 0 420 292" preserveAspectRatio="none">${smallTrack()}</svg>`;
    return { enabled, render, coords, tracks };
  };
})();
