'use strict';
// 保留已发布的考点下标和题号。新题按课节另编序号，选项解析绑定文字后再打乱。
(() => {
  const course = window.courses.find(c => c.id === 'geo7a');
  const climatePairs = { rainfall:'54511-48698', factors:'57494-55591', climates:'16716-68816' };
  course.resources = [
    ['geo-review.html', '分章读图卷', '六组情境 · 30 道题 · 可打印', 'map'],
    ['geo-climate.html', '世界气候对照图', '任选两站 · 对比全年气温和降水', 'chart'],
    ['geo-exam.html', '期末综合自测', '覆盖 16 节 · 百分制 · 按失分点复习', 'pen'],
  ];
  course.focusHint = '“加练”覆盖每节全部考点。“读图”围绕一份材料连做 5 题。两者都计入学习报告，完成后不会自动将整节标为学完。';
  for (const l of course.chapters.flatMap(c => c.lessons)) {
    const sheet = window.geoCases.find(t => t.id === l.id);
    if (sheet) {
      l.caseStudy = sheet.questions;
      l.caseTitle = sheet.title;
      l.caseSkills = sheet.skills;
    }
    if (climatePairs[l.id]) l.compare = 'geo-climate.html#' + climatePairs[l.id];
    const { concepts, sources, focus, reasons } = window.geoExtra[l.id];
    for (const [name, desc, question, title, detail, level] of concepts) {
      l.points.push([name, desc]);
      l.prompts.push(question);
      l.examples.push([title, detail]);
      l.guide.push({level, refs: []});
    }
    for (const [name, url, note] of sources) {
      const entry = l.sources.find(s => s[1] === url);
      if (entry) entry[2] += '。' + note;
      else l.sources.push([name, url, note]);
    }
    l.focus = focus.map(({n,...q},i) => ({...q, topicNumber:n, key:'focus'+(i+1)}));
    l.optionReasons = {};
    for (const q of [...l.quiz, ...l.more, ...l.challenge, ...l.focus]) {
      const other = q.kind === 'single' ? q.options.slice(1) : q.wrong;
      if (!other) continue;
      l.optionReasons[l.id+'-'+q.key] = Object.fromEntries(
        other.map((text,i) => [text, reasons[q.key]?.[i]]),
      );
    }
  }
  course.readings.push(
    ['湘教版 · 2025—2026 学年上册全册训练', 'https://zy.21cnjy.com/24523294', '参考光照、经纬网、地形和生活情境等考查方式。读图卷题目和图表由本站另编。'],
    ['日本气象厅 · ClimatView 数据说明', window.geoStations.outline, '实测资料取 1991—2020 年月常年值。各站链接见世界气候对照图。'],
  );
})();
