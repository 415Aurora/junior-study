'use strict';
// Levels describe this course's learning sequence, not an exam or a textbook.
window.EnglishPhraseBook = (() => {
  const grammar = 'https://dictionary.cambridge.org/grammar/british-grammar/';
  const levels = [
    ['开口短句', '用简短的陈述、问句和指令，直接说出眼前的事。', 'be 动词', 'be'],
    ['日常搭配', '把常用词连成短语，练习提问、请求和建议。', '词语搭配', 'collocation_2'],
    ['连贯表达', '用时态、比较和连接词，讲清先后、原因与结果。', '原因与结果', 'conjunctions-causes-reasons-results-and-purpose'],
    ['复杂句式', '先找主句，再用从句、被动和完成时补充细节。', '定语从句', 'defining-and-non-defining'],
    ['语气辨析', '用假设、推断、强调和让步，表达分寸与立场。', '条件句', 'conditionals'],
  ].map(([title, goal, reading, path], i) => ({ level: i + 1, title, goal, reading, url: grammar + path }));

  // The original four IDs per lesson must not change when a learner upgrades.
  // Negative numbers mark the four sayings already in the original bank.
  const original = {
    hello: [1, 2, 2, 2], clarify: [2, 2, 3, 2], routine: [3, 2, 2, -2], now: [1, 2, 1, 3],
    cafe: [2, 2, 3, 2], shop: [1, 2, 3, 2], directions: [3, 3, 2, -2], travel: [3, 2, 2, 3],
    past: [3, 3, 3, -2], plans: [2, 2, 2, 3], read: [1, 2, 2, -3], write: [2, 3, 3, 3],
  };
  const play = 'https://shakespeare.mit.edu/';
  const text = 'https://www.gutenberg.org/ebooks/';
  const sources = {
    'hello-c4': ['莎士比亚《皆大欢喜》第二幕第七场', play + 'asyoulikeit/asyoulikeit.2.7.html#142'],
    'hello-c5': ['简·奥斯汀《傲慢与偏见》第五章', text + '1342'],
    'routine-c5': ['马克·吐温《汤姆·索亚历险记》第二章', text + '74'],
    'now-c5': ['莎士比亚《哈姆雷特》第二幕第二场', play + 'hamlet/hamlet.2.2.html#263'],
    'directions-c5': ['刘易斯·卡罗尔《爱丽丝漫游奇境》第六章', text + '11'],
    'past-c5': ['刘易斯·卡罗尔《爱丽丝漫游奇境》第十章', text + '11'],
    'plans-c5': ['莎士比亚《仲夏夜之梦》第一幕第一场', play + 'midsummer/midsummer.1.1.html#136'],
    'read-c5': ['夏洛蒂·勃朗特《简·爱》第二十三章', text + '1260'],
    'write-c4': ['莎士比亚《哈姆雷特》第二幕第二场', play + 'hamlet/hamlet.2.2.html#96'],
    'write-c5': ['莎士比亚《裘力斯·凯撒》第一幕第二场', play + 'julius_caesar/julius_caesar.1.2.html#146'],
  };
  const excerpts = new Set(Object.keys(sources));
  const literary = p => excerpts.has(p.id);
  const preston = {
    'hello-c1': 1001, 'hello-c2': 642, 'hello-c3': 123, 'clarify-c1': 467, 'clarify-c2': 1684, 'routine-4': 1280,
    'routine-c4': 1532, 'now-c3': 762, 'cafe-c2': 1506, 'cafe-c4': 1300, 'shop-c4': 681, 'directions-c3': 1731,
    'past-4': 920, 'plans-c3': 104, 'read-c1': 904, 'read-4': 989, 'write-c2': 1148,
  };
  for (const [id, number] of Object.entries(preston)) {
    sources[id] = ['普雷斯顿《英语谚语与惯用语词典》第 ' + number + ' 条', text + '39281'];
  }
  // Usage references include variant wordings. They are not claims of authorship.
  const idioms = {
    'routine-c1': 'time-is-money', 'now-c1': 'so-far-so-good', 'shop-c1': 'less-is-more',
    'past-c1': 'go-on', 'plans-c1': 'give-up', 'write-c1': 'silence-is-golden',
    'now-c2': 'every-dog-has-its-day', 'shop-c2': 'penny-saved-is-a-penny-earned',
    'directions-4': 'all-roads-lead-to-rome', 'read-c2': 'seeing-is-believing',
    'travel-c2': 'broaden-mind', 'plans-c2': 'great-minds-think-alike',
    'clarify-c3': 'think-twice', 'routine-c3': 'early-bird-catches-the-worm',
    'shop-c3': 'put-all-eggs-in-one-basket', 'past-c3': 'time-s-a-great-healer',
    'write-c3': 'pen-is-mightier-than-the-sword',
    'clarify-c4': 'people-who-live-in-glass-houses-shouldn-t-throw-stones',
    'now-c4': 'every-cloud-has-a-silver-lining', 'travel-c4': 'when-in-rome-do-as-the-romans-do',
    'past-c4': 'cry-over-spilled-milk', 'read-c4': 'you-can-t-judge-a-book-by-its-cover',
    'cafe-c5': 'you-can-lead-a-horse-to-water-but-you-can-t-make-him-drink', 'shop-c5': 'too-good-to-be-true',
  };
  for (const [id, path] of Object.entries(idioms)) {
    sources[id] = ['剑桥词典 · 查看短语释义与用法', 'https://dictionary.cambridge.org/dictionary/english/' + path];
  }
  Object.assign(sources, {
    'cafe-c1': ['《苏格兰谚语集》中的英语对照', text + '26150'],
    'directions-c1': ['用法参考 · VOA 慢速英语讲 heart 的习语', 'https://learningenglish.voanews.com/a/pulling-on-your-heartstrings/4241136.html'],
    'travel-c1': ['对照阅读 · 《绿野仙踪》第四章中的非缩写形式', text + '55'],
    'cafe-c3': ['用法参考 · VOA 慢速英语健康习语', 'https://learningenglish.voanews.com/amp/expressions-to-help-you-stay-healthy/6337731.html'],
    'travel-c3': ['对照阅读 · 《道德经》第六十四章另一种英译', text + '216'],
    'directions-c4': ['用法参考 · 剑桥大学三一学院备考寄语', 'https://www.trin.cam.ac.uk/news/a-level-results-day-dont-panic/'],
    'plans-c4': ['用法参考 · 亨利福特学院学生访谈', 'https://www.hfcc.edu/news/2025/hawkstrong-sydney-lane'],
    'clarify-c5': ['用法参考 · 史蒂文斯理工学院写作教程中的夸张句', 'https://web.stevens.edu/wit/grammar/grammar_hints.shtml'],
    'travel-c5': ['用法参考 · 世界卫生组织关于合作的文章', 'https://www.who.int/news-room/commentaries/detail/working-as-one-un-to-address-the-root-environmental-causes-of-ill-health'],
  });

  // Within a level, keep new rows append-only. Review history uses the original
  // row number, never the display order in the graded path or a filtered list.
  function forLesson(topic) {
    const rows = window.englishPhrases[topic];
    const graded = window.gradedPhrases[topic];
    const classics = window.phraseClassics[topic];
    function card(id, level, classic, row) {
      const [line, meaning, grammar, pattern, word, task, gap, cue, why] = row;
      return { id, topic, level, classic, line, meaning, grammar, pattern, word, task, gap, cue, why };
    }
    const kept = rows.map((row, i) => {
      const rank = original[topic][i];
      return card(topic + '-' + (i + 1), Math.abs(rank), rank < 0, row);
    });
    return levels.flatMap(({ level }) => {
      const common = graded[level - 1].map((row, i) =>
        card(topic + '-l' + level + '-' + (i + 1), level, false, row));
      const classic = classics[level - 1];
      return [
        ...kept.filter(p => p.level === level && !p.classic), ...common,
        classic ? card(topic + '-c' + level, level, true, classic) : kept.find(p => p.level === level && p.classic),
      ];
    });
  }
  const blank = line => line.match(/\[([^\]]+)\]/)[1];
  const plain = line => line.replace(/[\[\]]/g, '');
  function vocabulary(p) {
    const stem = p.word.split(' · ')[0].toLowerCase();
    return plain(p.line).match(/[a-z]+/gi).find(token => token.toLowerCase().startsWith(stem));
  }
  const filters = { all: '全部', common: '常用表达', classic: '经典句' };
  // Read in either direction. Both ends belong to the same expression filter.
  const contrasts = [
    ['routine-1', 'past-1', 'I’m used to getting up early 是“我习惯早起”。去掉 am，改成 I used to get up early，就成了“我以前常早起”。'],
    ['routine-3', 'travel-4', '火车按时发车是 on time。你在关门前一秒冲上车，刚好赶上是 just in time。'],
    ['write-2', 'write-4', 'to ask 里的 to 引出写信的目的，后接原形。look forward to 里的 to 是介词，所以接 hearing。'],
    ['plans-1', 'plans-2', '同样是提议散步，可以说 How about going for a walk? 也可以说 Why don’t we go for a walk? 留意 going 和 go。'],
    ['hello-1', 'hello-l3-1', 'call me Jo 是告诉别人怎么称呼我。introduce you to Jo 是介绍你认识乔。试着把乔从自己换成身边的朋友。'],
    ['hello-l1-2', 'hello-l3-2', '问 Where are you from?，对方可以答 I’m from Qingdao. 接着用 I moved here a few weeks ago. 补上什么时候搬来。'],
    ['hello-3', 'hello-l4-3', '问对方第一次来这里吗，用 Is this your first time here? 想知道两个人以前见过没，用 Have we met before?'],
    ['clarify-3', 'hello-l5-2', '请对方重复，用 Would you mind saying that again? 换成自己想坐下，用 Would you mind if I sat here? 看清谁来做动作。'],
    ['clarify-l1-1', 'clarify-1', '后排听不清，想让对方大点声，用 speak up。音量够大却漏听了名字，可以说 I didn’t catch your name.'],
    ['clarify-2', 'write-l2-3', 'write down 和 pass on 都能拆开。把号码换成 it、把照片换成 them，代词就放中间，读作 write it down、pass them on。'],
    ['clarify-l3-1', 'clarify-l4-4', '没听清是哪一天，用 Did you say Tuesday or Thursday? 心里已有答案时，用 We’re meeting on Tuesday, aren’t we? 确认。'],
    ['routine-l1-3', 'routine-l2-1', 'He brushes his teeth. 变成 Does he brush his teeth? 时，第三人称单数交给 does，brush 变回原形。洗碗的 do 也一样。'],
    ['routine-l1-2', 'past-3', '每天七点吃早餐，说 We have breakfast at seven. 昨天电话响起时正在吃早餐，说 We were having breakfast when the phone rang.'],
    ['now-1', 'shop-1', '同样在看，I’m looking for my keys. 说的是有目标地找钥匙。逛店想自己看看，简短地回 I’m just looking, thanks.'],
    ['now-2', 'now-l2-2', '先读 listen to music、wait for a friend。把宾语换成 what 或 who 提到开头，句尾的 to 和 for 仍要留下。'],
    ['now-l2-3', 'now-l4-4', '只看窗外此刻的雨，用 It’s pouring. 从出门一直下到现在，用 It’s been raining ever since we left.'],
    ['now-l4-3', 'routine-l4-4', 'The bridge is being repaired. 说明此刻正在修。The recycling is collected every Wednesday. 说明固定安排。中间的 being 提醒你看动作是否正在进行。'],
    ['cafe-l1-1', 'travel-l1-1', '两个人吃饭要一张桌子，点单时说 a table for two。两人出行各买一张票，就说 two tickets。数量分别落在顾客和票上。'],
    ['cafe-1', 'cafe-2', 'I’d like a slice of cake. 后面是想要的东西。Would you like to share it? 后面是想邀请对方做的事，别丢掉 to。'],
    ['cafe-l3-2', 'read-l3-1', 'forgot to ask 表示忘了去问，结果没问。remember to bring 提醒你别忘了带。两句的 to 都指向要做的事。'],
    ['cafe-l4-4', 'plans-l4-4', 'as long as it stays dry 是“只要不下雨”。unless it rains 是“除非下雨”。试着用这两种说法安排同一次野餐。'],
    ['cafe-l5-3', 'past-l5-1', 'may have been charged 表示“可能被收费了”，说话人不确定。must have left 表示“当时准是忘带走了”，推断更有把握。'],
    ['shop-l1-1', 'shop-l3-2', '一件 50 元，一件 100 元。便宜的只要另一件的一半，可以说 half the price。换个方向，贵的 costs twice as much。'],
    ['shop-l1-2', 'shop-l4-3', 'fit 说的是合不合身。鞋子正合脚用 fit perfectly，尺码不对可接着问 Can I exchange them for a larger size?'],
    ['shop-2', 'shop-l3-3', 'try them on 是把它们穿上试试。take it back 是把它拿回店里退。想象买一双鞋和退一个包，留意 them 和 it。'],
    ['directions-l2-3', 'directions-l4-2', '直接问 How far is it? 时 is 在前。加上 Do you know 后，里面变成 how far it is，it 回到 is 前面。'],
    ['directions-1', 'directions-l1-1', '问路可以简短地说 Which way to the beach? 也可以完整地说 Could you tell me where the beach is? 两句都能用来问同一个地方。'],
    ['directions-l3-1', 'read-l1-2', 'on your right 描述位置，指右手边的邮局。Keep right. 是给行人的指令，提醒人靠右走。'],
    ['travel-3', 'travel-l3-2', '车到站，乘客自己下车用 get off。朋友开车顺路把你送到车站，用 drop you off。留意谁在开车。'],
    ['travel-l4-1', 'read-l4-1', '航班晚一小时常说 delayed by an hour。比赛改到下周可以说 postponed until next week。by 后是延误时长，until 后是新时间。'],
    ['travel-l5-4', 'past-l5-4', 'could have saved 说本来有机会省钱。would have missed 说按那个假设推下去就会错过。想想说话人对结果有多确定。'],
    ['past-l1-4', 'routine-l4-3', 'in a hurry 是赶着做事，running late 是进度比计划晚。出门晚了可以说 I’m running late, so I’m in a hurry.'],
    ['past-l4-2', 'travel-l5-2', 'even though 带出已知的事实，比如当时的确很冷。even if 带出假设，比如即使我们现在就出发。'],
    ['plans-l1-1', 'travel-l1-2', 'Are you free? 问人有没有空。Is this seat free? 问座位有没有人坐。再想想 Free entry 里的 free 又是什么意思。'],
    ['plans-l1-3', 'plans-l3-1', 'Let’s meet at noon. 还在提议。We’re meeting at noon. 通常表示已经约好。试着把建议变成日历上的安排。'],
    ['plans-4', 'plans-l4-2', 'Let me know if you’re free. 可以理解为“有空的话告诉我”。Do you know whether Mia can join us? 问的是米娅能不能来。'],
    ['read-l1-1', 'read-3', '告示上写 No parking. 又短又醒目。把它说成完整的一句，就是 You must not park here.'],
    ['write-l1-3', 'write-l4-4', 'write back 是回信。get back to someone 可以是查清后用电话、邮件等方式答复对方。记得在 to 后加人。'],
    ['write-l2-1', 'write-l5-4', '朋友之间说 Sorry for the late reply. 就很自然。给受到影响的客户写信，可以用 Please accept my apologies for… 正式致歉。'],
    ['now-l5-4', 'past-l5-2', 'I wish I could see… 说现在看不见，真希望能看见。I wish I had taken… 说过去没拍够，真希望当时多拍几张。'],
    ['hello-c3', 'plans-c2', '一群同好结伴，可以想到物以类聚的鸟。两个人恰好想出同一个点子，可以笑着说 Great minds think alike!'],
    ['clarify-c1', 'clarify-c4', '把两句都画成房子。墙有耳朵，提醒你小心说话。玻璃房怕石头，提醒你挑别人毛病前先看看自己。'],
    ['routine-c3', 'past-4', '早起的鸟鼓励人抢先行动。真错过了好时机，Better late than never. 又可以鼓励人现在开始。'],
    ['now-c2', 'now-c4', 'every 后面跟单数名词，所以 every dog 和 every cloud 都搭配 has。前一句讲迟早会有机会，后一句讲坏事中也有好的一面。'],
    ['cafe-c1', 'cafe-c4', '空着肚子，什么都香。布丁好坏，尝了才知道。两句都用了食物，一句说感受，一句讲检验。'],
    ['read-c4', 'shop-c4', '书的封面和金子的光泽都可能骗人。Don’t judge… 直接劝你别凭外表下结论，All that glitters… 则借金子讲道理。'],
    ['directions-c3', 'read-c5', '有志者事竟成的 will 和简·爱说的 an independent will 都是名词，表示意志。两处都能在 will 前找到冠词。'],
    ['past-c4', 'past-c5', '为打翻的牛奶哭泣，或想回到昨天，都改变不了眼前的事。记住 It’s no use doing…，再换一个动作试试。'],
    ['now-c5', 'cafe-c5', 'make it so 里的 so 表示“如此”，说的是结果。make it drink 里的 drink 是动词原形，说的是让马做出一个动作。'],
    ['write-c1', 'write-c4', 'Silence is golden. 赞美适时沉默。Brevity is the soul of wit. 强调开口时也能简练。silence 和 brevity 都作主语。'],
  ];
  const matches = (p, filter) => filter === 'all' || p.classic === (filter === 'classic');
  function path(lessons, filter = 'all') {
    // Stable sort retains the lesson sequence and editorial order inside each level.
    return lessons.flatMap(l => l.phrases).filter(p => matches(p, filter)).sort((a, b) => a.level - b.level);
  }
  const good = (state, p) => state.phrases[p.id]?.grade === 'good';
  const due = (state, p, today) => {
    const r = state.phrases[p.id];
    return !!(r && (r.grade !== 'good' || (r.due && r.due <= today)));
  };
  // Preserve the learner's scope. A review in a different level is always
  // accessible from the review count, but does not interrupt a chosen lesson.
  function pick(items, state, today) {
    return items.find(p => due(state, p, today)) || items.find(p => !good(state, p)) || items[0];
  }
  function resume(items, state, today) {
    const current = items.find(p => p.id === state.phrasePath?.id);
    const same = current && items.filter(p => p.level === current.level);
    return same?.find(p => due(state, p, today)) || current || pick(items, state, today);
  }
  function next(items, current, state, today) {
    const i = items.indexOf(current);
    const remaining = [...items.slice(i + 1), ...items.slice(0, i)]
      .filter(p => due(state, p, today) || !good(state, p));
    const local = remaining.filter(p => p.level === current.level);
    return pick(local, state, today) || remaining[0];
  }
  return { levels, filters, sources, literary, contrasts, forLesson, plain, blank, vocabulary, path, matches,
    good, due, pick, resume, next };
})();
