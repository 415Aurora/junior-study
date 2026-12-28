'use strict';
// 两幅图始终共用刻度。选择按季节对齐时只移动第二站的月份顺序。
(() => {
  const {sites, get, source, span, total} = window.geoStations;
  const $ = id => document.getElementById(id);
  const pairs = [
    ['同纬异温', '57494', '55591', '纬度只相差约 1°，两地 7 月的气温为什么能差十多摄氏度？', '两站海拔相差 3 626 米，地形是重要线索。还要看海陆位置、云量和气流，不能直接用一个降温率推出两站温差。', ['高原站的海拔高得多', '两地分处南北半球', '两地纬度相差 30°']],
    ['南北半球', '16716', '68816', '两地最热的月份相隔半年，有什么相似之处？', '雅典 8 月、开普敦 2 月都温暖少雨。打开“按季节对齐”再看，两地都是夏干冬雨。', ['当地较热的季节都少雨', '两地的 7 月都很热', '两地的最冷月都低于 0℃']],
    ['雨季长短', '48698', '43057', '两站年降水量都超过 2 000 毫米，降水的分配有什么差别？', '新加坡每个月都超过 100 毫米。孟买 6 至 9 月累计 2 143.1 毫米，约占全年的 95%，有明显的雨季。', ['孟买的降水明显更集中', '新加坡冬季几乎无雨', '两地每个月的降水都接近']],
    ['沿海内陆', '03772', '51463', '两站都在北半球中纬度，哪里的季节温差更小？', '伦敦站气温年较差 13.3℃，乌鲁木齐站为 36.3℃。海洋升温和降温较慢，有助于缓和沿海的冬夏温差。', ['伦敦，曲线的高低差更小', '乌鲁木齐，冬季更冷', '纬度相近，年较差就一样']],
    ['南北两极', '70026', '89009', '图中哪项判断有证据支持？', '巴罗最暖月为 5.5℃，南极点最暖月为 −26.4℃。南极点站未列月降水量，无法比较年降水量。', ['巴罗有月均温超过 0℃ 的月份', '南极点终年没有降水', '两个站最热月都在 7 月']],
    ['雨热同期', '54511', '94120', '一个在北半球，一个在南半球。把当地暖季放在一起看，会发现什么？', '北京 7 月暖而多雨，达尔文 1 月暖而多雨。两个地方的暖季都较湿润，但雨季对应的月份不同。', ['两地都是暖季降水较多', '两地都是 7 月降水最多', '两地都在温带']],
    ['干湿反差', '62414', '48698', '同样有炎热的月份，能否据此断定降水也相近？', '阿斯旺全年降水合计 3.6 毫米，少于新加坡任何一个月。判断干湿还要看降水资料。', ['不能，两地的年降水量相差很大', '能，炎热的地方必定多雨', '能，两地气温年较差相同']],
    ['大陆两岸', '68816', '87585', '两站纬度都接近 34°S，1 月的水热搭配相同吗？', '1 月是两站的暖季，开普敦降水只有 9.6 毫米，布宜诺斯艾利斯为 153.1 毫米。纬度相似也会有不同的降水季节分配。', ['两地都较暖，布宜诺斯艾利斯更湿润', '两地都处在冬季', '开普敦的 1 月降水更多']],
  ];
  let a, b, shift = false, month = 6, turn = 0;
  const indices = Array.from({length:12},(_,i)=>i);
  const selected = (second,i=month) => (i + (second && shift ? 6 : 0)) % 12;
  const format = n => n.toFixed(1).replace('-', '−');
  const wet = n => n === null ? '暂无数据' : format(n) + ' 毫米';
  const eq = (s,t) => s.id === t.id;
  const diff = (s,t) => Math.round((s - t) * 10) / 10;
  const mid = (s,i) => s.name + ' ' + (i+1) + ' 月';
  function scales() {
    const temps = a.temp.concat(b.temp);
    let high = Math.ceil(Math.max(...temps) / 10) * 10;
    const low = Math.floor(Math.min(...temps) / 10) * 10;
    const step = high-low > 60 ? 20 : 10;
    high = Math.ceil(high/step)*step;
    const ticks = Math.max(4,Math.ceil((high-low)/step));
    const peak = Math.max(...(a.rain||[]),...(b.rain||[]));
    const increment = [1,2,5,10,20,25,30,40,50,60,80,100,120,150,200].find(n=>n*ticks>=peak);
    return {top:high, ticks, step, increment};
  }
  function chart(s, second, scale) {
    const {top,ticks,step,increment}=scale;
    const pos = i => 49 + i*26;
    const y = t => 29+(top-t)*180/(ticks*step);
    const h = r => 180*r/(ticks*increment);
    const current = selected(second);
    const years = indices.map(i=>selected(second,i));
    const text = (x,y,msg,color,size=15) =>
      `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle">${msg}</text>`;
    const red='#b84526', blue='#186994', ink='#174c40';
    let ticksSVG='';
    for(let k=0;k<=ticks;k++){
      const yy=29+180*k/ticks;
      const value=top-k*step;
      ticksSVG+=`<path d="M36 ${yy}H348" stroke="${value===0?'#97a9a2':'#d9e3db'}" ${value===0?'stroke-dasharray="4 2"':''}/>`+
        text(17,yy+5,value,red)+(s.rain?text(367,yy+5,(ticks-k)*increment,blue,14):'');
    }
    const desc = s.name+'，'+(current+1)+' 月，月平均气温 '+format(s.temp[current])+'℃，'+(s.rain?'月降水量 '+wet(s.rain[current]):'无降水资料')+'。可在下方展开逐月数据。';
    const line = years.map((j,i)=>(i?'L':'M')+pos(i)+' '+y(s.temp[j])).join(' ');
    const selectedX=pos(month);
    return `<div class="loc">${[s.lat,s.lon,'海拔 '+s.alt+' 米'].filter(Boolean).join('　')}</div>
      <div class="readout"><span>${current+1} 月</span><span class="red">${format(s.temp[current])} ℃</span>
      <span class="blue">${s.rain?wet(s.rain[current]):'降水暂无数据'}</span></div>
      <svg viewBox="0 0 386 245" class="plot" role="img" aria-label="${desc}">
      ${text(16,14,'℃',red)}${s.rain?text(366,14,'毫米',blue,14):''}
      <rect x="${selectedX-13}" y="21" width="26" height="217" rx="6" fill="#ffe9b6"/>
      ${ticksSVG}
      ${years.map((j,i)=> (s.rain?`<rect x="${pos(i)-8}" y="${209-h(s.rain[j])}" width="16" height="${h(s.rain[j])}" rx="1.5" fill="${i===month?'#227eab':'#9ac9e1'}"/>`:'')+text(pos(i),230,j+1,ink,i===month?17:15)).join('')}
      <path d="M36 29V209H348${s.rain?'V29':''}" stroke="#78968c" fill="none"/>
      <path d="${line}" fill="none" stroke="${red}" stroke-width="2.7" stroke-linejoin="round"/>
      ${years.map((j,i)=>`<circle cx="${pos(i)}" cy="${y(s.temp[j])}" r="${i===month?5.3:3.6}" stroke="${red}" stroke-width="2" fill="${i===month?red:'white'}"/>`).join('')}
      ${text(366,230,'月',ink,14)}</svg>
      <div class="annual"><span>年较差 <b>${format(span(s))}℃</b></span><span>年降水 <b>${wet(total(s))}</b></span></div>`;
  }
  function renderMonths() {
    const scale=scales(), j=selected(true);
    $('a').innerHTML=chart(a,false,scale);
    $('b').innerHTML=chart(b,true,scale);
    $('chosen').textContent=month+1+' 月';
    $('month').value=month+1;
    $('month').setAttribute('aria-valuetext',mid(a,month)+'，'+mid(b,j));
    $('align').setAttribute('aria-pressed',String(shift));
    $('align').textContent=shift?'恢复同月':'按季节对齐';
    const t=diff(a.temp[month],b.temp[j]);
    const rain=a.rain&&b.rain?diff(a.rain[month],b.rain[j]):null;
    $('difference').textContent=mid(a,month)+'比'+mid(b,j)+'，'+(t?'月均温'+(t>0?'高':'低')+format(Math.abs(t))+'℃':'月均温相同')+'。'+
      (rain===null?'有一站缺少降水资料，无法比较雨量。':rain?'月降水量'+(rain>0?'多':'少')+wet(Math.abs(rain))+'。':'月降水量相同。')+
      (shift?' 两站按相差半年的月份排列，第一站从 1 月开始，第二站从 7 月开始。':'');
  }
  function questions(preset) {
    const range=span(a), annual=total(b);
    const q=[
      [a.name+'的气温年较差是多少？',
        '用最热月均温减去最冷月均温。'+format(Math.max(...a.temp))+'℃ 减去（'+format(Math.min(...a.temp))+'℃），结果为 '+format(range)+'℃。',
        [range,range+3,range>4?range-4:range+6].map(t=>format(t)+'℃')],
      annual===null?['能从这两张图算出'+b.name+'的年降水量吗？','空白表示没有列出数据。气温可以描述冷暖，不能代替降水记录。',['不能，缺少降水资料','能，全年为 0 毫米','能，读红线最低点即可']]:
        [b.name+'哪个月降水最多？','先找最高的蓝柱。该月降水量为 '+wet(Math.max(...b.rain))+'，这里采用多年平均数据。',
          [0,3,7].map(k=>(b.rain.indexOf(Math.max(...b.rain))+k)%12+1+' 月')],
      ['把两站的气温年较差作比较，哪一站更大？',
        a.name+'的气温年较差为 '+format(span(a))+'℃，'+b.name+'为 '+format(span(b))+'℃。'+
        '它反映气温的季节变化幅度。',[...(span(a)>span(b)?[a.name,b.name]:[b.name,a.name]),'两站一样大']],
    ];
    if (preset) q.unshift(preset.slice(3));
    if(a.rain&&b.rain){
      q.push(['哪一站的年降水量更大？',
        '把一年的月降水量相加，'+a.name+'为 '+wet(total(a))+'，'+b.name+'为 '+wet(total(b))+'。只看一个月的柱高可能误判。',
        [...(total(a)>total(b)?[a.name,b.name]:[b.name,a.name]),'两站相同']]);
    }
    return q;
  }
  function ask(preset){
    const topics=questions(preset), i=turn%topics.length;
    const [prompt,why,choices]=topics[i];
    $('question-title').textContent=prompt;
    $('hint').textContent='第 '+(i+1)+' / '+topics.length+' 题　选好后看依据。';
    const root=$('challenge');
    const order=[0,1,2]; // 正确项放在不同位置，保持切换月份时的选择。
    const start=(Number(a.id)+Number(b.id)+turn*2)%3;
    root.innerHTML=order.map(n=>(n+start)%3).map(j=>`<button type="button" data-pick="${j}">${choices[j]}</button>`).join('')+
      '<p id="explain" role="status"></p>';
    root.onclick=e=>{
      const el=e.target.closest('button');
      if(!el)return;
      if(el.classList.contains('again')){
        turn++;
        ask(preset);
        root.querySelector('button').focus({preventScroll:true});
        return;
      }
      if(el.getAttribute('aria-disabled'))return;
      root.querySelectorAll('button').forEach(btn=>{
        btn.setAttribute('aria-disabled','true');
        if(btn.dataset.pick==='0')btn.classList.add('good');
        else if(btn===el)btn.classList.add('bad');
      });
      $('explain').textContent=(el.dataset.pick==='0'?'答对了。':'再看一眼。正确选项是“'+choices[0]+'”。')+why;
      root.insertAdjacentHTML('beforeend','<button type="button" class="again">'+(i===topics.length-1?'再练一轮 ↻':'下一题 →')+'</button>');
    };
  }
  function refresh() {
    const active=pairs.find(([,x,y])=>a.id===x&&b.id===y);
    [...$('pairs').children].forEach((el,i)=>el.setAttribute('aria-pressed',String(pairs[i]===active)));
    for(const [id,s,other] of [['first',a,b],['second',b,a]]){
      $(id).innerHTML=sites.map(t=>`<option value="${t.id}" ${eq(t,s)?'selected':''} ${eq(t,other)?'disabled':''}>${t.name}</option>`).join('');
    }
    shift=false;
    turn=0;
    $('align').disabled=a.lat.at(-1)===b.lat.at(-1);
    $('align').title=$('align').disabled?'选择分处南北半球的两站后可用':'把第二站的月份移动半年，比较相近的季节';
    renderMonths();
    const original = s=>`<p><a href="${source(s.id)}" target="_blank" rel="noopener noreferrer">${s.name} · ${s.site} ${s.id} ↗</a>　${s.lat} ${s.lon}，海拔 ${s.alt} 米</p>`;
    $('monthly').innerHTML=`<table><thead><tr><th rowspan="2">月份</th>${[a,b].map(s=>`<th colspan="2" scope="colgroup">${s.name}</th>`).join('')}</tr><tr>${'<th>℃</th><th>毫米</th>'.repeat(2)}</tr></thead>
      <tbody>${indices.map(i=>`<tr><th scope="row">${i+1}</th>${[a,b].map(s=>`<td>${format(s.temp[i])}</td><td>${s.rain?format(s.rain[i]):'未列'}</td>`).join('')}</tr>`).join('')}</tbody></table>${original(a)}${original(b)}`;
    $('takeaways').innerHTML=[a,b].map(s=>`<article><h3>${s.name}</h3><p>${s.note}</p></article>`).join('');
    ask(active);
  }
  function openPair(){
    const [x,y]=location.hash.slice(1).split('-');
    const valid=x!==y && get(x) && get(y);
    a=get(valid?x:pairs[0][1]);
    b=get(valid?y:pairs[0][2]);
    refresh();
  }
  $('pairs').innerHTML=pairs.map(([title,x,y])=>`<button type="button" data-pair="${x}-${y}" title="${get(x).name}和${get(y).name}">${title}</button>`).join('');
  $('pairs').onclick=e=>{
    const key=e.target.closest('button')?.dataset.pair;
    if(key)location.hash=key;
  };
  $('first').onchange=$('second').onchange=()=>{location.hash=$('first').value+'-'+$('second').value;};
  $('align').onclick=()=>{shift=!shift;renderMonths();};
  $('month').oninput=e=>{month=Number(e.target.value)-1;renderMonths();};
  function pickMonth(e){
    const svg=e.target.closest('.plot');
    if(!svg)return;
    const x=(e.clientX-svg.getBoundingClientRect().left)*386/svg.getBoundingClientRect().width;
    if(x<34||x>350)return;
    month=Math.min(11,Math.max(0,Math.floor((x-36)/26)));
    renderMonths();
  }
  for(const id of ['a','b']) $(id).onclick=pickMonth;
  window.addEventListener('hashchange',openPair);
  openPair();
})();
