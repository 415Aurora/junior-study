'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const docs=path.resolve(__dirname,'../docs');
global.window={};
require('../docs/practice.js');
for (const [,file] of fs.readFileSync(path.join(docs,'index.html'),'utf8').matchAll(/src="(courses\/(?:geo[\w-]+|biology-tasks)\.js)"/g))
  require(path.join(docs,file));
require('../docs/courses/geo-exam.js');
const {items,cases,sections,restore,grade}=window.geoExam;
const course=window.courses.find(c=>c.id==='geo7a');
const answers={
  '21a':'100米','21b':'378 m','21c':'1500米','21d':'甲，等高线稀疏',
  '22a':'低纬','22b':'78.99厘米','22c':'夏天','22d':'1月更多，但要看天气',
  '23a':'500人/km²','23b':'40%','23c':'20个百分点','23d':'不能，只反映净变动。应对比影像',
  '24a':'马六甲海峡','24b':'苏伊士','24c':'4万美元','24d':'绕好望角，航程增加',
};
[...'BDACBDACDBCADBACBDAC'].forEach((v,i)=>answers[i+1]=v);

test('独立期末卷覆盖所有课节，答案、考点回链和站点资料一致',()=>{
  assert.equal(sections.length,4);
  assert.equal(cases.length,4);
  assert.equal(items.length,36);
  assert.equal(new Set(items.map(q=>q.id)).size,36);
  assert.equal(new Set(items.map(q=>q.lesson)).size,16);
  for (const q of items) {
    const l=course.chapters[q.chapter].lessons.find(l=>l.id===q.lesson);
    const number=Number(q.point.split('-')[1])+1;
    assert.ok(l.points[number-1]&&l.focus.some(t=>t.topicNumber===number),q.id);
    if(q.options) {
      assert.equal(new Set(q.options).size,4);
      assert.equal(q.correct,answers[q.id]);
    } else if(q.criteria) assert.equal(q.criteria.length,2);
    else assert.equal(q.text.split('□').length,2);
  }
  for(const id of ['43057','94120'])for(const i of [0,3,6,9])
    assert.ok(cases[1].figure.includes('>'+window.geoStations.get(id).rain[i].toFixed(1)+'</td>'));
  assert.equal(grade(restore()).missing.length,36);
  assert.equal(grade(restore()).total,0);
});

test('76 分自动评阅与 24 分简答自评分开，漏答不能用自评补分',()=>{
  const state=restore({submitted:true,answers});
  const start=grade(state);
  assert.equal(start.total,76);
  assert.equal(start.pending.length,8);
  for (const k of start.pending) state.marks[k]='yes';
  const perfect=grade(restore(state));
  assert.equal(perfect.total,100);
  assert.equal(perfect.groups.reduce((s,g)=>s+g.possible,0),100);
  assert.equal(perfect.groups.every(g=>g.missed.length===0),true);
  state.answers[1]='D';
  state.answers['21c']='1500千米';
  state.answers['23c']='20%';
  state.answers['22d']=' ';
  state.marks['24d0']='no';
  const partial=grade(restore(state));
  assert.equal(partial.total,83);
  assert.deepEqual(partial.missing.map(q=>q.id),['22d']);
  assert.equal(partial.pending.length,0);
  assert.deepEqual(partial.groups.flatMap(g=>g.missed.map(q=>q.id)).sort(),['1','21c','22d','23c','24d']);
});

test('忽略非法选项和评分记录，未交卷的记录不含自评分',()=>{
  const state=restore({answers:{1:'AB','21d':'test','23b':100},marks:{'21d0':'yes'}});
  assert.deepEqual(state.answers,{'21d':'test'});
  assert.deepEqual(state.marks,{});
  assert.equal(grade(state).total,0);
  assert.deepEqual(restore({answers:null,marks:42}),restore());
  assert.equal(restore({answers:{'21d':'x'.repeat(1000)}}).answers['21d'].length,500);
});
