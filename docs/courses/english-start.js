'use strict';
(() => {
  const { fill, fix, judge, multi, pair, group, order, brief, table, reading } = window.biologyTasks;
  const one = (n, text, choices, why) => ({ n, kind: 'single', text, options: choices.split('|'), why });
  const lessons = window.englishLessons ||= {};

  lessons.hello = {
    sources: [
      ['Greetings and farewells', 'https://dictionary.cambridge.org/grammar/british-grammar/greetings-and-farewells-hello-goodbye-etc', '区分初见问候和临别用语，比较不同场合的语气。'],
      ['Be', 'https://dictionary.cambridge.org/grammar/british-grammar/be-', '查看 am、is、are 分别怎样和主语搭配。'],
      ['Meeting new people', 'https://learnenglish.britishcouncil.org/free-resources/speaking/a1/meeting-new-people', '看初次见面时怎样确认身份、介绍同伴和接话。'],
      ["Present simple: 'to be'", 'https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple-be', '对照 be 的现在时形式、缩写和简短回答。'],
    ],
    lead: '第一次参加观鸟活动，有人朝你招手喊 “Sam!”。你叫 Lin，Sam 正站在你身后。怎么一句话解开误会，让大家都聊起来？',
    tip: '单独回答 “Are you Lin?” 时，肯定可以说 “Yes, I am.”。如果后面没有别的词，别把这句缩成 “Yes, I’m.”。',
    think: [
      '你和朋友刚进活动室。换上自己的名字，用英语做个介绍，再问大家是不是来画画的。',
      'Hi, I’m Bo. This is my friend Maya. Are you here for the art class? 先给对方两个名字，再递出一个容易回答的问题。',
    ],
    concepts: [
      ['用名字打个招呼', '见到新朋友，可以把问候和名字连起来说。Hi, I’m Lin. 就是“嗨，我是林”。想知道对方的名字，接一句 What’s your name? 也可以先说 My name is Lin.', '用 Hi 开头介绍自己，再问对方叫什么，怎么说？', '帽子上写的是谁', '帽子上印着队名 Owls，别人却以为那是你的名字。笑着说 Hi, I’m Jo. Owls is our team name. 就解释清楚了。', 3],
      ['按主语选 am、is、are', '英语里说“我很高兴”得把 I 和 happy 连起来。I 用 am，he、she、it 或单个人名用 is，you、we、they 和并列的两个人用 are。I am happy. We are ready.', 'I、you、Mia、Mia and I 各配哪一个 be 动词？', '一个人举牌和两个人举牌', '你一个人站在起点，牌上写 I am ready. 同伴跑过来，你们合举的牌就写 We are ready. “准备好”没变，变的是谁准备好了。', 3],
      ['听懂缩写和否定', 'I’m、she’s、we’re 在这些介绍里分别是 I am、she is、we are。想否定，在 be 后面加 not。She is not Sam. 可以说 She isn’t Sam. 或 She’s not Sam. 说自己则用 I’m not Sam.', 'She is not Jo. 有哪两种常用缩写？说“我不是乔”呢？', '拿错了名牌', '志愿者递来一张写着 Ray 的名牌。你说 I’m not Ray. I’m Jay. 名字只差一个音，先否认再重说，方便对方换牌。', 2],
      ['用 Are you…? 确认身份', '把 You are Kim. 里的 are 放到句首，就能问 Are you Kim? 对方回答时，从自己的角度说 Yes, I am. 或 No, I’m not. 问第三个人则说 Is Kim here?', '把 You are the guide. 变成问句，再用 I 作肯定简答。', '认出举小旗的人', '你问举旗的人 Are you our guide? 他答 No, I’m not. I’m the driver. 你现在知道了，这是司机，还得继续找向导。', 3],
      ['把身边的人介绍给大家', 'This is my friend Sam. 意思是“这位是我的朋友萨姆”。向大家介绍身边的两个人，可以用 These are my friends, Sam and Jo. 一个人用 this is，多个人用 these are。', '介绍身边的一位朋友和两位朋友，开头有什么不同？', '把两拨朋友拉进同一场对话', '先叫听话人的名字，再介绍新朋友。Bo, this is May. May, this is Bo. 只交换两次名字，两边就都知道该怎么称呼对方了。', 2],
      ['把对话接下去', '初次见面听到 Nice to meet you.，可以回 Nice to meet you too. 接着围绕眼前的活动问 Are you here for the walk?，意思是“你也是来参加徒步的吗？”', '对方说 Nice to meet you.，怎样回应并问他是不是来参加比赛的？', '一双沾满泥的鞋', '在跑步活动的入口，听见新队友打招呼，你可以回 Nice to meet you too. Is this your first race? 问问是不是头一次参赛，话题自然就有了。', 2],
    ],
    headers: ['我想说', '可以这样说', '留意这里'],
    rows: [
      ['嗨，我是林。', 'Hi, I’m Lin.', 'I’m 是 I am 的缩写'],
      ['你是领队吗？', 'Are you the team leader?', 'are 放到 you 前'],
      ['不，我是司机。', 'No, I’m not. I’m the driver.', '先否定，再给正确信息'],
      ['这两位是我的朋友。', 'These are my friends.', 'these 配 are'],
      ['我也很高兴认识你。', 'Nice to meet you too.', 'too 表示“也”'],
    ],
    walkthrough: {
      point: 4, title: '站在回答者的位置想一想',
      question: '你叫 Lin。有人问 “Are you Sam?”，Sam 就站在你身边。怎样纠正名字，再把 Sam 介绍给对方？',
      wrong: 'No, you aren’t. I’m Lin. This is Sam.',
      steps: [
        ['找出谁是 you', '对方在问你。你开口回答时，要把指自己的 you 换成 I。'],
        ['让 be 跟着人称走', 'I 配 am，否定是 I am not，口语里常说 I’m not。'],
        ['把真正的 Sam 介绍出来', '先告诉对方你的名字。接着朝同伴示意，用 This is Sam. 介绍身边的这一个人。'],
      ],
      answer: 'No, I’m not. I’m Lin. This is Sam.',
    },
    quiz: [
      one(1, '新朋友问 “What’s your name?”，哪句直接回答了问题？', 'I’m Rui.|I’m fine.|I’m here.|I’m ready.', 'name 问名字。Rui 是名字，其余三句分别说状态、位置和是否准备好了。'),
      fill(2, '在合照背面用 am、is 或 are 填空。I □ on the left. Mia □ on the right. We □ friends.', 'am|is|are', 'I 配 am，Mia 是一个人，配 is，we 包括两个人，配 are。'),
      pair(3, '把名牌上的缩写和完整写法配对。', 'I’m not=I am not|She isn’t=She is not|We’re=We are', 'I’m 缩短了 I am，isn’t 缩短了 is not，we’re 中的 ’re 来自 are。'),
      order(4, '排成一般疑问句，问“你是队长吗？”', 'Are|you|the captain?', '从 You are the captain. 出发，把 are 移到 you 前面。'),
      one(5, 'Jin 就站在你身边。向朋友介绍他，哪句表示“这位是金”？', 'This is Jin.|I’m Jin.|These are Jin.|Is this Jin?', '介绍身边的一个人用 This is。最后一句是在询问身份。'),
      judge(6, '第一次见面，别人说 “Nice to meet you.”，可以回 “Nice to meet you too.”。', true, 'too 表示自己也有同样的感受，放在这句回应的末尾。'),
    ],
    more: [
      order(1, '按“先报名字，再问姓名”的顺序拼出两句话。', 'Hi,|I’m|Alex.|What’s your name?', 'I’m 后面接自己的名字 Alex，接下来用 What’s your name? 请对方介绍自己。'),
      group(2, '给每个主语选合适的 be 动词现在时形式。', 'Mia and I=are|your friend=is|you=are|the two guides=are|the driver=is', 'Mia and I 等于 we。单数 friend 和 driver 配 is，两位 guides 配 are，you 无论指几人都配 are。'),
      multi(3, '哪些句子与 “He is not our coach.” 意思相同，缩写也正确？', 'He isn’t our coach.|He’s not our coach.', 'He’s our coach.|He not is our coach.', '可以缩写 is not，也可以缩写 He is。否定词 not 要保留在 be 动词之后。'),
      fix(4, '你就是 Ava。回答 “Are you Ava?” 时说 Yes, 【I’m】.', 'I am', '肯定简答在 am 处结束，应保留完整的 I am。后面还有名字时才可以说 I’m Ava.'),
      fill(5, '用 this 或 these 介绍身边的人。□ are my sisters, Mai and Mei. □ is my brother, Bo.', 'These|This', '姐妹两人用 these，弟弟一人用 this。句中 are 和 is 也能帮你核对。'),
      one(6, '第一次见面，对方说 “Nice to meet you.”。你想回礼并问他是否来参加音乐会，选哪句？', 'Nice to meet you too. Are you here for the concert?|Nice to meet you too. Is the concert over?|I’m here for the concert.|The concert is here.', 'Are you here for ...? 问对方此行的目的。Is the concert over? 问音乐会是否结束。'),
    ],
    challenge: [
      reading(1, '读活动留言，三个空各写一个英文名字。',
        'Hi, I’m June. I’m here for the photo walk. This is Theo, my brother. He has a big camera, but he isn’t our guide. Our guide is Kim, the woman with the little red camera.',
        [
          ['这条留言是谁写的？', 'June', '开头的 I’m June. 点明了留言人的名字。'],
          ['谁拿着大相机？', 'Theo', 'He 紧接着 my brother，指前面刚介绍的 Theo。'],
          ['谁负责带队？', 'Kim', '别被大相机误导，isn’t 排除了 Theo，末句的 Our guide is Kim. 给出答案。'],
        ], '读人物介绍时，把每个名字与身份连起来，再检查否定词有没有改变判断。'),
      table(2, '按胸牌名单填 be 动词。Jo □ a guide. Mel and Sam □ drivers.', 'Name|Role;Jo|Guide;Mel|Driver;Sam|Driver', 'is|are', '第一个主语只有 Jo。第二句把两位司机连成一个复数主语。'),
      one(4, '你叫 Lea，旁边是 Mia。有人问你 “Are you Mia?”，哪句既回答了问题又准确介绍了两人？', 'No, I’m not. I’m Lea. This is Mia.|No, you aren’t. I’m Lea. This is Mia.|Yes, I am. This is Lea.|No, I’m not. I’m Mia. This is Lea.', '提问中的 you 指你，回答换成 I。自己的名字接 I’m，旁边的人接 This is。'),
      brief(5, '你叫 Eli，带着朋友 Kai 去参加读书会。用英语和主持人打招呼、介绍两个人，最后问对方是不是主持人（host）。', '问候并说出自己的名字 Eli|用 This is 等表达介绍朋友 Kai|用 Are you 等问句确认主持人身份', 'Hi, I’m Eli. This is my friend Kai. Are you the host? 先说明你们是谁，最后把问题留给对方。'),
    ],
  };

  lessons.clarify = {
    sources: [
      ['Requests', 'https://dictionary.cambridge.org/grammar/british-grammar/requests', '查阅 can、could 等词怎样用于礼貌请求。'],
      ['Checking understanding', 'https://learnenglish.britishcouncil.org/free-resources/speaking/a1/checking-understanding', '听没听清、听懂没有，分别怎样请对方帮忙。'],
      ['Booking a table', 'https://learnenglish.britishcouncil.org/free-resources/listening/a1/booking-table', '听电话中怎样拼姓名，分辨人数与时间，核对修改后的信息。'],
    ],
    lead: '车站广播盖过了朋友的声音。你只听见一句 “Meet me at …”，后面好像是 B，也可能是 D。怎样问，才能少跑一趟？',
    tip: '只漏掉一个词，就点名问那个词。Sorry, which gate? 比连续说三次 Sorry? 更容易让对方知道该补充什么。',
    think: [
      '电话里对方说了一个陌生的咖啡馆名字，后面还跟着见面时间。你只听清了下午三点，怎样问清店名并核对约定？',
      'Could you spell the name of the café, please? 对方拼出 L-U-N-A 后，试着复述 So, Luna Café at three this afternoon, right?',
    ],
    concepts: [
      ['分清没听见和没听懂', '声音太小，可以说 I can’t hear you very well. 每个音都听见了，却不知道意思，可以说 I don’t understand. 听不懂某个词就直接问 What does “fare” mean?（fare 是什么意思？）', '地铁太吵听不见，和没弄懂 fare 的意思，分别怎样求助？', '耳机里只剩半句话', '视频里人还在说话，耳机却没声了。打字发 I can’t hear you. 对方便知道先检查麦克风。声音恢复后再问 What does “exit” mean?（exit 是什么意思？）', 2],
      ['请对方再说一次', '没听清时可以说 Sorry, could you repeat that?（抱歉，能重复一下吗？）这里 could 让请求更委婉，后面用动词原形 repeat 或 say。只漏了地址，就把 that 换成 the address。', '怎样用 Could you…? 只请对方重复地址？', '车门正好关上了', '车门嘭的一声，你漏掉了末班车的时间。问 Could you repeat the time, please? 这样对方只需把时间再说一遍。', 3],
      ['调慢语速，逐个听', '听到一长串号码，先说 Could you speak more slowly, please?（可以说慢一点吗？）想让对方逐个报数字，可以补一句 One digit at a time, please. 这里 digit 指一位数字。', '想让对方放慢语速，或逐个报数字，分别可以怎么说？', '取件码一口气报完了', '六位取件码刚听到开头，你还没找到笔。准备好后说 Could you read the code more slowly? 边听边分组记下，最后再读回去核对。', 2],
      ['请对方拼出名字', '知道读音却不会写，可以问 How do you spell that? 也可以说 Could you spell your name, please? 回答时按顺序念字母。听到 R-O-S-E，写在名单上就是 Rose。', '怎么请对方拼名字？听到 J-A-Y 应该写成什么？', '两张同音的预约单', '电话里 Lee 和 Li 听起来可能一样。问 How do you spell your last name? 对方说 L-I，你就知道该拿哪张预约单了。', 3],
      ['给字母配一个熟词', 'B 和 D 没听清，可以问 B as in book? 意思是“是 book 开头的 B 吗？”对方如果说 D as in dog.，就把记录改成 D。选双方都熟悉、首字母发音清楚的词最省事。', '电话里 B 和 D 分不清，怎样借 book 和 dog 核实？', '找对停车的那一排', '家人说车停在 P 排，你听成 T 排。问 T as in tea? 家人回 No, P as in pen. 就算第一个字母又没听准，pen 也给了你第二次机会。', 2],
      ['复述关键信息再确认', '可以用 Do you mean Gate Four?（你指的是四号门吗？）核实猜测。信息多时，复述地点和时间，再加 right? 对方说 That’s right. 就是确认。听到 Actually, …（其实……）留意后面的修正。', '要确认“周五九点在南门”，怎样用一句英语把三条信息都问清？', '一个 six，两种理解', '问 Do you mean six tickets? 对方答 No, two tickets for the six o’clock show. 同一个 six 后面补上 tickets 或 o’clock，数量和时间就分清了。', 3],
    ],
    headers: ['遇到的情况', '可以这样说', '听下一句时留意'],
    rows: [
      ['没听清地址', 'Could you repeat the address?', '门牌号与街名'],
      ['对方说得太快', 'Could you speak more slowly?', '停顿和数字分组'],
      ['听到名字不会写', 'How do you spell that?', '按顺序听每个字母'],
      ['不确定是不是 B', 'B as in book?', '对方举的词以什么字母开头'],
      ['想核对见面地点', 'Do you mean the east gate?', '确认还是改口'],
    ],
    walkthrough: {
      point: 6, title: '别把车次时间抄成站台号',
      question: '你听见 “Platform three … at eight.”，只记下了 3 和 8。你想确认是不是八点在三号站台见，怎么问清楚？',
      wrong: 'Three and eight, right?',
      steps: [
        ['找出容易弄反的地方', '只重复两个数字，对方听不出你打算几点到，也听不出你记了几号站台。'],
        ['让数字带上含义', '站台用 Platform Three，八点用 eight o’clock。'],
        ['复述完整约定', '把两条信息放在一起，再用 right? 请对方确认。也可以逐项提问。'],
      ],
      answer: 'So we’re meeting on Platform Three at eight o’clock, right?',
    },
    quiz: [
      pair(1, '将求助语和最直接的问题配对。', 'I can’t hear you.=听不到声音|I don’t understand.=没弄懂意思|What does “seat” mean?=想知道 seat 的词义', 'hear 说声音，understand 说理解。What does ... mean? 把问题缩小到一个词。'),
      fill(2, '用括号里的动词补全请求。Could you □ the street name, please? (repeat)', 'repeat', 'could 后面用动词原形。you 是提出请求时称呼的对象。'),
      one(3, '对方说得很快，你想请他放慢语速。哪句最直接？', 'Could you speak more slowly?|Could you speak louder?|Could you write it down?|Could you spell your name?', 'more slowly 指更慢，louder 指更响。后两句分别请人写下和拼名字。'),
      order(4, '排成一句问话，意思是“你怎么拼那个词？”', 'How|do you|spell|that?', '先放 How，接 do you，再接表示“拼写”的 spell 和指代那个词的 that。'),
      judge(5, '有人说 “D as in door.”，请你在字母栏里记下 B。', false, '提示词 door 的首字母是 D，字母栏里应写 D。'),
      one(6, '你问 “Do you mean Room Ten?”，哪一句明确确认房间号没错？', 'Yes, that’s right.|No, Room Two.|Could you say that again?|I’m not sure.', 'That’s right. 表示刚才的说法正确。I’m not sure. 表示还拿不准。'),
    ],
    more: [
      one(1, '你清楚地听到了 “aisle”，只有这个词不懂。哪句能直接问到词义？', 'What does “aisle” mean?|How do you spell “aisle”?|Can you hear me?|Could you say it louder?', 'mean 询问含义，spell 询问拼法。aisle 指座位间的过道。'),
      multi(2, '除了房间号，其他内容你都记好了。哪些问句明确要求对方把房间号再说一次？', 'Could you repeat the room number?|Could you say the room number again?', 'Could you repeat the date?|Is the room big?', '两句都指明了 room number。repeat 自带“再一次”的意思，say 则可以和 again 搭配。'),
      fill(3, '你想请对方把号码念慢点。用 slow 的 -ly 形式补全请求。Could you read the number more □, please?', 'slowly', 'slow 加 -ly 就是 slowly，more slowly 表示“更慢地”。'),
      fill(4, '把拼读的姓名写成两个完整单词，不写连字符。名是 N-I-N-A，姓是 P-A-R-K。全名为 □ □。', 'Nina|Park', '逐个按顺序写下字母。名和姓分开，规范写法是两个单词首字母都大写。'),
      pair(5, '电话里漏听了字母，只听到后面的提示词。给每个提示词配上字母。', 'as in tree=T|as in key=K|as in green=G|as in ball=B', '取提示词的第一个字母，例如 tree 从 T 开头，green 从 G 开头。'),
      order(6, '把下面三句排成“提出猜测、纠正、复述新地点”的对话。', 'Do you mean the west gate?|No, the east gate.|The east gate. Got it!', '第一句猜西门，第二句用 No 改成东门，最后重复 east gate 表示记住了。'),
    ],
    challenge: [
      reading(6, '读电话记录。按最后确认的信息填写，每问只写一个单词或数字。',
        '“Hello, is this the art club? I’m here for the show.” “Can I have your name?” “Fay. F-A-Y.” “Thanks, Fay. We’re at Door C.” “Sorry, Door D?” “C as in cat. The show starts at seven, but please come at six.” “Door C at six. Got it!”',
        [
          ['来参加活动的人叫什么？写出完整名字。', 'Fay', '听到 F-A-Y，连起来就是 Fay。'],
          ['她应去哪扇门？只写一个字母。', 'C', 'D 是她的猜测，工作人员用 cat 的首字母确认了 C。'],
          ['她应几点到？只写小时数。', 'six/6', '演出是七点开始，please come at six 说的是六点到场。'],
        ], '把猜测和最后的确认分开记录。到场时间也可能比活动开始时间早。'),
      multi(4, '录入访客姓名时，哪些句子能直接请来访者逐字母拼出姓名？', 'Could you spell your name, please?|How do you spell your name?', 'Could you tell me your name?|How do you say your name?', 'tell me your name 可以只报名字，say 问怎么念。明确要求逐个字母说，要用 spell。'),
      fix(2, '窗口玻璃隔音太好，你想请对方重说票价。Sorry, could you 【repeated】 the price?', 'repeat', '即使刚才已经听过一次，could 后面仍接动词原形 repeat。'),
      brief(6, '通话中断，你只记得好像是周日五点。用英语请对方重复见面地点。听到 North Gate 后，再把地点、星期和时间一起核对。', '礼貌请求重复见面地点|复述 North Gate、Sunday 和 five 三条信息|用问句或句末 right? 邀请确认', 'Could you repeat the meeting place, please? 听完回答后接着问 So, the North Gate at five on Sunday, right?'),
    ],
  };

  lessons.routine = {
    sources: [
      ['Present simple (I work)', 'https://dictionary.cambridge.org/grammar/british-grammar/present-simple-i-work.', '查看一般现在时的肯定、否定、提问和动词词尾变化。'],
      ['Often', 'https://dictionary.cambridge.org/grammar/british-grammar/often', '对比 often 的几种位置和 how often 的问法。'],
      ['Present simple', 'https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple', '练习叙述日常习惯，更换主语再改写句子。'],
    ],
    lead: '每天六点半，猫先跳上床，再一掌按住闹钟。你睡过了头，猫却从没误过早餐。用英语给这只猫写张作息表，动词要跟着谁变？',
    tip: 'He plays. 变成 Does he play?，动词就恢复原形。问完再读一遍，看看有没有让 does 和 plays 同时出现在这个问句里。',
    think: [
      '挑一个你和家人习惯不同的时间段。先说你平时做什么，再切换主语说家人做什么，最后问听者一个问题。',
      'I read before bed. My brother listens to music. What do you do before bed? 说弟弟时用了 listens。最后一句若改问对方的姐姐，就说 What does your sister do before bed?',
    ],
    concepts: [
      ['把习惯说成一句话', '说反复发生的事，常用一般现在时。I walk to work every day. 是“我每天步行上班”。I、you、we、they 后面直接用 walk 这样的动词原形。on Fridays 表示每逢周五，at seven 表示七点。', '用 we 和 walk 说“我们每逢周五七点出门散步”，分别用什么词引出七点和周五？', '每周都要走的那条路', '朋友问你们怎么去图书馆。你说 We walk to the library on Saturdays. 听到 Saturdays 的 -s，朋友就知道这是你们每周六的习惯。', 3],
      ['主语换成一个人或一只猫', '一般现在时里，主语是 he、she、it 或一个人的名字，这叫第三人称单数。说动作的肯定句常给动词加 -s，如 eat → eats。watch → watches，study → studies，play → plays。另记 have → has。', '主语换成 Jo，watch、study、play 和 have 在肯定句中分别怎么变？', '宠物摄像头的每日记录', '猫咪 Miso 每天看鱼游来游去。写 Miso watches the fish. 就够了。另一只猫也加入，主语换成两只猫，便是 The two cats watch the fish.', 3],
      ['用 don’t 和 doesn’t 说不', '否定日常动作时，I、you、we、they 用 don’t（do not），第三人称单数用 doesn’t（does not）。后面的动词都用原形。He eats meat. 变成 He doesn’t eat meat.，意思是他不吃肉。', 'I 和 she 分别怎样用 have 说“不吃早饭”？', '怕水的鸭子玩偶', '有人以为浴缸里的玩具鸭能游。你说 It doesn’t swim. It just floats. 它只会漂着。否定句用 swim，肯定句里的 float 才加 -s。', 3],
      ['Do 或 Does 开头问习惯', '想知道对方平时是否骑车，可以问 Do you ride a bike? 问 Leo 的习惯，就说 Does Leo ride a bike? 答 Yes, he does. 或 No, he doesn’t. 这里的 ride 始终是原形。', '把 Mia makes breakfast. 改成一般疑问句，再给否定简答。', '想给邻居送一包咖啡', '买咖啡前问对方的室友 Does Ben drink coffee? 听到 No, he doesn’t. He drinks tea.，你就知道该换一盒茶叶了。', 3],
      ['经常、通常和从不放哪里', 'often 是“经常”，usually 是“通常”，never 是“从不”。放在句中时，常见位置是动作动词之前、作谓语的 be 之后。I often cook. 我常做饭。I am often busy. 我常常很忙。', '把 usually 放进 We walk. 和 We are early. 的常见句中位置，分别怎么说？', '迟到的是车还是人', 'I’m never late. The bus often arrives late. 我从不迟到，公共汽车却常常晚点。读一遍，留意 never 在 am 后面，often 在 arrives 前面。', 2],
      ['几点和多久一次分开问', 'What time do you swim? 问几点，可以答 At six.（六点）。How often do you swim? 问频率，可以答 Twice a week.（每周两次）。一次用 once，两次用 twice，三次起用数字加 times，比如 three times a month。', '想知道朋友几点跑步、多久跑一次，分别怎样问？“每周一次”怎么答？', '两张写着 three 的便签', '一张写 “At three.”，另一张写 “Three times a week.”。前者提醒你三点钟出发，后者帮你数这一周总共去了几次。', 2],
    ],
    headers: ['想表达的意思', '英语示范', '哪里发生了变化'],
    rows: [
      ['我每天跑步。', 'I run every day.', 'I 后面用 run'],
      ['他每天跑步。', 'He runs every day.', 'he 后的 run 加 -s'],
      ['他周一不跑步。', 'He doesn’t run on Mondays.', 'doesn’t 后用 run'],
      ['他几点跑步？', 'What time does he run?', '问时刻，答 At six.'],
      ['他多久跑一次？', 'How often does he run?', '问频率，答 Twice a week.'],
    ],
    walkthrough: {
      point: 4, title: '闹钟响了，猫会叫醒你吗？',
      question: '朋友常说 “My cat wakes me up at six.”。你想问他“你的猫每天六点叫你起床吗？”',
      wrong: 'Does your cat wakes you up at six every day?',
      steps: [
        ['先换说话角度', '朋友口中的 my cat 和 me，换到你的问句里分别是 your cat 和 you。wake you up 是“把你叫醒”。'],
        ['看谁在做动作', '一只猫是第三人称单数，用 Does 开头。'],
        ['再检查动词', '已经用了 Does，后面就用原形 wake。at six 是时刻，every day 是频率，两者都保留。'],
      ],
      answer: 'Does your cat wake you up at six every day?',
    },
    quiz: [
      fill(1, '表示每逢周日七点出门，填 at 或 on。We go out □ seven □ Sundays.', 'at|on', '具体钟点前用 at，星期几前用 on。Sundays 在这里指每个星期天。'),
      pair(2, '主语是 she 时，把原形和一般现在时肯定句中的动词配对。', 'watch=watches|study=studies|play=plays|have=has', 'watch 加 -es。study 的 y 前是辅音字母，改 y 为 i 再加 -es。play 的 y 前是元音字母 a，只加 -s。have 变 has。'),
      fill(3, '填 don’t 或 doesn’t。We □ eat fish. Our cat □ eat fruit.', 'don’t/do not|doesn’t/does not', 'We 配 don’t，一只猫相当于 it，配 doesn’t。两个 eat 都保持原形。'),
      one(4, '想知道 Nina 平时是否带午饭，哪句正确？', 'Does Nina bring lunch?|Does Nina brings lunch?|Do Nina bring lunch?|Is Nina bring lunch?', 'Nina 是一个人，问日常动作时用 Does 加主语再加 bring。'),
      order(5, '用 often 的常见句中位置拼出“我们经常很忙”。', 'We|are|often|busy.', '这个句子用 are 连接主语和状态 busy，often 的常见句中位置在 are 之后。'),
      one(6, '“How often do you go to the market?” 问的是什么？', '多久去一次|几点去|怎么去|和谁去', 'How often 问频率，可以回答 Once a week.，表示每周一次。'),
    ],
    more: [
      one(1, '你向新室友介绍自己一直以来的周末习惯，哪句用一般现在时表达“我每周六洗衣服”？', 'I wash my clothes on Saturdays.|I washed my clothes last Saturday.|I wash my clothes on Sundays.|I’m washing my clothes now.', 'wash 表达常做的事，on Saturdays 对应每周六。last Saturday 只指上周六。'),
      fill(2, '把 I 换成 Leo。I study art and play chess. → Leo □ art and □ chess.', 'studies|plays', '两个动作的主语都是 Leo。study 变 studies，play 变 plays，区别在 y 前面的字母。'),
      fix(3, '把“宠物店周一不开门”这句改对。The pet shop doesn’t 【opens】 on Mondays.', 'open', '第三人称单数的变化已经体现在 doesn’t 上，后面接 open。'),
      pair(4, '根据问句的主语，选择对应的肯定简答。', 'Does your dad cook?=Yes, he does.|Do your parents cook?=Yes, they do.|Do you cook?（问你一人）=Yes, I do.', 'dad 对应 he，parents 对应 they。问你一个人，自己回答用 I。'),
      multi(5, '哪些句子都表达“我从不喝茶”？', 'I never drink tea.|I don’t ever drink tea.', 'I often drink tea.|I don’t often drink tea.', 'never 与 not ever 都表示一次也没有。not often 只表示不常喝，仍然可能偶尔喝。'),
      table(6, '看一周的固定安排，用 once、twice 或 three times 填空。Ari swims □ a week. Bo swims □ a week.', 'Swimmer|Days;Ari|Tue, Fri;Bo|Mon, Wed, Sat', 'twice|three times', 'Ari 每周二和周五去，合计两次。Bo 有三天去，每周三次说 three times a week。'),
    ],
    challenge: [
      reading(1, '读早餐摊的招牌故事。每问摘录原文中的一个英文单词。',
        'We sell hot buns from Monday to Friday. Our little dog Pip comes to the shop at six. She sits by the door. At seven, Dad opens the shop. Pip never eats the buns. She waits for the postman. He brings her a carrot every morning.',
        [
          ['Pip 几点到店？', 'six', 'comes to the shop 后的 at six 是到店时间，seven 是开门时间。'],
          ['Pip 每天等谁？省去 the。', 'postman', 'waits for 后面的 the postman 指邮递员。'],
          ['邮递员带来的是什么？省去 a。', 'carrot', 'He 接着 postman 说，末句的 a carrot 表明礼物是胡萝卜。'],
        ], '先找做动作的人或动物，再把各自的时间和行为配上。'),
      fix(2, '保持一般现在时，帮小店改一句招牌。Our baker 【have】 a new idea every day.', 'has', 'baker 表示一个面包师，肯定句里 have 的第三人称单数形式是 has。'),
      order(4, '向店主打听面包师平时几点到，拼出问句。', 'What time|does|the baker|arrive?', 'What time 放在句首，随后是 does、主语和原形 arrive。'),
      brief(3, '写三句英语介绍朋友 Kit 的通勤习惯。他通常步行上班，从不骑车。最后用 Do you 开头，问读者是否走路上班。', '用 usually 和 walks 写出 Kit 的习惯|用 never 或 doesn’t 等表达他不骑车|用 Do you 和 walk 询问读者', 'Kit usually walks to work. He never rides a bike. Do you walk to work? 注意 never 后面的 rides 仍要加 -s。'),
    ],
  };

  lessons.now = {
    sources: [
      ['Present simple or present continuous?', 'https://dictionary.cambridge.org/grammar/british-grammar/present-simple-or-present-continuous', '对照平常和临时情况，辨认通常不用进行时的状态动词。'],
      ['Present continuous', 'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-continuous', '核对现在进行时的句型、疑问和否定形式。'],
    ],
    lead: '你点开朋友发来的宠物视频。画面里，狗在推婴儿车，猫却在车里睡觉。怎么用英语讲给只听得见声音的朋友听？',
    tip: '看见 now 先想想你想表达什么。I know the answer now. 是“我现在知道答案了”。know 在这里说的是状态，照样用一般现在时。',
    think: [
      '看看窗外，描述一个此刻正在发生的动作。再想想同一地点平时的样子，用英语把两幅画面放在一起。',
      'Children usually play football here. Today they’re flying kites. 第一幅画面讲孩子们平时做什么，第二幅画面讲今天看到的新鲜事。试着把 football 和 kites 换成你眼前的活动。',
    ],
    concepts: [
      ['给眼前的动作配解说', '现在进行时常用来描述此刻正在发生的动作。主语后放 am、is 或 are，再接动词的 -ing 形式。I am filming. 我正在拍视频。The dog is running. 狗在跑。Two cats are watching. 两只猫在看。', '用 sleep 描述一只猫、两只猫正在睡觉。主语变了，哪一个词跟着变？', '把手机镜头转过去', '先自拍，说 I’m waving. 把镜头转向伙伴，说 They’re waving too. 大家都在挥手，waving 没变，I’m 却换成了 They’re。', 3],
      ['写对动词的 -ing 形式', '通常直接加 -ing，如 read → reading。以不发音的 e 结尾时常去 e 再加，如 make → making。run、sit、swim 这类重读闭音节词以单个元音字母加单个辅音字母收尾，要先双写末字母，如 sit → sitting。', '把 read、make、run 和 swim 写成 -ing 形式，哪些词要双写末字母？', '明明都在水里', '岸上的人边拍边解说 Ben is swimming. Ada is diving. 游泳的 swim 多写一个 m，跳水的 dive 则去掉了结尾不发音的 e。', 3],
      ['问镜头里发生了什么', '想知道动作是什么，用 What is she doing?（她在做什么？）已有猜测，直接把 be 放在主语前。Is she dancing? 可以答 Yes, she is. 或 No, she isn’t. 回答里不必重复 dancing。', '把 They are laughing. 变成一般疑问句。要问他们在做什么，又该怎样开头？', '听见奇怪的咚咚声', '朋友在电话里问 Are you playing the drums? 你答 No, I’m not. I’m chopping carrots. 原来那串鼓点来自菜板。', 2],
      ['用 be 加 not 纠正猜测', '否定正在发生的动作，在 be 后面加 not，保留 -ing。He isn’t sleeping. He’s reading. 他没睡，正在读书。说自己用 I’m not，复数主语可以用 aren’t。', '朋友看错了。用两句英语说“他们没有跳舞，他们在跳绳（skip）”。', '别叫醒纸箱里的猫', '你听到纸箱里窸窸窣窣，掀开一看，告诉家人 The cat isn’t sleeping. It’s playing with a leaf. 猫还醒着，正拨弄一片叶子。', 2],
      ['平常做，还是眼下在做', '一般现在时常讲习惯。I take the bus to work. 我平时坐公交上班。现在进行时可以讲眼前，也能讲这一阵的临时情况。I’m cycling to work this week. 我这周暂时骑车上班，说话时可能已经到公司了。', '“她平时开车，但这周暂时坐火车”为什么可以用两种现在时？', '厨房装修的这一周', 'We usually cook at home, but we’re eating out this week. 说这话的人这会儿可能正刷牙。进行时在这里说的是这一周临时改变的吃饭安排。', 3],
      ['有些词描述状态', 'know（知道）、want（想要）、understand（懂得）等动词表达状态时通常用一般现在时。I understand the joke now. 我现在听懂这个笑话了。对比 I’m laughing. 我正在笑。一个说理解，一个说动作。', '把“我现在明白了”和“我正在笑”译成英语。为什么只有一句通常用进行时？', '钥匙到底藏在哪儿', '听到门口叮当作响，你说 I know where the keys are now. The cat is playing with them! 知道位置是状态，猫正在玩钥匙是动作。', 2],
    ],
    headers: ['想说什么', '英语示范', '检查要点'],
    rows: [
      ['她每天画画。', 'She draws every day.', '习惯，draw 加 -s'],
      ['她正在画一只鸟。', 'She is drawing a bird.', '动作正在进行，is 加 drawing'],
      ['她在画猫吗？', 'Is she drawing a cat?', 'is 移到主语前面'],
      ['她没在画猫。', 'She isn’t drawing a cat.', '否定保留 drawing'],
      ['我现在懂了。', 'I understand now.', '表达理解的状态'],
    ],
    walkthrough: {
      point: 5, title: '同一只狗，今天换工作了',
      question: '平时狗坐在小车里，今天你正看着它推车。用 sit 和 push 描述这个反差。',
      wrong: 'The dog usually sits in the cart, but look! It pushing the cart now.',
      steps: [
        ['先看平时的画面', 'usually 提示日常习惯，the dog 是第三人称单数，sits 合适。'],
        ['切到眼前的动作', 'look! 邀请对方看狗此刻在干什么。push 变成 pushing，还得配上 be。'],
        ['检查谁在推', 'It 指这只狗，搭配 is。可以把 It is 缩成 It’s。'],
      ],
      answer: 'The dog usually sits in the cart, but look! It’s pushing the cart now.',
    },
    quiz: [
      fill(1, '用 am、is 或 are 给视频配字幕。I □ filming. The ducks □ swimming. One duck □ diving.', 'am|are|is', 'I 用 am，多只鸭子用 are，最后镜头只跟着一只鸭子，用 is。'),
      pair(2, '给动词找到正确的 -ing 形式。', 'read=reading|write=writing|sit=sitting|swim=swimming', 'read 直接加，write 去 e，sit 和 swim 都要双写末字母再加 -ing。'),
      order(3, '把词块排成“她正在唱歌吗？”', 'Is|she|singing?', '把 She is singing. 里的 is 放到主语之前，保留 singing。'),
      one(4, '朋友以为两个小孩在打架。哪句表示“他们没在打架，他们在跳舞”？', 'They aren’t fighting. They’re dancing.|They’re fighting. They aren’t dancing.|They don’t dance.|They isn’t fighting. They’re dancing.', '前句否定 fighting，后句肯定 dancing。they 要和 are 搭配。'),
      group(5, '读字幕，分一分哪些说平时，哪些说此刻的动作。', 'I jog every morning.=平时|I’m jogging right now.=此刻|We eat here on Fridays.=平时|Look! We’re eating outside.=此刻', 'every morning 和 on Fridays 说重复的事，另外两句用 be 加 -ing 指眼下的动作。'),
      judge(6, '想说“我现在知道他的名字了”，说 I know his name now. 很自然。', true, 'know 表示知道这个状态，句末有 now 也可以用一般现在时。'),
    ],
    more: [
      fix(1, '用现在进行时描述眼前的情景。A baby bird 【trying】 to fly.', 'is trying', '完整的进行时要有 be。A baby bird 是单数，补成 is trying。'),
      fill(2, '把括号里的动词变成 -ing 形式。Jo is □ (make) a kite. Bo is □ (run) with it.', 'making|running', 'make 的 e 不发音，去 e 再加 -ing。run 要双写 n，写成 running。'),
      pair(3, '给现场提问选合适的回答。', 'What is he doing?=He’s painting.|Is he painting a wall?=No, he isn’t.|Are you filming him?=Yes, I am.', 'What 问具体动作。Is he 对应 he isn’t，Are you 问拍摄者本人，回答用 I am。'),
      multi(4, '选出两种都能表达“她现在没在开车”的写法。', 'She isn’t driving now.|She’s not driving now.', 'She doesn’t driving now.|She not driving now.', 'She is not 可以缩成 She isn’t 或 She’s not。driving 前要有 be 的相应形式。'),
      one(5, '朋友在午休时说 “I’m walking to work this week because my bike is broken.”，这句话最能说明什么？', '他这周暂时走路上班。|他此刻一定在马路上。|他从来不会骑车。|他每周都走路上班。', 'this week 限定了一段临时情况。车坏了才改步行，不能推出此刻正在走路。'),
      fix(6, '用 know 的一般现在时说“我现在知道答案了”。I 【am knowing】 the answer now.', 'know', 'know 表示知道，通常直接说 I know。把 am 和 knowing 一起换掉。'),
    ],
    challenge: [
      reading(5, '读宠物店的直播字幕。每问从原文找一个英文单词。',
        'Our parrot Coco usually sings in the morning. Today she’s quiet. Look at the little radio next to her. A man is singing on the radio, and Coco is listening. Now the song is over. Coco is calling for more!',
        [
          ['平常早上唱歌的鹦鹉叫什么？', 'Coco', '第一句用 usually sings 说明 Coco 平时的习惯。'],
          ['今天传出歌声的是哪台设备？', 'radio', 'on the radio 表明今天的歌声来自收音机。'],
          ['男人唱歌时，鹦鹉在做什么？摘录 -ing 形式。', 'listening', '找 Coco is 后的动词。calling 是歌曲结束后才发生的动作。'],
        ], '认清是谁在唱、谁在听，再顺着 usually、today 和 now 划分时间。'),
      table(1, '按直播记录，用完整的现在进行时填空，不缩写。Lily □ a cake. Sam and Jo □ the table.', 'Who|Action;Lily|make a cake;Sam and Jo|set the table', 'is making|are setting', 'Lily 一人用 is，make 去 e 加 -ing。Sam 和 Jo 两人用 are，set 双写 t 再加 -ing。'),
      multi(2, '给游泳馆拍宣传片，哪些英文字幕中的 -ing 形式拼写正确？', 'A boy is diving.|Two girls are swimming.|A coach is waving.', 'A child is swiming.|A man is siting by the pool.（表示坐着）', 'dive 和 wave 末尾不发音的 e 去掉再加 -ing。swim 变 swimming，表示“坐”的 sit 变 sitting。'),
      brief(5, '给照片写两句英文。平时 Max 骑车去上班，此刻他正在等公共汽车。可以用 ride a bike 和 wait for a bus。', '一般现在时写出 Max 平时骑车上班，留意 rides|用 is waiting 或对应缩写表示正在等车|两句话能区分日常习惯与眼前动作', 'Max usually rides his bike to work. Right now he’s waiting for a bus. 前一句写平常，后一句写照片里的动作。'),
    ],
  };
})();
