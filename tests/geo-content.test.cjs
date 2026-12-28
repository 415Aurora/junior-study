'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const Study=require('../docs/study.js');
const root=path.resolve(__dirname,'../docs');
global.window={};
require('../docs/practice.js');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for (const [,file] of html.matchAll(/src="(courses\/(?:geo[\w-]+|biology-tasks)\.js)"/g))
  require(path.join(root,file));
const {Practice,geoCases,geoStations,geoExtra}=window;
const course=window.courses.find(c=>c.id==='geo7a');
const lessons=course.chapters.flatMap((ch,i)=>ch.lessons.map((l,j)=>({...l,i,j})));
const model=Study.create(lessons,Practice.normalize);
const old=model.questions.filter(q=>['lesson','apply','challenge'].includes(q.bank));

test('旧版全册练习、章节进度、订正与收藏在扩充题库后可继续',()=>{
  assert.equal(old.length,353);
  assert.equal(model.questions.length,809);
  assert.equal(model.concepts.length,161);
  assert.equal(model.questions.filter(q=>q.bank==='focus').length,426);
  const groups=[['mix~all~all~all',old],...course.chapters.map((_,i)=>['ch'+i,old.filter(q=>q.l.i===i)])];
  for (const [id,items] of groups){
    const ids=items.map(q=>q.id);
    const pending={id,ids,index:3,score:2,missed:ids.slice(0,1),unsure:[]};
    const last=items.at(-1);
    const state=model.restore({pending,errors:[ids[0]],fav:[last.topic.id],done:[last.l.id],attempts:{[ids[0]]:2}});
    assert.deepEqual(state.pending,pending);
    assert.deepEqual(state.errors,[ids[0]]);
    assert.deepEqual(state.fav,[last.topic.id]);
    assert.deepEqual(state.done,[last.l.id]);
    assert.equal(state.attempts[ids[0]],2);
  }
});

test('分章卷和加练可续答，题号、顺序和得分归属各自的课节',()=>{
  assert.equal(geoCases.length,6);
  for (const l of lessons) {
    const sheet=geoCases.find(s=>s.id===l.id);
    assert.equal(l.caseStudy?.length,sheet?5:undefined);
    if (sheet) {
      assert.equal(sheet.questions[4].kind,'short');
      assert.equal(sheet.questions[4].criteria.length,3);
      assert.ok(sheet.questions.slice(0,4).every(q=>q.kind==='diagram'));
      assert.match(sheet.picture,/^<svg role="img" aria-label=".+?" viewBox="0 0 440 246"/);
      assert.doesNotMatch(sheet.picture,/undefined|NaN|<script|javascript:/i);
    }
    for(const bank of ['case','focus']){
      const pool=model.questions.filter(q=>q.bank===bank&&q.l===l);
      if(!pool.length)continue;
      const ids=pool.map(q=>q.id);
      assert.equal(ids.length,bank==='case'?5:l.focus.length);
      const pending={id:bank+'~'+l.id,ids,index:2,score:1,missed:[ids[0]],unsure:[]};
      assert.deepEqual(model.restore({pending}).pending,pending);
      const foreign=[...ids.slice(0,-1),old[0].id];
      assert.equal(model.restore({pending:{...pending,ids:foreign}}).pending,null);
    }
    assert.equal(Boolean(l.walkthrough.table),l.walkthrough.givenTable);
    assert.ok(l.walkthrough.visual.caption.length>12);
    assert.ok(l.focus.length && l.points.every((_,i)=>l.focus.some(q=>q.topicNumber===i+1)),l.id);
  }
  assert.equal(lessons.filter(l=>l.walkthrough.givenTable).length,5);
});
test('所有选择题按选项原文关联解析，错选后和回访时均可对照',()=>{
  const choices=model.questions.filter(q=>q.kind==='single'||q.kind==='multi');
  assert.equal(choices.length,146);
  let total=0;
  for(const q of choices){
    const wrong=q.wrong||q.options.slice(1);
    assert.equal(geoExtra[q.l.id].reasons[q.key].length,wrong.length,q.id);
    assert.equal(new Set(Object.values(q.l.optionReasons[q.id])).size,wrong.length,q.id);
    for(const opt of wrong){
      const why=q.l.optionReasons[q.id][opt];
      assert.ok(why.length>=8);
      const rendered=Practice.rationale(q,opt);
      assert.ok(rendered.includes(why)&&rendered.includes('<span>误选</span>'),q.id);
      assert.ok(Practice.rationale({...q,values:[opt]}).includes(why));
      total++;
    }
  }
  assert.equal(total,390);
});
test('常用地理计量单位、比例尺和经纬度不混淆',()=>{
  function accepts(id,yes,no){
    const q=model.byQuestion.get(id);
    assert.ok(q,id);
    for(const answers of yes)assert.equal(Practice.grade(q,answers),true,id+' '+answers);
    for(const answers of no)assert.equal(Practice.grade(q,answers),false,id+' '+answers);
  }
  accepts('globe-focus25',[['8','3度','40°E'],['8度','3°N','40度']],[['8','3℃','40'],['8','3°S','40']]);
  accepts('maps-case3',[['11','0.55km'],['十一','550米']],[['11','55米'],['11','550厘米']]);
  accepts('people-quiz2',[['9‰'],['0.9%']],[['9%'],['0.9‰']]);
  accepts('people-more3',[['300人/km²'],['300人/平方千米']],[['300人/平方米'],['300万人']]);
  accepts('settlements-case4',[['40000人','10个百分点']],[['4人','10个百分点'],['4','10%']]);
  accepts('motion-case3',[['22日','1时'],['22','01']],[['21日','1时']]);
  accepts('climates-case2',[['30℃','16.85厘米']],[['30°','168.5毫米'],['30','168.5厘米']]);
});
test('气候资料逐月可追溯，合计、温差与读图卷一致，未列数据与零降水分开',()=>{
  const {sites,get,span,total,source}=geoStations;
  assert.equal(new Set(sites.map(s=>s.id)).size,14);
  for(const s of sites){
    assert.ok(source(s.id).endsWith('?n='+s.id));
    assert.equal(s.temp.length,12);
    assert.ok(s.temp.every(t=>Number.isFinite(t)&&t>=-90&&t<=60));
    assert.equal(span(s).toFixed(1),(Math.max(...s.temp)-Math.min(...s.temp)).toFixed(1));
    if(s.rain){
      assert.equal(s.rain.length,12);
      assert.ok(s.rain.every(r=>Number.isFinite(r)&&r>=0));
      assert.equal(total(s).toFixed(1),s.rain.reduce((n,r)=>n+r,0).toFixed(1));
    }else assert.equal(s.id,'89009');
  }
  assert.equal(total(get('89009')),null);
  assert.equal(get('94120').rain[6],0);
  assert.equal(total(get('43057')),2250.7);
  const bj=get('54511'),ct=get('68816');
  const sheet=geoCases.find(s=>s.id==='climates');
  for(const station of [bj,ct])for(const i of [0,6])
    assert.ok(sheet.picture.includes(station.temp[i].toFixed(1)+'℃　'+station.rain[i].toFixed(1)+' 毫米'));
  assert.ok(Practice.grade(sheet.questions[1],[String(span(bj)),(bj.rain[6]-bj.rain[0]).toFixed(1)]));
  for(const [url] of course.resources){
    const contents=fs.readFileSync(path.join(root,url),'utf8');
    for(const [,link] of contents.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if(!/^https?:/.test(link))assert.ok(fs.existsSync(path.join(root,link.split('#')[0])),link);
    }
  }
});
