'use strict';
// 按期末题型装配，保留原始出处码。一份卷被多个专题使用时，在资料库合并展示。
(() => {
  const { sources: base, language, classic, reading, writing, companions } = window.ChinesePacks;
  const packs = [language, classic, reading, writing];
  const sources = Object.assign({}, base.sources, ...packs.map(p => p.sources), companions.sources);
  const selfCheck = [...base.selfCheck, ...Object.keys(companions.sources).filter(id => sources[id].hasKey)];
  const library = [];
  const byOrigin = new Map();
  for (const [id, source] of Object.entries(sources)) {
    // 书的多个分册共享出版社入口，但各自对应一个文件。
    const key = /^[bu]/.test(id) ? source.file : source.url;
    if (!byOrigin.has(key)) {
      const row = { ...source, id, ids: [], notes: [] };
      library.push(row);
      byOrigin.set(key, row);
    }
    const row = byOrigin.get(key);
    row.ids.push(id);
    if (!row.notes.includes(source.note)) row.notes.push(source.note);
  }

  // 页码是新版六三学制教材中可用于回看的课文或活动起始页，不是专题或教辅的页码。
  const readingList = {
    'l-sound': [2, '春'], 'l-words': [34, '《世说新语》二则'],
    'l-edit': [98, '少年正是读书时'], 'l-lines': [41, '有朋自远方来'],
    'l-friends': [41, '有朋自远方来'], 'l-event': [98, '少年正是读书时'],
    'l-dawn': [71, '朝花夕拾'], 'l-journey': [154, '西游记'],
    'l-compare': [71, '朝花夕拾'], 'l-booktalk': [154, '西游记'],
    'c-poemfill': [15, '古代诗歌四首'], 'c-poemart': [75, '课外古诗词诵读'],
    'c-poemcmp': [155, '课外古诗词诵读'], 'c-prosefill': [62, '《论语》十二章'],
    'c-words': [125, '狼'], 'c-translate': [91, '诫子书'], 'c-compare': [146, '寓言四则'],
    'r-story': [27, '散步'], 'r-person': [82, '回忆我的母亲'],
    'r-words': [2, '春'], 'r-scene': [6, '济南的冬天'],
    'r-title': [24, '秋天的怀念'], 'r-info': [98, '少年正是读书时'],
    'w-task': [39, '学会记事'], 'w-plan': [95, '思路要清晰'],
    'w-pattern': [68, '如何突出中心'], 'w-scene': [129, '记叙与动物的相处'],
    'w-end': [151, '发挥联想和想象'],
  };
  const basis = {
    '方法': ['method', '资料方法', '原资料明确总结的方法，按原意转述'],
    '题例': ['case', '题例拆解', '从原卷题目、答案或评分说明提炼'],
    '考点': ['fact', '考点归纳', '根据教材、原著或复习资料归纳'],
  };
  function buildLesson(l) {
    const [page, text] = readingList[l.id];
    const cards = l.cards.map((c, index) => {
      const extra = companions.related[l.id + ':' + index] || [];
      return { ...c, extra, refs: [...new Set([...c.refs, ...extra.map(([id]) => id)])] };
    });
    const optionReasons = {};
    const quiz = cards.flatMap((card, index) =>
      card.drills.map(({ reasons, ...q }, j) => {
        const key = 's' + (index + 1) + '-' + (j + 1);
        if (reasons) {
          const options = q.kind === 'single' ? q.options.slice(1) : q.wrong;
          optionReasons[l.id + '-' + key] = Object.fromEntries(options.map((o, k) => [o, reasons[k]]));
        }
        return { ...q, key, topicNumber: index + 1 };
      }));
    const cardFilters = cards.map(c => {
      const sources = library.filter(s => s.ids.some(id => c.refs.includes(id)));
      const tags = [basis[c.basis][0], ...sources.map(s => 'from-' + s.id)];
      if (c.refs.some(id => id.startsWith('b'))) tags.push('brush');
      if (c.refs.some(id => id.startsWith('u'))) tags.push('score');
      for (const brand of ['five3', 'msck']) if (sources.some(s => s.brand === brand)) tags.push(brand);
      return tags;
    });
    return {
      ...l, cards, page, subtitle: '教材对照 · ' + text + '　' + page + ' 页',
      points: cards.map(c => [c.name, c.method]),
      prompts: cards.map(c => c.ask), examples: cards.map(c => c.example),
      think: [cards[0].ask, cards[0].frame],
      quiz, optionReasons, topicNumbers: quiz.map(q => q.topicNumber), cardFilters,
    };
  }
  const all = packs.flatMap(p => p.chapters);
  const chapters = ['language', 'poetry', 'classics', 'books', 'modern', 'writing'].map(id => {
    const ch = all.find(c => c.id === id);
    return { ...ch, lessons: ch.lessons.map(buildLesson) };
  });
  (window.courses ||= []).push({
    id: 'zh7a', subject: '语文', grade: '七年级上册', edition: '人教版（统编）', term: '2025 秋',
    title: ['', '语文', '期末冲刺'], intro: '读懂题意，圈画原文，把答案写清楚。',
    subtitle: ['七年级上册', '人教版（统编）'],
    searchHint: '搜炼字、标题作用、53、名师测控、苏州卷……',
    cover: 'assets/chinese-river.svg', sprint: true,
    chapters, sources, library, books: base.books, originals: base.originals, rubrics: base.rubrics, papers: base.papers, brushPages: base.brushPages, selfCheck, basis, companions,
  });
})();
