/* BRZ V53: responsive SVG tick layout, without modifying analytical values. */
(function(){
'use strict';
const selector='.p-card .chart:not(.dynon) > svg[viewBox]';
let raf=0;
const original=new WeakMap(), hidden=new WeakMap();
const monthDay=/^(?:\d{1,2}\s*\/\s*(?:jan|fev|feb|mar|abr|apr|mai|may|jun|jul|ago|aug|set|sep|out|oct|nov|dez|dec)(?:\/\d{2,4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+\d{1,2}(?:,?\s+\d{2,4})?)$/i;
const timeLabel=/^(?:\d{4}|\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?|jan|fev|feb|mar|abr|apr|mai|may|jun|jul|ago|aug|set|sep|out|oct|nov|dez|dec)(?:\/\d{2,4})?\*?$/i;
function box(svg,e){
  try{
    const b=e.getBBox(),root=svg.getScreenCTM(),m=e.getScreenCTM();
    if(!root||!m||!b.width||!b.height)return null;
    const q=root.inverse().multiply(m);
    const corners=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(q));
    return {el:e,l:Math.min(...corners.map(p=>p.x)),r:Math.max(...corners.map(p=>p.x)),t:Math.min(...corners.map(p=>p.y)),b:Math.max(...corners.map(p=>p.y))};
  }catch(_){return null;}
}
function restore(e){
  if(e.hasAttribute('data-brz-tick-hidden')){
    e.style.visibility=hidden.get(e)??e.dataset.brzTickVisibility??'';
    e.removeAttribute('data-brz-tick-hidden');e.removeAttribute('data-brz-tick-visibility');
  }
}
function conceal(e){
  hidden.set(e,e.style.visibility);
  e.dataset.brzTickVisibility=e.style.visibility;
  e.dataset.brzTickHidden='1';e.style.visibility='hidden';
}
function thin(items,vertical){
  if(items.length<2)return;
  const start=vertical?'t':'l',end=vertical?'b':'r',margin=2;
  items.sort((a,b)=>a[start]-b[start]);
  let selected=null;
  for(let step=1;step<items.length;step++){
    const keep=items.filter((_,i)=>i%step===0||i===items.length-1);
    if(keep.every((p,i)=>!i||p[start]>=keep[i-1][end]+margin)){selected=new Set(keep);break;}
  }
  if(!selected){selected=new Set([items[0]]);if(items[items.length-1][start]>=items[0][end]+margin)selected.add(items[items.length-1]);}
  items.forEach(p=>{if(!selected.has(p))conceal(p.el);});
}
function layout(svg){
  const rect=svg.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const base=original.get(svg)||svg.dataset.brzOriginalViewbox||svg.getAttribute('viewBox');
  original.set(svg,base);svg.dataset.brzOriginalViewbox=base;
  if(svg.getAttribute('viewBox')!==base)svg.setAttribute('viewBox',base);
  const labels=[...svg.querySelectorAll('text.xlab,text.ytick,text.val')];
  labels.forEach(restore);
  if(document.body.classList.contains('edit'))return;
  const v=base.trim().split(/[\s,]+/).map(Number);
  if(v.length!==4||!v.every(Number.isFinite)||v[2]<=0||v[3]<=0)return;
  const byRow=new Map(),byColumn=new Map();
  labels.filter(e=>(timeLabel.test(e.textContent.trim())||monthDay.test(e.textContent.trim()))&&!e.hasAttribute('transform')).forEach(e=>{
    const p=box(svg,e);if(!p)return;
    if(e.classList.contains('xlab')&&e.getAttribute('text-anchor')==='middle'){
      const y=Math.round((p.t+p.b)/4)*2;
      if(!byRow.has(y))byRow.set(y,[]);byRow.get(y).push(p);
    }else if(e.classList.contains('ytick')){
      const x=Math.round(p.r/4)*4;
      if(!byColumn.has(x))byColumn.set(x,[]);byColumn.get(x).push(p);
    }
  });
  byRow.forEach(items=>thin(items,false));byColumn.forEach(items=>thin(items,true));
  let [l,t,w,h]=v,r=l+w,b=t+h;
  const visible=labels.filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>box(svg,e)).filter(Boolean);
  visible.forEach(p=>{l=Math.min(l,p.l-2);r=Math.max(r,p.r+2);t=Math.min(t,p.t-2);b=Math.max(b,p.b+2);});
  const next=[l,t,r-l,b-t].map(x=>+x.toFixed(2)).join(' ');
  if(next!==base)svg.setAttribute('viewBox',next);
  svg.dataset.brzAxisFit='1';
}
function run(){raf=0;document.querySelectorAll(selector).forEach(layout);}
function schedule(){if(!raf)raf=requestAnimationFrame(run);}
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','lang']});
window.addEventListener('resize',schedule,{passive:true});
document.addEventListener('input',schedule);
document.fonts?.ready.then(schedule);
window.BRZ_AXIS_FIT={run,layout};
schedule();
})();
