'use strict';
// 课堂示意图。线条与标注共用坐标，屏幕和纸张使用同一幅矢量图。
(() => {
  const ink = '#1d493f', forest = '#277054', brick = '#a84528', blue = '#206f96',
    sky = '#dfefea', mint = '#d7eac5', cream = '#fffdf3', gold = '#f2bc62', water = '#a9ddec';
  const many = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
  const text = (x,y,s,size=14,c=ink,anchor='middle',halo=false) =>
    `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="600" text-anchor="${anchor}"${halo?' paint-order="stroke" stroke="'+cream+'" stroke-width="4" stroke-linejoin="round"':''}>${s}</text>`;
  const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const box = (x,y,w,h,c,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const line = (d,c=ink,w=2,f='none',dash='') =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
  const fill = (d,c) => line(d,'none',0,c);
  const group = (x,y,g,k=1,ang=0)=>`<g transform="translate(${x} ${y}) rotate(${ang}) scale(${k})">${g}</g>`;
  const arrow = (x,y,x2,y2,c=brick,w=2.5) =>
    line(`M${x} ${y}L${x2} ${y2}`,c,w)+group(x2,y2,fill('M1 0L-9-5 -7 0 -9 5Z',c),w/2.5,Math.atan2(y2-y,x2-x)*180/Math.PI);
  const house = (x,y,k=1,c='#ca6840')=>group(x,y,
    box(-11,-14,22,14,cream)+box(1,-10,7,10,'#638884')+box(-8,-10,5,5,'#8cc6cf')+
    line('M-14-13 0-24 14-13Z',c,2,c)+line('M-12 0H12',ink,1),k);
  const tree = (x,y,k=1)=>group(x,y,line('M0 0V-14','#825c39',3)+dot(0,-17,10,'#408b5d')+dot(-3,-19,6,'#76af73'),k);
  const pin = (x,y,c=brick)=>dot(x,y,6,cream)+dot(x,y,4,c);
  const compass = (x,y,k=1)=>group(x,y,fill('M0-17 7 7 0 2 -7 7Z',ink)+fill('M0-17V2L7 7Z',brick)+text(0,-21,'北',14),k);
  const svg = (width,height,alt,body,background='#f5f7ed')=>
    `<svg role="img" aria-label="${alt}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" font-family="Microsoft YaHei, sans-serif">${box(0,0,width,height,background,10)}${body}</svg>`;
  window.geoArt={ink,forest,brick,blue,sky,mint,cream,gold,water,many,text,dot,box,line,fill,group,arrow,house,tree,pin,compass,svg};
})();
