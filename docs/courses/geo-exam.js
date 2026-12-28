'use strict';
// 期末卷单独计分。定位到课程考点时沿用 Study 的课节编号和从零起算的下标。
(() => {
  const sections = [];
  function group(title, intro, items) {
    const questions = items.map(([point, skill, text, options, correct, why], i) => ({
      id: String(sections.length * 5 + i + 1), point, skill, text,
      options: options.split('|'), correct, why, points: 2,
    }));
    sections.push({title, intro, questions});
  }
  group('操场上的日影', '某校位于 32°N、120°E。学生在同一块水平地面竖起一根直杆，记录晴天的日影。校园图比例尺为 1∶2 000。', [
    ['maps-0', '选用地图', '要在校园里标出直杆和教学楼的位置，应选哪幅图？',
      '市区交通图|校园平面图|省地形图|全国政区图', 'B', '图幅相同时，校园图表示的范围最小，能显示楼、操场等细节。'],
    ['maps-3', '图上量距', '直杆到教学楼的图上距离是 4.5 厘米，实地距离是多少？',
      '9 米|900 米|9 千米|90 米', 'D', '图上 1 厘米代表 20 米，4.5 × 20 ＝ 90 米。'],
    ['globe-6', '半球划分', '学校位于哪两个半球？',
      '北半球、东半球|北半球、西半球|南半球、东半球|南半球、西半球', 'A', '32°N 在赤道以北，120°E 在 20°W 向东到 160°E 的范围内。'],
    ['motion-7', '太阳高度与影长', '比较二分二至四天当地正午的杆影，最短的出现在哪天？',
      '春分日|冬至日|夏至日|秋分日', 'C', '学校在北回归线以北，夏至日正午太阳最高，杆影最短。'],
    ['around-0', '提出地理问题', '比较校园各处的遮阴情况，要排除观测时刻的影响。应怎样记录？',
      '同一处早晚各记一次|同一时刻分头记录|各处任选时刻记录|上午看东区下午看西区', 'B', '比较地点时应固定观测时刻，记录各处是否有建筑、树木遮挡。'],
  ]);
  group('驶过太平洋', '科考船从甲点（30°N、150°E）沿同一纬线向东航行，经 180°经线到达乙点（30°N、165°W）。途中收到来自太平洋边缘的地震消息。', [
    ['globe-8', '经纬网定位', '从甲到乙，船沿航线共跨过多少经度？',
      '15°|30°|315°|45°', 'D', '先到 180° 经线跨 30°，再到 165°W 跨 15°，合计 45°。'],
    ['oceans-4', '大洋的相对位置', '船从甲点沿该纬线反向向西航行，最先到达哪个大陆？',
      '亚欧大陆|北美大陆|非洲大陆|澳大利亚大陆', 'A', '太平洋西侧的北纬 30° 穿过亚欧大陆东部。岛屿和大陆要分开。'],
    ['motion-3', '区时换算', '北京时间为 5 月 3 日 20 时，此刻东十区的区时是多少？',
      '3 日 18 时|4 日 6 时|3 日 22 时|3 日 20 时', 'C', '北京用东八区区时，东十区早 2 小时，20 时加 2 小时仍是当天。'],
    ['plates-5', '地震带', '太平洋边缘多地震，主要原因是什么？',
      '海水深度大|海岸线曲折|多处在板块内部|多处在板块交界地带', 'D', '板块交界处地壳运动活跃，环太平洋地带集中了许多地震。'],
    ['weather-4', '读风向', '船上的风向标显示西北风，风把旗尾吹向什么方向？',
      '西北|东南|西南|东北', 'B', '风向取风吹来的方向，西北风从西北吹向东南。'],
  ]);
  group('山谷里的老街', '一条河自北向南流过狭长谷地，村舍沿河和道路延伸。夏季多雨，村里保留着坡屋顶木屋。当地居民还会用家乡话演唱古老歌谣。', [
    ['settlements-2', '聚落形态', '从高处看，这里的村舍最可能呈什么形态？',
      '环状|团块状|条带状|放射状', 'C', '狭长谷地限制横向扩展，沿河、沿路延伸常形成条带状聚落。'],
    ['settlements-4', '民居与环境', '木屋采用较陡坡屋顶，对当地夏季有什么直接好处？',
      '便于排走雨水|增加平坦耕地|减少河流来水|提高室外气温', 'A', '坡度较大的屋面有利于排水，减少雨水在屋面停留。'],
    ['people-2', '人口密度', '全村面积 6 平方千米，常住人口 1 800 人，平均每平方千米有多少人？',
      '30 人|108 人|1 080 人|300 人', 'D', '人口密度＝人口数÷面积，1 800 ÷ 6 ＝ 300 人/平方千米。'],
    ['culture-6', '语言传承', '哪种方式最能让孩子学会用家乡话唱歌谣？',
      '只展示普通话译文|请当地歌手带孩子学唱|拍照留存老乐器|修复老街演出舞台', 'B', '听原声、学发音并参与演唱，语言和曲调才能在使用中传承。'],
    ['relief-5', '山谷等高线', '若河流沿山谷自北向南流，等高线穿过谷地时通常向哪侧凸出？',
      '北侧|南侧|东侧|西侧', 'A', '谷地等高线向海拔较高的上游凸出，题中上游在北侧。'],
  ]);
  group('两座城市的气象合作', '两城位于北半球中纬度，海拔接近。甲城在大陆西岸，全年盛行海上吹来的西风，冬暖夏凉，月降水量在 40～75 毫米之间。乙城深居内陆，两城学校共建观测平台。', [
    ['climates-5', '气候类型', '甲城的气候特征与哪种类型最吻合？',
      '热带雨林气候|地中海气候|温带海洋性气候|温带季风气候', 'C', '甲地中纬度、全年温和、降水较匀，符合温带海洋性气候特征。'],
    ['factors-2', '海陆热力差异', '只考虑海陆位置，乙城与甲城相比通常有什么特点？',
      '冬夏温差较小|冬夏温差较大|全年气温更高|全年气温更低', 'B', '海洋升温和降温都较慢，内陆较少受到海洋对气温的调节。'],
    ['rainfall-3', '测量降水', '要比较两校同一天的降水量，哪种做法合适？',
      '比较河水上涨高度|统计整天下雨时长|比较路面积水深度|统一时段用雨量器测量', 'D', '降水量要用统一的观测方法和时段。地面积水还受排水等影响。'],
    ['development-3', '国际交流', '甲城所在发达国家和乙城所在发展中国家就合作经费进行磋商，属于哪一类？',
      '南北对话|南南合作|国内贸易|人口迁移', 'A', '这里的南北表示发展水平的差异，不能按两城所在半球判别。'],
    ['cooperation-2', '跨国协作', '两校怎样做，最有助于其他地区也利用这批资料研究气候变化？',
      '公布两城极端高温|各选典型日作对比|共享多年数据和测量方法|只交流气温变化结论', 'C', '多年连续资料配合站址、单位和方法说明，便于其他人核对、比较。'],
  ]);
  const cases = [];
  function task(title, intro, figure, fields, explanation) {
    const n = (21 + cases.length).toString();
    const blanks = fields.map(([point, skill, text, accepted, why], i) => ({
      point, skill, text, accepted: accepted.split('|'), why, id: n + 'abc'[i], points: 3,
    }));
    const [point, skill, text, criteria] = explanation;
    const open = {point, skill, text, criteria, id:n+'d', points:6};
    cases.push({n, title, intro, figure, blanks, open});
  }
  const {ink,brick,forest,blue,cream,box,text,many,line,pin,compass,svg,tree,arrow} = window.geoArt;
  const hill = svg(412,174,'北向上。同一条东西向剖面从甲至乙，均经过四条闭合等高线，最外侧海拔100米，向内依次为200米、300米、400米。山顶478米。西侧线距比东侧大。甲、乙都在100米线上。',
    many(4,i=>`<ellipse cx="${194+i*17}" cy="86" rx="${172-i*34}" ry="${74-i*17}" stroke="#976931" stroke-width="1.6" fill="${['#e5efd1','#f6e6b5','#f5d89e','#ebbb7a'][i]}"/>`)+
    line('M22 86H366',forest,1.7,'none','5 4')+
    many(4,i=>text(72+i*48,41+i*12,(i+1)*100,13,ink,'middle',true))+
    pin(22,86)+pin(366,86)+text(22,108,'甲',15,brick,'middle',true)+text(366,108,'乙',15,brick,'middle',true)+
    text(256,81,'▲ 478',15,ink,'middle',true)+compass(387,40,.9)+text(396,159,'单位　米',12,ink,'end')+
    tree(54,137,.82)+tree(70,148,.9));
  task('给登山队选线路','从甲、乙两地都能沿虚线登顶。原图比例尺 1∶25 000，量得一条补给线在原图上长 6 厘米。下图为示意图，无需用尺量。',hill,[
    ['relief-4','等高距','图中等高距是 □ 米。','100','相邻两条等高线的高度差为 200 − 100 ＝ 100 米。'],
    ['relief-0','相对高度','山顶比甲地高 □ 米。','378','山顶海拔 478 米，减去甲地海拔 100 米。'],
    ['maps-3','比例尺换算','补给线水平实地长度是 □ 千米。','1.5','6 × 25 000 ＝ 150 000 厘米，换成千米要除以 100 000。'],
  ],['relief-4','比较坡度','只看平均坡度，带初次登山的同学应从哪一侧出发？写出读图依据。',[
    '选从甲地出发的西侧线路。','两侧高差相同，西侧等高线较稀，水平距离更长，平均坡度更缓。']]);
  const dataTable = (label, header, rows) =>
    `<table aria-label="${label}"><thead><tr>${header.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([name,...data])=>`<tr><th scope="row">${name}</th>${data.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const stations = ['43057','94120'].map(window.geoStations.get);
  const rain = dataTable('孟买和达尔文两站的月降水量，单位为毫米',['站名','1 月','4 月','7 月','10 月'],
    stations.map(s=>[s.name,...[0,3,6,9].map(i=>s.rain[i].toFixed(1))]));
  task('挑选雨水观测月份','孟买站（18.90°N）与达尔文站（12.42°S）的 1991—2020 年月降水量常年值如下，单位为毫米。数据来自日本气象厅 ClimatView。',rain,[
    ['globe-7','纬度带','按低、中、高纬划分，两站都在 □ 地区。','低纬度|低纬|低纬区|低纬度地区|低纬地区','两地的纬度数都小于 30°。'],
    ['rainfall-6','降水量差值','孟买 7 月比 1 月多降水 □ 毫米。','789.9','790.5 − 0.6 ＝ 789.9 毫米。'],
    ['motion-4','南北半球的季节','达尔文 1 月处于当地的 □ 季。','夏|夏季|夏天','达尔文位于南半球，12 月至次年 2 月是当地夏季。'],
  ],['weather-0','常年值与天气','若想观察雨水汇流，达尔文的 1 月和 7 月优先选哪个月？能保证到达当天有雨吗？说明理由。',[
    '优先选 1 月。1 月降水常年值为 468.0 毫米，远高于 7 月。','无法保证。月常年值描述多年平均情况，到达当天是否下雨要查临近的天气预报。']]);
  const census = dataTable('桥湾县常住人口与两类用地面积',['年份','总人口<br>万人','城镇人口<br>万人','建设用地<br>平方千米','耕地<br>平方千米'],
    [[2015,40,16,48,360],[2025,50,30,72,342]]);
  task('河湾的十年变化','桥湾县总面积 1 000 平方千米，统计范围不变。为防止误读，地理小组把两年相同口径的数据放在一起。数字为模拟值。',census,[
    ['people-2','人口密度','2025 年全县每平方千米有 □ 人。','500','50 万人换成 500 000 人，再除以 1 000。'],
    ['settlements-7','城镇化率','2015 年常住人口城镇化率为 □ %。','40','城镇常住人口÷全县常住人口，16 ÷ 40 ＝ 40%。'],
    ['settlements-7','比较占比','十年间，城镇化率提高了 □ 个百分点。','20','2025 年为 30 ÷ 50 ＝ 60%，两期相差 20 个百分点。'],
  ],['settlements-9','判断土地利用变化','有人说“新增的建设用地全部来自耕地”。仅凭表中数据能确定吗？还要怎样查证？',[
    '不能。建设用地净增 24 平方千米，耕地净减 18 平方千米，净变化不能说明地块间的转用关系。','将两年的土地利用图或遥感影像对齐，逐块核查新增建设用地原来是什么用地。']]);
  const route = svg(412,160,'从南海进入甲海峡，驶入印度洋，再经曼德海峡与红海，从乙运河进入地中海，最后通过直布罗陀海峡进入大西洋。箭头只表示先后。',
    box(8,8,396,144,'#e2f1f3',6)+
    line('M60 37H350V120H60',blue,4)+arrow(117,37,134,37,blue)+arrow(277,37,297,37,blue)+arrow(350,62,350,88,blue)+
    arrow(302,120,276,120,blue)+arrow(135,120,111,120,blue)+
    [[60,37,'南海'],[205,37,'甲海峡'],[350,37,'印度洋'],[350,120,'红海'],[205,120,'地中海'],[60,120,'大西洋']].map(([x,y,name])=>
      box(x-45,y-19,90,38,name==='甲海峡'?'#ffdc9a':cream,7)+text(x,y+5,name,15,ink)).join('')+
    text(330,82,'曼德海峡',13,ink,'end')+text(277,106,'乙运河',14,brick,'middle',true)+text(131,106,'直布罗陀海峡',12,ink,'middle',true));
  task('一批设备的海上旅程','一家东南亚企业向欧洲西岸客户出口 80 台观测仪，单价 500 美元。图示常用航线，箭头只表示先后，图形不表示实际方位。',route,[
    ['oceans-8','串联亚洲近海','甲是 □ 海峡。','马六甲|马六甲海峡','从南海经马六甲海峡可进入印度洋水域。'],
    ['oceans-5','运河连接的海域','乙是 □ 运河。','苏伊士|苏伊士运河','苏伊士运河连接红海与地中海。'],
    ['cooperation-7','货物贸易','货物售出后，发货国这批货的出口额为 □ 美元。','40000|4万美元|四万美元','80 × 500 ＝ 40 000 美元，发货国向国外出售商品属于出口。'],
  ],['cooperation-1','运输风险与备选路线','若乙运河暂停通航，船已到印度洋。写出一条绕行非洲的可行海路，并说明对交货的影响。',[
    '由印度洋向非洲南端航行，绕过好望角进入大西洋，再到欧洲西岸。','绕行使航程增长，同样航速下运输时间增加，应提早安排发货或调整交货日期。']]);
  const chapters = [
    ['让我们走进地理', 'around maps'], ['认识地球', 'globe motion'],
    ['地球的面貌', 'oceans relief plates'], ['世界的居民与文化', 'people settlements culture'],
    ['世界的气候', 'weather rainfall factors climates'], ['世界的发展差异', 'development cooperation'],
  ];
  const items = [...sections.flatMap(s=>s.questions), ...cases.flatMap(c=>[...c.blanks,c.open])];
  const byId = new Map(items.map(q=>[q.id,q]));
  for (const q of items) {
    q.lesson = q.point.split('-')[0];
    q.chapter = chapters.findIndex(([,ls])=>ls.split(' ').includes(q.lesson));
  }
  function restore(saved) {
    const state = {submitted:saved?.submitted===true, answers:{}, marks:{}};
    for (const q of items) {
      const v = saved?.answers?.[q.id];
      if (typeof v!=='string' || (q.options && !/^[A-D]$/.test(v))) continue;
      state.answers[q.id] = v.slice(0, q.criteria ? 500 : 36);
      if (!state.submitted || !q.criteria || !v.trim()) continue;
      q.criteria.forEach((_,i)=>{
        const id = q.id+i, m = saved?.marks?.[id];
        if (m==='yes'||m==='no') state.marks[id] = m;
      });
    }
    return state;
  }
  function grade(state) {
    const scores = {}, missing = [], pending = [];
    const groups = chapters.map(([title])=>({title, possible:0, earned:0, pending:0, missed:[]}));
    let total = 0, auto = 0;
    for (const q of items) {
      const given = state.answers[q.id]?.trim() || '';
      const g = groups[q.chapter];
      let points = 0;
      if (!given) missing.push(q);
      else if (q.criteria) {
        q.criteria.forEach((_,i)=>{
          const mark = state.marks[q.id+i];
          if (mark==='yes') points += 3;
          if (!mark) { pending.push(q.id+i); g.pending += 3; }
        });
      } else if (q.options ? q.correct===given :
        window.Practice.grade({kind:'fill', text:q.text, answer:[q.accepted]},[given])) points = q.points;
      if (!q.criteria) auto += points;
      scores[q.id] = points;
      g.possible += q.points;
      g.earned += points;
      total += points;
      if (points<q.points && !pending.some(id=>id.slice(0,-1)===q.id)) g.missed.push(q);
    }
    return {scores, groups, missing, pending, total, auto};
  }
  window.geoExam = {sections, cases, items, byId, restore, grade};
})();
