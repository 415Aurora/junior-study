'use strict';

// 学生动笔的位置写在花括号内。圈点和删改用 + 标出要找的证据，
// 连线的 order 表示右栏原始顺序，排序的 order 表示打乱后的行序。
(() => {
  const tasks = {
    'l-sound': {
      title: '给多音字牵线',
      intro: '把加点的字连到读音上。同一个字换了搭档，读音也可能跟着变。',
      label: '同字异音',
      phonetics: true,
      mode: 'pair',
      pairs: [
        ['鸟儿应{和}', 'hè'],
        ['春风{和}煦', 'hé'],
        ['人头{攒}动', 'cuán'],
        ['{攒}下零花钱', 'zǎn'],
      ],
      order: '3120',
      hint: '“应和”是一个声音跟着另一个声音响起来，“和煦”形容温暖。“攒”有时表示聚在一起，有时表示积蓄。',
      why: '“应和”读 yìng hè，写声音相呼应。“和煦”读 hé xù，形容温暖。“攒”表示聚集读 cuán，指积蓄钱物时读 zǎn。',
    },
    'l-words': {
      title: '替小满润色一封信',
      intro: '小满把自己的文章交给周老师，又读了老师的文章。把四个词放回合适的位置。',
      label: '小满的信',
      mode: 'write',
      lines: [
        '周老师，您好！',
        '　　我仔细{拜读}了您的{大作}，很喜欢写雨的那一段。随信附上我的{拙作}，还请您{指教}。',
      ],
      bank: ['拙作', '大作', '指教', '拜读'],
      hint: '先分清是谁的文章，再分清是学生在读，还是老师在提意见。',
      why: '“拜读”说自己恭敬地读，“大作”尊称对方的作品。“拙作”是对自己作品的谦称，“请您指教”是在请对方指出不足。',
    },
    'l-edit': {
      title: '用两笔改好病句',
      intro: '请在每句话中划掉一处多余的字词。第一句保留“大约”，第二句要表达“避免遗失”。',
      label: '图书角来稿',
      mode: 'trim',
      lines: [
        '图书角{大约}收到了{三十本}{+左右}{新书}。',
        '{为了}{防止}书签{+不}再{遗失}，我把它系在了书脊上。',
      ],
      hint: '“大约”和“左右”都表示估计。再想想，“防止”本身是不是已经有了否定的意思？',
      why: '改成“图书角大约收到了三十本新书”和“为了防止书签再遗失，我把它系在了书脊上”。第一处消除重复，第二处让意思回到“避免遗失”。',
    },
    'l-lines': {
      title: '给对话添标点',
      intro: '把这段师生对话补完整。老师平静地回答了一句话，中间插入了动作和提示语。',
      label: '山路上的对话',
      mode: 'write',
      lines: ['小川问{：}“山顶冷吗{？}”', '“不冷{，}”老师指了指山顶说{，}“但风很大{。}”'],
      bank: ['。', '，', '？', '：', '！'],
      punctuation: true,
      hint: '提示语在一整句引语前面，用冒号。插在同一句话中间时，试着把前后两段话连起来读。',
      why: '“小川问”领起完整问句，后接冒号，问号写在引号内。“不冷，但风很大”原本是一句话，插入提示语后，“不冷”和“说”后都用逗号。',
    },
    'l-friends': {
      title: '排练一次当面邀请',
      intro: '把四句话排成一段邀请。先让对方知道你是谁，交代活动后再说请求，最后征询意见。',
      label: '交友故事会',
      mode: 'order',
      rows: [
        '李老师，您好！我是七（3）班的林溪。',
        '这周五午休，我们班要在阅览室办一场交友故事会。',
        '想请您来讲讲学生时代结交好友的经历。',
        '您那时方便吗？',
      ],
      order: '2301',
      hint: '“来”指向前文说过的活动地点。“那时”得有明确的时间可指。',
      why: '称呼和自我介绍拉近距离，时间、地点、主题帮助对方判断能否参加。说明希望对方做什么后，再把回应的机会留给对方。',
    },
    'l-event': {
      title: '调查结果差多少',
      intro: '点出每周去图书馆的学生占比最高和最低的两个年级，再写出二者相差多少个百分点。',
      label: '校园调查 · 模拟数据',
      mode: 'chart',
      titleOfChart: '每周至少去一次图书馆的学生占比',
      groups: [
        ['七年级', 62],
        ['八年级', 47],
        ['九年级', 53],
      ],
      tracks: ['占比'],
      limit: 100,
      unit: '%',
      diffUnit: '个百分点',
      picks: [0, 1],
      hint: '最长和最短的两条分别占多少？去掉百分号，用大的数减去小的数。',
      why: '62% 与 47% 相差 15 个百分点。同一所学校的不同年级人数未必相等，只能据此比较比例，不能说哪个年级去图书馆的人数最多。',
    },

    'c-poemfill': {
      title: '看江景，补诗句',
      intro: '王湾写江水涨满、江面开阔，又写顺风中高高悬起的船帆。试着默写这一联。',
      label: '王湾《次北固山下》',
      mode: 'write',
      verse: true,
      lines: ['{潮平两岸阔}，', '{风正一帆悬}。'],
      bank: [...'一岸风县两悬帆平案阔番潮正'],
      hint: '上句从潮水写到江岸，下句从风写到帆。末字一个写宽广，一个写高挂。',
      why: '“潮平两岸阔，风正一帆悬。”上句写江面开阔的远景，下句落到一面船帆上。“岸”与江水相接，“悬”下有“心”。',
    },
    'c-poemart': {
      title: '一只鹤怎样带起诗情',
      intro: '圈出两个字。哪个字写鹤冲开云层，哪个字写它把诗情带向高空？',
      label: '刘禹锡《秋词》（其一）',
      mode: 'ink',
      verse: true,
      lines: ['{晴}{空}{一}{鹤}{+排}{云}{上}，', '{便}{+引}{诗}{情}{到}{碧}{霄}。'],
      hint: '先想想鹤遇到云，做了什么。“诗情”前面还有一个动词，写心绪跟着白鹤一起飞。',
      why: '“排”写鹤冲开云层的力量，“引”把眼前的景和心中的情连在一起。视线上扬，诗人的豪情也随之升起。',
    },
    'c-poemcmp': {
      title: '给三幅秋景配镜头',
      intro: '三位诗人都写到了秋天。为诗句选镜头，留意画面里的方向、动作和远近。',
      label: '秋日取景簿',
      mode: 'pair',
      pairs: [
        ['秋风萧瑟，洪波涌起。', '横扫海面，拍巨浪翻涌'],
        ['晴空一鹤排云上', '仰拍云天，追一只白鹤'],
        ['夕阳西下，断肠人在天涯。', '远看落日，留下孤独身影'],
      ],
      order: '201',
      hint: '先找“涌”“上”“下”三个动作，把镜头也跟着移一移。',
      why: '曹操写秋风里的大海，巨浪有奔腾的气势。刘禹锡把视线引向高空，写出昂扬的诗情。马致远将落日与游子并置，染上思乡的愁绪。',
    },
    'c-prosefill': {
      title: '把修身之道写成对句',
      intro: '诸葛亮把方法和目标成对写出。根据上下句的对应关系补全四处。',
      label: '诸葛亮《诫子书》',
      mode: 'write',
      verse: true,
      lines: ['静以{修身}，俭以{养德}。', '非淡泊无以{明志}，', '非宁静无以{致远}。'],
      bank: [...'养至明身德远志修致'],
      hint: '“静”说自身修养，“俭”说品德养成。先明白志向，才能走得远。',
      why: '“静以修身，俭以养德”说方法。“非淡泊无以明志，非宁静无以致远”从反面强调淡泊、宁静对实现志向的重要性。注意“致远”的“致”。',
    },
    'c-words': {
      title: '看前后文，解一个字',
      intro: '每处加点字在句中是什么意思？把它和右边的解释连起来。',
      label: '蒲松龄《狼》',
      mode: 'pair',
      pairs: [
        ['{意}暇甚', '神情'],
        ['{意}将隧入以攻其后也', '打算'],
        ['其一{犬}坐于前', '像狗一样'],
        ['一狼{洞}其中', '挖洞'],
      ],
      order: '2301',
      hint: '“暇”说悠闲，“将”引出后面的计划。再看看“犬”和“洞”后面有没有表示动作的字。',
      why: '“意暇甚”写神情悠闲，“意将……”写另一只狼的打算。“犬”修饰“坐”，说明姿态。“洞”在句中承担动作，意思是挖洞。',
    },
    'c-translate': {
      title: '替古文划四道停顿',
      intro: '还原原文的逗号和句号，用斜线标出四处句读。先找约定的时间，再看谁离开、谁迟到。',
      label: '《陈太丘与友期行》',
      mode: 'cut',
      clauses: ['陈太丘与友期行', '期日中', '过中不至', '太丘舍去', '去后乃至'],
      hint: '两个“期”分属相邻两小句。末两小句先写太丘走了，接着写朋友这才到。',
      why: '陈太丘与友期行，期日中。过中不至，太丘舍去，去后乃至。约好正午，朋友过了正午还没来。太丘不再等候，离开以后，朋友才到。“乃”译作“才”。',
    },
    'c-compare': {
      title: '一口井里的误会',
      intro: '圈出两条核心证据。一条写宋君派人核实，一条从正面解释“得一人”究竟得到了什么。',
      label: '《穿井得一人》节选',
      mode: 'ink',
      lines: [
        '{国人道之}，{闻之于宋君}。{+宋君令人问之于丁氏}。',
        '{丁氏对曰}：“{+得一人之使}，{非得一人于井中也}。”',
      ],
      hint: '“道”是谈论，“问”才是在查证。丁氏先说实际收获，再否定别人的误传。',
      why: '宋君派人问丁氏，直接找消息源核实。“得一人之使”是说家中省下一个人的劳力。后半句否认井中得人，是从反面澄清。',
    },

    'l-dawn': {
      title: '把记忆放回篇章',
      intro: '同一个人可能在几篇文章里出现。请用发生的事来辨别篇目，把每条回忆连到篇名上。',
      label: '鲁迅《朝花夕拾》',
      mode: 'pair',
      pairs: [
        ['听长妈妈讲美女蛇的故事', '《从百草园到三味书屋》'],
        ['长妈妈买来了有画的书', '《阿长与〈山海经〉》'],
        ['出发去看会前被要求背书', '《五猖会》'],
        ['老师指正图上血管的位置', '《藤野先生》'],
      ],
      order: '1032',
      hint: '前两条都出现了长妈妈。分一分，哪件事属于园中的童年趣事，哪件事写她记住了孩子的心愿？',
      why: '长妈妈讲故事，让百草园有了神秘色彩。她买到绘图本，让孩子感受到体贴。再记下“看会前背书”和“老师纠正图示”，辨认篇目就有了具体依据。',
    },
    'l-journey': {
      title: '追踪芭蕉扇的去向',
      intro: '四个片段被打乱了。想想每次交手后扇子在谁手里，排出借扇经过。',
      label: '《西游记》· 三调芭蕉扇',
      mode: 'order',
      rows: [
        '铁扇公主给了假扇，火越扇越旺。',
        '悟空变成牛魔王，从公主手里骗来真扇。',
        '牛魔王变成八戒，真扇又被他骗了回去。',
        '众人合力降伏牛魔王，公主献出真扇。',
      ],
      order: '3120',
      hint: '先分清真假，再辨两次变化。悟空先冒充谁？谁又来冒充八戒？',
      why: '先得假扇，再得真扇又失去，最后靠众人合作才真正借到。中间两次都用了变化之术，但骗人与受骗的角色对调了。',
    },
    'l-compare': {
      title: '为“尽责”留两条批注',
      intro: '一位是老师，一位是徒弟。各圈出一个能直接说明他们在尽本分的细节。',
      label: '跨书阅读 · 情节转述',
      mode: 'ink',
      lines: [
        '藤野先生{有时会忘记打领结}，却{+一页页订正学生的讲义，连文法也细看}。',
        '孙悟空{早年曾闯入水帘洞}。后来受委屈离队，仍{+叮嘱沙僧保护师父}。',
      ],
      hint: '想想老师该怎样指导学生，徒弟又肩负什么任务。只看穿着、胆量，能说明这一点吗？',
      why: '订正讲义是对学生的负责，临走前叮嘱沙僧是对师父的牵挂。比较人物要先找到同一个评价角度，再落实到各自的行动。',
    },
    'l-booktalk': {
      title: '删掉荐书词里的空话',
      intro:
        '为想学写人的新同学推荐一本书。划掉两句只有笼统赞美、没有具体信息的话，留下书名、事例和阅读建议。',
      label: '一分钟荐书稿',
      mode: 'trim',
      lines: [
        '{我推荐鲁迅的《朝花夕拾》。}{+它实在是一本非常好的好书。}',
        '{阿长记不准书名，却买来了孩子盼望的绘图本。}{从这件小事里，我读出了她的热心。}',
        '{+书里的每一页都特别精彩。}{想把人物写活的你，也可以试着用一件小事表现他的性格。}',
      ],
      hint: '哪两句话换成推荐另一本书也能照用？具体的人、事和读者能学到的写法值得留下。',
      why: '一段有效的推荐先说明读什么，再用“买来绘图本”讲清为什么值得读，最后回应听众想学写人的需要。只有“好”“精彩”还不足以让人信服。',
    },

    'r-story': {
      title: '从回忆中理出时间线',
      intro: '文章开头写“今天”，中间插入旧事。请按事情实际发生的先后重新排列四个片段。',
      label: '短文《纸船》',
      mode: 'order',
      rows: [
        '小时候，外公教我把方纸折成小船。',
        '搬家的前一天，他把最后一只纸船放进我的铅笔盒。',
        '搬走后的几年里，我一直舍不得拆开它。',
        '今天打扫书桌，我又在旧铅笔盒里见到了那只船。',
      ],
      order: '3021',
      hint: '把“今天”暂时放到一旁，先找“小时候”“搬家的前一天”和“搬走后”。',
      why: '事件依次是学折船、收到船、保存船、重见船。文章可以从重见纸船写起，插入回忆。纸船把不同时间的故事串了起来。',
    },
    'r-person': {
      title: '车门合上以后',
      intro: '只圈出奶奶在车窗外的三个连续动作。从这些动作里，你读到了什么心情？',
      label: '短文《送行》',
      mode: 'ink',
      lines: [
        '{车门合上了}。奶奶{+踮起脚}，{+朝车窗里望了望}，又{+跟着车走了好几步}。',
        '车里，{我趴在玻璃上}，{也向她挥手}。',
      ],
      hint: '先看每个动作是谁做的。第二句里，奶奶先抬高身子，再找人，最后追着车走。',
      why: '“踮起脚”“朝车窗里望了望”“跟着车走了好几步”，一步比一步更难舍。作者没有直接写“舍不得”，读者却能从奶奶的动作感受到。',
    },
    'r-words': {
      title: '捉住淘气的风',
      intro: '作者把风写成了一个淘气的孩子。圈出它一路做的三个动作，再读一遍句子。',
      label: '短文《风的来信》',
      mode: 'ink',
      lines: ['风{悄悄}{+翻过}院墙，从{半掩的}窗里{+挤进来}，{+偷走了}我夹在书页里的{一片花瓣}。'],
      hint: '“悄悄”写动作发生时的样子。试着问“风做了什么”，找能直接回答的三个动词或短语。',
      why: '“翻过”写越过院墙，“挤进来”写穿过窗缝，“偷走了”写卷走花瓣。三个动作让无形的风像个顽皮又机灵的孩子，这就是拟人的效果。',
    },
    'r-scene': {
      title: '把天气接进故事',
      intro: '读一段雨天往事。把三处景物描写和它们在情节中起的作用连起来。',
      note: '放学时，“我”没带伞。同桌邀我在屋檐下等雨，又提议拼伞送我回家。',
      label: '短文《同路》',
      mode: 'pair',
      pairs: [
        ['乌云越压越低，天一下暗了。', '预告大雨，为困在校门口做铺垫'],
        ['檐下挂着水帘，迟迟没有断。', '说明干等无用，推动两人合用一把伞'],
        ['到家时，云缝里漏下一线金光。', '回应被照顾的暖意，收束全文'],
      ],
      order: '120',
      hint: '看这三处分别在故事的开头、转折处还是结尾。先问天气影响了人物的哪个决定。',
      why: '低云预告雨来，水帘不散让等待显得徒劳，金光照应心里的温暖。说景物的作用时，把眼前的景连接到前后的事和人物的感受上。',
    },
    'r-title': {
      title: '读懂两次“补桥”',
      intro: '标题“补桥”有两层意思。圈出实际修桥的动作，再圈出最能看出朋友恢复来往的那句话。',
      label: '短文《补桥》',
      mode: 'ink',
      lines: [
        '{我和阿遥闹了别扭}，{几天没说话}。放学路上，{小木桥缺了一块板}。',
        '我们{+合力钉好一块新木板}。{过了桥}，{+阿遥又像从前那样约我明天一起走}。',
      ],
      hint: '“缺了一块板”只是发现问题。找出两人怎样动手，再看哪句话说明他们重新亲近了。',
      why: '表层是补好木桥，深层是修复友情。“又像从前那样”让人看到关系的变化。“补桥”把一件具体的事和两个人的心连在一起。',
    },
    'r-info': {
      title: '谁的借阅量涨得最多',
      intro: '找出五月比四月借阅量增加最多的班级，点出它两个月的数据，再写出增加的册数。',
      label: '图书角登记 · 模拟数据',
      mode: 'chart',
      titleOfChart: '各班图书借阅量',
      groups: [
        ['一班', 26, 39],
        ['二班', 45, 50],
        ['三班', 32, 48],
      ],
      tracks: ['四月', '五月'],
      limit: 50,
      unit: '册',
      diffUnit: '册',
      picks: [4, 5],
      hint: '先在同一个班里用五月减去四月，再把三个差相比较。五月借得最多，增量就一定最大吗？',
      why: '三个班分别增加 13、5、16 册，三班增量最大。二班五月借了 50 册，数量最多，但比四月只多 5 册。看清题目要比较总量还是变化量。',
    },

    'w-task': {
      title: '在作文题里圈出边界',
      intro: '请圈出四个限制，分别说明写给谁、写几件事、写谁的经历、重点写什么变化。',
      label: '校刊征文',
      mode: 'ink',
      lines: [
        '{校刊}面向{+即将入学的新同学}征稿。请写{+一件}{+你亲身经历}的事，写清{+从不敢开口到主动发言的变化}。{题目自拟}。',
      ],
      hint: '先看文章的读者，再数事情的件数，判断能不能写别人的故事，最后确认变化的起点和终点。',
      why: '读者是新同学，只写一件亲历的事。“从不敢开口到主动发言”要求呈现前后变化，尤其要写出促成改变的那一刻。自拟题目可以为这条线索服务。',
    },
    'w-plan': {
      title: '给提纲做一次减法',
      intro: '作文要突出“我终于敢举手了”。划掉两项与这次转变无关的内容，留下心理和行动的变化。',
      label: '草稿《第一次举手》',
      mode: 'trim',
      lines: [
        '{我知道答案，却把手藏进了桌肚。}',
        '{+介绍教室里每一盆绿植的品种。}',
        '{同桌把演算本推过来，小声说：“你讲给我听时就很清楚。”}',
        '{我攥了攥手，吸了一口气，慢慢举起右手。}',
        '{+详写放学后一路上经过的每一家商店。}',
      ],
      hint: '把每一项放回“害怕、受到鼓励、鼓起勇气”的过程里。哪两件事既不表现害怕，也没有影响决定？',
      why: '“藏手”略写起因，同桌的话点出转折，“攥、吸、举”可以放慢来写。多给关键瞬间笔墨，读者才看得见勇气是怎样一点点长出来的。',
    },
    'w-pattern': {
      title: '先抑后扬写一盏灯',
      intro: '把四个片段排成一个先抑后扬的故事。先写埋怨，再交代转机，最后让“我”的看法改变。',
      label: '草稿《窗前的灯》',
      mode: 'order',
      rows: [
        '我嫌邻居窗前的灯太亮，夜夜拉紧窗帘。',
        '直到一个雨夜，我摸黑拐进了巷子。',
        '那盏灯照亮了脚下松动的石板，我及时收住脚。',
        '那晚回家，我第一次让那束光留在了窗前。',
      ],
      order: '1320',
      hint: '“直到”把长期的感受转向一次具体经历。“第一次”回应前文的“夜夜”。',
      why: '先写嫌灯亮，再写灯光帮“我”避险，最后用不再拉紧窗帘的动作表现态度变化。同一束光贯穿始终，转变就有了依据。',
    },
    'w-scene': {
      title: '给人和小猫补动作',
      intro: '把四个动作放进这段相遇。让人的动作引起小猫的反应，再让它的反应改变人的动作。',
      label: '草稿《台阶下》',
      mode: 'write',
      lines: [
        '我把手{伸向}小猫。它吓了一跳，立刻{躲到}花盆后面。',
        '我赶紧{收回}手，静静等着。过了一会儿，一颗小脑袋从花盆后{探了出来}。',
      ],
      bank: ['躲到', '探了出来', '伸向', '收回'],
      hint: '看看手先往哪里去、后来往哪里去。再找一组先把自己藏起来、后来小心露面的动作。',
      why: '人伸手，猫躲开。人收手，猫探头。一来一回写出了小猫从警惕到好奇的变化，也让读者看见“我”的体贴。',
    },
    'w-end': {
      title: '给开头找一个回声',
      intro: '把每个开头连到能回应它的结尾。除了重复出现的物件，还要找出人物的变化。',
      label: '作文收尾练习',
      mode: 'pair',
      pairs: [
        ['上台前，我把演讲稿攥得全是折痕。', '掌声中，我松开手，轻轻抚平了那张纸。'],
        ['每次过桥，奶奶都把我的手握得紧紧的。', '又到了桥边，这回我主动牵起了她的手。'],
        ['第一次合奏，我的笛声总赶在大家前面。', '这一次，我听见自己的长音稳稳融进了琴声。'],
      ],
      order: '201',
      hint: '抓住开头的纸张、牵手、乐声。哪些结尾写出了紧张到放松、被照顾到照顾别人、抢拍到合拍？',
      why: '照应可以让同一物件再出现，也可以让同一动作换人来做，还可以让同一种声音呈现变化。结尾写出新的意味，读者才知道这段经历留下了什么。',
    },
  };

  // 题干是本站固定的短文和古诗文，学生填写的内容只从控件中读取，不回写 HTML。
  const all = (el, selector) => [...el.querySelectorAll(selector)];
  const press = (button, on) => button.setAttribute('aria-pressed', String(on));
  const icon = (
    path,
  ) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
    stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;

  function scenery(crane) {
    return `<svg class="zhlab-view" viewBox="0 0 300 88" aria-hidden="true">
      <circle cx="192" cy="34" r="19" fill="#e49262" opacity=".72"/>
      <path d="M12 79Q50 66 68 56T85 48Q86 43 97 42T109 36L123 42Q134 45 143 47L159 45L179 54L206 47L222 50L249 38L257 39L279 26L300 23V80Z" fill="#a4c3b7" opacity=".52"/>
      <path d="M43 80L73 71L92 68L127 53L134 54L151 46L172 58L188 62L214 68L246 72L246 80Z" fill="#6b9989" opacity=".61"/>
      <path d="M54 78L93 74L109 65L131 62L148 49L138 62L129 64L114 74Z" fill="#417869" opacity=".42"/>
      <path d="M183 75L210 62L232 44L241 43L257 31L265 28L276 14L283 14L293 6L300 8V78Z" fill="#73a090"/>
      <path d="M225 69L238 56L261 37L262 42L274 24L281 16L286 18L297 11L300 18V77Z" fill="#37685a" opacity=".65"/>
      <path d="M0 84L26 78L38 79L52 75L66 76L79 72L95 75L111 74L130 80L153 82H211L234 77L244 78L257 74L263 70L277 68L300 53V88H0Z" fill="#286551" opacity=".74"/>
      <path d="M0 85Q14 79 55 81L107 78L136 74L154 75L121 78L179 77L222 74L252 74L214 77L199 80L266 81L241 84L293 88H8Z" fill="#f9f8ec"/>
      <path d="M61 82H133M138 82H208M185 85H228M91 86H154M179 78H207" stroke="#7eab9d" stroke-linecap="round" opacity=".66"/>
      <path d="M246 76V52M232 78V63M67 78V61M78 75V50" stroke="#285245" stroke-linecap="round"/>
      <path d="M246 46L241 58L244 57L237 67L243 65L237 72L246 69L253 70L248 65L254 66L248 56L251 58ZM232 57L226 70L230 69L225 73L236 73ZM67 55L62 66L65 65L61 73L73 72L69 65L72 66ZM78 42L73 57L76 56L69 65L74 64L69 73L79 70L88 72L82 64L88 65L80 55L84 56Z" fill="#315e4d"/>
      ${
        crane
          ? `<g class="zhlab-crane"><path d="M90 25Q96 20 107 20L136 14L115 23L102 25L78 32L94 25Z" fill="#384944"/>
            <path d="M106 20Q100 11 86 8Q104 8 115 19M103 25Q87 41 83 36L93 23Q110 18 121 21Q119 24 103 25Z" fill="#f7faf2" stroke="#416454" stroke-width=".8"/>
            <path d="M118 21L129 20L120 23Z" fill="#b74c2f"/></g>`
          : `<g class="zhlab-sail">
          <path d="M148 73L156 79H172L181 73L163 75Z" fill="#7d5032"/>
          <path d="M164 74V43" stroke="#724d32" stroke-width="1.5"/>
          <path d="M162 46Q149 52 149 71L162 70ZM166 50L174 70L166 70Z" fill="#fff9db" stroke="#886449" stroke-width=".7"/>
          </g><path d="M118 23Q124 21 129 26Q131 21 138 20M133 14Q137 12 141 15Q144 11 149 11M141 29Q145 27 149 30Q152 26 157 26" fill="none" stroke="#466757" stroke-width="1.4"/>`
      }
    </svg>`;
  }

  // 两栏各行等高，线端用行号百分比定位，换行或缩放后仍与左右两端对齐。
  function pair(work, task, status) {
    const { pairs, order } = task;
    const n = pairs.length;
    const sides = [pairs.map((p) => p[0]), [...order].map((i) => pairs[i][1])];
    const links = Array(n).fill(-1);
    let active = null;
    work.innerHTML = `<div class="zhlab-pairs" data-phonetics="${!!task.phonetics}">
      <svg aria-hidden="true" class="zhlab-wires" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
      ${pairs
        .map((_, row) =>
          sides
            .map(
              (side, col) =>
                `<button type="button" class="zhlab-end" data-side="${col}" data-row="${row}">
          <span>${side[row].replace(/\{(.)\}/g, '<b>$1</b>')}</span>
        </button>`,
            )
            .join(''),
        )
        .join('')}</div>`;

    const ends = all(work, '.zhlab-end');
    const mate = (col, row) => (col ? links.indexOf(row) : links[row]);
    const endText = (col, row) => sides[col][row].replace(/[{}]/g, '');
    const clearLink = (col, row) => {
      const src = col ? links.indexOf(row) : row;
      if (src >= 0) links[src] = -1;
    };
    const colors = ['#a04c32', '#33695e', '#836320', '#485f98'];
    function draw() {
      const y = (i) => ((i + 0.5) * 100) / n;
      work.querySelector('.zhlab-wires').innerHTML = links
        .map((right, left) =>
          right < 0
            ? ''
            : `<path d="M0 ${y(left)} C 36 ${y(left)} 64 ${y(right)} 100 ${y(right)}" fill="none"
          stroke="${colors[left]}" stroke-width="2.3" vector-effect="non-scaling-stroke"/>`,
        )
        .join('');
      for (const button of ends) {
        const col = +button.dataset.side,
          row = +button.dataset.row;
        const other = mate(col, row);
        const index = col ? other : row;
        const pressed = button === active;
        press(button, pressed);
        button.classList.toggle('zhlab-bound', other !== -1);
        button.style.setProperty('--zhlab-stroke', other === -1 ? '' : colors[index]);
        button.dataset.number = other === -1 ? '' : index + 1;
        let label = endText(col, row);
        if (other !== -1) label += '，已连到' + endText(1 - col, other) + '，再次按下拆开';
        button.setAttribute('aria-label', label);
      }
      status(
        active
          ? '再点' + (+active.dataset.side ? '左' : '右') + '边的一项'
          : `已连 ${links.filter((i) => i !== -1).length} / ${n} 组`,
      );
    }
    for (const button of ends) {
      button.onclick = () => {
        const col = +button.dataset.side,
          row = +button.dataset.row;
        if (active && +active.dataset.side !== col) {
          clearLink(col, row);
          const other = +active.dataset.row;
          if (col) links[other] = row;
          else links[row] = other;
          active = null;
        } else if (mate(col, row) !== -1) {
          clearLink(col, row);
          active = null;
        } else active = active === button ? null : button;
        draw();
      };
    }
    draw();
    return () => {
      if (links.includes(-1)) return '还有没连上的内容，请把左右两栏一一对应。';
      const wrong = links.findIndex((j, i) => +order[j] !== i);
      if (wrong !== -1)
        return `再看看“${endText(0, wrong)}”和“${endText(1, links[wrong])}”这一组。点已连的词可以拆开。`;
    };
  }

  function order(work, task, status) {
    const indexes = [...task.order].map(Number);
    let first = -1;
    work.innerHTML = `<div class="zhlab-list">${indexes
      .map(
        (_, i) =>
          `<button type="button" class="zhlab-strip" data-row="${i}">
      <span class="zhlab-index">${i + 1}</span><span></span>${icon('M8 3v17m-5-12 5-5 5 5M16 21V4m-5 12 5 5 5-5')}</button>`,
      )
      .join('')}</div>`;
    const strips = all(work, '.zhlab-strip');
    const draw = () => {
      strips.forEach((b, i) => {
        b.children[1].textContent = task.rows[indexes[i]];
        press(b, i === first);
      });
    };
    strips.forEach((button, i) => {
      button.onclick = () => {
        if (first < 0) {
          first = i;
          status('再选一行来交换');
        } else {
          const same = first === i;
          if (!same) [indexes[first], indexes[i]] = [indexes[i], indexes[first]];
          first = -1;
          status(same ? '已取消选择' : '已交换两行');
        }
        draw();
      };
    });
    draw();
    return () => {
      const wrong = indexes.findIndex((x, i) => i !== x);
      if (wrong !== -1)
        return wrong === 0
          ? '先找适合放在开头的那一句，再顺着线索往后排。'
          : `前 ${wrong} 行顺序正确。再看看第 ${wrong + 1} 行能不能接上前文。`;
      first = -1;
      draw();
    };
  }

  function mark(work, task, status) {
    const { mode } = task;
    const wanted = [];
    const marked = (s, yes, punctuation = '') => {
      const i = wanted.push(yes) - 1;
      const aria = mode === 'cut' ? ` aria-label="在第 ${i + 1} 字“${s}”后断句"` : '';
      const button = `<button type="button" class="zhlab-word"${aria} aria-pressed="false" data-word="${i}"
        data-small="${s.length <= 3}"><span>${s}</span>${s.length > 3 ? punctuation : ''}</button>`;
      return punctuation && s.length <= 3
        ? `<span class="zhlab-together">${button}${punctuation}</span>`
        : button;
    };
    let lines;
    if (mode === 'cut') {
      lines = [
        task.clauses
          .map((part, i) =>
            [...part]
              .map((c, j) => {
                const end = j === part.length - 1;
                return end && i === task.clauses.length - 1 ? c : marked(c, end);
              })
              .join(''),
          )
          .join(''),
      ];
    } else {
      lines = task.lines.map((line) =>
        line.replace(/\{(\+?)([^}]+)\}([。？！、，：”]*)/g, (_, plus, s, p) => marked(s, !!plus, p)),
      );
    }
    work.innerHTML = `<div class="zhlab-passage">${lines.map((line) => `<p>${line}</p>`).join('')}</div>`;
    const words = all(work, '.zhlab-word');
    const selected = new Set();
    const target = wanted.filter(Boolean).length;
    const verb = { trim: '划去', ink: '圈出', cut: '断开' }[mode];
    const count = () => status(`已${verb} ${selected.size} / ${target} 处`);
    words.forEach((word, i) => {
      word.onclick = () => {
        if (selected.has(i)) selected.delete(i);
        else selected.add(i);
        press(word, selected.has(i));
        count();
      };
    });
    count();
    return () => {
      if (selected.size !== target)
        return `请${verb} ${target} 处。${selected.size > target ? '再点一次可以撤销多选的标记。' : '还差 ' + (target - selected.size) + ' 处，试着再读一遍。'}`;
      const missed = [...selected].filter((i) => !wanted[i]);
      if (missed.length) {
        const i = missed[0];
        const place =
          mode === 'cut'
            ? `第 ${i + 1} 字“${words[i].textContent}”后的停顿`
            : `“${words[i].firstElementChild.textContent}”这一处`;
        return `有 ${missed.length} 处需要调整。先检查${place}，留意上下文。`;
      }
    };
  }

  function write(work, task, status) {
    const memo = task.verse;
    const text = (el) => (memo ? el.value.trim() : el.textContent);
    const answers = [];
    const lines = task.lines.map((line) =>
      line.replace(/\{([^}]+)\}([。？！、，：”]*)/g, (_, s, p) => {
        const i = answers.push(s);
        const attrs = `class="zhlab-gap" data-gap="${i - 1}" style="--zhlab-n:${s.length}" aria-label="第 ${i} 空，${s.length} 个字"`;
        const gap = memo
          ? `<input type="text" ${attrs} autocomplete="off" spellcheck="false" placeholder="${'·'.repeat(s.length)}">`
          : `<button type="button" ${attrs}></button>`;
        return p ? `<span class="zhlab-together">${gap}${p}</span>` : gap;
      }),
    );
    const pool = task.bank.map((s) => `<button type="button" class="zhlab-tile">${s}</button>`).join('');
    work.innerHTML = `<div class="zhlab-passage">${lines.map((line) => `<p>${line}</p>`).join('')}</div>
      ${
        memo
          ? `<details class="zhlab-drawer"><summary>打开字库拼写</summary><div class="zhlab-bank">${pool}
        <button type="button" class="zhlab-erase">退一字</button></div></details>`
          : `<div class="zhlab-bank">${pool}</div>`
      }`;
    const gaps = all(work, '.zhlab-gap');
    const filled = (gap, i) => (memo ? text(gap).length >= answers[i].length : !!text(gap));
    let active = 0;
    function draw() {
      gaps.forEach((gap, i) => {
        gap.classList.toggle('zhlab-active', active === i);
        if (!memo) {
          gap.setAttribute('aria-label', `第 ${i + 1} 空，${text(gap) || '未填写'}`);
          press(gap, i === active);
        }
      });
      const ready = gaps.filter(filled);
      status(
        ready.length === gaps.length ? '已填完，可核对' : `已填 ${ready.length} / ${gaps.length} 空`,
      );
    }
    const select = (i) => {
      active = i;
      draw();
    };
    const advance = () => {
      for (let ix = 1; ix < gaps.length; ix++) {
        const i = (active + ix) % gaps.length;
        if (!filled(gaps[i], i)) {
          active = i;
          break;
        }
      }
    };
    gaps.forEach((gap, i) => {
      if (memo) {
        gap.onfocus = () => select(i);
        gap.oninput = () => select(i);
        gap.onkeydown = (ev) => {
          if (ev.key === 'Enter' && !ev.isComposing) {
            ev.preventDefault();
            if (i + 1 < gaps.length) gaps[i + 1].focus();
            else work.closest('.zhlab-page').querySelector('.zhlab-check').click();
          }
        };
      } else gap.onclick = () => select(i);
    });
    for (const button of all(work, '.zhlab-tile')) {
      button.onclick = () => {
        const gap = gaps[active];
        const s = button.textContent;
        if (memo) {
          const previous = text(gap);
          gap.value = (previous.length >= answers[active].length ? '' : previous) + s;
        } else {
          if (!task.punctuation) {
            const old = gaps.find((x) => text(x) === s);
            if (old) old.textContent = '';
          }
          gap.textContent = s;
        }
        if (filled(gap, active)) advance();
        draw();
      };
    }
    if (memo) {
      work.querySelector('.zhlab-erase').onclick = () => {
        gaps[active].value = text(gaps[active]).slice(0, -1);
        draw();
      };
    }
    draw();
    return () => {
      const i = gaps.findIndex((gap, j) => text(gap) !== answers[j]);
      if (i === -1) {
        const drawer = work.querySelector('details');
        if (drawer) drawer.open = false;
        return;
      }
      select(i);
      if (!text(gaps[i])) return `第 ${i + 1} 空还没有填。`;
      if (memo) {
        const value = text(gaps[i]);
        if (value.length !== answers[i].length)
          return `第 ${i + 1} 空要写 ${answers[i].length} 个字，格外的标点不用重复写。`;
        const pos = [...value].findIndex((c, j) => c !== answers[i][j]);
        return `请再检查第 ${i + 1} 空的第 ${pos + 1} 个字，留心同音字和形近字。`;
      }
      return `再读一读第 ${i + 1} 空的前后文。点一下备选项可以替换这里的内容。`;
    };
  }

  function chart(work, task, status) {
    const { groups, tracks, picks, limit, diffUnit, unit } = task;
    const values = groups.flatMap((row) => row.slice(1));
    const delta = Math.abs(values[picks[0]] - values[picks[1]]);
    const picked = new Set();
    work.innerHTML = `<div class="zhlab-chart" role="group" aria-label="${task.titleOfChart}">
      <strong>${task.titleOfChart}</strong>
      ${groups
        .map(
          ([group, ...counts]) => `<div class="zhlab-bars">
        <b>${group}</b>
        <div>${counts
          .map(
            (v, i) => `<button type="button" class="zhlab-bar" data-series="${i}" aria-pressed="false"
          aria-label="${group}${tracks[i]} ${v}${unit}">
          ${tracks.length > 1 ? `<span>${tracks[i]}</span>` : ''}
          <span class="zhlab-rail"><span style="width:${(100 * v) / limit}%"></span></span><span>${v}${unit}</span>
          ${icon('M4 11l5 5L20 5')}</button>`,
          )
          .join('')}</div>
      </div>`,
        )
        .join('')}
      <label class="zhlab-diff">两者相差<input type="text" inputmode="numeric" autocomplete="off" maxlength="4"
        aria-label="差值，单位为${diffUnit}">${diffUnit}</label></div>`;
    const input = work.querySelector('input');
    const draw = () => status(`已选 ${picked.size} / 2 条`);
    all(work, '.zhlab-bar').forEach((bar, i) => {
      bar.onclick = () => {
        if (picked.has(i)) picked.delete(i);
        else picked.add(i);
        press(bar, picked.has(i));
        draw();
      };
    });
    input.oninput = draw;
    draw();
    return () => {
      if (picked.size !== 2) return '请只点出参与比较的两条数据。再点一次能取消选择。';
      if (!picks.every((i) => picked.has(i))) return task.hint;
      const v = input.value.trim().normalize('NFKC');
      if (!/^\d+$/.test(v)) return '两条数据都找对了。请在下方填写差值，只写数字就好。';
      if (+v !== delta) return '选对了数据。再用较大的数减去较小的数，核对一下差值。';
    };
  }

  const render = { pair, order, trim: mark, ink: mark, cut: mark, write, chart };
  const tips = {
    pair: '点左右两项连线，点已连的词可拆开。',
    order: '依次点两行，交换它们的位置。',
    trim: '点带虚线的文字划去，再点撤销。',
    ink: '点带虚线的文字做标记，再点撤销。',
    cut: '点一个字，在它后面断句。再点撤销。',
    write: '点备选项依次填入，改动时先点要换的位置。',
    chart: '点数据条选中，再点撤销。',
  };

  function mount(root, task, complete) {
    const memo = task.verse && task.mode === 'write';
    const tipsText = memo ? '直接输入，或打开字库选字。不用写标点。' : tips[task.mode];
    root.innerHTML = `<div class="zhlab-page" data-mode="${task.mode}" data-verse="${!!task.verse}" data-solved="false">
      <div class="zhlab-ribbon"><span>${task.label}</span>${scenery(task.mode === 'order' || task.label.includes('秋'))}</div>
      ${task.note ? `<p class="zhlab-context">${task.note}</p>` : ''}
      <div class="zhlab-guide">${tipsText}</div>
      <div class="zhlab-work"></div>
      <div class="zhlab-actions">
        <span class="zhlab-count" role="status"></span>
        <button type="button" class="zhlab-tip">${icon('M9 18h6M10 21h4M8 15C1 8 8 2 12 2s11 6 4 13')}</button>
        <button type="button" class="zhlab-again">${icon('M3 4v6h6M3 10a9 9 0 1 1 1 6')}重来</button>
        <button type="button" class="zhlab-check">核对</button>
      </div>
      <div class="zhlab-feedback" role="status" aria-live="polite"></div>
    </div>`;
    const page = root.firstElementChild;
    const find = (selector) => page.querySelector(selector);
    const work = find('.zhlab-work');
    const count = find('.zhlab-count');
    const hint = find('.zhlab-tip');
    const again = find('.zhlab-again');
    const check = find('.zhlab-check');
    const response = find('.zhlab-feedback');
    const tipText = document.createTextNode('提示');
    hint.appendChild(tipText);
    let assess;

    function say(kind = '', text = '') {
      hint.setAttribute('aria-expanded', String(kind === 'hint'));
      tipText.textContent = kind === 'hint' ? '收起' : '提示';
      response.dataset.kind = kind;
      response.textContent = text;
      if (text) response.scrollIntoView({ block: 'nearest' });
    }
    function status(s) {
      count.textContent = s;
      if (response.dataset.kind === 'retry') say();
    }
    function start() {
      page.dataset.solved = 'false';
      check.textContent = '核对';
      check.disabled = hint.disabled = false;
      say();
      assess = render[task.mode](work, task, status);
    }
    hint.onclick = () => (response.dataset.kind === 'hint' ? say() : say('hint', task.hint));
    again.onclick = start;
    check.onclick = () => {
      const message = assess();
      if (message) {
        say('retry', message);
        return;
      }
      page.dataset.solved = 'true';
      for (const item of all(work, 'button, input')) item.disabled = true;
      check.textContent = '答对了';
      check.disabled = hint.disabled = true;
      say('done', task.why);
      complete();
    };
    start();
  }

  window.SubjectLabs ||= {};
  window.SubjectLabs.zh7a = Object.fromEntries(
    Object.entries(tasks).map(([id, task]) => [
      id,
      {
        title: task.title,
        intro: task.intro,
        mount: (root, { complete }) => mount(root, task, complete),
      },
    ]),
  );
})();
