'use strict';
(() => {
  const catalog = [
    ['初次见面', [
      ['hello', '打招呼，介绍自己和朋友', 'Meeting people'],
      ['clarify', '没听清时怎么问', 'Checking details'],
    ]],
    ['日常生活', [
      ['routine', '聊习惯和时间', 'Daily routines'],
      ['now', '说说眼前发生的事', 'Right now'],
    ]],
    ['逛街点餐', [
      ['cafe', '在咖啡馆点单', 'At the café'],
      ['shop', '试穿、比价和挑选', 'Shopping'],
    ]],
    ['城市出行', [
      ['directions', '问路和指路', 'Finding the way'],
      ['travel', '看懂车次，听懂广播', 'At the station'],
    ]],
    ['故事与计划', [
      ['past', '讲一个过去的故事', 'Telling a story'],
      ['plans', '发出邀请，商量时间', 'Making plans'],
    ]],
    ['读写表达', [
      ['read', '读懂公告和短消息', 'Reading notices'],
      ['write', '写一封清楚的短邮件', 'Writing emails'],
    ]],
  ];

  function lesson([id, name, subtitle]) {
    const { concepts, headers, rows, quiz, more, challenge, ...body } = window.englishLessons[id];
    const bank = (key, items) => items.map(({ n, ...item }, i) => ({
      ...item, key: key + (i + 1), topicNumber: n,
    }));
    return {
      ...body, id, name, subtitle, language: 'en', scene: window.englishScenes[id],
      phrases: (window.englishPhrases?.[id] || []).map((row, i) => {
        const [line, meaning, grammar, pattern, word, task, gap, cue, why] = row;
        return { id: id + '-' + (i + 1), line, meaning, grammar, pattern, word, task, gap, cue, why };
      }),
      points: concepts.map(c => c.slice(0, 2)),
      prompts: concepts.map(c => c[2]),
      examples: concepts.map(c => c.slice(3, 5)),
      guide: concepts.map(c => ({ level: c[5], refs: [] })),
      reference: { topics: '先看第一列，试着用英语说出来。展开资料可查原文和拓展练习。' },
      summary: { title: name, rows: [headers, ...rows] },
      topicNumbers: quiz.map(q => q.n),
      quiz: bank('quiz', quiz), more: bank('more', more), challenge: bank('challenge', challenge),
    };
  }
  (window.courses ||= []).push({
    id: 'english', subject: '英语', grade: '通用', edition: '生活英语',
    title: ['用', '英语', '聊生活'],
    subtitle: ['通用英语', '生活场景', '12 节课'],
    intro: '在海边小镇交朋友、问路，讲讲你的故事。',
    searchHint: '搜背句、固定搭配、问路、I’d like 等',
    cover: 'assets/english-bay.svg',
    illustrations: 'assets/english-chapters.svg',
    chapters: catalog.map(([name, entries]) => ({ name, lessons: entries.map(lesson) })),
  });
})();
