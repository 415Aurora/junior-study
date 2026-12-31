'use strict';
// 在独立浏览器中检验分章卷、续答、A4 打印和双站对比。无网络依赖。
const assert = require('node:assert/strict');
const {chromium}=require('playwright-core');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const here=process.argv[2]||pathToFileURL(path.resolve(__dirname,'../docs/index.html')).href;
const url=route=>new URL(route,here).href;
(async()=>{
  const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||'msedge',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:360,height:780}});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('requestfailed',req=>{if(!req.failure()?.errorText.includes('ABORTED'))errors.push(req.url());});
    page.setDefaultTimeout(8000);
    const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('qingya.study.v1.geo7a')));
    const fit=async (where)=>{
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      assert.equal(overflow,0,where+' 横向溢出');
    };
    await page.goto(url('index.html#/geo7a/home'));
    await page.click('a[href="geo-review.html"]');
    assert.equal(await page.locator('.sheet:not(.key)').count(),6);
    const ids=await page.locator('.sheet:not(.key)').evaluateAll(nodes=>nodes.map(n=>n.id));
    for(const id of ids){
      await page.click('#chapters a[href="#'+id+'"]');
      await page.waitForSelector('#'+id+':visible');
      assert.equal(await page.locator('.sheet:visible').count(),1);
      assert.equal(await page.getAttribute('#chapters a[aria-current]','href'),'#'+id);
    }
    await page.click('#turn a');
    await page.waitForSelector('#climates:visible');
    await page.reload();
    await page.waitForSelector('#climates:visible');
    await page.click('#turn a:last-child');
    await page.waitForSelector('#cooperation:visible');
    const widths=[320,360,390,680,712,1024,1366];
    for(const width of widths){
      await page.setViewportSize({width,height:800});
      await page.evaluate(()=>document.querySelectorAll('details').forEach(el=>el.open=true));
      for(const id of ids) {
        await page.click('#chapters a[href="#'+id+'"]');
        await page.waitForSelector('#'+id+':visible');
        await fit('读图卷 '+id+' '+width);
      }
    }
    await page.emulateMedia({media:'print'});
    for(const [range,count] of [['all',9],['work',6],['key',3],...ids.map(id=>[id,1])]){
      await page.selectOption('#range',range,{force:true});
      const sheets=await page.evaluate(()=>Array.from(document.querySelectorAll('.sheet')).filter(n=>n.offsetWidth)
        .map(n=>[n.scrollHeight-n.clientHeight,n.querySelector('.paper-foot').getBoundingClientRect().bottom-n.getBoundingClientRect().bottom,
          n.querySelector('details')?.offsetHeight||0]));
      assert.equal(sheets.length,count,range);
      assert.ok(sheets.every(([overflow,bottom,visible])=>overflow<=0&&bottom<0&&visible===0),range+' '+JSON.stringify(sheets));
    }
    await page.emulateMedia({media:'screen'});
    await page.setViewportSize({width:320,height:760});
    await page.click('nav [href="#maps"]');
    await page.click('#maps .do');
    await page.waitForSelector('.case-graphic');
    assert.ok((await page.textContent('.quiz h2')).includes('站在书屋'));
    await page.click('.geo-enlarge');
    await page.waitForSelector('dialog[open] .geo-zoom svg');
    assert.ok((await page.innerText('.geo-alt')).includes('展馆'));
    await fit('放大');
    await page.keyboard.press('Escape');
    await page.locator('input[name=entry]').nth(0).fill('北');
    await page.locator('input[name=entry]').nth(1).fill('东');
    await page.click('#response button[type=submit]');
    await page.waitForSelector('.explain.correct');
    const first=await state();
    assert.equal(first.pending.id,'case~maps');
    assert.equal(first.pending.index,1);
    await page.goto(url('index.html#/geo7a/practice'));
    await page.click('.continue');
    await page.waitForSelector('.case-graphic');
    assert.ok((await page.textContent('.quiz h2')).includes('数字式比例尺'));
    await page.evaluate(()=>{
      const questions=geoCases[0].questions;
      for(const q of questions.slice(1)){
        if(q.kind==='short'){
          document.querySelector('textarea').value='原线段随图等比例放大，数字比例尺应调整为 1∶2500。';
          document.querySelector('#response').requestSubmit();
          document.querySelectorAll('.multi-list input').forEach(el=>el.click());
        }else document.querySelectorAll('.responses input').forEach((input,i)=>input.value=q.answer[i][0]);
        document.querySelector('#response').requestSubmit();
        if(!document.querySelector('.explain.correct'))throw Error(q.text);
        document.querySelector('#advance').click();
      }
    });
    const done=await state();
    assert.equal(done.answered,5);
    assert.equal(done.correct,5);
    assert.equal(done.pending,null);
    assert.equal(done.sessions[0].type,'case');
    assert.ok(!done.done.includes('maps'));
    await page.goto(url('index.html#/geo7a/home'));
    await page.click('[data-act=search]');
    await page.fill('#query','分章读图卷');
    await page.waitForSelector('#results a[href="geo-review.html"]');
    await page.fill('#query','古桥边长出一条新街');
    await page.click('#results a[href$="/case~settlements"]');
    await page.waitForSelector('.case-graphic');
    await fit('读图跳转');
    for(const id of ids) {
      await page.goto(url('index.html#/geo7a/quiz/case~'+id));
      await page.waitForSelector('.case-graphic');
      await fit(id);
    }
    await page.goto(url('index.html#/geo7a/lesson/factors'));
    await page.click('a.geo-compare');
    await page.waitForSelector('#a .plot');
    assert.ok((await page.textContent('#difference')).includes('12.7℃'));
    await page.selectOption('#pairs','16716-68816');
    await page.waitForSelector('#b .plot[aria-label*="开普敦"]');
    await page.click('#align');
    assert.ok((await page.textContent('#b .readout')).includes('1 月'));
    await page.locator('#month').press('Home');
    assert.ok((await page.textContent('#b .readout')).includes('7 月'));
    await page.click('#align');
    await page.locator('#b .plot').scrollIntoViewIfNeeded();
    const bbox=await page.locator('#b .plot').boundingBox();
    await page.mouse.click(bbox.x+bbox.width*335/386,bbox.y+bbox.height*.4);
    assert.equal(await page.inputValue('#month'),'12');
    await page.click('#numbers summary');
    for(const width of widths){
      await page.setViewportSize({width,height:800});
      await page.selectOption('#first','87585');
      await page.waitForSelector('#a .plot[aria-label*="布宜诺斯艾利斯"]');
      await fit('气候对照 '+width);
    }
    let miniCount=0;
    for (const code of await page.locator('#pairs option:enabled').evaluateAll(els=>els.map(e=>e.value))) {
      await page.selectOption('#pairs',code);
      await page.waitForFunction(key=>document.getElementById('first').value+'-'+document.getElementById('second').value===key,code);
      const total=await page.evaluate(()=>{
        let checked=0;
        do {
          document.querySelector('[data-pick="1"]').click();
          if(!document.querySelector('#challenge .bad')||!document.querySelector('#challenge .good')||
            !document.querySelector('#explain').textContent.includes('正确选项'))throw Error(location.hash);
          checked++;
          const button=document.querySelector('.again');
          const last=button.textContent.includes('再练一轮');
          button.click();
          if(last)break;
        }while(checked<8);
        return checked;
      });
      assert.ok(total===4||total===5);
      miniCount+=total;
    }
    await page.setViewportSize({width:320,height:760});
    const pairs=await page.evaluate(async()=>{
      const ids=geoStations.sites.map(s=>s.id);
      let attempts=0;
      for(const a of ids)for(const b of ids)if(a!==b){
        const hash='#'+a+'-'+b;
        if(location.hash!==hash)await new Promise(resolve=>{
          window.addEventListener('hashchange', resolve, {once:true});
          location.hash=hash;
        });
        if(document.querySelectorAll('.plot').length!==2||document.body.scrollWidth>innerWidth||
           !document.getElementById('a').textContent.includes(geoStations.get(a).lat)||
           !document.getElementById('b').textContent.includes(geoStations.get(b).lat)||
           document.querySelectorAll('#monthly tbody tr').length!==12||/undefined|NaN/.test(document.body.innerHTML))
          throw Error(hash);
        const btn=document.getElementById('align');
        if(!btn.disabled)btn.click();
        if(document.body.scrollWidth>innerWidth)throw Error('align '+hash);
        attempts++;
      }
      return attempts;
    });
    assert.equal(pairs,182);
    assert.equal(miniCount,39);
    assert.deepEqual(errors,[]);
    console.log('地理读图与气候对照验证通过',{sheets:ids.length,widths:widths.length,pairs,miniCount});
  }finally{await browser.close();}
})();
