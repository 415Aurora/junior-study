'use strict';
// 湘教版修订本目录。这里的数字是纸质教材起始页，章末活动附在本章最后一节。
(() => {
  const catalog = [
    ['让我们走进地理', '读地图', [['around', '我们身边的地理', 2], ['maps', '我们怎样学地理', 8]]],
    ['认识地球', '地球仪', [['globe', '地球与地球仪', 18], ['motion', '地球的运动', 31]]],
    ['地球的面貌', '海陆与地形', [
      ['oceans', '世界的海陆分布', 40], ['relief', '世界的地形', 46], ['plates', '海陆变迁', 53],
    ]],
    ['世界的居民与文化', '居民与文化', [
      ['people', '世界的人口', 62], ['settlements', '世界的聚落', 68], ['culture', '丰富多彩的世界文化', 74],
    ]],
    ['世界的气候', '天气与气候', [
      ['weather', '天气与天气预报', 82], ['rainfall', '气温和降水', 86],
      ['factors', '影响气候的因素', 94], ['climates', '世界主要气候类型', 101],
    ]],
    ['世界的发展差异', '国际合作', [
      ['development', '发展中国家与发达国家', 116], ['cooperation', '国际合作', 122],
    ]],
  ];
  function lesson([id, name, page]) {
    const { concepts, lead, tip, think, headers, rows, walkthrough, sources, ...sets } = window.geoLessons[id];
    const l = {
      id, name, page, lead, tip, think, walkthrough, sources,
      points: concepts.map(([title, desc]) => [title, desc]),
      prompts: concepts.map(c => c[2]),
      examples: concepts.map(c => c.slice(3, 5)),
      guide: concepts.map(c => ({ level: c[5], refs: [] })),
      reference: { topics: '湘教版 · 七年级上册　按教材印刷页码对照。题中模拟数据仅供练习。' },
      summary: { title: name, rows: [headers || ['主题', '判断方法', '举例与提醒'], ...rows] },
      activity: window.geoActivities[id],
    };
    for (const field of ['quiz', 'more', 'challenge']) {
      // 各题组独立编号，追加读图题不会改变基础题的编号。
      l[field] = sets[field].map(({ n, ...q }, i) => ({ ...q, topicNumber: n, key: field + (i + 1) }));
    }
    l.topicNumbers = l.quiz.map(q => q.topicNumber);
    return l;
  }
  (window.courses ||= []).push({
    id: 'geo7a', subject: '地理', grade: '七年级上册', edition: '湘教版',
    title: ['读懂', '地球', '的故事'],
    intro: '从一张地图出发，看山河、读气候、访人家。',
    term: '2025 秋',
    searchHint: '搜经纬网、等高线、探究与实践等',
    readings: [
      ['国家中小学智慧教育平台 · 地理七年级上册', 'https://basic.smartedu.cn/tchMaterial/detail?contentType=assets_document&contentId=d12dd595-2e94-4f79-a0f3-443bef0285fc&catalogType=tchMaterial&subCatalog=tchMaterial', '湖南教育出版社修订本，课节与实践按印刷页码标注。平台可能需要登录。'],
      ['教育部 · 义务教育地理课程标准（2022 年版）', 'https://www.moe.gov.cn/srcsite/A26/s8001/202204/W020220420582354066450.pdf', '参考“认识全球”“地理工具与地理实践”等学习内容。'],
      ['湘教版七年级地理上册同步课时教学设计', 'https://zy.21cnjy.com/23683380', '2025 年秋季教学资料。各节另列参考网页，本站讲解、插图及习题独立编写。'],
    ],
    cover: 'assets/geo-valley.svg', illustrations: 'assets/geo-chapters.svg',
    chapters: catalog.map(([name, station, entries]) => ({ name, station, lessons: entries.map(lesson) })),
  });
})();
