'use strict';
// Small self-contained graphs. All values are illustrative classroom examples.
window.studyChart = ({ chart }) => {
  const { type, title, xTitle, yTitle, values } = chart;
  const max = Math.max(...values.map((v) => v[1]));
  const unit = Math.max(1, Math.ceil(max / 4));
  const x = (i) => 58 + i * (292 / (values.length - 1)),
    y = (v) => 180 - (140 * v) / (4 * unit);
  const points = values.map(([label, value], i) => [x(i), y(value), label, value]);
  const ticks = Array.from(
    { length: 5 },
    (_, i) =>
      `<path d="M32 ${y(unit * i)}H376" stroke="#dce7df" stroke-dasharray="4 4"/><text text-anchor="end" x="27" y="${y(unit * i) + 4}">${i * unit}</text>`,
  ).join('');
  const series =
    type === 'bar'
      ? points
          .map(
            ([a, b]) =>
              `<rect x="${a - 17}" y="${b}" width="34" height="${180 - b}" rx="4" fill="#479d86"/>`,
          )
          .join('')
      : `<polyline points="${points.map(([a, b]) => a + ',' + b).join(' ')}" fill="none" stroke="#287b60" stroke-width="3"/>${points.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.5" fill="#fff" stroke="#218567" stroke-width="2.5"/>`).join('')}`;
  const names = points
    .map(
      ([a, b, label, v]) =>
        `<text x="${a}" y="${b - 10}" font-weight="700" fill="#1b5d45">${v}</text><text x="${a}" y="201">${label}</text>`,
    )
    .join('');
  return `<figure class="question-chart"><figcaption>${title}<small>示意数据</small></figcaption>
  <svg viewBox="0 0 400 238" role="img" aria-label="${title}，${xTitle}，${yTitle}。${values.map(([x, y]) => x + ' 为 ' + y).join('，')}">
  <g fill="#415e50" font-size="13"><text x="8" y="16">${yTitle}</text>${ticks}
  <path d="M32 26V180H376" fill="none" stroke="#789b88" stroke-width="1.5"/>
  ${series}<g text-anchor="middle">${names}<text x="204" y="227">${xTitle}</text></g></g></svg>
    <details class="chart-table"><summary>查看数据表</summary><div class="study-table"><table><thead><tr><th scope="col">${xTitle}</th><th scope="col">${yTitle}</th></tr></thead>
    <tbody>${values.map(([name, value]) => `<tr><th scope="row">${name}</th><td>${value}</td></tr>`).join('')}</tbody></table></div></details>
    </figure>`;
};
