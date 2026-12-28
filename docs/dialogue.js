'use strict';
// Spoken lines are fixed course text. No microphone, API key or uploaded recordings.
window.EnglishDialogue = (() => {
  let active;
  function stop(cancel = true) {
    if (!active) return;
    const { button, controller, message } = active;
    active = null;
    button.classList.remove('speaking');
    button.setAttribute('aria-pressed', 'false');
    message.textContent = '';
    if (cancel) controller.abort();
  }
  const sound = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg>';
  const hasPack = () => !!(window.EnglishVoice && window.AudioContext && window.WebAssembly && window.DecompressionStream);
  const available = () => hasPack() || !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
  async function speak(button, text, message, slow, reply = 0) {
    const offline = hasPack();
    const same = active?.button === button;
    stop();
    if (same) return;
    const controller = new AbortController();
    const { signal } = controller;
    active = { button, controller, message };
    button.classList.add('speaking');
    button.setAttribute('aria-pressed', 'true');
    message.textContent = '';
    let voices = [];
    try {
      voices = window.speechSynthesis?.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang)) || [];
    } catch { /* The bundled voices also work without a speech service. */ }
    const local = voices.filter(v => v.localService);
    const pool = local.length ? local : voices;
    const chosen = pool[reply] || pool[0];
    const device = () => new Promise((resolve, reject) => {
      const voice = new SpeechSynthesisUtterance(text);
      if (chosen) voice.voice = chosen;
      voice.lang = chosen?.lang || 'en-US';
      voice.rate = slow ? 0.72 : 0.95;
      const cancel = () => {
        speechSynthesis.cancel();
        resolve();
      };
      signal.addEventListener('abort', cancel, { once: true });
      voice.onend = resolve;
      voice.onerror = reject;
      speechSynthesis.speak(voice);
    });
    const bundled = () => {
      message.textContent = '正在使用离线英语语音包';
      return window.EnglishVoice.play(text, reply, slow, signal);
    };
    const nativeFirst = local.length > 0 || !offline;
    try {
      try {
        await (nativeFirst ? device() : bundled());
      } catch (error) {
        if (signal.aborted) return;
        if (nativeFirst && offline) await bundled();
        else if (!nativeFirst && chosen) {
          message.textContent = '正在使用设备语音';
          await device();
        } else throw error;
      }
      if (!signal.aborted) stop(false);
    } catch {
      if (signal.aborted) return;
      stop(false);
      message.textContent = '暂时无法朗读。请重试，或检查离线语音包是否完整。';
    }
  }
  function render(root, scene, { icon, shuffle, art }) {
    const { title, partner, turns } = scene;
    let round = 0, order, solved, plain = true, slow = false, review = false;
    const supported = available();
    const play = (i, who) => supported
      ? `<button type="button" class="en-play" data-play="${i}" aria-pressed="false" aria-label="朗读第${Math.floor(i/2)+1}轮${who}的句子" title="朗读或停止">${sound}</button>`
      : '';
    root.innerHTML = `<div class="en-head">
      <div><small>情景对话 <span></span> <b></b></small><h2>${title}</h2></div>${art}
      </div><div class="en-tools">
      <button data-mode="act" aria-pressed="true">选句接话</button>
      <button data-mode="review" aria-pressed="false">逐句跟读</button>
      ${supported ? `<button class="en-speed" aria-pressed="false">慢速</button>` : ''}
      </div><div class="en-body" tabindex="-1"></div>
      <small class="en-audio" role="status">${supported ? '' : '此浏览器没有朗读功能，可看原文练习。'}</small>`;
    const body = root.querySelector('.en-body');
    const message = root.querySelector('.en-audio');
    const progress = root.querySelector('.en-head b');
    function speakLine(button) {
      const i = Number(button.dataset.play);
      const t = turns[Math.floor(i / 2)];
      return speak(button, i % 2 ? t.reply : t.line, message, slow, i % 2);
    }
    function line(i, who, en, zh, hidden = false) {
      return `<div class="en-line ${i % 2 ? 'en-you' : ''}">${play(i, who)}
        <div><b>${who}</b>
        <p lang="en" ${hidden ? 'hidden' : ''}>${en}</p>
        <span class="en-zh" ${hidden ? '' : 'hidden'}>${zh}</span>
        <button class="en-reveal" aria-expanded="false">${hidden ? '核对英文' : '看中文'}</button></div></div>`;
    }
    function start() {
      order = shuffle([0, 1, 2]);
      solved = false;
    }
    function draw() {
      stop();
      for (const mode of root.querySelectorAll('[data-mode]'))
        mode.setAttribute('aria-pressed', (mode.dataset.mode === 'review') === review);
      if (review) {
        progress.textContent = '跟读';
        body.innerHTML = `<div class="en-review-tools"><p>先练习朗读，再遮住英文，看中文自己说。</p>
          <button class="en-hide">${plain ? '遮住我的台词' : '显示我的台词'}</button></div>
          ${turns.map((t,i) => line(2*i, partner, t.line, t.meaning)
            + line(2*i+1,'你', t.reply, t.translation, !plain)).join('')}
          <button class="en-again">${icon('retry',16)}重新接话</button>`;
        return;
      }
      progress.textContent = `第 ${round + 1} / ${turns.length} 轮`;
      const t = turns[round];
      const choices = [t.reply, ...t.others.map(a => a[0])];
      body.innerHTML = line(2 * round, partner, t.line, t.meaning) +
        `<p class="en-goal">${t.goal}</p>
        <div class="en-options">${order.map((id, i) => `<button data-pick="${id}" lang="en">
          <span>${'ABC'[i]}</span>${choices[id]}</button>`).join('')}</div>
        <div class="en-hint" role="status"></div>`;
    }
    function pick(button) {
      if (solved) return;
      const id = Number(button.dataset.pick);
      const t = turns[round];
      const hint = body.querySelector('.en-hint');
      if (id) {
        button.classList.add('en-miss');
        hint.textContent = t.others[id - 1][1] + ' 再试一次。';
        return;
      }
      stop();
      solved = true;
      body.querySelector('.en-options').remove();
      hint.classList.add('en-success');
      hint.innerHTML = line(2 * round + 1, '你', t.reply, t.translation)
        + `<p>${icon('check', 16)} ${t.note}</p>
           <button class="en-next">${round + 1 === turns.length ? '跟读完整对话' : '下一轮'}${icon('arrow', 16)}</button>`;
      hint.querySelector('.en-next').focus({ preventScroll: true });
    }
    root.onclick = e => {
      const button = e.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-play')) return speakLine(button);
      if (button.hasAttribute('data-pick')) return pick(button);
      if (button.matches('.en-reveal')) {
        const target = button.previousElementSibling;
        const showEnglish = review && !plain && button.closest('.en-you');
        const item = showEnglish ? target.previousElementSibling : target;
        item.hidden = !item.hidden;
        button.textContent = showEnglish ? (item.hidden ? '核对英文' : '遮住英文') : (item.hidden ? '看中文' : '收起中文');
        button.setAttribute('aria-expanded', !item.hidden);
        return;
      }
      if (button.matches('.en-speed')) {
        slow = !slow;
        button.setAttribute('aria-pressed', slow);
        if (active) {
          const current = active.button;
          stop();
          speakLine(current);
        }
        return;
      }
      if (button.matches('[data-mode]')) {
        if (button.getAttribute('aria-pressed') === 'true') return;
        review = button.dataset.mode === 'review';
        if (!review && solved) start();
      } else if (button.matches('.en-hide')) {
        plain = !plain;
      } else if (button.matches('.en-again')) {
        round = 0;
        review = false;
        start();
      } else if (button.matches('.en-next')) {
        if (round + 1 === turns.length) {
          plain = true;
          review = true;
        } else {
          round++;
          start();
        }
      } else return;
      draw();
      if (!button.isConnected) {
        const focus = button.matches('.en-hide') ? body.querySelector('.en-hide') : body;
        focus.focus({ preventScroll: true });
        if (body.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'start' });
      }
    };
    start();
    draw();
  }
  function index(lessons, lessonLink, icon) {
    const scenes = lessons.filter(l => l.scene);
    return `<section class="en-index">
      <div class="section-head">
        <h2>${icon('flip', 24)}情景对话</h2>
        <a class="link" href="english-print.html">${icon('file', 17)}打印练习册</a>
      </div>
      <p>点喇叭听示范，再遮住台词跟读。设备缺少英语语音时自动使用离线语音包。对话练习不计入成绩。</p>
      <div class="en-scenes">${scenes.map((l, i) => `
        <a href="${lessonLink(l.id)}/dialogue">
          <span>${String(i + 1).padStart(2, '0')}</span>
          <div>${l.scene.title}<small lang="en">${l.subtitle}</small></div>${icon('right', 16)}
        </a>`).join('')}
      </div>
    </section>`;
  }
  return { render, stop, index, sound, speak, available };
})();
