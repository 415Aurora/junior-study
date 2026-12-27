'use strict';
// Shared constructors for the biology question sets. Each point number is one-based.
(() => {
  const split = (s) => s.split('|');
  const fields = (n, text, answer, why) => ({
    n,
    text,
    answer: split(answer).map((a) => a.split('/')),
    why,
  });
  const fill = (...args) => ({ ...fields(...args), kind: 'fill' });
  const fix = (n, text, answer, why) => ({
    ...fields(n, text + '　改为 □。', answer, why),
    kind: 'revise',
  });
  const judge = (n, text, truth, why) => ({ n, text, truth, why, kind: 'judge' });
  const multi = (n, text, right, wrong, why) => ({
    n,
    text,
    right: split(right),
    wrong: split(wrong),
    why,
    kind: 'multi',
  });
  const pair = (n, text, pairs, why) => ({
    n,
    text,
    pairs: split(pairs).map((p) => p.split('=')),
    why,
    kind: 'match',
  });
  const group = (...args) => ({ ...pair(...args), kind: 'group' });
  const order = (n, text, steps, why) => ({ n, text, steps: split(steps), why, kind: 'order' });
  const brief = (n, text, criteria, why) => ({ n, text, criteria: split(criteria), why, kind: 'short' });
  const table = (n, text, table, answer, why) => ({
    ...fields(n, text, answer, why),
    kind: 'data',
    table: table.split(';').map(split),
  });
  const graph = (n, text, labels, series, answer, why) => {
    const [type, title, xTitle, yTitle] = split(labels);
    const values = split(series).map((s) => {
      const [x, y] = s.split('=');
      return [x, Number(y)];
    });
    return {
      ...fields(n, text, answer, why),
      kind: 'graph',
      chart: { type, title, xTitle, yTitle, values },
    };
  };
  const diagram = (...args) => ({ ...fields(...args), kind: 'diagram' });
  const reading = (n, text, passage, parts, why) => ({
    n,
    text,
    passage,
    why,
    kind: 'reading',
    questions: parts.map(([question]) => question),
    answer: parts.map(([, answer]) => answer.split('/')),
    solutions: parts.map(([, , explanation]) => explanation),
  });
  window.biologyTasks = {
    fill,
    fix,
    judge,
    multi,
    pair,
    group,
    order,
    brief,
    table,
    graph,
    diagram,
    reading,
  };
})();
