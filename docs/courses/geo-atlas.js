'use strict';
// 同一底图用于自由探索、分步看、自测和综合题。坐标基于 500 × 330 画布。
(() => {
  const course = window.courses.find(c => c.id === 'geo7a');
  const lessons = course.chapters.flatMap(c => c.lessons);
  function plate(id, title, caption, alt, svg, labels, steps, drills) {
    const l = lessons.find(l => l.id === id);
    l.atlasParts = {};
    const parts = labels.map(([id, name, side, x, y, hint, desc, detail, ask, points=[]]) => {
      points.forEach(i => l.atlasParts[i] = id);
      return { id, name, side, x, y, hint, desc, detail, ask, points };
    });
    l.plate = {title, caption, alt, svg, parts,
      walk: { title: steps[0], steps: steps.slice(1).map(([focus,headline,body,trace]) => ({focus,headline,body,trace})) },
    };
    drills.forEach((args,i) => {
      const { n, ...q } = window.biologyTasks.diagram(...args);
      l.challenge.push({ ...q, usePlate:true, key:'map'+(i+1), topicNumber:n });
    });
  }
  const shape = (id,body) => `<g data-structure="${id}">${body}</g>`;
  const line = (d,stroke='#416655',width=2,fill='none') =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${width}"/>`;
  const text = (x,y,t,font=16,color='#264c48') =>
    `<text x="${x}" y="${y}" font-size="${font}" text-anchor="middle" font-weight="600" fill="${color}">${t}</text>`;
  const dot = (cx,cy,r,fill) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
  const box = (x,y,w,h,fill,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`;
  const blue='#3184ad', rust='#c65c36', ink='#316653';
  const many = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const tree = (x,y) => line(`M${x} ${y}v9`,'#8e6640',3)+line(`M${x} ${y-14}l-8 17h16Z`,ink,1,'#6aaa73');
  window.geoDrawing = {plate, shape, line, text, dot, box, blue, rust, ink, many, tree};
})();
