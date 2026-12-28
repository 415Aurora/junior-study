'use strict';
(() => {
  const {ink,forest,brick,blue,sky,mint,cream,gold,water,many,text,dot,box,line,fill,group,arrow,house,tree,pin,svg}=window.geoArt;
  const lessons=window.courses.find(c=>c.id==='geo7a').chapters.flatMap(ch=>ch.lessons);
  function draw(id,alt,caption,body,height=172) {
    const w=lessons.find(l=>l.id===id).walkthrough;
    w.givenTable=Boolean(w.table);
    w.visual={alt,caption,svg:svg(340,height,alt,body)};
  }
  const ruler=(x,y,span,n)=>many(n+1,i=>line(`M${x+i*span} ${y}v6`,forest,1.5))+line(`M${x} ${y}h${n*span}`,forest,1.5);
  const band=(x,y,s,c=forest,w=84)=>box(x-w/2,y-17,w,25,c,6)+text(x,y,s,14,cream);
  const extent=(y,width,title,value,c)=>text(17,y+3,title,14,ink,'start')+
    box(61,y-10,width,17,c,3)+text(69+width,y+4,value,14,ink,'start');
  draw('around','东门日均离园 500 人，西门 80 人。两条横柱从同一起点出发。',
    '每格约 100 人。要接触离园游客，先比较出口客流。日客流量也有波动。',
    text(16,25,'离园人数（人 / 天）',15,ink,'start')+tree(291,34,.8)+tree(311,34,1.05)+
    many(6,i=>line('M'+(61+i*40)+' 42v89','#d8e2d2',1)+text(61+i*40,152,i*100,12))+
    extent(64,200,'东门','500',forest)+extent(107,32,'西门','80','#d4904f')+ruler(61,131,40,5));
  draw('maps','步道经折返点，两段各 2.4 厘米。图上直线只有 3 厘米。',
    '按图上给出的长度计算。走步道要把两段相加，不能沿虚线穿过水面。',
    fill('M47 122Q95 80 134 99Q171 105 199 77Q214 69 293 117L288 163Q174 144 59 162Z',water)+
    line('M95 135L170 41.325 245 135',forest,5)+line('M95 135H245',brick,2,'none','5 4')+
    text(87,77,'2.4 厘米',14,forest)+text(253,77,'2.4 厘米',14,forest)+
    pin(95,135)+pin(170,41.325)+pin(245,135)+text(170,26,'折返点')+
    text(66,139,'车站',14,ink,'middle',true)+text(274,139,'营地',14,ink,'middle',true)+
    text(170,127,'直线 3 厘米',14,brick)+text(170,157,'1∶25 000',13)+tree(59,106,.8)+tree(278,106,.75));
  draw('globe','从 20°W 往东，先经过 8°W，再到 0°。小船在赤道以南。',
    '东西半球看 20°W 与 160°E，南北半球看赤道。小船位于 20°W 的东侧。',
    box(20,36,69,105,'#f8e0ba')+box(89,36,231,105,sky)+line('M89 36V141',brick,2.4)+
    line('M249 36V141',forest,2)+line('M20 60H320',blue,2)+
    line('M185 36V115H20',ink,1.6,'none','4 4')+
    text(89,26,'20°W',14,brick)+text(185,26,'8°W')+text(249,26,'0°',14,forest)+text(289,54,'赤道',13,blue)+text(43,106,'12°S')+
    fill('M170 105H200L195 112H175Z',brick)+line('M185 105V80',ink,2)+fill('M183 83 171 102H183Z',cream)+fill('M188 85 198 102H188Z',gold)+pin(185,115)+
    text(55,161,'西半球',13,brick)+text(205,161,'东半球',13,forest));
  draw('motion','夏至昼长 14.5 小时，七月十五日昼长 14 小时。两条亮色柱都超过 12 小时线。',
    '上下比，看白昼变长还是变短。左右比，看同一天白昼和黑夜谁更长。',
    dot(111,20,8,gold)+text(142,25,'白昼')+dot(206,20,8,'#385676')+text(237,25,'黑夜')+
    [14.5,14].map((d,i)=>{const y=56+48*i;return text(39,y+6,i?'7月15日':'夏至日',13)+
      box(77,y-14,240,30,'#385676',4)+box(77,y-14,d*10,30,gold,4)+text(142,y+6,d+' 时')+text(267,y+6,(24-d)+' 时',14,cream);}).join('')+
    line('M197 32V137',brick,2,'none','4 4')+text(197,155,'12 小时',14,brick)+text(77,155,'0')+text(310,155,'24'));
  draw('oceans','苏伊士运河在非洲与亚洲之间，北接地中海，向南通往红海和印度洋。',
    '沿航向逐段找相通的水域。这里用示意路线表示水路顺序，不表示实际距离。',
    box(11,9,318,35,water,6)+text(170,32,'地中海',15,blue)+
    fill('M145 40H195L208 93 279 125 306 158H158L131 107Z',water)+
    fill('M11 44H160L146 95 165 160H11Z',mint)+fill('M180 44H329V115L246 100 192 88Z','#f4d39a')+
    text(65,99,'非洲',18)+text(269,97,'亚洲',18)+text(97,68,'苏伊士运河',14,brick)+
    arrow(170,40,170,91,brick)+arrow(171,95,207,134,brick)+arrow(213,136,286,136,brick)+
    text(202,108,'红海',13,blue,'middle',true)+text(244,155,'印度洋',14,blue));
  const contour=(rx,ry,y,color)=>`<ellipse cx="111" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" stroke="#986636" stroke-width="1.3"/>`;
  draw('relief','山地等高线从外到内为 550、600、650 米，圈内山峰高度低于 700 米。',
    '若山顶有 735 米，650 米圈内还应画出 700 米等高线。',
    contour(97,72,86,'#d4e6b0')+contour(75,53,81,'#efe5a7')+contour(48,32,76,'#edc37c')+
    [650,600,550].map((a,i)=>text(111,[113,139,163][i],a,13,ink,'middle',true)).join('')+
    fill('M103 82 111 65 119 82Z',brick)+
    line('M239 25V144',ink,2)+line('M233 25H248M233 144H248',ink,2)+
    text(286,30,'700 米')+text(286,149,'650 米')+pin(239,61)+text(285,66,'685 米',15,brick)+text(278,106,'在范围内',13,forest));
  const fossil=(x,y)=>group(x,y,line('M-7 2C-10-12 11-12 9 0S-5 9-3 0Q-1-5 3-1','#79562c',2.5));
  draw('plates','左图为海底沉积物中的贝壳，右图为褶皱隆升的岩层，化石随岩层升高。',
    '先形成含化石的岩层，再发生地壳运动。化石和它所在的连续岩层要一起看。',
    box(10,12,139,123,sky,5)+box(10,42,139,53,water)+text(80,67,'古海洋',14,blue)+
    box(10,95,139,40,'#e4c78e')+box(10,112,139,9,'#c98455')+fossil(52,103)+fossil(86,103)+
    arrow(154,78,184,78)+
    box(191,12,138,123,sky,5)+fill('M191 95Q209 97 233 51Q260 0 292 66Q305 94 329 96V135H191Z','#e2bb79')+
    line('M191 110Q221 114 242 69Q256 38 275 67T329 110','#b87848',9)+fossil(260,41)+
    arrow(192,122,227,122)+arrow(328,122,293,122)+arrow(260,114,260,79,forest)+text(80,158,'海底沉积成岩')+text(260,158,'挤压隆起成山'));
  const people=(x,y,n)=>group(x,y,many(n,i=>{
    const dx=(i%4)*22,dy=Math.floor(i/4)*29;
    return dot(dx,dy,5,forest)+box(dx-7,dy+6,14,12,forest,4);
  }));
  draw('people','相同面积的示意框里，甲县有 4 个小人，乙县有 8 个。一个小人表示 50 人。',
    '把面积统一成 1 平方千米后再比，乙县框内的人数是甲县的两倍。',
    [4,8].map((n,i)=>{const x=86+168*i;return box(x-61,12,122,89,sky,7)+people(x-33,35,n)+text(x,125,(i?'乙':'甲')+'县　'+n*50+' 人');}).join('')+
    text(170,155,'每框 1 平方千米　每个图标代表 50 人',13,forest));
  draw('settlements','竹木楼底部用木柱架空，屋顶坡度较大。雨水沿坡落下，空气从底层穿过。',
    '把环境条件和结构逐一对应。竹木取材方便，陡屋顶利于排雨，架空底层便于通风防潮。',
    box(7,6,326,157,sky,8)+fill('M8 141Q90 125 190 140T332 130V163H8Z',mint)+
    tree(31,143,1.35)+tree(56,144,1)+tree(308,144,1.4)+
    many(4,i=>box(105+i*40,94,7,49,'#8c5835'))+box(99,68,140,35,'#daac6a')+
    many(13,i=>line('M'+(104+i*11)+' 68v34','#a97445',1.1))+
    box(115,76,28,20,forest)+box(185,76,28,20,forest)+box(154,76,20,27,'#996441')+
    fill('M80 71 168 10 258 71Z','#a85537')+line('M80 71 168 10 258 71','#6c452c',4)+
    arrow(206,22,261,60,blue)+arrow(85,123,248,123,blue)+
    text(271,24,'排水',14,blue)+text(52,89,'竹木',14,ink)+line('M69 85H101',ink,1.5)+
    text(167,158,'架空通风',14,blue));
  const strips=(x,y,w,n,c)=>many(n,i=>box(x+i*w,y,w-2,17,c,2));
  draw('culture','甲语言的母语使用人数较多，乙语言通行的国家数量较多。',
    '上、下两组的单位不同。只比较同一组里的甲和乙。',
    text(16,23,'母语使用人数　每格 100 万人',14,ink,'start')+text(27,48,'甲')+text(27,73,'乙')+
    strips(48,34,23,9,forest)+strips(48,59,23,5,forest)+text(285,48,'900 万')+text(192,73,'500 万')+
    text(16,102,'通行范围　每格 1 个国家',14,ink,'start')+text(27,127,'甲')+text(27,152,'乙')+
    strips(48,113,19,2,gold)+strips(48,138,19,12,gold)+text(111,127,'2 个')+text(301,152,'12 个'));
  const cloud=(x,y,rain=false,sun=false)=>group(x,y,
    (sun?dot(-12,-11,13,gold):'')+fill('M-21 0Q-22-12-11-11C-8-28 12-21 12-12Q27-13 23 0Z',rain?'#64899b':'#9eb8bd')+
    (rain?line('M-13 5l-3 8M0 5l-3 8M13 5l-3 8',blue,2.5):''));
  draw('weather','按上午和下午对照，周六上午多云、下午小雨，周日上午小雨、下午阴。',
    '先把下午的预报暂时遮住。两场小雨里，只有周日上午那场会碰上摆摊时间。',
    box(68,6,128,157,'#e0eed4',8)+text(132,27,'上午摆摊',15,forest)+text(258,27,'下午',14)+
    ['周六','周日'].map((d,i)=>text(35,69+i*65,d)+line(`M15 ${36+i*65}h310`,'#bbcebf',1)).join('')+
    cloud(132,67,false,true)+cloud(258,64,true)+cloud(132,128,true)+cloud(258,130)+
    text(132,94,'多云',13)+text(258,94,'小雨',13)+text(132,158,'小雨',13)+text(258,158,'阴',13));
  draw('rainfall','气温从负 4℃ 到 0℃ 相差 4℃，从 0℃ 到 25℃ 相差 25℃。12 个月只给出 4 个月的降水量。',
    '两端跨过 0℃ 时，差值等于两段之和。问号代表资料空缺，不能当作零。',
    text(17,24,'气温年较差',15,ink,'start')+line('M32 57H70',blue,6)+line('M70 57H307',brick,6)+
    [32,70,307].map(x=>line('M'+x+' 49v16',ink,1.5)).join('')+
    text(28,83,'−4℃',14,blue)+text(73,83,'0℃',14)+text(305,83,'25℃',14,brick)+
    text(51,46,'4℃',13,blue)+text(190,46,'25℃',13,brick)+
    text(17,110,'逐月降水记录',15,ink,'start')+
    many(12,i=>{const x=27+26*i;const known=i%3===0;return box(x-11,119,22,23,known?water:'#e9e8dd',4)+text(x,136,known?'有':'?',13,known?blue:ink)+text(x,159,i+1,12);}));
  draw('factors','山谷海拔 500 米，营地 1700 米，沿下坡方向气温升高。高差 1200 米。',
    '下山时把气温加回来。1200 米相当于 12 个 100 米，估算升温 7.2℃。',
    box(9,8,322,154,sky,7)+dot(48,32,14,gold)+
    fill('M9 80 62 107 110 120 210 52 277 29 331 63V162H9Z',mint)+
    fill('M9 126 62 122 110 145 203 94 277 47 331 85V162H9Z','#93bf83')+
    pin(272,40)+pin(83,131)+arrow(246,50,111,117,brick,3)+
    line('M264 40H138V131H91',forest,1.7,'none','4 4')+
    text(236,25,'营地 1700 米　15℃',14)+text(125,82,'高差 1200 米',13,ink,'end',true)+
    text(95,152,'山谷 500 米　？℃',14,ink,'middle',true)+text(237,107,'下山升温',15,brick,'middle',true)+tree(298,144)+tree(317,147,.8));
  draw('climates','南半球 1 月平均气温 24℃、降水 5 毫米。7 月平均气温 10℃、降水 115 毫米。',
    '先看南纬，再给月份配季节。最暖时少雨，较冷时多雨，符合地中海气候的特点。',
    ['1 月 · 当地夏季','7 月 · 当地冬季'].map((title,i)=>{const x=87+166*i;return box(x-77,9,154,154,i?sky:'#f8ebce',8)+text(x,33,title,15)+
      (i?cloud(x,74,true):dot(x,67,18,gold))+text(x,112,(i?10:24)+'℃',20,brick)+text(x,142,(i?115:5)+' 毫米',16,blue);}).join(''));
  draw('development','甲的 6000 亿美元分给 3 亿人，每人平均 2000 美元。乙的 4000 亿美元分给 1 亿人，每人平均 4000 美元。',
    '每个长方格对应 1 亿人口。对比单格的数值，就能避免把经济总量当成人均水平。',
    text(15,25,'每个格子代表 1 亿人',14,ink,'start')+text(29,68,'甲')+text(29,120,'乙')+
    [2000,2000,2000].map((n,i)=>band(91+88*i,66,n,forest,80)).join('')+
    band(91,119,'4000',blue,80)+text(147,119,'单位为美元 / 人',13,ink,'start')+
    text(171,153,'人均 GDP ＝ GDP ÷ 人口数',14,forest));
  const gear=group(0,0,many(8,i=>group(0,0,box(-4,-26,8,12,forest,1),1,45*i))+dot(0,0,21,forest)+dot(0,0,11,cream));
  const bike=group(0,0,[-20,20].map(x=>dot(x,10,14,ink)+dot(x,10,11,cream)).join('')+
    line('M-20 10-6-11 1 10H-20M1 10 15-11H-6M20 10 14-19H21M-6-11-10-19M-15-19H-6',brick,2.5));
  const store=group(0,0,box(-21,-7,42,27,'#debb75')+box(-15,0,16,12,water)+box(8,1,9,19,forest)+
    many(5,i=>box(-25+i*10,-22,10,19,i%2?cream:'#d07644',2)));
  draw('cooperation','三国生产链从甲国变速器，到乙国自行车装配，再到丙国门店。中间的供货受到影响。',
    '从受阻的环节向下游追。若装配厂还有库存，影响未必马上出现。',
    [[gear,'甲国','变速器'],[bike,'乙国','组装整车'],[store,'丙国','门店销售']].map(([g,n,d],i)=>{
      const x=55+115*i;return dot(x,63,44,sky)+group(x,62,g)+text(x,130,n,15)+text(x,153,d,14,forest);}).join('')+
    arrow(91,64,130,64,brick)+line('M104 52l11 24M113 52l11 24',cream,4)+line('M103 52l11 24M112 52l11 24',brick,2.5)+text(111,30,'延误',14,brick)+arrow(207,64,244,64,forest));
})();
