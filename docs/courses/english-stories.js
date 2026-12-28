'use strict';
(() => {
  const { fill, fix, judge, multi, pair, group, order, brief, table, reading } = window.biologyTasks;
  const one = (n, text, choices, why) => ({ n, kind: 'single', text, options: choices.split('|'), why });
  const lessons = window.englishLessons ||= {};

  lessons.past = {
    sources: [
      ['Past simple (I worked)', 'https://dictionary.cambridge.org/grammar/british-grammar/simple-past', '核对规则和不规则动词的过去式，以及 did 在疑问句和否定句里的用法。'],
      ['Past continuous and past simple', 'https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/past-continuous-past-simple', '用一般过去时讲事件，用过去进行时交代背景，练习过去时的提问和否定。'],
    ],
    lead: '昨天拍合照，按下快门的一瞬间，一只松鼠跳到了爷爷头上！怎么让朋友听出哪个动作早就在进行，哪个是突然发生的？',
    tip: '把 She found it. 改成问句，先把 found 还原成 find，再把 Did 放到主语前。问当时的状态则直接用 Was she surprised?（她吃惊吗？）',
    think: [
      '给那张合照配两句英文旁白。先说大家当时在做什么，再讲松鼠做了什么。想给故事添个结尾吗？',
      'We were smiling for the camera when a squirrel jumped onto Grandpa’s head. Grandpa laughed, but the squirrel looked really serious! 大家正对着镜头微笑，松鼠跳上了爷爷的头。爷爷笑了，松鼠倒是一脸严肃！',
    ],
    concepts: [
      ['交代故事发生的时间', '说已经过去的事，可以用 yesterday（昨天）、last night（昨晚）或“一段时间 + ago”（多久以前）。I lost my hat two days ago. 我两天前把帽子弄丢了。ago 从说话时往前算。', '“三个小时前”和“上周”分别怎么说？哪个要把时间长度放在 ago 前？', '等了多久才报失', '现在下午五点，报失时说 I left it on the bus three hours ago. 听的人就能推到下午两点。换成上周只说 last week，不加 ago。', 2],
      ['用过去式讲发生的事', '一般过去时里，规则动词常加 -ed，如 jump → jumped。词尾已有 e 就加 d，如 smile → smiled。常用的不规则形式要成对记，如 go → went、see → saw、take → took。I went out and saw a fox. 我出门看见了一只狐狸。', '昨天她走到窗边，看见了什么。walk 和 see 的过去式分别是什么？', '监控里的小客人', 'The cat walked in, took a sock and ran away. 猫溜进来，叼起一只袜子跑了。把三个动作连着念一遍，只有 walked 用了 -ed。', 3],
      ['用 was 和 were 描写当时', '说过去在哪里、什么样，I、he、she、it 和单数名词一般配 was，you、we、they 和复数名词配 were。I was nervous. 我当时很紧张。Were you nervous? 你当时紧张吗？提问时把 was 或 were 移到前面。', '描述昨晚的舞台和观众，the stage 和 the fans 各配 was 还是 were？怎样改成问句？', '掌声响起之前', 'The stage was dark. The fans were quiet. 舞台一片漆黑，观众静悄悄的。要确认是在问哪个场景，可以问 Was the stage dark? 或 Were the fans quiet?', 2],
      ['有了 did，动词回原形', '一般过去时里，问对方做没做某事，用 Did + 主语 + 动词原形？否定用 didn’t + 动词原形。Did you hear that? — No, I didn’t hear a thing. 你听到了吗？我什么都没听到。这里的过去时间已由 did 表示。', '把 He ate the cake. 改成一般疑问句和否定句，ate 会变成什么？', '蛋糕盒里只剩蜡烛', 'Did he eat the cake? — No, he didn’t eat it. 追问时用 eat。等找到了真正的馋猫，再说 The dog ate it! 这次 ate 自己表示过去。', 3],
      ['用过去进行时交代背景', '过去某刻正在做的事用 was 或 were + 动词的 -ing 形式。I was reading when the lights went out. 灯灭时，我正在看书。读书在先，灯灭发生在读书期间。至于后来有没有读完，这句话没说。', '想说“电话响时我们正在做晚饭”，哪个动作适合用 were 加 -ing？', '汤锅旁的电话铃', 'We were cooking dinner when the phone rang. 可以想象铃声刚响，锅里的汤已经在冒泡。把背景说出来，听的人就知道我们当时正忙。', 3],
      ['按顺序讲出转折和结局', 'First 引出第一步，then 接着讲，finally 交代最后发生的事。想让听众意外，可以用 but 转个弯。We looked everywhere, but the keys were in my hand. 到处都找了，钥匙却攥在我手里。', '讲寻找钥匙的过程，哪些词可以提示先后？结局出人意料时用什么词转折？', '帽子真的飞走了吗', 'First I checked my bag. Then I ran back to the bus. Finally I saw my hat in the mirror. 你猜帽子在哪儿？补一句 It was on my head! 就有了笑点。', 2],
    ],
    headers: ['想表达什么', '句子怎么搭', '开口试一句'],
    rows: [
      ['昨天拍了照片', 'take → took', 'I took a photo yesterday.'],
      ['当时人在哪里', '疑问词 + was / were + 主语', 'Where were you?'],
      ['问有没有看到', 'Did + 主语 + see', 'Did you see it?'],
      ['说没有看到', '主语 + didn’t + see', 'I didn’t see it.'],
      ['当时正在笑', 'was / were + laughing', 'We were laughing.'],
    ],
    walkthrough: {
      point: 5, title: '谁打断了谁的午睡',
      question: '要表达“猫正在睡觉，突然一只小鸟落到了它身上”，用 sleep 和 land 补全 The cat ___ when a bird ___ on it.',
      wrong: 'The cat slept when a bird was landing on it.',
      steps: [
        ['找出先开始的动作', '小鸟还没落下时，猫就睡着了。把睡觉放在背景中。'],
        ['让动作持续起来', '一只猫配 was。sleep 变成 sleeping，合起来是 was sleeping。'],
        ['点出突然发生的事', '落下是这时发生的新事件。land 是规则动词，过去式用 landed。'],
      ],
      answer: 'The cat was sleeping when a bird landed on it. 可以接着问 Did the cat wake up?（猫醒了吗？）',
    },
    quiz: [
      order(1, '把“我们两周前见过面”排成以 We 开头的句子。', 'We|met|two weeks|ago.', '英语把时间长度放在 ago 前。met 是 meet 的过去式。'),
      pair(2, '把旅行记录里的动词原形和过去式配对。', 'smile=smiled|go=went|take=took|see=saw', 'smile 末尾已有 e，只加 d。其余三个都是常见的不规则动词。'),
      fill(3, '补入 was 或 were。I □ on the roof. My friends □ in the garden.', 'was|were', 'I 配 was，my friends 指多位朋友，配 were。'),
      fix(4, '只改动词形式。Did the bird 【flew】 away?', 'fly', 'Did 已表示过去，后面用 fly。去掉 Did 改为肯定句才说 The bird flew away.'),
      one(5, '钟响时两个人已经在跳舞，哪句最清楚地表达了这一点？', 'They were dancing when the bell rang.|They danced after the bell rang.|They rang the bell after the dance.|They didn’t dance that day.', 'were dancing 表示钟响那一刻舞蹈正在进行。after 会把两个事件分出先后。'),
      fill(6, '从 first、then、but 中选词，突出意外。I opened the gift box, □ it was empty!', 'but', '打开礼盒本来期待看到礼物，结果是空盒子，用 but 表示转折。'),
    ],
    more: [
      one(1, '周五收到消息 I sent the parcel two days ago. 对方哪天寄出包裹？', 'Wednesday|Tuesday|Thursday|Sunday', '从周五往前退两天，先回到周四，再到周三。'),
      fill(2, '用括号中动词的一般过去式补全游记。Yesterday we □ (go) to the beach and □ (take) photos.', 'went|took', '两个动作并列，都发生在昨天。go 和 take 分别变为 went 和 took。'),
      order(3, '把“昨晚你的朋友们在这里吗？”排成以 Were 开头的问句。', 'Were|your friends|here|last night?', '过去问位置，用 Were 直接放在复数主语前，地点在这里放在时间之前。'),
      multi(4, '找出语法正确的一般过去时句子。', 'Did you win?|We didn’t win.|We won.', 'Did you won?|We didn’t won.', '陈述结果用 won。Did 或 didn’t 已表示过去，它们后面都接 win。'),
      fill(5, '用过去进行时补出背景。I □ (paint) a wall when the rain started.', 'was painting', 'I 配 was，paint 加 -ing。下雨前刷墙已经开始。'),
      order(6, '按起因、寻找、结局排列这段寻狗记。', 'My dog went missing.|Then I looked for him in the park.|Finally I found him asleep under my bed.', '先发现狗不见了，then 引出找狗过程，finally 点出最后发现的地方。'),
    ],
    challenge: [
      reading(5, '读救场故事，每空从文中找一个英文单词。', 'We were filming a picnic when a goat ran into the picture. It took our bread. I didn’t stop the camera. Later we showed the film to our neighbours. They loved the goat!', [
        ['山羊闯入镜头时，大家正在做什么？填 were 后的动词。', 'filming', 'were filming 交代当时正在拍摄，ran 是中途发生的动作。'],
        ['山羊拿走了什么食物？', 'bread', 'It 指山羊，took 后的 our bread 说明它拿走了面包。'],
        ['谁喜欢上了山羊？只填 They 指代的复数名词。', 'neighbours/neighbors', '上一句说把影片放给邻居看，所以 They 指 neighbours。'],
      ], '没关掉相机这件事很关键。正因为拍下了意外，邻居们后来才看到了山羊的表演。'),
      brief(2, '给昨天的野餐配三句英文。用一般过去时写出地点、做过的一件事和一个意外结局。', '交代昨天和地点|用一般过去时写出一个动作|写出一个意外结果，动词形式正确', 'Yesterday we went to the park. We put our lunch on a bench. A duck ate my sandwich! went、put 和 ate 分别是 go、put 和 eat 的过去式。'),
      pair(4, '给目击者的每个问题配上切题且语法正确的回答。', 'Did Lina see the fox?=No, she didn’t.|Where was Lina?=In the kitchen.|What was she doing?=She was making tea.|When did the fox leave?=At noon.', 'Did 引出的问句可用 did 或 didn’t 简答。Where 找地点，What was ... doing? 找当时的动作，When 找时间。'),
      fix(5, '按“当时我们正在等车”改正括号里的部分。We 【was waiting】 for the bus when a horse walked past.', 'were waiting', '进行中的动作是等车。主语 we 要配 were，意外经过的马用一般过去时 walked。'),
    ],
  };

  lessons.plans = {
    sources: [
      ['Going to', 'https://dictionary.cambridge.org/grammar/british-grammar/going-to', '区别去某地和打算做某事，练习说出已有的计划。'],
      ['Future forms: ‘will’, ‘be going to’ and present continuous', 'https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/future-forms-will-be-going-present-continuous', '比较临时决定、事先打算和约定好的安排。'],
      ['Messaging to cancel a plan', 'https://learnenglish.britishcouncil.org/free-resources/writing/a2/messaging-cancel-plan', '读临时取消约会的聊天记录，留意 make it 的含义和体贴的回应。'],
    ],
    lead: '屋顶观星之夜偏偏遇上大雨。你已经借好了望远镜，朋友还在路上。发一句 Let’s meet on Sunday. 就算改约成功了吗？',
    tip: 'I can’t make it. 在约会消息里通常是“我没法赴约”。改期后最好等对方回复。How about Sunday? 只是提议，Sunday works for me. 才表示周日有空。',
    think: [
      '周六的露天电影临时取消。给朋友发一条英文消息，解释变化，问周日晚能不能去室内看电影。再替朋友写一句确认。',
      'Sorry, the outdoor film is off because of the rain. How about going to the cinema on Sunday evening instead? — Sunday works for me. Let’s meet outside the cinema at seven. be off 在这里表示活动取消了。',
    ],
    concepts: [
      ['临时决定用 I’ll', '刚听到一个情况，马上决定做点什么，可以说 I’ll + 动词原形。I’ll 是 I will 的缩写。We have no cups. — I’ll get some. 我们没有杯子了。那我去拿些来。', '听见门铃，想立刻说“我来开门”，I’ll 后面该用什么形式？', '谁来应门呢', '门铃响了，大家手上全是面粉。你刚洗完手，说 I’ll get the door! 这里的 get the door 是去应门，决定是在听见门铃时做的。', 2],
      ['事先的打算用 be going to', '说之前就想好的打算，可用 am、is 或 are + going to + 动词原形。We’re going to build a kite this weekend. 我们这个周末打算做一只风筝。打算已经有了，细节还可以再商量。', '想表达“我打算学滑冰”，going to 前面要加什么，后面接哪个形式？', '冰鞋还在购物车里', 'I’m going to learn to skate this winter. 即使还没报班，也能说出这个打算。换成姐姐作主语，就说 She’s going to learn to skate.', 3],
      ['用现在进行时说约定', '说已约好的将来安排，常用 am、is 或 are + 动词的 -ing 形式，再给出将来的时间。I’m meeting Jo at six tomorrow. 我和乔约好了明天六点见。上下文能帮你分清眼下正在做和将来约好做。', 'I’m meeting Kim now. 和 I’m meeting Kim tomorrow. 时间上有什么区别？', '日历上已经圈了日期', 'We’re visiting the farm on Saturday. 说话时你可能还在家，on Saturday 和已经约好的参观时间说明这是一项未来安排。', 2],
      ['邀请对方一起做事', 'Would you like to join us? 是在问“你愿意加入我们吗？”to 后用动词原形。How about joining us? 也能提出建议，about 后接动作要用 -ing 形式。给出时间和活动，对方更好答复。', '邀请朋友去散步，用 Would you like ... 和 How about ... 各怎么说？', '把一张多余的票送出去', 'I have a spare ticket. Would you like to see the show tonight? 如果还在商量晚上做什么，也可以问 How about seeing a show tonight?', 3],
      ['接受或婉拒邀请', '愿意就说 I’d love to!（我很乐意！）来不了可以先道谢，再说 Thanks, but I can’t make it tonight. 谢谢，可惜今晚我去不了。加上 tonight 能让人知道你只是这个时间不方便。', '同伴邀你今晚去夜市。愿意时怎么回？今晚去不了又怎么礼貌回应？', '夜市没有跑掉', 'Thanks for asking! I can’t make it tonight, but I’m free tomorrow. 你谢过对方，也留了另一个时间。对方就知道明天还可以一起去逛。', 2],
      ['改约后再确认', '先说原约出了什么变化，再提出具体备选时间。Sorry, I can’t come at two. Could we meet at four instead? 如果对方回复 Four works for me.，就可以再确认地点。instead 在这里表示“改为”。', '想把两点的约会推迟到四点，怎样提议？听到什么回答算对方同意？', '两个不同的东门', '朋友已说 Four works for me. 但附近公园和车站都有东门。接一句 Great! See you at the east gate of the park at four. 就不用隔街找人了。', 3],
    ],
    headers: ['你想怎么说', '可以用', '试着接话'],
    rows: [
      ['临时决定帮忙', 'I’ll + 动词原形', 'I’ll bring a chair.'],
      ['提前想好的打算', 'be going to + 动词原形', 'I’m going to paint my room.'],
      ['约好的见面', '现在进行时 + 将来时间', 'We’re meeting on Friday.'],
      ['发出邀请', 'Would you like to ...?', 'Would you like to come?'],
      ['换个时间再确认', 'How about ...? / ... works for me.', 'How about six? — Six works for me.'],
    ],
    walkthrough: {
      point: 6, title: '一句 OK 到底答应了什么',
      question: '约好周六两点去看画展，朋友发来 I can’t come at two. How about four? 你四点也没空，但五点可以，怎么回？',
      wrong: 'OK, see you at five!',
      steps: [
        ['找出对方提的时间', 'two 是原定时间，four 才是朋友的新建议。开头说 OK 容易让对方以为四点可以。'],
        ['先消除误解', '用 Sorry, I’m busy at four. 直接说明四点不方便。'],
        ['把五点留给对方确认', '用 Could we meet ... instead? 提问，等对方回答再出发。'],
      ],
      answer: 'Sorry, I’m busy at four. Could we meet at the gallery at five instead?',
    },
    quiz: [
      one(1, '刚发现窗户开着，你临时决定去关窗。哪句用 will 正确表达这个决定？', 'I’ll close it.|I’ll closed it.|I’ll closing it.|I’ll to close it.', 'I’ll 是 I will，后面直接用 close。'),
      fill(2, '按 be going to 结构补全原来的打算。Mia □ going to □ (make) a robot.', 'is|make', 'Mia 是一个人，配 is。going to 后用 make 原形。'),
      judge(3, '两人刚刚约定了时间。We’re meeting at the pool tomorrow. 可以表达明天的安排。', true, 'tomorrow 明确指向将来。现在进行时可以表示双方约好的见面。'),
      fix(4, '邀请新朋友看演出，保留 watch 这个动词。Would you like to 【watching】 the show?', 'watch', 'would like to 后面接动词原形。换成 How about ...? 才说 How about watching the show?'),
      pair(5, '把三条邀请回复和各自表达的态度配对。', 'I’d love to!=欣然接受|Sorry, I can’t make it.=抱歉，没法赴约|Let me check my calendar.=先查日程，还没确定', 'love to 承接邀请中的动作，can’t make it 表示去不了，查日程说明暂未答复。'),
      order(6, '双方从周五改到周六。按提出时间、同意、确认地点的顺序排出对话。', 'Could we meet on Saturday instead?|Saturday works for me.|Great! See you at the station on Saturday.', 'instead 点出改期，works for me 表示时间合适，最后一句补全地点。'),
    ],
    more: [
      order(1, '屋里一片漆黑，你临时提议去拿手电。按“I’ll 开头、for us 结尾”排成句子。', 'I’ll|get|a torch|for us.', 'get a torch 是拿一支手电筒，for us 说明为谁去拿。'),
      fix(2, '保留复数主语和原来的计划。My cousins 【is going to】 start a band.', 'are going to', 'my cousins 指多个人，be 要用 are。换主语时 going to 保持不变。'),
      group(3, '根据时间词判断现在进行时描述的是哪一种情况。', 'I’m eating lunch right now.=此刻正在做|I’m having lunch with Jo tomorrow.=将来已约好|We’re playing chess at the moment.=此刻正在做|We’re playing chess together next Friday.=将来已约好', 'right now 和 at the moment 说的是眼前，tomorrow 和 next Friday 指向将来的安排。'),
      multi(4, '选出能正确提议“一起做披萨”的问句。', 'How about making pizza together?|Would you like to make pizza together?', 'How about make pizza together?|Would you like making to pizza together?', 'about 后的动作写成 making，would like to 后用 make。'),
      one(5, '你周三要排练，想礼貌拒绝当天的骑行邀请。哪句既说清情况又表示感谢？', 'Thanks, but I have practice on Wednesday.|Yes, I’d love to!|Wednesday works for me.|Thanks! See you then.', '第一句以感谢开头，but 后给出时间冲突。其余三句都容易被理解为能来。'),
      table(6, '双方只在标为 free 的时段有空。可改约到星期几？填英文全称 □。', 'Day|Jo|Bo;Monday|free|busy;Tuesday|busy|free;Thursday|free|free', 'Thursday', '改约要同时检查两人的日程。只有 Thursday 这一行两格都是 free。'),
    ],
    challenge: [
      reading(6, '读乐队群聊。每个答案只写原文中的一个单词。', 'Rae: Sorry, I can’t make it to the park on Friday. How about Saturday? Dan: Saturday works for me, but the park is closed. Could we play in my garage instead? Rae: Great! See you there at ten. I’ll bring the drums.', [
        ['最终约在星期几？写英文全称。', 'Saturday', 'Friday 是原计划，Dan 同意了 Rae 改到周六的提议。'],
        ['最后确认的地点是什么？只填表示地点的名词。', 'garage', '公园关闭后，Dan 提议用自家车库。Rae 说的 there 指向这个新地点。'],
        ['谁说要带鼓？填人名。', 'Rae', '最后一段由 Rae 发出，I’ll bring the drums. 的主语 I 就是 Rae。'],
      ], '时间和地点各改了一次。读到最后，分别核对两个人都接受了哪项安排。'),
      brief(4, '用两条英文消息演一次邀请和改约。第一条邀请朋友周六去游泳，第二条表示周六没空，问能否改到周日。', '第一条写清游泳和周六，邀请句式正确|第二条礼貌说明周六不方便|提出周日并向对方征求意见', 'Would you like to go swimming on Saturday? — Thanks, but I can’t make it on Saturday. How about Sunday instead?'),
      fill(2, '计划早已定好，第一句用完整的 be going to 结构。第二句用 will 的完整形式表达刚做的决定。We □ (visit) a farm next week. Oh, you need a map? I □ (print) one now.', 'are going to visit|will print', '前句按要求用 are going to visit。后句是听到需要地图后立刻提出帮忙，用 will print。'),
      multi(6, '朋友问 Could we move our lunch to Friday? 哪些回复明确同意改到周五？', 'Yes, Friday is perfect.|Sure. See you on Friday!', 'I’ll check and let you know.|Sorry, Friday is full for me.', 'perfect 和 Sure 都直接肯定提议。查完再说还没定，周五排满则表示不方便。'),
    ],
  };

  lessons.read = {
    sources: [
      ['Cambridge · Reading and Writing Part 1', 'https://www.cambridgeenglish.org/Images/563262-a2-key-for-schools-reading-and-writing-part-1.pdf', '看第 6 页的短消息和标牌，找出要求读者采取的行动。'],
      ['Cambridge · Signs and notices', 'https://www.cambridgeenglish.org/Images/591771--online-teaching-a2-key-for-schools-and-b1-preliminary-for-schools-reading-part-1-signs-and-notices.pdf', '结合标牌出现的地点，判断读者和提示的目的。'],
      ['A poster at work', 'https://learnenglish.britishcouncil.org/free-resources/reading/a1/poster-work', '从活动海报定位时间、费用、装备和报名方式。'],
      ['A poster for exam candidates', 'https://learnenglish.britishcouncil.org/free-resources/reading/a1/poster-exam-candidates', '比较多张告示中的时间要求、禁止事项和条件。'],
    ],
    lead: '水族馆的夜游海报写着 Free for children under 12. 今天恰好满十二岁的游客能免费入场吗？看懂 free 还不够，答案藏在后面。',
    tip: '做阅读题时，找一句支持答案的原文，再试着指出一个容易漏掉的词。under 12 严格小于十二，12 and under 才包括十二岁。',
    think: [
      '读这条通知。Night Tour. Tickets online only. Bring a torch. We provide maps. 朋友想在现场买票，正准备打印地图。用两句英文提醒他。',
      'You need to buy your ticket online and bring a torch. They’ll give you a map there. only 限定了购票渠道，provide 说明地图由主办方提供。',
    ],
    concepts: [
      ['从标题和动作找主旨', '先看标题，再找作者希望你做什么。Join our reading club! 中的 join 是“加入”，整张海报在招募新成员。Club meeting cancelled 中的 cancelled 是“已取消”，这条通知要提醒你别白跑。', '两则通知都提到 reading club，怎样分辨是在招人还是通知活动取消？', '谁需要一只旧鞋盒', '标题是 A second life for boxes，正文写着 Bring your old shoe boxes to our art room. 看到 bring 就知道这是征集旧鞋盒，标题里的 second life 是说旧物还能再用。', 3],
      ['带着问题找细节', '问 When 就找时间，Where 找地点，How much 找费用，How to join 找报名方式。Room 8, 6 p.m., £3 里有三个数字。看清它们身边的 Room、p.m. 和 £，就不会把八号房当成八点。', '看到 Room 4, 7 p.m., £6，问 Where 和 How much 时分别该抓住哪组信息？', '同一张票上的三个数字', 'Seat 12, Screen 3, 8 p.m. 朋友问 Which screen? 时就答 Screen 3. 先找到跟问题一样的 screen，再读旁边的数字，十二是你的座位号。', 3],
      ['区分开始时间与截止时间', 'Doors open at six. 是六点开门。Please arrive by six. 是最晚六点到，正好六点也符合。Arrive before six. 要求六点前到。看见同一个时间，先看它属于哪个动作，再看前面的词。', '如果约定六点，by six 和 before six 哪个允许六点整到？', '电影开场前还得取票', 'Collect tickets by 5 p.m. The film starts at 5:30 p.m. 四点五十去取票还来得及。五点一刻虽赶得上开场，却已经错过取票期限。', 3],
      ['读准规则的适用范围', 'only 表示“只有”，no 后接名词常表示禁止。Members only. 限会员入内。No food. 禁止带食物或进食，具体看场所说明。under 10 指未满十岁，10 or under 指十岁及以下。', '如何用英语把“仅限会员”“禁止拍照”和“未满十岁”写在告示上？', '生日当天能否免票', '海报写着 Free for children under 12. 今天满十二岁的游客已经不在这个免费范围内。如果改成 Free for children aged 12 or under.，今天就还能免费。', 3],
      ['顺着代词找到对象', '看到 it、they 或 them，先往前找可能对应的人或物，再看单复数和意思。Pick a book. Read it here. 把 it 换回 the book 试读，动作和数量都说得通。', 'Bring two pens. Put them on the desk. 里的 them 指什么，你怎么验证？', '到底要把谁放进盒子', 'Take the cards out of the box. Mix them well. cards 是复数，box 是单数。能洗匀的是卡片，所以 them 指 cards，不能只看离它最近的名词。', 2],
      ['用原文证据做推断', '把两条线索放在一起，问自己能确定到哪一步。No tickets left. 表示票已售罄，能推出现在买不到票。至于有多少观众真的到场，光凭这句话还不知道。', '看到 We provide all the tools.，能推断要不要自带工具吗？能否推断课程免费？', '能借到画笔就免费吗', '材料写 Brushes are provided. 主办方会提供画笔，可以不用自带。去上课是否要交费，还得继续找 price、fee 或 free 等信息。', 3],
    ],
    headers: ['要查什么', '重点找什么', '看到后怎么理解'],
    rows: [
      ['通知要我做什么', '动词 join / bring', '加入活动 / 带来物品'],
      ['具体在哪里', 'Where / Room / Gate', 'Room 2 是二号房'],
      ['最晚什么时候到', 'arrive by / before', 'by 包含该时刻，before 要更早'],
      ['谁能参加', 'only / under', 'under 16 不含十六岁'],
      ['哪些东西不用自备', 'We provide ...', '主办方会提供列出的物品'],
    ],
    walkthrough: {
      point: 6, title: '九点四十到场还来得及吗',
      question: '手工坊通知写着 Workshop starts at 10 a.m. Collect your badge at least 30 minutes before the start. 你打算当天 9:40 才到现场取名牌，符合要求吗？',
      wrong: 'Yes. The workshop starts at ten.',
      steps: [
        ['把两个动作分开', 'starts 是课程开始，collect your badge 是领取名牌。问的是能否按时取名牌。'],
        ['从开课时间往前算', 'at least 30 minutes before 是至少提前三十分钟。十点往前推三十分钟，最晚九点半就要取好。'],
        ['带入自己的时间', '九点四十才到，只剩二十分钟。即使开课前赶到，也不满足取名牌的要求。'],
      ],
      answer: 'No. I need to collect my badge by 9:30 a.m.',
    },
    quiz: [
      one(1, '读通知。Book Swap! Bring a book and take a different one home. 它主要想让你做什么？', '来交换书籍|购买两本新书|写一篇读后感|归还图书馆借书', '带一本来，换另一本回家。把两个动作合起来就能猜出 swap 是交换。'),
      fill(2, 'Room 5. Eight lessons for £32. 问 How much are all eight lessons? 只填数字，£□。', '32', 'for £32 给出八节课的总价，5 是房间号。'),
      judge(3, '要求 Hand in your photo by noon. 正午十二点整交，仍符合这个时间要求。', true, 'noon 是正午。这里的 by 表示最晚可以在正午交。'),
      pair(4, '把入口小牌子和准确含义配对。', 'No photos.=禁止拍照|Staff only.=仅限工作人员|Free for children under six.=未满六岁的儿童免费', 'no 表禁止，only 限制进入人群，under six 不包括刚满六岁的人。'),
      fill(5, 'Wash the apples. Put them in a bowl. 用原文中的复数名词写出 them 的指代对象 □。', 'apples', '清洗后放进碗里的是苹果。them 对应复数 apples。'),
      one(6, 'We provide helmets. Bring your own bike. 仅凭通知能确定哪一项？', '要自备自行车|主办方提供自行车|参加活动完全免费|头盔可以带回家', 'your own bike 指自己的自行车。通知只说提供头盔，没说赠送头盔或免收费用。'),
    ],
    more: [
      multi(1, '选出主要目的是招募志愿者的短通知。', 'Volunteers wanted! Help us plant trees.|Join our volunteer team and feed the cats.', 'Thank you to all our volunteers!|Today’s volunteer meeting is cancelled.', 'wanted 和 join 都在找人来做事。后两条分别是致谢和取消会议。'),
      table(2, '根据活动表找信息。想参加木偶剧活动，要去 □ 号房，费用是 □ 英镑。都填数字。', 'Event|Room|Price;Puppet show|6|£8;Story hour|8|£6;Magic show|3|£9', '6|8', '先用 Puppet show 定位木偶剧那一行，再按 Room、Price 两列依次读出 6 和 8。'),
      one(3, 'The concert starts at 7 p.m. Doors close at 6:50 p.m. Be in your seat by 6:55 p.m. 哪个安排符合全部要求？', '6:45 进门，6:54 坐好|6:51 进门，6:53 坐好|6:49 进门，6:56 坐好|6:58 进门，6:59 坐好', '要同时核对关门时间和就座期限。第一项进门早于 6:50，又在 6:55 之前坐好了。'),
      group(4, '只按 Free entry for children aged 10 or under. 这条规定给年龄分组。', '9 years old=符合免费条件|10 years old=符合免费条件|11 years old=不符合该条件|12 years old=不符合该条件', '10 or under 包括十岁和所有更小的年龄。'),
      one(5, 'We have some old cameras in the shop. You can try them here. 这里的 them 指什么？', 'old cameras|the shop|the staff|new phones', 'cameras 是上文给出的复数物品，放进 try 后意思也通。shop 是单数。'),
      judge(6, '读到 All seats are booked. 就可以断定每位订座者最后都来了。', false, 'booked 说明有人预订。预订之后还可能取消或缺席，出席情况需要另找证据。'),
    ],
    challenge: [
      reading(3, '阅读小剧场的通知，按要求摘取信息。', 'Shadow Show — Friday evening. Tickets must be booked online by Thursday. Come to Gate B at 6 p.m. The show starts at 7 p.m. Leave your bags in the lockers. You can collect them after the show.', [
        ['最晚星期几订票？写英文全称。', 'Thursday', 'by Thursday 限定订票期限。Friday 是演出日。'],
        ['几点在门口集合？只填数字。', '6', 'Come to Gate B at 6 p.m. 告诉你集合时间，七点才开演。'],
        ['演出结束可以取回什么？填写 them 所指的英文名词。', 'bags', '存放在柜子里又要取回的是包。lockers 虽然也是复数，却不符合 collect 的情境。'],
      ], '先给订票、集合和开演三个动作各自找时间。最后一句还得把代词和寄存的动作联系起来。'),
      brief(6, 'Art Night. Paint and paper provided. Bring an apron. 朋友问“要自己带纸吗？我该带什么？”用两三句英文回答，并说出理由。', '明确不用带纸|说明主办方提供纸|提醒自带围裙', 'No, you don’t need to bring paper. They provide it. Just bring an apron. provided 表示会提供，bring 才是在提醒来参加的人自带。'),
      multi(4, 'Garden tours are for members only. Children under 8 must come with an adult. 哪些人符合这两条要求？', '十岁的会员，独自来|七岁的会员，和成年会员一起来', '七岁的会员，独自来|成年非会员，独自来', '先查会员资格，再查未满八岁的孩子是否由成人陪同。两条都满足才能参加。'),
      one(1, 'Room change! The dance class is now in Room 4. The time and price are the same. 为这条消息选一个最准确的中文标题。', '舞蹈课换教室了|四号教室暂停开放|舞蹈课时间提前|舞蹈课调价通知', 'Room change 和 now in Room 4 共同点出地点变化。最后一句排除了时间和价格的变化。'),
    ],
  };

  lessons.write = {
    sources: [
      ['Conjunctions: causes, reasons, results and purpose', 'https://dictionary.cambridge.org/grammar/british-grammar/conjunctions-causes-reasons-results-and-purpose', '比较 because 引出原因和 so 引出结果的写法。'],
      ['Punctuation', 'https://dictionary.cambridge.org/grammar/british-grammar/email', '检查句首大写、逗号、问号和撇号。'],
      ['An expression of interest', 'https://learnenglish.britishcouncil.org/free-resources/writing/a2/expression-interest', '读一封询问信，看看如何把自己的情况和想问的问题分开写。'],
      ['Organising your writing', 'https://learnenglish.britishcouncil.org/free-resources/business/english-emails/unit-7-organising-your-writing', '看邮件开头如何点明目的，比较各段的内容。'],
    ],
    lead: '你在渡轮上捡到一本画满小猫的速写本。船公司每天收几百封邮件。怎样写，才能让工作人员看一眼就知道该找谁、该做什么？',
    tip: '发出之前，遮住自己知道却没写出来的背景。只看这封信，对方知道你说的是哪件事，能直接回复吗？',
    think: [
      '你在三点的船上捡到一本蓝色速写本，已交给码头的工作人员。写一封给朋友的短邮件，请她帮你问问社团里有没有人丢东西。',
      'Hi Jo, I found a blue sketchbook on the three o’clock ferry. I left it with the staff at the pier. Could you ask if anyone in the club has lost it? Thanks, Lin',
    ],
    concepts: [
      ['用主题行说清来意', '想想收件人要用什么词搜到这封信。Found a blue sketchbook on the ferry 比 Hello 多了物品、颜色和地点。主题行可以是短语，正文再把经过说完整。', '你想询问周六的烘焙课还有没有名额，主题行里值得放哪几个关键词？', '信箱里有二十封 Help', '船员在找一只红手套。标题 Red glove on the morning ferry 提供了颜色、物品和班次，比单写 Help 更容易认出来。', 2],
      ['第一句话交代写信目的', '给朋友可以用 Hi Ben, 开头。写给认识姓名的老师可用 Dear Ms Lee, 再换行。I’m writing to ask about the trip. 直接说明想问行程。表示目的的 to 后面接动词原形。', '用 I’m writing to 开头，告诉负责人你想加入读书会，怎么写？', '想加入周末的合唱团', '在报名截止前发出 I’m writing to join the weekend choir. 对方马上知道你要报名。写成 I like music. 只能看出你喜欢音乐。', 3],
      ['具体说明是哪一次活动', '给时间配上动作，给地点配上熟悉的地标。We’ll meet at the east gate at nine. 比 See you there then. 更适合刚加入群聊、没看过前文的同伴。', '朋友只收到 See you there. 这一句，至少还缺哪两条实用信息？', '同名咖啡馆开了两家', '写 Let’s meet at the café by the station at noon on Friday. 加上 by the station，就能帮朋友排除公园旁的那一家。', 2],
      ['用 because 和 so 串起因果', 'We stayed in because it rained. 先说结果，because 后面说明原因。It rained, so we stayed in. 先说原因，so 后面引出结果。写这一组因果，选一种连接方式就够了。', '海浪大，船停开了。用 because 和 so 各写一句，哪部分要放在连接词后面？', '为什么饼干只剩碎屑', '猫打翻了罐子。The cat knocked the tin over, so the biscuits broke. 想从碎饼干讲起，可以写 The biscuits broke because the cat knocked the tin over.', 3],
      ['提出一个能回答的问题', 'Could you send me the map? 是礼貌的请求。询问具体信息可写 Could you tell me where the ferry stops? 内层的 where 后面按陈述顺序写 the ferry stops。', '把 Where is the entrance? 放到 Could you tell me 后面，is 应在什么位置？', '问清演出几点结束', '直接问是 What time does the show end? 放进邮件可以说 Could you tell me what time the show ends? 里面不用 does，ends 要加上 s。', 3],
      ['收尾和发送前检查', 'Thanks for your help. 可以表达感谢。给熟人写 Best wishes, 再换行署名。检查 I、名字和句首是否大写，问句是否有问号。提到附件时，再看看文件有没有放进去。', '邮件写到 I’ve attached a photo. 时，按发送键前还应该核对什么？', '忘了署名的社团邮件', '五个人共用一个社团邮箱。结尾写 Thanks for your help. 再另起一行签上名字 Mia，对方回信时就知道该称呼谁了。', 2],
    ],
    headers: ['想表达什么', '试着这样写', '检查一下'],
    rows: [
      ['说明写信目的', 'I’m writing to ask about the trip.', 'to 后用动词原形'],
      ['告诉对方原因', 'I’m late because I missed the bus.', 'because 后接原因'],
      ['告诉对方结果', 'I missed the bus, so I’m late.', 'so 后接结果'],
      ['询问出发时间', 'Could you tell me when we leave?', 'when 后用主语加动词'],
      ['感谢和署名', 'Thanks for your help.', '别忘了另起一行签名'],
    ],
    walkthrough: {
      point: 5, title: '让负责人一封信就能回清楚',
      question: '你想问周日摄影课在哪里集合。草稿是 Hi, I like photos. Where? 请把来意和问题写完整。',
      wrong: 'Could you tell me where do we meet?',
      steps: [
        ['点出是哪一堂课', '补上 Sunday’s photography class，避免和周六的班混淆。'],
        ['先写直接问句', 'Where do we meet? 是你真正想问的内容。'],
        ['放进礼貌问句', 'Could you tell me 已经把整句变成问句。where 后用 we meet，把 do 去掉。'],
      ],
      answer: 'Hello, I’m writing to ask about Sunday’s photography class. Could you tell me where we meet? Thanks, Lin',
    },
    quiz: [
      one(1, '想找回昨天丢在公交车上的蓝伞。哪个主题行最便于失物招领处查找？', 'Blue umbrella lost on bus 5 yesterday|My things|Please read|I like umbrellas', '第一项直接标明物品、线路和时间。'),
      fill(2, '用 ask 的正确形式补全开头。I’m writing to □ about your art club.', 'ask', '说明写信目的时，to 后面用 ask 原形。'),
      one(3, '朋友刚入群，没看到旧消息。哪句把碰头的日子、时刻和地点都说清了？', 'Meet me at Gate B at noon on Friday.|See you there on Friday.|Meet me at Gate B then.|See you on Friday.', 'Gate B 定地点，noon 定时刻，Friday 定日子。'),
      fill(4, '从 because 和 so 中选一个。The road is closed, □ we need another route.', 'so', '道路封闭是原因，需要换路是结果。'),
      order(5, '把礼貌问句排好，询问车站在哪里。', 'Could you|tell me|where|the station|is?', 'where 后面是 the station is，整个句子最后用问号。'),
      judge(6, '写好 I’ve attached the timetable. 后，即使没有添加文件也能直接发送，收件人会自动得到时刻表。', false, '文字只说明你附了文件，还要实际核对附件。'),
    ],
    more: [
      pair(1, '把开信前看到的主题与对应来意配对。', 'Lost keys on the pier=寻找钥匙|Question about ticket prices=询问票价|New time for the boat trip=变更出发时间', '先读 lost、question、new time，再找出相关物品或活动。'),
      fix(2, '给主办方的邮件里写着 I’m writing to 【asking】 about the fee.', 'ask', '表示目的时用 to ask，不能在这里接 asking。'),
      table(3, '根据表格完成给朋友的消息。We’ll meet for the walk at Gate □ on □. 依次填字母和英文星期全称。', 'Event|Day|Place;Walk|Tuesday|Gate C;Picnic|Sunday|Gate A', 'C|Tuesday', 'walk 对应第一行活动，先取地点中的字母，再取星期。'),
      multi(4, '因为下雪，野餐取消。哪些句子准确表达这个因果关系？', 'We cancelled the picnic because it snowed.|It snowed, so we cancelled the picnic.', 'It snowed because we cancelled the picnic.|We cancelled the picnic, so it snowed.', '下雪是原因，取消野餐是结果。because 后说下雪，so 后说取消。'),
      fix(5, '委婉地询问车票价格。Could you tell me how much 【is the ticket】?', 'the ticket is', 'how much 在主句里引出具体问题，后面用陈述语序 the ticket is。'),
      one(6, '哪一句可以直接作为邮件末尾的礼貌请求，首字母和标点也正确？', 'Could you reply by Monday?|could you reply by Monday?|Could you reply by monday?|Could you reply by Monday,', '句首和星期名都要大写。这里用问号结束请求。'),
    ],
    challenge: [
      reading(2, '阅读发给工作坊的邮件，按要求摘录信息。', 'Dear Kim, I’m writing to ask about the pottery class on Saturday. I’d like to make a bowl for my sister. Could you tell me how much the class costs? Please reply by Thursday. Best wishes, Alex', [
        ['想参加星期几的课？填英文星期全称。', 'Saturday', 'Saturday 紧跟课程名称，说明上课日。'],
        ['想做什么礼物？摘录物品名词。', 'bowl', 'make a bowl 表明想做一个碗。'],
        ['最晚哪天回复？填英文星期全称。', 'Thursday', 'by Thursday 表示最迟在星期四回复。'],
      ], '第一句说明来意。结尾还给出回复期限，别把它当成上课日期。'),
      brief(5, '想报名周日的海边清洁活动。请给 Jo 写封英文短邮件，说明来意，解释为什么想参加，再礼貌询问集合地点并署名。', '说清申请参加周日海边清洁活动|给出参加的具体理由|礼貌询问集合地点|结尾署名', 'Hi Jo, I’m writing to join the beach clean-up on Sunday. I want to help because I often see plastic on the sand. Could you tell me where we meet? Thanks, Lin'),
      order(4, '从路上积水这个原因说起，用 so 写出一个完整的句子。', 'The road|was under water,|so|we took a boat.', '先把原因说完整，再用 so 引出我们改乘小船的结果。'),
      one(5, '负责人回复 The first lesson costs £8. 最可能是在回答哪个问题？', 'Could you tell me how much the first lesson costs?|Could you tell me how long the first lesson lasts?|Where is the first lesson?|How many lessons are there?', '£8 表示价钱，第一项问 how much，内层用 the first lesson costs 的顺序。'),
    ],
  };
})();
