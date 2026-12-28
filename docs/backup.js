'use strict';
// JSON is read on the device. Do not import arbitrary keys or trust strings from a file.
window.studyBackup = ({ course, model, state, key, modal, showModal, showToast, onRestored }) => {
  const format = 'qingya-local-record';
  const rollbackKey = key + '.before-import';
  const summary = (s) => {
    const atlas = model.atlasStatus(s);
    return (
      `已学 ${s.done.length} 节 · 答题 ${s.answered} 次 · 待订正 ${s.errors.length} 题<br>收藏 ${s.fav.length} 张 · 已背 ${Object.keys(s.recall).length} 张 · 笔记 ${Object.keys(s.notes).length} 条` +
      (atlas.total ? `<br>识图已掌握 ${atlas.known} 处 · 待重练 ${atlas.missed} 处` : '') +
      (s.phrases
        ? `<br>已背英语句子 ${Object.values(s.phrases).filter((r) => r.grade === 'good').length} 句`
        : '') +
      (s.labs.length ? `<br>已完成 ${s.labs.length} 项互动任务` : '')
    );
  };
  function snapshot() {
    try {
      const data = JSON.parse(localStorage.getItem(rollbackKey));
      return data ? model.restore(data) : null;
    } catch {
      return null;
    }
  }
  function download() {
    const data = { format, version: 1, course: course.id, exportedAt: new Date().toISOString(), state };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'qingya-' + course.id + '-' + window.Study.day() + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function apply(next, undo) {
    try {
      if (!undo) localStorage.setItem(rollbackKey, JSON.stringify(state));
      localStorage.setItem(key, JSON.stringify(next));
      if (undo) localStorage.removeItem(rollbackKey);
    } catch {
      modal.querySelector('[role="alert"]').textContent = '浏览器无法保存，请先导出备份并检查存储空间。';
      return;
    }
    modal.close();
    onRestored();
    showToast(undo ? '已还原导入前的进度' : '学习记录已恢复');
  }
  function preview(next, undo, stamp) {
    showModal(
      undo ? '恢复导入前的记录' : '确认导入记录',
      `<div class="backup-box">
      <p>${course.subject} · ${course.grade} · ${course.edition}</p>
      <div class="backup-preview"><strong>当前记录</strong><p>${summary(state)}</p></div>
      <div class="backup-preview"><strong>${undo ? '上次导入前' : stamp + ' 导出'}</strong><p>${summary(next)}</p></div>
      <p class="warn">${undo ? '撤销会替换当前记录，导入后新做的练习也会被覆盖。' : '导入将替换本课程的记录。浏览器会保留一份导入前的记录，可在下次导入前还原。'}</p>
      <div class="actions"><button class="btn secondary" id="cancel-import">取消</button><button class="btn primary" id="confirm-import">${undo ? '确认还原' : '确认替换'}</button></div>
      <p role="alert" class="warn"></p>
    </div>`,
    );
    modal.querySelector('#cancel-import').onclick = open;
    modal.querySelector('#confirm-import').onclick = () => apply(next, undo);
  }
  async function read(file, el) {
    if (!file) return;
    const status = modal.querySelector('[role="alert"]');
    try {
      if (file.size > 4 * 1024 * 1024) throw new Error();
      const data = JSON.parse(await file.text());
      if (!modal.open || !el.isConnected) return;
      if (
        data?.format !== format ||
        data.version !== 1 ||
        !data.state ||
        !Number.isFinite(Date.parse(data.exportedAt))
      )
        throw new Error();
      if (data.course !== course.id) {
        status.textContent = '这份记录属于另一门课程，请先切换课程。';
        return;
      }
      const raw = data.state;
      if (
        !['fav', 'done', 'errors'].every((k) => Array.isArray(raw[k])) ||
        !['answered', 'correct'].every((k) => Number.isSafeInteger(raw[k]) && raw[k] >= 0) ||
        !['log', 'days', 'attempts', 'recall', 'notes'].every(
          (k) => raw[k] && typeof raw[k] === 'object' && !Array.isArray(raw[k]),
        )
      )
        throw new Error();
      const next = model.restore(raw);
      if (next.answered !== raw.answered || next.correct !== raw.correct) throw new Error();
      preview(next, false, window.Study.day(new Date(data.exportedAt)));
    } catch {
      status.textContent = '无法识别这份文件。请选择青芽导出的 JSON 记录（最大 4 MB）。';
    } finally {
      el.value = '';
    }
  }
  function open() {
    const last = snapshot();
    showModal(
      '备份与恢复',
      `<div class="backup-box">
      <p>${course.subject} · ${course.grade} · ${course.edition}</p>
      <div class="backup-preview">${summary(state)}</div>
      <p>记录只保存在此浏览器。换设备时，先导出文件，再在新设备上导入。文件含作答记录和个人笔记，请妥善保管。</p>
      <div class="actions">
        <button class="btn primary" id="export-study">导出记录</button>
        <button class="btn secondary" id="import-study">选择备份文件</button>
        <input type="file" id="study-file" accept=".json,application/json" aria-label="选择学习记录">
      </div>
      ${last ? '<button class="link" id="undo-study">还原上次导入前的记录</button>' : ''}
      <p role="alert" class="warn"></p>
    </div>`,
    );
    const input = modal.querySelector('#study-file');
    modal.querySelector('#export-study').onclick = download;
    modal.querySelector('#import-study').onclick = () => input.click();
    input.onchange = () => read(input.files[0], input);
    if (last) modal.querySelector('#undo-study').onclick = () => preview(last, true);
  }
  return open;
};
