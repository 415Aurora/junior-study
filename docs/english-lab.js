'use strict';

// The harbour town is fictional. Everything here, including timetables and mail, stays on the page.
(() => {
  const button = (key, text, classes = '', props = '') =>
    `<button type="button" class="enlab-btn ${classes}" data-enlab="${key}" ${props}>${text}</button>`;
  const picture = (name, art, controls = '', width = 360, height = 244) =>
    `<div class="enlab-picture"><svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${name}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none" stroke-linecap="round" stroke-linejoin="round">${art}</svg>${controls}</div>`;
  const spot = (key, label, name, left, top, classes = '') =>
    button(
      key,
      label ? `<span>${label}</span>` : '',
      'enlab-spot ' + classes,
      `aria-label="${name}" style="left:${left}%;top:${top}%"`,
    );
  const caption = (text, y, x = 180) =>
    `<text x="${x}" y="${y}" fill="${ink}" font-weight="650" text-anchor="middle" font-size="17" lang="en">${text}</text>`;
  const passed = (message) => ({ advance: true, message });
  const retry = (message) => ({ missed: true, message });

  // All interactive targets are native buttons, including those positioned on a drawing.
  function lab(title, intro, rounds, draw, actions = {}) {
    return {
      title,
      intro,
      mount(root, { complete }) {
        let index, state;
        root.innerHTML = `<div class="enlab-stage"><div class="enlab-layout">
        <div class="enlab-guide">
          <div class="enlab-top">
            <span class="enlab-count"></span>
            ${button('listen', '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg><span>朗读</span>', 'enlab-listen', 'aria-pressed="false" title="朗读或停止英语提示"')}
            ${button('reset', '重新开始', 'enlab-reset')}
          </div>
          <div class="enlab-cue" tabindex="-1"></div>
          <small class="enlab-audio" role="status"></small>
        </div>
        <div class="enlab-visual"></div>
        <div class="enlab-actions"></div>
        <div class="enlab-feedback" role="status" aria-live="polite" aria-atomic="true"></div>
      </div></div>`;
        const stage = root.querySelector('.enlab-stage');
        const find = (name) => stage.querySelector('.enlab-' + name);
        const cue = find('cue'),
          visual = find('visual'),
          controls = find('actions'),
          feedback = find('feedback');
        function reset() {
          index = 0;
          state = actions.init?.() || {};
          paint();
        }
        function paint(result = {}) {
          find('audio').textContent = '';
          const current = rounds[index];
          find('count').textContent = current
            ? actions.heading || `步骤 ${index + 1} / ${rounds.length}`
            : '✓ 已完成';
          stage.classList.toggle('enlab-done', !current);
          cue.innerHTML = current
            ? `<p lang="en">${current.line}</p><span>${current.task}</span>`
            : `<p lang="en">${actions.finish || 'Well done!'}</p>`;
          visual.innerHTML = draw(index, state);
          controls.innerHTML = current
            ? current.options
                ?.map(([key, label]) => button(key, label, 'enlab-choice', 'lang="en"'))
                .join('') ||
              actions.controls?.(index, state) ||
              ''
            : '';
          controls.hidden = !controls.innerHTML;
          feedback.classList.toggle('enlab-miss', !!result.missed);
          feedback.textContent = result.message || '';
        }
        // Use the same device voices and on-demand fallback as the dialogue and phrase pages.
        const listen = find('listen');
        const narrator = window.EnglishDialogue;
        listen.hidden = !narrator?.available?.();
        const stop = () => {
          narrator?.stop();
          listen.querySelector('span').textContent = '朗读';
        };
        async function speak() {
          if (listen.getAttribute('aria-pressed') === 'true') return stop();
          const text = cue.querySelector('p').textContent.replace(/___/g, 'blank').replace(/[“”]/g, '');
          listen.querySelector('span').textContent = '停止';
          await narrator.speak(listen, text, find('audio'), false);
          if (listen.getAttribute('aria-pressed') !== 'true')
            listen.querySelector('span').textContent = '朗读';
        }
        stage.addEventListener('click', (event) => {
          const target = event.target.closest('[data-enlab]');
          if (!target || target.disabled) return;
          const key = target.dataset.enlab;
          if (key === 'listen') return speak();
          stop();
          const keyboard = event.detail === 0;
          const prevTop = stage.getBoundingClientRect().top;
          if (key === 'reset') {
            reset();
            if (keyboard) cue.focus({ preventScroll: true });
            if (prevTop < 0) stage.scrollIntoView({ block: 'start' });
            return;
          }
          const current = rounds[index];
          if (!current) return;
          const result =
            actions.pick?.(index, state, key, current) ??
            (current.answer === key
              ? passed(current.why)
              : retry(
                  current.options?.find(([k]) => k === key)?.[2] || current.miss?.[key] || current.hint,
                ));
          if (result.advance) index++;
          paint(result);
          if (keyboard) {
            const same = stage.querySelector(`[data-enlab="${key}"]:enabled`);
            const next = result.advance ? cue : same || cue;
            next.focus({ preventScroll: true });
          }
          const bounds = stage.getBoundingClientRect();
          const available = window.innerHeight - (window.innerWidth <= 700 ? 76 : 12);
          if (
            (result.advance && prevTop < -8) ||
            (result.message && bounds.bottom > available && bounds.height <= available - 12)
          )
            stage.scrollIntoView({ block: 'start' });
          else if (result.missed && bounds.bottom > available)
            feedback.scrollIntoView({ block: 'center' });
          if (index === rounds.length) complete();
        });
        reset();
        return stop;
      },
    };
  }

  const ink = '#194760';
  const gull = (x, y, size = 1) =>
    `<path transform="translate(${x} ${y}) scale(${size})" d="M0 0Q8-2 13 6Q20-4 27-2" stroke="#38677b" stroke-width="2.3"/>`;
  const clouds = `<path fill="#fffdf1" d="M-8 51q1-18 22-16Q26 4 52 21q8 5 10 15 22-9 34 15zM250 37q3-11 18-11 12-28 36-15 10 5 14 15 21-10 28 11z"/>`;
  const waves = `<path stroke="#ebf9e9" stroke-width="2.5" d="M12 141h28m8-4h17m-4 13h39m15-5h12m29-1h52m10-5h23m10 7h27m10-5h62M16 164h57m16 3h22m63-2h43m72 0h46M141 155h26m-143-6h14"/>`;
  const shore = `<path fill="#d4edf1" d="M0 0h360v244H0Z"/>${clouds}
    <path fill="#99c6be" d="M0 81q54 11 97 49h137q53-45 126-50v60H0z"/>
    <path fill="#69b7c4" d="M0 128h360v58H0z"/>${waves}
    <path fill="#f1dfae" d="M0 165q73 19 134 8t122-2 104-7v80H0z"/>
    <path fill="#a0c677" d="M0 182q32-20 83 10l190 2q44-32 87-15v65H0z"/>
    <path fill="#68a678" d="M0 212q57-25 112 3t105-1q49-17 143-11v41H0Z"/>
    <path stroke="#f9e7a2" stroke-width="3" d="m10 196 4 4 2-6m323 1 3 4 5-5M6 228l4 4 3-7m318 3 4 4 2-5"/>`;
  function watcher(x, who) {
    const lin = who === 'lin',
      sam = who === 'sam';
    const hair = lin ? '#52362e' : sam ? '#352d36' : '#633a2d';
    return `<g transform="translate(${x} 108)">
      <path fill="${hair}" d="M-39 17q-18-74 39-74 52 0 41 74L${lin || sam ? '30 24H-30' : '47 51H-47'}Z"/>
      <path fill="${lin ? '#357d6e' : sam ? '#486d9a' : '#da6544'}" d="M-47 88q1-56 46-56t48 56v7h-94Z"/>
      <path d="M-24 44 0 72l23-28" stroke="#faf1d9" stroke-width="4"/>
      <rect x="-10" y="24" width="20" height="24" rx="9" fill="#e49d6f"/>
      <path fill="${sam ? '#db9665' : '#f7c698'}" d="M-35-8q-12-2-10 10 1 10 11 10 7 24 34 24t34-24q12-2 12-11T35-8v-19q-38 15-60-4l-10 11Z"/>
      <path d="M-13-5v5M13-5v5M-5 15q5 5 11 0" stroke="#4b3433" stroke-width="3.4"/>
      <path d="M-26 9h7M20 9h7" stroke="#d47255" stroke-width="4" opacity=".7"/>
      ${lin ? `<path fill="#f4bc36" d="M-41-24q-3-40 39-40 45 0 43 40Z"/><path fill="#e4971b" d="M-44-29q42-10 90 1l9 8q-44 5-99-2Z"/><path d="M-8-42h15" stroke="#fff8da" stroke-width="5"/>` : ''}
      ${sam ? `<path d="M-27 44l15 19m39-19L12 63" stroke="#243b4d" stroke-width="4"/><rect x="-23" y="58" width="46" height="18" fill="#274454"/><path d="M-16 61l-3 13m34-13 3 13" stroke="#193949" stroke-width="21"/><g fill="#79bbcb" stroke="#153649" stroke-width="5"><circle cx="-19" cy="75" r="11"/><circle cx="19" cy="75" r="11"/></g>` : ''}
      ${!sam && !lin ? `<path d="M-30 46 24 93" stroke="#713c2e" stroke-width="8"/><path fill="#fff6cf" d="M-5 66l28-9 9 35-28 7z"/><path stroke="#749899" stroke-width="2" d="M4 75l16-5M5 82l16-5"/>` : ''}
    </g>`;
  }
  const hello = lab(
    '给观鸟队发名牌',
    '按英文提示认出海边的两位队员，再替 Lin 向新朋友介绍自己。',
    [
      {
        line: 'I’m Lin. I’m wearing a yellow hat.',
        task: '点选画面里 Lin 的名牌位置。',
        answer: 'lin',
        hint: 'yellow hat 是黄色帽子。找一找谁戴着帽子。',
        why: 'I’m 是 I am 的缩写。Lin 在介绍自己。',
      },
      {
        line: 'This is my friend Sam. He has binoculars.',
        task: 'Lin 又介绍了一位朋友。点选 Sam。',
        answer: 'sam',
        hint: 'binoculars 指双筒望远镜。留意胸前的物品。',
        why: '介绍身边的一位朋友，可以说 This is …。',
      },
      {
        line: 'Mia asks, “Are you Sam?”',
        task: '你是 Lin。怎么告诉 Mia 你的名字并介绍朋友？',
        answer: 'intro',
        why: 'I’m Lin. 先说自己的名字，再用 This is Sam. 介绍朋友。',
        options: [
          ['yes', 'Yes, I’m Sam.', '你扮演的是 Lin。先否认对方的猜测。'],
          ['intro', 'No, I’m Lin. This is Sam.'],
          ['swap', 'No, I’m Sam. This is Lin.', 'I 指正在说话的人。你是戴黄帽子的 Lin。'],
        ],
      },
    ],
    (n) => {
      const kids = [
        ['sam', 'Sam', '左边，带望远镜'],
        ['lin', 'Lin', '中间，戴黄帽子'],
        ['mia', 'Mia', '右边，拿笔记本'],
      ];
      return picture(
        '海边的观鸟队，三位同伴在草地上合影',
        shore +
          gull(96, 28) +
          gull(236, 47, 0.76) +
          kids.map(([id], i) => watcher(64 + 116 * i, id)).join(''),
        kids
          .map(([key, name, desc], i) => {
            const revealed = n >= 2 || (key === 'lin' && n === 1);
            return revealed
              ? `<span class="enlab-tag" style="left:${(64 + 116 * i) / 3.6}%" lang="en">${name}</span>`
              : spot(key, 'ABC'[i], desc, (64 + 116 * i) / 3.6, 85, 'enlab-badge');
          })
          .join(''),
      );
    },
    { finish: 'I’m Lin. This is my friend Sam.' },
  );

  const spelling = [
    ['P', 'panda', 'pig'],
    ['I', 'ice', 'ink'],
    ['E', 'egg', 'ear'],
    ['R', 'red', 'rain'],
  ];
  const clarify = lab(
    '修复码头站牌',
    '朋友逐个拼出见面的地点。把字母和数字填回被海风吹坏的站牌。',
    [
      ...spelling.map(([letter, word, other], i) => ({
        line: `“${i ? '___' : letter} as in ${word}.”`,
        task: i
          ? `听不清第 ${i + 1} 个字母，试着从 ${word} 推断。`
          : '先试第 1 格，点选 panda 的首字母。',
        answer: letter,
        hint: `as in 后面的单词用来举例。${word} 的第一个字母和 ${other} 一样。`,
        why:
          i === 3
            ? 'PIER 拼出来了！pier 指伸向海里的码头。'
            : `${word} 和 ${other} 都以 ${letter} 开头。`,
      })),
      {
        line: '“Fifteen. One, five. Not fifty.”',
        task: '核对数字，补全见面地点。',
        answer: '15',
        options: [
          ['50', '50', 'fifty 是五十。朋友又把两位数字分开念了一遍。'],
          ['51', '51', 'one 在前，five 在后。'],
          ['15', '15'],
        ],
        why: 'fifteen 是 15，fifty 是 50。逐个复述数字能帮你确认地点。',
      },
    ],
    (n) =>
      picture(
        '海鸥掠过海边的一块拼字站牌',
        shore +
          gull(104, 43, 0.7) +
          gull(181, 26) +
          `
    <path d="M110 102v112m140-112v112" stroke="#986b43" stroke-width="16"/>
    <path d="M108 112v96m140-96v96" stroke="#be8d53" stroke-width="4"/>
    <rect x="12" y="54" width="336" height="98" rx="9" fill="#245776"/>
    <rect x="18" y="60" width="324" height="86" rx="6" stroke="#a2d5d7" stroke-width="2"/>
    ${[...'PIER', '15']
      .map((c, i) => {
        const x = 30 + i * 57;
        return `<rect x="${x}" y="72" width="${i === 4 ? 70 : 47}" height="62" rx="4" fill="${i === n ? '#ffdd8c' : '#fff9e8'}"/>
      <text x="${x + (i === 4 ? 35 : 23.5)}" y="115" fill="${ink}" text-anchor="middle" font-size="32" font-weight="700">${i < n ? c : i === n ? '?' : '·'}</text>`;
      })
      .join('')}
    <path fill="#ffeaa8" d="M138 181h56v-10l27 20-27 20v-10h-56z"/>`,
      ),
    {
      controls: (n) =>
        `<div class="enlab-letters" lang="en">${[
          ['B', 'P', 'D', 'T'],
          ['E', 'Y', 'I', 'A'],
          ['E', 'I', 'A', 'G'],
          ['L', 'N', 'W', 'R'],
        ][n]
          .map((l) => button(l, l, 'enlab-key'))
          .join('')}</div>`,
      finish: 'Meet me at Pier 15!',
    },
  );

  function cat(x, y, size = 1) {
    return `<g transform="translate(${x} ${y}) scale(${size})">
      <path fill="#db8643" d="M-34-11l-1-29 21 14q15-4 28 0l21-14-1 29q5 32-34 32t-34-32"/>
      <path fill="#f2b766" d="M-29-13q29-22 58 0 5 30-29 30t-29-30"/>
      <path d="M-7-27l3 9m12-9-3 9" stroke="#a95b36" stroke-width="5"/>
      <path d="M-21-6q5 6 10 0m23 0q5 6 10 0M-9 6Q0 10 0 1 1 10 9 6" stroke="#59392c" stroke-width="2.6"/>
      <path d="M-20 1l-23-5m24 10-20 4m59-9 23-5M19 6l20 4" stroke="#594337" stroke-width="1.8"/>
      <path fill="#aa4d39" d="M-5-2H5L0 4Z"/></g>`;
  }
  const clockText = (mins) =>
    String(Math.floor(mins / 60) || 12).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
  const routine = lab(
    '给小猫拨闹钟',
    '调一调钟面，按时间顺序安排 Milo 的早晨。每次核对后再拨下一个时间。',
    [
      {
        line: 'Milo gets up at half past six.',
        task: '把钟调到起床时间。',
        answer: 390,
        hint: 'half 指半小时。past 表示已经过了这个整点。',
        why: 'half past six 是 6:30。',
      },
      {
        line: 'He eats at a quarter to seven.',
        task: '接下来，调到早餐时间。',
        answer: 405,
        hint: 'a quarter 是 15 分钟，to 表示距离下一个整点还有多久。',
        why: 'a quarter to seven 是 6:45。',
      },
      {
        line: 'He takes a nap at seven fifteen.',
        task: '最后，调到 Milo 打盹的时间。',
        answer: 435,
        hint: 'seven fifteen 先说小时，再说分钟。',
        why: '7:15 也读作 a quarter past seven，刚过七点一刻。',
      },
    ],
    (n, { mins }) =>
      picture(
        `钟面显示 ${clockText(mins)}，短针表示小时，长针表示分钟`,
        `
    <path fill="#d4edf1" d="M0 0h360v244H0Z"/>${clouds}${gull(42, 76, 0.85)}
    <path d="M0 214h360v30H0z" fill="#eac381"/>
    <path d="M78 216l13-29m138 29-13-29" stroke="#255468" stroke-width="10"/>
    <circle cx="154" cy="114" r="99" fill="#fffdf3" stroke="#337786" stroke-width="10"/>
    ${Array.from({ length: 60 }, (_, i) => `<path transform="rotate(${6 * i} 154 114)" d="M154 25v${i % 5 ? 3 : 7}" stroke="#3c7886" stroke-width="${i % 5 ? 1.4 : 3}"/>`).join('')}
    ${Array.from({ length: 12 }, (_, i) => caption(i || 12, 120 - 71 * Math.cos((i * Math.PI) / 6), 154 + 71 * Math.sin((i * Math.PI) / 6))).join('')}
    <path d="M154 114v-40" transform="rotate(${mins / 2} 154 114)" stroke="#173e57" stroke-width="8"/>
    <path d="M154 114v-58" transform="rotate(${(mins % 60) * 6} 154 114)" stroke="#c95436" stroke-width="5"/>
    <circle cx="154" cy="114" r="6" fill="#d37535"/>
    <path d="M283 211q34 9 42-6t-5-38" stroke="#cb753d" stroke-width="12"/>
    <ellipse cx="287" cy="188" rx="32" ry="31" fill="#d68a45"/>
    <path d="M271 212v-17m22 17v-17" stroke="#f9d08b" stroke-width="13"/>
    ${cat(280, 152, 0.84)}${n === 3 ? caption('Z z z', 97, 309) : ''}
    <rect x="110" y="202" width="88" height="35" rx="6" fill="#194760"/>
    <text x="154" y="226" fill="#fffdf3" font-size="20" font-weight="650" text-anchor="middle">${clockText(mins)}</text>`,
      ),
    {
      init: () => ({ mins: 360 }),
      controls: () =>
        `<div class="enlab-dial">${[
          ['hour', 60, '小时'],
          ['min', 15, '分钟'],
        ]
          .map(
            ([key, amount, label]) => `
      <div>${button(key + '-', '−', 'enlab-key', `aria-label="减${amount === 60 ? 1 : amount}${label}"`)}<span>${amount === 60 ? 1 : amount} ${label}</span>
      ${button(key + '+', '+', 'enlab-key', `aria-label="加${amount === 60 ? 1 : amount}${label}"`)}</div>`,
          )
          .join('')}</div>${button('check', '核对时间', 'enlab-go')}`,
      pick(n, s, key, round) {
        if (key === 'check')
          return s.mins === round.answer
            ? passed(round.why)
            : retry(`现在是 ${clockText(s.mins)}。${round.hint}`);
        s.mins = (s.mins + 720 + { 'hour-': -60, 'hour+': 60, 'min-': -15, 'min+': 15 }[key]) % 720;
        return { message: `钟面已调到 ${clockText(s.mins)}。` };
      },
      finish: 'It’s a quarter past seven.',
    },
  );

  const now = lab(
    '给海边短片配字幕',
    '看画面，帮播音员补齐三句英文解说。留意动作和主语的单复数。',
    [
      {
        line: 'The dog ___ the cart.',
        task: '先看看小狗的前爪。',
        answer: 'push',
        why: '眼前一只狗正推着车，用 is pushing。',
        options: [
          ['pull', 'is pulling', 'pull 是拉。小狗在车后面，爪子搭在扶手上。'],
          ['push', 'is pushing'],
          ['are', 'are pushing', '动作判断对了。主语 The dog 是单数。'],
        ],
      },
      {
        line: 'The cat ___.',
        task: '给车里的小猫配一句解说。',
        answer: 'sleep',
        why: '现在正在发生的动作，用 be 动词和动词的 -ing 形式。',
        options: [
          ['sleep', 'is sleeping'],
          ['run', 'is running', 'run 是跑。车里的猫闭着眼睛。'],
          ['base', 'is sleep', 'is 后要接 sleep 的 -ing 形式。'],
        ],
      },
      {
        line: 'Two birds ___.',
        task: '抬头看看天上的两只鸟。',
        answer: 'fly',
        why: '两只鸟是复数，正在飞用 are flying。fly 加 -ing 时保留 y。',
        options: [
          ['one', 'is flying', 'Two birds 是复数，不能用 is。'],
          ['swim', 'are swimming', 'swim 是游泳。两只鸟都在空中。'],
          ['fly', 'are flying'],
        ],
      },
    ],
    () =>
      picture(
        '一只小狗正推着小车，车里的猫正在睡觉，空中飞着两只鸟',
        shore +
          `
    <g class="enlab-birds">${gull(122, 42, 1.3)}${gull(174, 63, 1.1)}</g>
    <path d="M0 215h360v29H0z" fill="#e3c389"/><path d="M73 228h247" stroke="#c59f64" stroke-width="6"/>
    <g class="enlab-cart">
      <path d="m71 173-17 35m40-34 22 34" stroke="#b77341" stroke-width="15"/>
      <path d="M48 174q-19-1-22-22" stroke="#d38342" stroke-width="11"/>
      <path fill="#d59054" d="M92 110q-34 13-45 56-3 18 14 23 27 10 38-13l21-55Z"/>
      <path fill="#eeb976" d="M85 63q25-18 51 4l8 14h17q10 1 4 19-6 22-44 23t-46-22Z"/>
      <path fill="#875031" d="M102 61q-21-16-35 12l-23 35q-5 12 14 13 28 1 44-60"/>
      <circle cx="128" cy="77" r="4" fill="#402e27"/><ellipse cx="163" cy="85" rx="8" ry="6" fill="#402e27"/>
      <path d="M136 98q8 11 18 6" stroke="#80462f" stroke-width="3"/>
      <path d="M87 119l28 16" stroke="#c04a38" stroke-width="10"/>
      <path d="M143 130h29l20 69h105" stroke="#375268" stroke-width="8"/>
      <path d="M106 150l40-19M84 147l54-17" stroke="#eda958" stroke-width="13"/>
      <ellipse cx="246" cy="152" rx="50" ry="27" fill="#e9a55d"/>${cat(263, 126, 0.87)}
      <path d="M171 145h154l-18 48H185z" fill="#36889c"/>
      <path d="M171 145h154" stroke="#1d627e" stroke-width="8"/>
      <path d="m235 166 8 7 12-14" stroke="#d9f0d7" stroke-width="5"/>
      <g fill="#fff8d8" stroke="#314c60" stroke-width="8"><circle cx="202" cy="210" r="14"/><circle cx="290" cy="210" r="14"/></g>
      <text x="288" y="79" font-size="20" fill="#24516a" font-style="italic">z Z</text>
    </g>`,
      ),
    { finish: 'They’re having a lovely day!' },
  );

  const food = {
    slice: [
      'Slice',
      '一片面包',
      `<path fill="#fce2a3" stroke="#ad642b" stroke-width="5" d="M14 27q-9-4-5-13Q16 3 36 5t23 13q1 7-6 10v27H14Z"/><path d="M22 18q5-5 13-3" stroke="#ffeecc" stroke-width="6"/>`,
    ],
    loaf: [
      'Loaf',
      '一整条面包',
      `<path fill="#d78b43" d="M2 32Q8 6 41 10q20 2 24 21v11L27 56 2 45z"/><path fill="#ffe1a0" stroke="#b96830" stroke-width="4" d="M27 36q3-18 19-18t18 16v11L27 56Z"/><path d="M15 23q4-9 11-10m-3 15q4-10 11-12" stroke="#ffe9b2" stroke-width="4"/>`,
    ],
    tea: [
      'Tea',
      '一杯茶',
      `<path d="M52 22q23-2 7 17l-9 3" stroke="#33768b" stroke-width="5"/><path fill="#478ca2" d="M6 21h49q0 30-14 33H20Q6 49 6 21"/><ellipse cx="30" cy="20" rx="23" ry="6" fill="#ab6239" stroke="#fff7de" stroke-width="3"/><path d="M21 10q-5-3 0-8m15 8q-5-3 0-8" stroke="#76a4b1" stroke-width="3"/>`,
    ],
    water: [
      'Water',
      '一杯水',
      `<path fill="#f0fcf6" stroke="#367a93" stroke-width="3" d="M12 5h42l-3 50H15Z"/><path fill="#95d2de" d="M16 24q12 5 34 0l-2 27H18Z"/><path stroke="#fff" stroke-width="4" d="M22 20l1 19"/>`,
    ],
  };
  const cafe = lab(
    '给海湾咖啡馆配餐',
    '点一下餐品加一份，按客人的要求备好早餐并选择用餐方式。',
    [
      {
        line: 'Two slices of bread and a cup of tea, please. To go.',
        task: '点选菜单，按要求配齐餐品。',
      },
    ],
    (n, s) => `<div class="enlab-menu">
    <div class="enlab-awning"></div>
    <div class="enlab-food">${Object.entries(food)
      .map(([key, [word, name, art]]) => {
        const count = s.items.filter((k) => k === key).length;
        return button(
          key,
          picture(name, art, '', 68, 60) + `<span lang="en">${word}</span><b>× ${count}</b>`,
          count ? 'enlab-active' : '',
          `aria-label="${word}，${name}，已选 ${count} 份" ${n ? 'disabled' : ''}`,
        );
      })
      .join('')}</div>
    <div class="enlab-serve">${[
      ['here', 'For here'],
      ['go', 'To go'],
    ]
      .map(([key, name]) =>
        button(key, name, '', `lang="en" aria-pressed="${s.wrap === key}" ${n ? 'disabled' : ''}`),
      )
      .join('')}</div>
    </div>`,
    {
      heading: '顾客点单',
      init: () => ({ items: [], wrap: null }),
      controls: (n, s) =>
        `<div class="enlab-pair">${button('undo', '撤回一份', 'enlab-key', s.items.length ? '' : 'disabled')}${button('check', '核对订单', 'enlab-go')}</div>`,
      pick(n, s, key) {
        if (key === 'here' || key === 'go') s.wrap = key;
        else if (key === 'undo') s.items.pop();
        else if (key === 'check') {
          if (s.items.includes('loaf')) return retry('a loaf 是一整条面包，slice 才是切下来的一片。');
          if (s.items.includes('water')) return retry('water 是水，顾客点的是 tea。');
          if (s.items.filter((i) => i === 'slice').length !== 2)
            return retry('two slices 指两片。再数数面包。');
          if (s.items.filter((i) => i === 'tea').length !== 1)
            return retry('a cup of tea 指一杯茶。查看杯子的数量。');
          if (s.wrap !== 'go') return retry('餐品配齐了。客人说 To go，想把早餐带走。');
          return passed('面包按片数，茶按杯数。To go 表示带走，For here 表示堂食。');
        } else {
          if (s.items.length >= 5) return retry('餐盘满了。可以逐份撤回，或重新开始。');
          s.items.push(key);
        }
        const summary = Object.entries(food).flatMap(([key, [name]]) => {
          const count = s.items.filter((item) => item === key).length;
          return count ? [`${name} × ${count}`] : [];
        });
        if (s.wrap) summary.push(s.wrap === 'go' ? 'To go' : 'For here');
        return { message: summary.join(' · ') };
      },
      finish: 'Here’s your order. Enjoy!',
    },
  );

  function raincoat(x, blue, long) {
    const bottom = long ? 184 : 159;
    return `<g transform="translate(${x} 0)">
      <path d="M-4 21q0-8 7-7t0 13v19" stroke="#765a43" stroke-width="3"/>
      <path fill="${blue ? '#316289' : '#c6802e'}" d="M-21 57q0-23 21-23t21 23v23h-42Z"/>
      <path fill="${blue ? '#4e94b4' : '#f5b53f'}" d="M-20 55l-18 12-15 56 14 6 13-31-6 ${bottom - 98}h64l-6-${bottom - 98} 13 31 14-6-15-56-18-12-20 15Z"/>
      <path d="M0 72v${bottom - 74}m-22-${bottom - 126}h13m18 0h13" stroke="#fbf4d7" stroke-width="2.6"/>
      <path d="M-17 59l9 23m25-23L8 82" stroke="#fbf4d7" stroke-width="2"/>
      <path d="M-5 107h3m-3 9h3" stroke="#f6d588" stroke-width="3.5"/>
    </g>`;
  }
  const shop = lab(
    '挑一件合身的雨衣',
    '看清长短和颜色，挑出顾客想试的那一件，再帮她核对尺码和价格。',
    [
      {
        line: 'May I try on the shorter blue one?',
        task: '点选雨衣下的价签。',
        answer: 'short',
        miss: { yellow: '颜色也要匹配，blue 指蓝色。', long: 'shorter 指两件中较短的那一件。' },
        why: 'one 代替前面提过的单件商品，这里指雨衣。',
      },
      {
        line: 'Do you have it in medium?',
        task: '给选中的雨衣别上合适的尺码签。',
        answer: 'm',
        why: 'medium 是中码，缩写为 M。',
        options: [
          ['l', 'L', 'L 是 large，表示大码。'],
          ['m', 'M'],
          ['s', 'S', 'S 是 small，表示小码。'],
        ],
      },
      {
        line: 'The short blue one is ___ than the long one.',
        task: '比较两件蓝色雨衣的价格。',
        answer: 'cheap',
        why: '£18 小于 £26。比较两件商品时，用 cheaper than 表示比另一件便宜。',
        options: [
          ['much', 'more expensive', 'more expensive 表示更贵。比较两个蓝色价签。'],
          ['cheapest', 'the cheapest', '句子里有 than，是两件之间的比较。'],
          ['cheap', 'cheaper'],
        ],
      },
    ],
    (n) =>
      picture(
        '衣架上挂着三件雨衣，从左到右是蓝色长款、黄色短款和蓝色短款',
        `
    <path fill="#dfefeb" d="M0 0h360v244H0Z"/><path d="M0 17h360" stroke="#9b704d" stroke-width="8"/>
    <path fill="#efd9ab" d="M0 203h360v41H0Z"/>
    ${raincoat(61, true, true)}${raincoat(180, false, false)}${raincoat(299, true, false)}
    ${n >= 2 ? `<circle cx="314" cy="97" r="14" fill="#fff5c6"/>${caption('M', 103, 314)}` : ''}`,
        [
          ['long', '蓝色长款', 26],
          ['yellow', '黄色短款', 22],
          ['short', '蓝色短款', 18],
        ]
          .map(([key, name, num], i) =>
            n
              ? `<span class="enlab-tag ${i !== 2 ? 'enlab-faded' : ''}" style="left:${(61 + i * 119) / 3.6}%">£${num}</span>`
              : spot(key, '£' + num, name + ' £' + num, (61 + i * 119) / 3.6, 87, 'enlab-badge'),
          )
          .join(''),
      ),
    { finish: 'I’ll take the shorter blue one.' },
  );

  // Directions are relative to the traveller, including after the second turn.
  const route = [7, 4, 1, 2, 5];
  const xAt = (i) => 56 + 104 * (i % 3),
    yAt = (i) => 44 + 95 * Math.floor(i / 3);
  const tree = (x, y) =>
    `<path d="M${x} ${y}v14" stroke="#856348" stroke-width="4"/><circle cx="${x}" cy="${y}" r="12" fill="#6ba777"/><circle cx="${x - 4}" cy="${y - 5}" r="8" fill="#9eca70"/>`;
  function building(x, y, shop) {
    return `<g transform="translate(${x} ${y})">
      <path fill="#fff2cf" d="M-27-4V24h54V-4Z"/><path fill="#538697" d="M-20 3h17v13h-17ZM6 2h11v22H6Z"/>
      <path fill="${shop ? '#c36043' : '#d18a43'}" d="M-33-3l9-17h48l9 17z"/><path d="M-26-5h52" stroke="#fce4b2" stroke-width="5" stroke-dasharray="8 7"/>
    </g>`;
  }
  const directions = lab(
    '沿海湾找到书店',
    '从橙色箭头出发，每次点相邻的一个路口。转弯后，左右方向也跟着变。',
    [
      {
        line: 'Walk straight to the café.',
        task: '先沿箭头走到咖啡馆旁的路口。',
        answer: '4',
        hint: '箭头朝上，straight 要沿当前方向直走。',
        why: 'to 表示到达。现在你在 Café 旁。',
      },
      {
        line: 'Go past the café to the park.',
        task: '经过咖啡馆，继续走到公园旁。',
        answer: '1',
        hint: 'go past 表示走过。沿原方向继续走。',
        why: 'past 表示经过。现在公园在你左手边。',
      },
      {
        line: 'Turn right at the park.',
        task: '在公园旁向右转，走到下一个路口。',
        answer: '2',
        hint: '面朝图的上方时，右手边在图的右侧。',
        why: '右转后箭头朝向图的右侧。',
      },
      {
        line: 'Turn right again. The bookshop is on your left.',
        task: '再右转一次，点书店旁的路口。',
        answer: '5',
        hint: '现在正朝右走，再向右转，会朝图的下方走。',
        why: '面朝图的下方时，左手边就是图的右侧。书店在你的左边。',
      },
    ],
    (n) => {
      const current = route[n];
      const adjacent = Array.from({ length: 9 }, (_, i) => i).filter(
        (i) => Math.abs(xAt(i) - xAt(current)) / 104 + Math.abs(yAt(i) - yAt(current)) / 95 === 1,
      );
      const marker = [
        '下排中间，朝上',
        '中排中间，朝上',
        '上排中间，朝上',
        '上排右侧，朝右',
        '中排右侧，朝下',
      ][n];
      return picture(
        `海湾小镇路网。你在${marker}。咖啡馆靠近中央，公园靠近上排中间，书店在中排右侧路口以东。`,
        `
      <path fill="#cbe2c0" d="M0 0h360v280H0Z"/>
      <path fill="#8ac5d4" d="M302 0h58v280h-71q33-62 28-111l25-46Q314 60 302 0Z"/>
      <path d="M0 44h293M0 139h305M0 234h285M56 0v280M160 0v280M264 0v280" stroke="#fff8e4" stroke-width="24"/>
      <path d="M0 44h293M0 139h305M0 234h285M56 0v280M160 0v280M264 0v280" stroke="#d9c896" stroke-width="2" stroke-dasharray="5 7"/>
      ${tree(89, 20)}${tree(106, 15)}${tree(123, 19)}${tree(212, 96)}${tree(195, 77)}${tree(229, 81)}${tree(112, 179)}${tree(92, 192)}${tree(22, 70)}
      <path d="M81 44h53" stroke="#fff8e4" stroke-width="21"/>
      ${caption('Park', 50, 107)}${building(109, 100, false)}${caption('Café', 145, 109)}
      ${building(316, 102, true)}${caption('Books', 145, 320)}${building(213, 183, true)}
      <path d="M320 198h26m-19 9h17m-6-137h18M312 254h27" stroke="#f3fffa" stroke-width="3"/>
      <polyline points="${route
        .slice(0, n + 1)
        .map((i) => xAt(i) + ',' + yAt(i))
        .join(' ')}" stroke="#b45830" stroke-width="4.6" stroke-dasharray="4 8"/>
      <g transform="translate(${xAt(current)} ${yAt(current)}) rotate(${[0, 0, 0, 90, 180][n]})">
        <circle r="18" fill="#fff7dd" stroke="#b45830" stroke-width="2"/>
        <path d="M0-12 10 10 0 6-10 10Z" fill="#c05230"/>
      </g>`,
        n === 4
          ? ''
          : adjacent
              .map((i) =>
                spot(
                  i,
                  '',
                  ['上排', '中排', '下排'][Math.floor(i / 3)] +
                    ['左侧', '中间', '右侧'][i % 3] +
                    '路口' +
                    ({ 1: '，公园旁', 4: '，咖啡馆旁', 5: '，书店旁' }[i] || ''),
                  xAt(i) / 3.6,
                  yAt(i) / 2.8,
                  'enlab-crossing',
                ),
              )
              .join(''),
        360,
        280,
      );
    },
    { finish: 'Here’s the bookshop!' },
  );

  const trains = [
    ['A12', '09:00', '09:50', '3'],
    ['B07', '09:10', '09:40', '2'],
    ['C20', '09:20', '09:55', '7'],
  ];
  const travel = lab(
    '在车站追踪变更',
    '三趟列车都开往 Port Bay。先读车次表，再根据两次广播更新手中的车票。',
    [
      {
        line: 'Which train arrives first?',
        task: '早上 8:45，点选最早到达的车次。',
        answer: 'B07',
        hint: 'Dep. 是发车，Arr. 是到达。看看 Arr. 下的三个时刻。',
        why: 'B07 在 9:40 到达。最早出发的车不一定最早到。',
      },
      {
        line: '“The 9:10 train now leaves from Platform 5, not 2.”',
        task: '按广播选择新的站台。',
        answer: 'p5',
        why: 'now 提示信息有变。站台从 2 号改到了 5 号。',
        options: [
          ['p2', 'Platform 2', 'not 2 明确排除了原来的站台。'],
          ['p5', 'Platform 5'],
          ['p7', 'Platform 7', '7 号站台是 C20 的。留意刚才选的车次。'],
        ],
      },
      {
        line: '“Train B07 is running ten minutes late.”',
        task: '车票上的预计发车时间要改到几点？',
        answer: 'late',
        why: 'late 表示晚点。原定发车时间 9:10 向后推 10 分钟，预计 9:20 发车。',
        options: [
          ['same', '09:10', '这是原定的发车时间。'],
          ['arr', '09:50', '这是把晚点加到了到达时间上。要看 Dep.。'],
          ['late', '09:20'],
        ],
      },
    ],
    (n) => `<div class="enlab-station" lang="en">
    ${picture(
      '驶往海湾的列车',
      `<path fill="#d8eff1" d="M0 0h360v73H0Z"/>${clouds}${gull(185, 16, 0.7)}
      <path d="M0 69h360" stroke="#527684" stroke-width="8"/>
      <path fill="#fff7dd" d="M0 26h255q22 0 46 23l12 13H0Z"/>
      <path fill="#b14d39" d="M0 52h304l9 10H0Z"/>
      <path fill="#266180" d="M0 32h223v14H0zM239 32h31l22 14h-53Z"/>
      <path d="M33 32v14m33-14v14m33-14v14m33-14v14m33-14v14m33-14v14" stroke="#fff7dd" stroke-width="6"/>`,
      '',
      360,
      73,
    )}
    <div class="enlab-rail"><b>Harbour → Port Bay${n ? ' · Schedule' : ''}</b>
      <div class="enlab-train"><span>Train</span><span>Dep.</span><span>Arr.</span><span>Plat.</span></div>
      ${trains
        .map(([id, dep, arr, p]) => {
          const fields = [id, dep, arr, p].map((f) => `<span>${f}</span>`).join('');
          return n
            ? `<div class="enlab-train ${id === 'B07' ? 'enlab-selected' : ''}">${fields}</div>`
            : button(id, fields, 'enlab-train');
        })
        .join('')}
    </div>
    ${n ? `<div class="enlab-ticket"><b>B07</b> <span>Dep. ${n === 3 ? '<s>09:10</s> 09:20' : '09:10'}</span> <span>Plat. ${n >= 2 ? '<s>2</s> 5' : '2'}</span></div>` : ''}
  </div>`,
    { finish: 'B07 · 09:20 · Platform 5' },
  );

  const frames = [
    ['pose', 'We smiled at the camera.', '爷爷戴着帽子，朝镜头微笑'],
    ['jump', 'A squirrel jumped onto Grandpa’s hat.', '松鼠跳到爷爷的帽子上'],
    ['snap', 'The camera took a photo of the squirrel.', '相机拍下帽子上的松鼠'],
    ['run', 'The squirrel ran back to its tree.', '松鼠沿树干跑了回去'],
  ];
  function snapshot(i) {
    const squirrel = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.88)">
      <path d="M-6 4q-19-4-13-17t-2-12q-13 3-1 12" stroke="#b75c2d" stroke-width="10"/>
      <path fill="#c67238" d="M-9 7q-5-11 6-16l4-12 5 6q13-3 13 8l-8 6-1 10Z"/>
      <path d="M8 2h6" stroke="#ffe2ab" stroke-width="4"/><circle cx="11" cy="-10" r="1.8" fill="#2d2b2e"/>
    </g>`;
    const grandpa = `<path fill="#f1be8a" d="M44 64q5 42 36 43 32 0 36-43"/>
      <path fill="#c59c53" d="M51 57l8-23h43l7 23z"/><path d="M40 60h80" stroke="#916544" stroke-width="10"/>
      <path d="M52 72h55m-42 3v2m28-2v2M71 91q9 9 18 0" stroke="#503831" stroke-width="3"/>
      <g fill="#eef8ed" stroke="#54403c" stroke-width="3"><circle cx="65" cy="75" r="9"/><circle cx="93" cy="75" r="9"/></g>
      <path d="M65 74v3m28-3v3" stroke="#48312d" stroke-width="3.5"/>`;
    return picture(
      frames[i][2],
      `<path fill="#d7ece7" d="M0 0h160v106H0Z"/>
      <path d="M0 70q48-19 90-6t70-8v50H0Z" fill="#88be79"/>
      <path fill="#936744" d="M12 0h22l-6 31 16 61H22L11 33Z"/>
      ${i === 3 ? squirrel(44, 57, -88) : grandpa}${i === 1 || i === 2 ? squirrel(85, 28) : ''}
      ${i === 2 ? ' <path d="M8 29V9h23m96 0h24v20M8 74v23h23m96 0h24V74" stroke="#fff" stroke-width="5"/><path d="M130 24l4 9 9 3-9 3-4 10-3-10-9-3 9-3z" fill="#fffacb"/>' : ''}`,
      '',
      160,
      106,
    );
  }
  const past = lab(
    '重排松鼠抢镜的故事',
    '相册顺序乱了。读每句英文旁白，依次点选照片，讲清故事的起因、经过和结尾。',
    [
      {
        line: 'First, we were posing for a photo.',
        task: '找出松鼠还没出现时的照片。',
        answer: 'pose',
        hint: 'were posing 表示当时正在摆姿势。这时松鼠还没跳上帽子。',
        why: 'were posing 描写故事开始时正在进行的动作。',
      },
      {
        line: 'Suddenly, something landed on his hat!',
        task: '爷爷的帽子上突然多了什么？',
        answer: 'jump',
        hint: 'suddenly 表示突然。先发生了令大家意外的事，才有下一张照片。',
        why: 'jumped 是一般过去时，表示突然发生的动作。',
      },
      {
        line: 'Then we heard a click.',
        task: '咔嚓一声，是谁在工作？',
        answer: 'snap',
        hint: 'click 是快门声。相机拍下了帽子上的小客人。',
        why: 'take 的过去式是 took。Then 把先后发生的事连起来。',
      },
      {
        line: 'Finally, it went home.',
        task: '点出故事的结尾。',
        answer: 'run',
        why: 'run 的过去式是 ran。可以用 First、Then、Finally 串起整个故事。',
      },
    ],
    (n) =>
      `<div class="enlab-film">${[2, 0, 3, 1]
        .map((i) => {
          const [key, line] = frames[i];
          return button(
            key,
            snapshot(i) + `<span lang="en">${line}</span>${n > i ? `<b>${i + 1}</b>` : ''}`,
            '',
            n > i ? 'disabled' : '',
          );
        })
        .join('')}</div>`,
    { finish: 'What a surprise!' },
  );

  const plans = lab(
    '在日历上改约观星',
    '按朋友发来的消息在日历上点选时间。每次改约，都要确认日期和钟点。',
    [
      {
        line: 'Let’s meet on Saturday at seven.',
        task: '先标出原来约好的时间，表中都是晚上。',
        answer: 'sat7',
        hint: 'on 后是日期，at 后是钟点。找到 Saturday 和 7 点的交叉格。',
        why: 'on Saturday 表示在周六，at seven 表示在七点。',
      },
      {
        line: 'It’s raining! Same time on Sunday?',
        task: '保留钟点，改到另一天。',
        answer: 'sun7',
        hint: 'same time 表示钟点不变，改到 Sunday 这一列。',
        why: 'same time 指维持原来的七点。日期改成了周日。',
      },
      {
        line: 'Can we meet an hour later?',
        task: '还是这一天，往后推一小时。',
        answer: 'sun8',
        hint: 'later 是更晚，从约定的时刻往后数一小时。',
        why: 'an hour later 从 7 点推迟到 8 点。',
      },
      {
        line: '“Great! See you then.”',
        task: '用一句话确认最终的约定。',
        answer: 'sun',
        why: '改约后，重述星期和钟点，让对方知道你们对时间的理解一致。',
        options: [
          ['old', 'See you at eight on Saturday!', '钟点对了，但星期仍是最初的安排。'],
          ['sun', 'See you at eight on Sunday!'],
          ['hour', 'See you at seven on Sunday!', '日期对了，但最后又推迟了一小时。'],
        ],
      },
    ],
    (n) => `<div class="enlab-calendar">
    ${picture(
      '海边的望远镜和星空',
      `
      <path fill="#214863" d="M0 0h360v92H0Z"/><path fill="#295b74" d="M0 67q63-19 138-5t96-11 126-5v46H0Z"/>
      <path d="M0 85q60-23 160 0t200-10v17H0Z" fill="#123747"/>
      <path d="M76 86l13-44 13 44m-13-44v44" stroke="#e0b678" stroke-width="4"/>
      <path d="M54 62l61-38" stroke="#6db4c1" stroke-width="14"/>
      <path d="M80 46l35-22" stroke="#f4d891" stroke-width="19"/>
      <path d="M110 14l14 22" stroke="#f08c56" stroke-width="6"/>
      ${[
        [37, 22],
        [141, 60],
        [172, 24],
        [225, 38],
        [238, 16],
        [315, 39],
        [287, 17],
        [201, 70],
        [15, 45],
      ]
        .map(
          ([x, y]) =>
            `<path transform="translate(${x} ${y})" d="M0-6l2 4 4 2-4 2-2 5-2-5-4-2 4-2Z" fill="#fff1ba"/>`,
        )
        .join('')}`,
      '',
      360,
      92,
    )}
    <div class="enlab-days" lang="en"><span>p.m.</span><strong>Fri</strong><strong>Sat</strong><strong>Sun</strong>
      ${[6, 7, 8]
        .map(
          (h) =>
            `<span>${h}:00</span>` +
            ['fri', 'sat', 'sun']
              .map((day) => {
                const key = day + h;
                const active = ['', 'sat7', 'sun7', 'sun8', 'sun8'][n] === key;
                return button(
                  key,
                  active ? '✓' : '·',
                  '',
                  `aria-label="${day} ${h} p.m." aria-pressed="${active}" ${n > 2 ? 'disabled' : ''}`,
                );
              })
              .join(''),
        )
        .join('')}
    </div></div>`,
    { finish: 'See you at eight on Sunday!' },
  );

  const details = [
    ['start', 'Show starts at 7:00 p.m.'],
    ['last', 'Last entry at 7:15 p.m.'],
    ['free', 'Free for children under 12.'],
    ['photo', 'No flash photography.'],
  ];
  const read = lab(
    '圈出夜游海报里的证据',
    '先在英文海报里点出判断依据，再根据原文作答。注意年龄和时间的边界。',
    [
      {
        line: 'Lin is 12 today. Can she get in for free?',
        task: '先点出海报中说明免费条件的一行。',
        answer: 'free',
        hint: '找含 free 的一行，看看后面是否有限制。',
        why: '找到了免费条件。接下来要判断 12 岁是否符合。',
      },
      {
        line: 'Is Lin under 12?',
        task: 'Lin 今天刚满 12 岁。',
        answer: 'no',
        options: [
          ['yes', 'Yes.', 'under 12 指小于 12 岁，不包含 12 岁。'],
          ['no', 'No.'],
        ],
        why: 'under 12 不含 12 岁。Lin 不符合这条免费规定。',
      },
      {
        line: 'Lin arrives at 7:10 p.m. Is she too late to enter?',
        task: '点出海报中决定能否入场的一行。',
        answer: 'last',
        miss: { start: '演出开始和停止入场是两件事。找找 entry。' },
        hint: '最后入场时间要看 Last entry。',
        why: '找到了最晚入场时间。试着比较两个时刻。',
      },
      {
        line: 'Can she still enter at 7:10 p.m.?',
        task: '看一看被划线标出的时刻。',
        answer: 'enter',
        options: [
          ['no', 'No. The show has started.', '演出虽然已经开始，但还可以入场。'],
          ['enter', 'Yes. It’s before 7:15.'],
        ],
        why: '7:10 比最晚入场时间早 5 分钟。演出虽已开始，她仍能入场。',
      },
    ],
    (n) => `<div class="enlab-poster" lang="en">
    ${picture(
      '深蓝海水中，一头鲸和小鱼结伴游过',
      `
      <path d="M0 0h360v102H0Z" fill="#195979"/>
      <path d="M0 0h360v18q-33-5-87 3t-99 0q-56-7-105-1t-69-3Z" fill="#307895"/>
      <g class="enlab-whale">
        <path fill="#60b1c1" d="M126 52q24-40 97-19 30 8 48-6-5-10-18-12 14-8 26 3 7-11 24-10-6 13-18 19-5 27-45 43-57 26-104 7-19-9-10-25"/>
        <path fill="#d7f3de" d="M124 64q60 21 112-1-40 28-89 18-19-3-23-17"/>
        <path d="M194 59q13 26 44 24l-20-29" fill="#3897ab"/>
        <circle cx="151" cy="51" r="4" fill="#144866"/>
        <path d="M157 25q-9-18-21-15m23 11q4-19 28-16" stroke="#bde9da" stroke-width="3"/>
      </g>
      ${[
        [38, 52],
        [76, 69],
        [88, 40],
        [293, 74],
        [325, 57],
      ]
        .map(
          ([x, y]) =>
            `<path transform="translate(${x} ${y})" d="M0 0q10-11 22-2l8-6V7l-8-5Q10 11 0 0Z" fill="#ffcd71"/>`,
        )
        .join('')}`,
      '',
      360,
      102,
    )}
    <b>Night at the Aquarium</b>
    ${details.map(([key, label]) => button(key, label, (n >= 1 && key === 'free') || (n >= 3 && key === 'last') ? 'enlab-found' : '', n % 2 || n === 4 ? 'disabled' : '')).join('')}
  </div>`,
    { finish: 'She can enter, but needs a ticket.' },
  );

  const write = lab(
    '拼好一封失物招领邮件',
    '你在渡轮上捡到一本速写本。帮 Lin 写给失物招领处，依次补齐主题、线索和请求。',
    [
      {
        line: 'Subject',
        task: '收件人只看主题就能知道你捡到了什么。',
        answer: 'found',
        why: 'Found 指捡到。主题行写清物品和地点，便于工作人员查找。',
        options: [
          ['lost', 'Lost my sketchbook', 'Lost 表示自己弄丢了。你是捡到的人。'],
          ['found', 'Found a sketchbook on the ferry'],
          ['hi', 'Hello from Lin', '只打招呼，读者看不出邮件的来意。'],
        ],
      },
      {
        line: 'Which ferry? What does the book look like?',
        task: '补充航班时间和失物特征。',
        answer: 'detail',
        why: '写出具体班次和可识别的特征，工作人员才有线索。',
        options: [
          ['detail', 'It was on Friday’s 4 p.m. ferry. The cover is blue.'],
          ['short', 'It is a nice book.', 'nice 是主观评价，缺少可核实的线索。'],
          ['later', 'I often take the ferry.', 'often 只讲习惯，没说具体哪一趟。'],
        ],
      },
      {
        line: 'Where can I hand it in?',
        task: '最后，礼貌地询问把速写本交到哪里。',
        answer: 'where',
        why: '主题点明来意，正文补细节，结尾提出对方能回答的请求。hand it in 表示把它交上去。',
        options: [
          ['who', 'Who likes drawing?', '这个问题没有询问失物上交地点。'],
          ['when', 'When does the next ferry leave?', 'when 询问发船时间。这里要问地点。'],
          ['where', 'Could you tell me where to hand it in?'],
        ],
      },
    ],
    (n) => `<div class="enlab-letter" lang="en">
    <div class="enlab-stamp">
      ${picture(
        '一封贴着帆船邮票的信',
        `<rect x="2" y="2" width="75" height="64" fill="#e5f3e9" stroke="#4992a7" stroke-width="3" stroke-dasharray="3 4"/>
        <path d="M7 40h65v20H7Z" fill="#6bbbc9"/><path d="M17 43h45l-9 8H25Z" fill="#214e68"/>
        <path d="M40 11v32" stroke="#214e68" stroke-width="2"/>
        <path d="M36 14 16 39h20Z" fill="#de7046"/><path d="M44 20v19h15Z" fill="#fffaf0"/>`,
        '',
        80,
        68,
      )}
    </div>
    <b>To</b> Lost &amp; Found
    <div><b>Subject</b> ${n ? 'Found a sketchbook on the ferry' : '<i>1</i>'}</div>
    <p>Hello,</p>
    <p>I found a sketchbook on the ferry. ${n >= 2 ? 'It was on Friday’s 4 p.m. ferry. The cover is blue.' : '<i>2</i>'}</p>
    <p>${n >= 3 ? 'Could you tell me where to hand it in?' : '<i>3</i>'}</p>
    <p>Thank you,<br>Lin</p></div>`,
    { finish: 'Your draft is ready!' },
  );

  window.SubjectLabs ||= {};
  window.SubjectLabs.english = {
    hello,
    clarify,
    routine,
    now,
    cafe,
    shop,
    directions,
    travel,
    past,
    plans,
    read,
    write,
  };
})();
