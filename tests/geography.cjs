// 浏览器回归。只使用 Playwright 新建的临时配置，不读取日常浏览器数据。
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const base = process.argv[2] || pathToFileURL(path.join(__dirname,'../docs/index.html')).href;
(async () => {
  const b = await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless:true});
  try {
    const p = await b.newPage({viewport:{width:360,height:740}});
    const errors=[];
    p.on('pageerror', e=>errors.push(e.message));
    p.setDefaultTimeout(7000);
    await p.goto(base+'#/bio7a/home');
    await p.click('.edition');
    await p.click('.subjects a[href="#/geo7a/home"]');
    await p.waitForSelector('[data-course=geo7a] .chapter');
    assert.equal(await p.locator('a.chapter').count(),6);
    assert.equal(await p.locator('.field-list a').count(),6);
    const stats = await p.evaluate(async () => {
      const course = courses.find(c=>c.id==='geo7a');
      const lessons = course.chapters.flatMap(c=>c.lessons);
      const questions = lessons.flatMap(l=>[...l.quiz,...l.more,...l.challenge,...l.focus,...(l.caseStudy || [])].map((q,i)=>Practice.normalize(l,q,i)));
      const lookup = new Map(questions.map(q=>[q.text,q]));
      const get = s=>document.querySelector(s);
      const all = s=>Array.from(document.querySelectorAll(s));
      const verify = (ok,message)=>{if(!ok)throw Error(message+' '+location.hash);};
      const coords = questions.find(q=>q.text.startsWith('读经纬网，丙位于'));
      verify(Practice.grade(coords,['40°','20度']) && Practice.grade(coords,['40°E','20°S']),'经纬度单位');
      verify(!Practice.grade(coords,['40℃','20']) && !Practice.grade(coords,['40°W','20°S']),'温度和方向不可混用');
      const distance = questions.find(q=>q.text.startsWith('线段比例尺上 2 厘米'));
      verify(Practice.grade(distance,['15000米']) && Practice.grade(distance,['15 km']) &&
        !Practice.grade(distance,['15米']),'比例尺单位换算');
      const fits = where=>verify(document.body.scrollWidth<=innerWidth,'横向溢出 '+where);
      async function go(route) {
        const h='#/geo7a/'+route;
        if(location.hash!==h) await new Promise(resolve=>{
          window.addEventListener('hashchange',resolve,{once:true});
          location.hash=h;
        });
        fits(route);
      }
      let activities=0, labels=0, total=0;
      for (const l of lessons) {
        await go('lesson/'+l.id);
        verify(get('h1').textContent===l.name && all('.point').length===l.points.length,l.id);
        verify(!/苏教版|必刷题|53 高频/.test(get('main').textContent),'串科');
        for(const s of ['.lesson-refs','.summary-table','.worked']) get(s).open=true;
        if(l.walkthrough.table) verify(get('.worked-body > .study-table')?.offsetHeight,'题干缺表格');
        get('.solution-steps').open=true;
        verify(get('.worked-visual svg')?.clientWidth>150 && get('.worked-visual figcaption').textContent,'例题图');
        verify(all('.lesson-refs a').length===l.sources.length && all('.lesson-refs a').every(a=>a.protocol==='https:'),'来源');
        fits('讲解');
        if (l.activity) {
          await go('lesson/'+l.id+'/fieldwork');
          verify(get('#fieldwork').open && all('#fieldwork ol li').length===3,'活动');
          activities++;
        }
        verify(l.plate,'缺少图鉴');
        get('[data-atlas=walk]').click();
        for(const [i,step] of l.plate.walk.steps.entries()){
          verify(get('.atlas-copy h4').textContent===step.headline,'分步看 '+i);
          fits(step.headline);
          get('[data-step=forward]')?.click();
        }
        get('[data-step=test]').click();
        for(const part of l.plate.parts){
          const name=get('.atlas-copy h4').textContent.replace(/^请找出/,'');
          const wanted=l.plate.parts.find(a=>a.name===name);
          verify(wanted,'未找到图鉴标注 '+name);
          get('[data-label="'+wanted.id+'"]').click();
          get('[data-step=next]').click();
          labels++;
        }
        verify(get('.atlas').dataset.mode==='finish','识图');
      }
      for(const route of ['atlas/all','practice','cards','report','mistakes','recall/daily']) await go(route);
      get('[data-act=reveal]').click();
      get('.rating.good').click();
      await go('quiz/mix~all~all~all');
      const visited = new Set();
      for(let i=0;i<questions.length;i++){
        const prompt=get('.quiz h2').textContent.replace(/[①②③④]____/g,'□');
        const q=lookup.get(prompt);
        verify(q && !visited.has(q.id),'未知或重复题目 '+prompt);
        visited.add(q.id);
        const key=Practice.solution(q);
        fits(q.id);
        if(q.caseFigure)verify(get('.case-graphic svg') && get('.case-graphic figcaption').textContent===q.material,'读图卷');
        else if(q.kind==='diagram')verify(get('svg.study-figure [data-structure]'),'读图');
        if(q.kind==='single'||q.kind==='judge'){
          all('.options button').find(el=>el.textContent.slice(1)===key[0]).click();
        }else{
          if(q.kind==='short'){
            get('textarea').value='地理自测';
            get('#response').requestSubmit();
            all('.multi-list input').forEach(el=>el.click());
          }else if(q.kind==='multi'){
            all('.multi-list label').filter(el=>key.includes(el.querySelector('span').textContent.slice(3))).forEach(el=>el.querySelector('input').click());
          }else if(q.kind==='order'){
            for(const item of key)all('.step-bank button').find(el=>el.textContent===item).click();
          }else if(q.kind==='match'){
            all('.responses select').forEach((el,j)=>el.value=[...el.options].find(o=>o.textContent===key[j]).value);
          }else if(q.kind==='group'){
            all('.classify fieldset').forEach((row,j)=>[...row.querySelectorAll('label')].find(el=>el.textContent===key[j]).querySelector('input').click());
          }else all('.responses input').forEach((el,j)=>el.value=q.answer[j].at(-1));
          get('#response').requestSubmit();
        }
        verify(get('.explain.correct')?.textContent.includes(q.why),'判分或解析错误 '+q.id);
        fits('反馈 '+q.id);
        get('#advance').click();
        total++;
      }
      verify(get('.result .score')?.textContent.includes(total),'得分');
      await go('quiz/mix~all~single~1');
      const q=lookup.get(get('.quiz h2').textContent);
      all('.options button').find(el=>el.textContent.slice(1)!==q.options[0]).click();
      get('#advance').click();
      await go('mistakes');
      verify(get('main').textContent.includes(q.text),'错题本');
      await go('quiz/errors');
      all('.options button').find(el=>el.textContent.slice(1)===q.options[0]).click();
      get('#advance').click();
      await go('home');
      return {total,labels,activities,lessons:lessons.length,topics:lessons.reduce((n,l)=>n+l.points.length,0)};
    });
    console.log(stats);
    assert.equal(stats.activities,6);
    assert.equal(stats.lessons,16);
    assert.equal(stats.topics,161);
    assert.equal(stats.total,809);
    assert.equal(stats.labels,65);
    await p.reload();
    const snapshot=()=>p.evaluate(()=>localStorage.getItem('qingya.study.v1.geo7a'));
    const raw=await snapshot();
    assert.equal(JSON.parse(raw).answered,stats.total+2);
    await p.click('[data-act=search]');
    await p.fill('#query','看云识天气');
    await p.click('#results a[href$="/fieldwork"]');
    await p.waitForSelector('#fieldwork[open]');
    const saved=await snapshot();
    await p.goto(base+'#/bio7a/home');
    await p.waitForSelector('[data-course=bio7a] .chapter');
    assert.equal(await snapshot(),saved);
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('qingya.study.v1.bio7a'))?.answered||0),0);
    await p.goto(new URL('geography.html',base).href);
    await p.waitForSelector('[data-course=geo7a] .field-index');
    for (const width of [320, 390, 768, 1024, 1366]) {
      await p.setViewportSize({width,height:840});
      const issues=await p.evaluate(async () => {
        const problems=[];
        const lessons=courses.find(c=>c.id==='geo7a').chapters.flatMap(c=>c.lessons);
        for(const route of ['home','cards','practice','atlas/all',...lessons.map(l=>'lesson/'+l.id)]) {
          const hash='#/geo7a/'+route;
          if(location.hash!==hash)await new Promise(resolve=>{
            window.addEventListener('hashchange',resolve,{once:true});
            location.hash=hash;
          });
          if(document.documentElement.scrollWidth>innerWidth)problems.push([route,'溢出']);
          if(!route.startsWith('lesson/'))continue;
          document.querySelector('.atlas-plate').scrollIntoView({block:'center'});
          for(const leader of document.querySelectorAll('[data-leader]')) {
            const r=leader.querySelector('circle').getBoundingClientRect();
            const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('[data-structure]');
            if(hit?.dataset.structure!==leader.dataset.leader)problems.push([route,leader.dataset.leader,hit?.dataset.structure]);
          }
        }
        return problems;
      });
      assert.deepEqual(issues,[],width+'px '+JSON.stringify(issues));
    }
    assert.deepEqual(errors,[]);
  } finally {await b.close();}
})();
