'use strict';
(() => {
  const {sections,cases,items,byId,restore,grade} = window.geoExam;
  const $ = id=>document.getElementById(id);
  const storageKey = 'qingya.geo7a.exam.2025.v1';
  const letters = 'ABCD';
  let saved;
  try { saved=JSON.parse(localStorage.getItem(storageKey)); }
  catch { saved=null; }
  let state=restore(saved), current=0, groups=[];
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({...state,part:current}));
      $('saved').textContent='已保存到本机';
    } catch { $('saved').textContent='本次进度仅在当前页有效'; }
  }
  const link = q=>`<a href="index.html#/geo7a/lesson/${q.lesson}/point-${q.point.split('-')[1]}">${q.skill}</a>
    <a href="index.html#/geo7a/quiz/topic~${q.point}">练同类题</a>`;
  const result = q=>`<div id="result-${q.id}" class="feedback" hidden></div>`;
  const radio = (group,value,label)=>`<label><input type="radio" name="${group}" value="${value}"><span>${label}</span></label>`;
  function choices(s) {
    return `<section class="set"><h3>${s.title}</h3><p class="intro-text">${s.intro}</p>
      ${s.questions.map(q=>`<div class="question" id="q${q.id}">
        <fieldset><legend><b>${q.id}.</b> ${q.text}</legend>
        <div class="options">${q.options.map((o,i)=>radio('q'+q.id,letters[i],`<b>${letters[i]}</b> ${o}`)).join('')}</div></fieldset>
        ${result(q)}</div>`).join('')}</section>`;
  }
  function material(c) {
    const q=c.open;
    return `<section class="set task">
      <h3>${c.n}. ${c.title}<small>15 分</small></h3>
      <p class="intro-text">${c.intro}</p><figure>${c.figure}</figure>
      ${c.blanks.map((b,i)=>`<div class="question" id="q${b.id}"><label>
        （${i+1}）${b.text.replace('□',`<input name="q${b.id}" maxlength="36" type="text" autocomplete="off"><span class="line"></span>`)}</label>${result(b)}</div>`).join('')}
      <div class="question open" id="q${q.id}">
        <label>（4）${q.text}<textarea name="q${q.id}" maxlength="500" rows="3" placeholder="写出你的判断和依据"></textarea></label>
        <div class="lines"><i></i><i></i></div>${result(q)}</div>
    </section>`;
  }
  const keyMC=()=>sections.map(s=>`<section class="answer-set"><h3>${s.title}</h3>
    ${s.questions.map(q=>`<p><b>${q.id}.　${q.correct}</b>${q.why}</p>`).join('')}</section>`).join('');
  const keyTask=()=>cases.map(c=>`<section class="answer-set"><h3>${c.n}. ${c.title}</h3>
    ${c.blanks.map((q,i)=>`<p><b>（${i+1}）${q.accepted[0]}</b>${q.why}</p>`).join('')}
    <p><b>（4）评分点</b>① ${c.open.criteria[0]}　② ${c.open.criteria[1]}</p></section>`).join('');
  function page(i,title,content,tail) {
    return `<article class="sheet ${i>=5?'answer':''}" id="page${i}">
      <div class="paper-head"><span><img src="assets/logo.svg" alt="">青芽自习室　·　湘教版地理七上　·　2025 秋</span>
        <span>期末综合自测　${i>=5?'参考答案':'满分 100 分'}</span></div>
      <div class="main-title"><h2>${title}</h2>${i===1?'<small class="name">姓名　　　　　　　　　</small>':''}</div>
      <p class="rule">${tail}</p>${content}
      <div class="paper-foot">${i>=5?'本卷为原创自测题。评分点供参考，意思相近即可。':'建议用时 60 分钟　·　看清单位，写明判断依据。'}
        <strong>${i>=5?'答案 '+(i-4)+' / 2':'试卷 '+i+' / 4'}</strong></div>
    </article>`;
  }
  function render() {
    const a='每题 2 分。每题只有一个选项符合题意。';
    const b='每题 15 分。每空 3 分，简答 6 分。';
    $('book').innerHTML=
      page(1,'单项选择　1—10',choices(sections[0])+choices(sections[1]),a)+
      page(2,'单项选择　11—20',choices(sections[2])+choices(sections[3]),a)+
      page(3,'综合题　21—22',material(cases[0])+material(cases[1]),b)+
      page(4,'综合题　23—24',material(cases[2])+material(cases[3]),b)+
      page(5,'单选答案与解析',keyMC(),'共 40 分，每题 2 分。漏选、错选不得分。')+
      page(6,'综合题答案与评分点',keyTask(),'共 60 分。每空 3 分，每个简答评分点 3 分，单位等价的结果也可得分。');
    for (const q of items) {
      const value=state.answers[q.id] || '';
      for (const el of $('q'+q.id).querySelectorAll('input,textarea')) {
        if(q.options) el.checked=el.value===value;
        else el.value=value;
        el.disabled=state.submitted;
      }
      if(state.submitted) reveal(q,value);
    }
    groups=Array.from($('book').querySelectorAll('.set'));
    $('part').replaceChildren();
    if(state.submitted)$('part').add(new Option('成绩报告','report'));
    groups.forEach((el,i)=>{
      el.id='part-'+(i+1);
      const range=i<sections.length?`单选　${i*5+1}—${i*5+5} 题`:`综合题　${cases[i-sections.length].n} 题`;
      $('part').add(new Option(`第 ${i+1} 组　·　${range}`,el.id));
    });
    document.body.classList.toggle('marked',state.submitted);
    update();
    printing();
  }
  function reveal(q,value) {
    const target=$('result-'+q.id);
    target.hidden=false;
    const missed=!value.trim();
    const title=`<strong id="score-${q.id}"></strong>`;
    const review=`<div class="review">复习　${link(q)}</div>`;
    if (q.criteria) {
      target.innerHTML=title+(missed?'<p>本题未作答。下列评分点供订正。</p>':'<p>逐条对照作答。意思相近即可，每点 3 分。</p>')+
        q.criteria.map((s,i)=>`<fieldset id="mark${q.id+i}"><legend>${i+1}. ${s}</legend>
          ${missed?'':radio('m'+q.id+i,'yes','已写出')+radio('m'+q.id+i,'no','没写出')}</fieldset>`).join('')+review;
      for (const el of target.querySelectorAll('input')) el.checked=state.marks[el.name.slice(1)]===el.value;
    } else {
      const expected=q.options?q.correct:q.accepted[0];
      target.innerHTML=title+`<p>${missed?'未作答。':''}参考答案 <b>${expected}</b>　${q.why}</p>`+review;
    }
  }
  let destination;
  function update() {
    const {groups,scores,missing,pending,total,auto}=grade(state);
    $('jump').hidden=false;
    if (!state.submitted) {
      $('progress').textContent=`已答 ${items.length-missing.length} / ${items.length} 项`;
      $('jump').textContent='找未答题';
      $('jump').hidden=!missing.length;
      $('submit').textContent='交卷';
      destination=missing.length?'q'+missing[0].id:'';
      return;
    }
    const missed=items.filter(q=>scores[q.id]<q.points);
    const score=pending.length?`已得 ${total} 分`:`${total} / 100 分`;
    $('progress').textContent=score;
    $('jump').textContent=pending.length?'去自评 '+pending.length:'找失分题';
    $('jump').hidden=!missed.length;
    $('submit').textContent=current<0?'回看试卷':'看报告';
    destination=pending.length?'mark'+pending[0]:missed.length?'q'+missed[0].id:'';
    for (const q of items) {
      const wait=pending.some(id=>id.slice(0,-1)===q.id);
      $('score-'+q.id).textContent=wait?'待自评':scores[q.id]+' / '+q.points+' 分';
      $('result-'+q.id).classList.toggle('loss',!wait&&scores[q.id]<q.points);
    }
    const list=groups.map(g=>`<section><div><strong>${g.title}</strong><span>${g.earned} / ${g.possible} 分</span></div>
      <progress max="${g.possible}" value="${g.earned}"></progress>
      ${g.pending?`<p>还有 ${g.pending} 分待自评</p>`:''}
      ${g.missed.length?`<details class="lost-list"><summary>查看 ${g.missed.length} 处失分</summary>
        ${g.missed.map(q=>`<a class="lost" href="#q${q.id}">${q.id.replace(/([a-d])$/,(_,x)=>'（'+('abcd'.indexOf(x)+1)+'）')} ${q.skill}</a>`).join('')}</details>`:g.pending?'':'<p>本章全对</p>'}
      </section>`).join('');
    $('report').innerHTML=`<h2>${score}</h2>
      <p>单选与填空 ${auto} / 76 分　·　简答 ${total-auto} / 24 分</p>
      <p>${pending.length?`还有 ${pending.length} 个评分点待核对，全部完成后显示总分。`:missed.length?'点失分题查看解析，再从题目下方进入对应考点。':'本卷已全部答对，可回顾自己的答题依据。'}</p>
      <div class="chapters">${list}</div>`;
  }
  // 屏幕一次看一组。题号、原来的四个纸面页码及自评入口都能定位到所在题组。
  function show(id,scroll=true) {
    const target=$(id);
    const group=target?.closest('.set')||target?.querySelector('.set');
    const index=groups.indexOf(group);
    current=index<0 && state.submitted ? -1 : Math.max(index,0);
    const report=current<0;
    $('report').hidden=!report;
    $('part').value=report?'report':groups[current].id;
    $('previous').disabled=current<=0;
    $('next').disabled=current===groups.length-1;
    $('turn').hidden=report;
    groups.forEach((g,i)=>g.classList.toggle('inactive',current!==i));
    document.querySelectorAll('#book .sheet:not(.answer)').forEach(sheet=>{
      sheet.classList.toggle('inactive',!sheet.querySelector('.set:not(.inactive)'));
    });
    const next=current<groups.length-1?'下一组':state.submitted?'成绩报告':'交卷';
    $('turn').innerHTML=(current>0?'<button type="button" data-turn="-1">← 上一组</button>':'<span></span>')+
      `<span>${current+1} / ${groups.length}</span><button type="button" data-turn="1">${next} →</button>`;
    if (state.submitted) {
      $('submit').textContent=report?'回看试卷':'看报告';
      const area=groups[current]?.querySelector('textarea');
      if(area) {area.style.height='auto';area.style.height=area.scrollHeight+8+'px';}
    }
    if(!scroll)return;
    const pinpoint=index>=0&&target.matches('.question,fieldset');
    const block=pinpoint?target:report?$('report'):groups[current];
    (pinpoint?block:$('groups')).scrollIntoView({block:pinpoint?'center':'start'});
    const focus=pinpoint&&block.querySelector('input:not(:disabled),textarea:not(:disabled)');
    if(!focus)block.tabIndex=-1;
    (focus||block).focus({preventScroll:true});
  }
  function jump(id) {
    history.replaceState(null,'','#'+id);
    show(id);
    save();
  }
  function move(step){
    const target=groups[current+step];
    if(target)jump(target.id);
    else if(state.submitted)jump('report');
    else confirmAction(false);
  }
  $('previous').onclick=()=>move(-1);
  $('next').onclick=()=>move(1);
  $('part').onchange=e=>jump(e.target.value);
  $('turn').onclick=e=>{if(e.target.dataset.turn)move(Number(e.target.dataset.turn));};
  $('report').onclick=e=>{
    const link=e.target.closest('.lost');
    if(link){e.preventDefault();jump(link.hash.slice(1));}
  };
  $('book').addEventListener('input',e=>{
    const el=e.target, id=el.name.slice(1);
    if(!state.submitted && el.name.startsWith('q') && byId.has(id)) state.answers[id]=el.value;
    else if(state.submitted && el.name.startsWith('m')) state.marks[id]=el.value;
    else return;
    save();
    update();
  });
  $('jump').onclick=()=>jump(destination);
  const dialog=$('confirm');
  function confirmAction(clear) {
    const {missing}=grade(state);
    $('heading').textContent=clear?'清空本卷记录？':'确认交卷？';
    $('notice').textContent=clear?'本卷的作答和评分将被清除，课程进度和练习记录会保留。':
      (missing.length?'还有 '+missing.length+' 项未答，将按 0 分计算。':'已完成全部作答。')+'交卷后锁定答案，再按评分点自评简答题。';
    $('proceed').textContent=clear?'清空重做':'确认交卷';
    dialog.returnValue='';
    dialog.onclose=()=>{
      if(dialog.returnValue!=='yes')return;
      if(clear) state=restore();
      else state.submitted=true;
      render();
      if(clear) {history.replaceState(null,'',location.href.split('#')[0]);show('part-1',false);save();window.scrollTo(0,0);}
      else jump('report');
    };
    dialog.showModal();
  }
  $('submit').onclick=()=>state.submitted?jump(current<0?'part-1':'report'):confirmAction(false);
  $('reset').onclick=()=>confirmAction(true);
  function printing() {
    const choice=$('range').value;
    for (const sheet of document.querySelectorAll('.sheet')) {
      const key=sheet.classList.contains('answer');
      sheet.classList.toggle('skip',choice==='work'?key:choice==='key'?!key:false);
    }
  }
  $('range').onchange=printing;
  $('print').onclick=()=>{printing();window.print();};
  render();
  if(Object.keys(state.answers).length||state.submitted) $('saved').textContent='已恢复本机记录';
  else $('saved').textContent='独立于练习中心';
  const last=Number.isInteger(saved?.part)?groups[saved.part]:null;
  show(location.hash.slice(1)||(state.submitted?'report':last?.id||'part-1'),Boolean(location.hash));
  window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
})();
