'use strict';
(() => {
  const sheets = window.geoCases;
  const pageNo = n => String(n+1).padStart(2,'0');
  const station = i => '第'+'一二三四五六'[i]+'章';
  const tips = [
    '先认清方向，再沿指定路线逐段数格。比例尺换算前先统一单位。',
    '先读经纬度符号，再比较所在半球、时区和节气。跨过午夜要改日期。',
    '先从图上读出等高距。说坡度时，要同时考虑高差和水平距离。',
    '对齐稳定的地物，再说哪里发生了变化。写原因前先核对证据。',
    '先认半球和当地季节。红线读气温，蓝柱读降水，两侧的刻度不同。',
    '先分清买卖双方，再逐段核算费用和时间。最后检查是否满足到货期限。',
  ];
  function answers(s){
    return `<ol class="solutions">${s.questions.map((q,i)=>`<li><span class="number">${i+1}</span><div>
      ${q.answer?`<b>${q.answer.map(a=>a[0]).join('　/　')}</b>`:'<b>参考作答</b>'}
      <span>${q.why.replace(/(\d) (?=\d{3})/g,'$1\u00a0')}</span>
      ${q.criteria?`<small>自评　${q.criteria.join('　·　')}</small>`:''}</div></li>`).join('')}</ol>`;
  }
  const head = label => `<div class="paper-head"><span><img src="assets/logo.svg" alt="">青芽自习室　/　分章读图卷</span><span>湘教版地理 · 七上　　${label}</span></div>`;
  const foot = (label,i) => `<div class="paper-foot"><span>${label}</span><strong>${pageNo(i)}</strong></div>`;
  function worksheet(s,i) {
    return `<article id="${s.id}" class="sheet">
      ${head('2025 秋')}
      <div class="main-title">
        <div><span class="section">${station(i)}　·　${s.skills}</span><h2>${s.title}</h2></div>
        <span class="name">姓名　　　　　　　　　</span>
        <a class="do" href="index.html#/geo7a/quiz/case~${s.id}">在线作答 →</a>
      </div>
      <p class="context">${s.prompt}</p>
      <figure>${s.picture}<figcaption>${s.source}</figcaption></figure>
      <ol class="exercises">${s.questions.map((q,j)=>`<li><span class="number">${j+1}</span><div>${q.text.replaceAll('□','<span class="blank">____</span>')}${q.kind==='short'?'<div class="lines"><i></i><i></i><i></i></div>':''}</div></li>`).join('')}</ol>
      <details><summary>展开答案与评分点</summary>${answers(s)}</details>
      ${foot('自查　□ 看清单位　　□ 标出依据　　□ 写出判断过程',i)}
    </article>`;
  }
  function key(n) {
    return `<article class="sheet key">${head('参考答案')}
      ${[n,n+1].map(i=>`<section><h2>${station(i)}　${sheets[i].title}</h2>
        <p class="method">${tips[i]}</p>${answers(sheets[i])}</section>`).join('')}
      ${foot('填空按顺序列出。简答依据评分点自查，表达合理即可。',n/2)}</article>`;
  }
  const nav=document.getElementById('chapters');
  nav.innerHTML=sheets.map((s,i)=>`<a href="#${s.id}"><b>${pageNo(i)}</b>${s.skills.split(' · ')[0]}</a>`).join('');
  document.getElementById('book').innerHTML=sheets.map(worksheet).join('')+[0,2,4].map(key).join('');
  const range=document.getElementById('range');
  for(const [i,s] of sheets.entries()) range.add(new Option(station(i)+'题目',s.id));
  function select(){
    document.body.dataset.print=range.value;
    document.querySelectorAll('.sheet').forEach(el=>el.classList.toggle('skip',
      range.value==='key'?!el.classList.contains('key'):range.value==='work'?el.classList.contains('key'):
      range.value!=='all'&&range.value!==el.id));
  }
  range.onchange=select;
  select();
  document.getElementById('print').onclick=()=>{select();window.print();};
  // 只切换屏幕上的章节。打印范围独立控制，保留分章印刷和完整答案。
  function jump(event){
    const i=Math.max(0,sheets.findIndex(s=>s.id===location.hash.slice(1)));
    const turn=(s,name)=>s?`<a href="#${s.id}">${name}</a>`:'<span></span>';
    nav.querySelectorAll('a').forEach((link,j)=>{
      if(i===j)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    sheets.forEach((s,j)=>document.getElementById(s.id).classList.toggle('inactive',i!==j));
    document.getElementById('turn').innerHTML=turn(sheets[i-1],'← 上一章')+
      `<span>${i+1} / ${sheets.length}</span>`+turn(sheets[i+1],'下一章 →');
    if(event||location.hash){
      nav.scrollIntoView({block:'start'});
      nav.children[i].focus({preventScroll:true});
    }
  }
  nav.onclick=e=>{
    if(e.target.closest('a')?.hash===location.hash){e.preventDefault();jump(e);}
  };
  window.addEventListener('hashchange',jump);
  jump();
})();
