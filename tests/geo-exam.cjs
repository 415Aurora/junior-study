'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const here=process.argv[2]||pathToFileURL(path.resolve(__dirname,'../docs/index.html')).href;
(async()=>{
  const b=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||'msedge',headless:true});
  try{
    const p=await b.newPage({viewport:{width:350,height:770}});
    const errors=[];
    p.setDefaultTimeout(7000);
    p.on('pageerror',err=>errors.push(err.message));
    const widths=[320,360,390,680,786,810,1024,1380];
    const fit=async(stage)=>{
      for(const width of widths){
        await p.setViewportSize({width,height:800});
        const extra=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
        assert.equal(extra,0,stage+' '+width);
      }
    };
    await p.goto(new URL('#/geo7a/home',here).href);
    await p.waitForSelector('a[href="geo-exam.html"]');
    await fit('首页');
    await p.click('a[href="geo-exam.html"]');
    await p.waitForSelector('#q1');
    await fit('作答');
    await p.setViewportSize({width:360,height:780});
    assert.equal(await p.locator('#book .set:visible').count(),1);
    assert.equal(await p.locator('#book .question:visible').count(),5);
    await p.click('.paper-options summary');
    await p.waitForSelector('#range:visible');
    await p.click('.paper-options summary');
    await p.click('#next');
    await p.waitForSelector('#q6:visible');
    await p.click('#previous');
    await p.check('input[name="q1"][value="B"]');
    await p.selectOption('#part','part-5');
    await p.fill('input[name="q21c"]','1500米');
    await p.fill('textarea[name="q21d"]','甲地西侧较缓 <img src=x>');
    await p.reload();
    await p.waitForSelector('#q21d:visible');
    assert.equal(await p.locator('#book .set:visible').count(),1);
    await p.click('#jump');
    assert.equal(await p.evaluate(()=>document.activeElement.name),'q2');
    await p.click('#submit');
    await p.waitForSelector('#confirm[open]');
    assert.match(await p.innerText('#notice'),/33 项/);
    await p.keyboard.press('Escape');
    await p.reload();
    assert.equal(await p.inputValue('input[name="q21c"]'),'1500米');
    assert.equal(await p.inputValue('textarea[name="q21d"]'),'甲地西侧较缓 <img src=x>');
    assert.equal(await p.locator('#book img[src="x"]').count(),0);
    await p.click('#submit');
    await p.click('#proceed');
    await p.waitForSelector('#report');
    assert.equal(await p.locator('#book .set:visible').count(),0);
    assert.equal(await p.innerText('#progress'),'已得 5 分');
    assert.equal(await p.locator('#result-22d input').count(),0);
    assert.equal(await p.locator('.feedback input').count(),4);
    await p.click('#jump');
    assert.equal(await p.evaluate(()=>document.activeElement.name),'m21d0');
    await p.check('input[name="m21d0"][value="yes"]');
    await p.check('input[name="m21d1"][value="no"]');
    assert.equal(await p.innerText('#progress'),'8 / 100 分');
    await p.reload();
    assert.equal(await p.innerText('#progress'),'8 / 100 分');
    assert.equal(await p.locator('.lost').count(),34);
    await p.click('#submit');
    await p.waitForSelector('#report');
    await p.click('.lost-list summary');
    await p.click('.lost-list[open] .lost');
    await p.waitForSelector('#q2:visible');
    await p.click('#submit');
    await fit('交卷');
    await p.emulateMedia({media:'print'});
    for(const [v,n] of [['all',6],['work',4],['key',2]]){
      await p.selectOption('#range',v,{force:true});
      assert.equal(await p.locator('.sheet:visible').count(),n);
      assert.equal(await p.locator('.set:visible').count(),v==='key'?0:8);
      assert.equal(await p.locator('.feedback:visible,input:visible,textarea:visible,#report:visible').count(),0);
      const gaps=await p.locator('.sheet:visible').evaluateAll(a=>a.map(x=>
        x.lastElementChild.getBoundingClientRect().top-x.lastElementChild.previousElementSibling.getBoundingClientRect().bottom));
      assert.ok(gaps.every(n=>n>=0),v+' '+gaps);
      const pdf=await p.pdf({format:'A4',printBackground:true,preferCSSPageSize:true});
      assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,n);
    }
    await p.emulateMedia({media:'screen'});
    await p.click('#submit');
    await p.click('#result-1 .review a:first-child');
    await p.waitForSelector('#point-0');
    await p.goBack();
    await p.waitForSelector('#q1:visible');
    await p.click('#result-1 .review a:last-child');
    await p.waitForSelector('.quiz-head');
    await p.goBack();
    await p.waitForSelector('#q1:visible');
    await p.click('#reset');
    await p.click('#proceed');
    await p.waitForSelector('#q1 input:enabled');
    await p.waitForSelector('#report',{state:'hidden'});
    assert.equal(await p.innerText('#progress'),'已答 0 / 36 项');
    for(const q of await p.evaluate(()=>window.geoExam.items)){
      if(!await p.locator('#q'+q.id).isVisible()) await p.click('#turn [data-turn="1"]');
      if(q.options) await p.check(`input[name="q${q.id}"][value="${q.correct}"]`);
      else await p.fill(`[name="q${q.id}"]`,q.criteria?q.criteria.join(' '):q.accepted[0]);
    }
    await p.click('#submit');
    await p.click('#proceed');
    await p.waitForSelector('#report');
    assert.equal(await p.innerText('#progress'),'已得 76 分');
    for(const el of await p.locator('.feedback input[value="yes"]').all()){
      if(!await el.isVisible()) await p.click('#jump');
      await el.check();
    }
    assert.equal(await p.innerText('#progress'),'100 / 100 分');
    assert.equal(await p.locator('.lost').count(),0);
    await p.reload();
    assert.equal(await p.innerText('#progress'),'100 / 100 分');
    await p.goto(new URL('geo-exam.html#page3',here).href);
    await p.waitForSelector('#q21d:visible');
    await p.goto(new URL('geo-exam.html#q24d',here).href);
    await p.waitForSelector('#q24d:visible');
    assert.deepEqual(errors,[]);
    console.log('期末卷校验通过', {widths:widths.length, scored:36, self:8, sheets:6});
  }finally{await b.close();}
})();
