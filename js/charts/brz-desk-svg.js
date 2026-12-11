
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.BRZDeskSVG=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const sum=a=>a.reduce((a,b)=>a+(Number(b)||0),0),finite=Number.isFinite;
 function render(sp,opt={}){
  const W=opt.width||(sp.v54?405:640),H=opt.height||(sp.v54?176:270),lang=opt.lang||'pt-BR',en=lang==='en',NF=(v,d=sp.fmt??2)=>v==null?'—':Number(v).toLocaleString(en?'en-US':'pt-BR',{maximumFractionDigits:d,minimumFractionDigits:d}),F=(v,d)=>NF(v,d)+(sp.unit||'');
  const colors=opt.colors||['#0D9488','#1A3A5C','#B5963E','#94A3B8','#CBD5E1','#4C7FA5','#63B3A4','#C9AD6B'];
  const col=c=>opt.resolve?String(c||'var(--c1)').replace(/var\(--c(\d)\)/g,(_,n)=>colors[+n-1]):c||'var(--c1)',E=esc;
  const tags=[],tag=(n,a={},body='')=>'<'+n+Object.entries(a).map(([k,v])=>' '+k+'="'+E(v)+'"').join('')+'>'+body+'</'+n+'>',put=(n,a,b)=>tags.push(tag(n,a,b));
  const text=(x,y,v,a={})=>put('text',{x,y,class:'etext '+(a.class||'xlab'),style:"font-family:'Arial Nova Cond','Arial Narrow',Arial,sans-serif;font-size:11px;fill:#334155;"+(a.style||''),...Object.fromEntries(Object.entries(a).filter(([k])=>!['style','class'].includes(k)))},E(v));
  const tip=txt=>'<title>'+E(txt)+'</title>',line=(x1,y1,x2,y2,a={})=>put('line',{x1,y1,x2,y2,stroke:'#CBD5E1','stroke-width':1,...a});
  const short=(v,n=25)=>{const s=String(v).replace(/S[ÃA]O FRANCISCO DO SUL/gi,'S. Fco do Sul').replace(/Demais rotas incorporadas/gi,'Demais rotas').replace(/Other embedded routes/gi,'Other routes');return s.length>n?s.slice(0,n-1)+'…':s;},vis=(sp.series||[]).filter((s,i)=>!opt.hidden?.includes(i));
  let L=sp.v54?42:52,R=sp.v54?12:22,T=sp.v54?16:20,B=sp.v54?30:40;
  if(sp.kind==='empty'){const limit=Math.max(24,Math.floor((W-60)/6.8)),lines=[];let current='';for(const word of String(sp.reason||'—').split(/\s+/)){if(current&&(current+' '+word).length>limit){lines.push(current);current=word;}else current+=(current?' ':'')+word;}if(current)lines.push(current);lines.forEach((v,i)=>text(W/2,H/2+(i-(lines.length-1)/2)*19,v,{'text-anchor':'middle',style:'font-size:13px;fill:#64748B'}));}
  else if(sp.kind==='hbars'){
   L=Math.min(214,Math.max(132,...(sp.x||[]).map(s=>short(s,25).length*6.8+14)));R=76;T=18;B=28;
   const N=sp.x.length||1,slot=(H-T-B)/N,values=vis.flatMap(s=>s.v||[]).filter(finite),ext=sp.stacked?sp.x.map((_,i)=>sum(vis.map(s=>Math.max(0,s.v[i]||0)))):values;
   let lo=Math.min(0,...values),hi=Math.max(0,...ext);if(sp.stacked)lo=Math.min(0,...sp.x.map((_,i)=>sum(vis.map(s=>Math.min(0,s.v[i]||0)))));if(hi===lo)hi=lo+1;
   const span=hi-lo,XL=L,XR=W-R,x=v=>XL+(v-lo)/span*(XR-XL),baseline=x(0);
   line(baseline,T,baseline,H-B,{stroke:'#94A3B8'});
   sp.x.forEach((name,i)=>{const y=T+slot*i+slot*.5,bh=Math.min(20,slot*.68);text(L-10,y+4,short(name,25),{'text-anchor':'end',style:'font-size:11.5px;font-weight:600'});let pos=0,neg=0;
    vis.forEach((s,j)=>{const v=s.v[i];if(!finite(v)||(sp.v54&&v===0))return;const a=sp.stacked?(v>=0?pos:neg):0,b=a+v,yy=sp.stacked?y-bh/2:y-bh/2+j*bh/vis.length,bheight=sp.stacked?bh:bh/vis.length-1,c=s.signed&&v<0?col('var(--c3)'):col(s.ci?.[i]||s.c);put('rect',{x:Math.min(x(a),x(b)),y:yy,width:Math.max(.25,Math.abs(x(b)-x(a))),height:bheight,rx:2,fill:c,'data-dx-tip':name+': '+s.n+' '+F(v)},tip(name+' · '+s.n+': '+F(v)));if(!sp.stacked&&vis.length>1)text(W-5,yy+bheight/2+3.5,NF(v),{class:'val','text-anchor':'end',style:'font-size:9.5px;font-weight:700;fill:'+c});if(v>=0)pos+=v;else neg+=v;});
    const total=sp.stacked?sum(vis.map(s=>s.v[i])):vis[0]?.v[i];if(finite(total)&&(sp.stacked||vis.length<=1))text(W-5,y+4,(sp.signed&&total>0?'+':'')+NF(total),{class:'val','text-anchor':'end',style:'font-size:11px;font-weight:700;fill:'+(total<0?'#9E5A36':'#1A3A5C')});
   });
   text(L,H-4,NF(lo,sp.fmt??1),{'text-anchor':'middle',style:'font-size:10px;fill:#64748B'});text(W-R,H-4,NF(hi,sp.fmt??1),{'text-anchor':'middle',style:'font-size:10px;fill:#64748B'});
  }
  else if(sp.kind==='heat'){
   L=130;R=12;T=15;B=72;const n=sp.rows.length,m=sp.cols.length,cw=(W-L-R)/Math.max(1,m),rh=(H-T-B)/Math.max(1,n),mx=sp.max||Math.max(1,...sp.vals.flat().filter(finite));
   sp.rows.forEach((r,i)=>{text(L-9,T+rh*i+rh/2+4,short(r,22),{'text-anchor':'end',style:'font-size:11px;font-weight:600'});sp.cols.forEach((c,j)=>{const v=sp.vals[i]?.[j],op=finite(v)?.04+.96*Math.sqrt(v/mx):0;put('rect',{x:L+j*cw+1,y:T+i*rh+1,width:Math.max(0,cw-2),height:Math.max(0,rh-2),fill:col('var(--c1)'),opacity:op,rx:2,'data-dx-tip':r+' · '+c+': '+F(v)},tip(r+' · '+c+': '+F(v)));if(finite(v))text(L+j*cw+cw/2,T+i*rh+rh/2+4,NF(v,sp.cellFmt??0),{class:'val','text-anchor':'middle',style:'font-size:11px;font-weight:700;fill:'+(op>.6?'#fff':'#334155')});});});
   sp.cols.forEach((c,j)=>text(L+j*cw+cw/2,H-B+17,short(c,18),{transform:'rotate(-26 '+(L+j*cw+cw/2)+' '+(H-B+17)+')','text-anchor':'end',style:'font-size:10px'}));
  }
  else if(sp.kind==='sankey'){
   L=142;R=142;T=12;B=12;const pairs=(sp.pairs||[]).filter(p=>p[1]>0),total=sum(pairs.map(p=>p[1])),left=new Map(),right=new Map();pairs.forEach(([n,v])=>{const [a,b]=n.split('→');left.set(a,(left.get(a)||0)+v);right.set(b,(right.get(b)||0)+v);});
   const layout=map=>{const entries=[...map].sort((a,b)=>b[1]-a[1]),gap=11,k=(H-T-B-gap*Math.max(0,entries.length-1))/(total||1),out=new Map();let yy=T;entries.forEach(([name,value],i)=>{out.set(name,{name,value,y:yy,h:value*k,offset:0,c:col('var(--c'+([2,1,6,3,7,8,4][i%7])+')')});yy+=value*k+gap;});return {nodes:out,k};};
   const a=layout(left),b=layout(right),x1=L,x2=W-R;
   pairs.sort((x,y)=>y[1]-x[1]).forEach(([n,v])=>{const [ln,rn]=n.split('→'),p=a.nodes.get(ln),q=b.nodes.get(rn),hp=v*a.k,hq=v*b.k,y1=p.y+p.offset,y2=q.y+q.offset,mid=(x1+x2)/2,d=`M${x1+7},${y1} C${mid},${y1} ${mid},${y2} ${x2-7},${y2} L${x2-7},${y2+hq} C${mid},${y2+hq} ${mid},${y1+hp} ${x1+7},${y1+hp} Z`;put('path',{d,fill:p.c,opacity:.28,'data-dx-tip':ln+' → '+rn+': '+F(v)},tip(ln+' → '+rn+': '+F(v)));p.offset+=hp;q.offset+=hq;});
   [[a,x1,true],[b,x2-7,false]].forEach(([set,x,left])=>{for(const n of set.nodes.values()){put('rect',{x,y:n.y,width:7,height:Math.max(.8,n.h),fill:n.c,rx:1},tip(n.name+': '+F(n.value)));text(left?x-7:x+14,n.y+n.h/2+3,short(n.name,19),{'text-anchor':left?'end':'start',style:'font-size:10.5px;font-weight:600'});}});
   if(!total)text(W/2,H/2,en?'No detailed routes':'Sem rotas detalhadas',{'text-anchor':'middle'});
  }
  else if(sp.kind==='scatter'){
   L=58;T=22;B=44;R=24;const pts=sp.points||[],mx=Math.max(1,...pts.map(p=>p.x))*1.2,my=Math.max(.1,...pts.map(p=>p.y))*1.24,x=v=>L+v/mx*(W-L-R),y=v=>H-B-v/my*(H-T-B);
   line(L,T,L,H-B);line(L,H-B,W-R,H-B);
   for(let i=0;i<=4;i++){text(L-7,y(my*i/4)+3,NF(my*i/4,1),{class:'ytick','text-anchor':'end',style:'font-size:10px'});text(x(mx*i/4),H-B+18,NF(mx*i/4,0),{'text-anchor':'middle',style:'font-size:10px'});}
   const labeled=new Set(pts.slice().sort((a,b)=>b.y-a.y).slice(0,3).map(p=>p.n));
   pts.forEach((p,i)=>{const c=col('var(--c'+([1,2,3,6,7,8][i%6])+')'),r=5+Math.sqrt(p.size)*1.7,lab=p.n+': '+NF(p.x,1)+' '+(en?'days':'dias')+' · '+F(p.y)+' · '+p.size+' '+(en?'calls':'escalas')+' ('+p.valid+' '+(en?'valid arrivals':'chegadas válidas')+')';put('circle',{cx:x(p.x),cy:y(p.y),r,fill:c,opacity:.72,stroke:'#fff','stroke-width':1.5,'data-dx-tip':lab},tip(lab));if(labeled.has(p.n)){const right=x(p.x)<W*.68;text(x(p.x)+(right?r+4:-r-4),y(p.y)+3,short(p.n,17),{'text-anchor':right?'start':'end',style:'font-size:10.5px;font-weight:600'});}});text((W+L-R)/2,H-3,sp.xLabel,{'text-anchor':'middle',style:'font-size:10.5px;fill:#64748B'});
  }
  else {
   const rawN=sp.x?.length||sp.steps?.length||1,start=Math.max(0,opt.start||0),end=Math.min(rawN-1,opt.end??rawN-1),idx=Array.from({length:Math.max(0,end-start+1)},(_,i)=>i+start),n=idx.length||1,xnames=sp.x||sp.steps?.map(s=>s.n)||[],IW=W-L-R,IH=H-T-B;
   let values=vis.flatMap(s=>idx.map(i=>s.v?.[i])).filter(finite),levels=[];
   if(sp.band)values.push(...idx.flatMap(i=>[sp.band.min[i],sp.band.max[i]]).filter(finite));
   if(sp.stacked){values.push(...idx.map(i=>sum(vis.map(s=>Math.max(0,s.v[i]||0)))));values.push(...idx.map(i=>sum(vis.map(s=>Math.min(0,s.v[i]||0)))));}
   if(sp.kind==='wfall'){let acc=0;levels=sp.steps.map(s=>{const a=s.delta?acc:0,b=s.delta?acc+s.v:s.v;acc=b;return [a,b];});values=levels.flat();}
   let lo=sp.ymin??Math.min(0,...values),hi=sp.ymax??Math.max(0,...values);if(!finite(lo)||!finite(hi)||hi===lo){lo=0;hi=1;}if(sp.ymax==null)hi+=(hi-lo)*.14;if(sp.ymin==null&&lo<0)lo-=(hi-lo)*.06;
   const Y=v=>T+IH*(hi-v)/(hi-lo),bar=opt.type==='bars'||sp.kind==='bars'||sp.kind==='wfall'||sp.kind==='mixed',X=i=>L+IW*(bar?(i-start+.5)/n:(i-start)/Math.max(1,n-1));
   for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4;text(L-7,Y(v)+4,NF(v,Math.abs(hi-lo)>=20?0:Math.abs(hi-lo)>=2?1:2),{class:'ytick','text-anchor':'end',style:'font-size:10px;fill:#64748B'});}
   line(L,Y(0),W-R,Y(0),{stroke:sp.v54?'#000':'#94A3B8'});
   const tickStep=sp.kind==='wfall'?1:Math.max(1,Math.ceil(n/8)),tickIndices=idx.filter((i,j)=>j%tickStep===0||j===n-1);if(sp.kind!=='wfall'&&tickIndices.length>2){const last=tickIndices.at(-1),previous=tickIndices.at(-2),minGap=Math.max(32,Math.min(72,(String(xnames[last]).length+String(xnames[previous]).length)*2.5+8));if(Math.abs(X(last)-X(previous))<minGap)tickIndices.splice(-2,1);}tickIndices.forEach(i=>{const lb=xnames[i];text(X(i),H-B+18,short(lb,sp.kind==='wfall'?9:18),{'text-anchor':'middle',style:'font-size:10px;fill:#475569'});});
   if(sp.band){const groups=[];let g=[];idx.forEach(i=>{if(finite(sp.band.min[i])&&finite(sp.band.max[i]))g.push(i);else{if(g.length)groups.push(g);g=[];}});if(g.length)groups.push(g);groups.forEach(is=>{const p=is.map((i,j)=>(j?'L':'M')+X(i)+','+Y(sp.band.max[i])).join(' ')+is.slice().reverse().map(i=>' L'+X(i)+','+Y(sp.band.min[i])).join(' ')+' Z';put('path',{d:p,fill:col(sp.band.c),opacity:.21});});}
   if(sp.kind==='wfall'){
    sp.steps.forEach((s,i)=>{if(i<start||i>end)return;const [a,b]=levels[i],w=Math.min(58,IW/n*.64),xx=X(i),yy=Y(Math.max(a,b)),hh=Math.abs(Y(b)-Y(a));put('rect',{x:xx-w/2,y:yy,width:w,height:Math.max(.4,hh),rx:2,fill:col(s.c),'data-dx-tip':s.n+': '+(s.delta&&s.v>0?'+':'')+F(s.v)},tip(s.n+': '+F(s.v)));text(xx,yy-6,(s.delta&&s.v>0?'+':'')+NF(s.v,sp.fmt??2),{class:'val','text-anchor':'middle',style:'font-size:10px;font-weight:700;fill:#1A3A5C'});if(i<sp.steps.length-1)line(xx+w/2,Y(b),X(i+1)-w/2,Y(b),{'stroke-dasharray':'3 3',stroke:'#CBD5E1'});});
   }else {
    let positive=new Array(rawN).fill(0),negative=new Array(rawN).fill(0);
    vis.forEach((s,si)=>{const kind=opt.type||(sp.kind==='mixed'?s.type:sp.kind==='bars'?'bar':'line');
     if(kind==='bars'||kind==='bar'){
      const bs=vis.filter(s=>sp.kind!=='mixed'||s.type==='bar'),bi=bs.indexOf(s),slot=IW/n,bw=Math.min(44,slot*.73/(sp.stacked?1:bs.length));
      idx.forEach(i=>{const v=s.v[i];if(!finite(v))return;const a=sp.stacked?(v>=0?positive[i]:negative[i]):0,b=a+v,xx=L+slot*(i-start+.5)+(sp.stacked?0:(bi-(bs.length-1)/2)*bw),c=s.signed&&v<0?col('var(--c3)'):col(s.ci?.[i]||s.c);put('rect',{x:xx-bw/2,y:Y(Math.max(a,b)),width:Math.max(.5,bw-1),height:Math.max(.4,Math.abs(Y(a)-Y(b))),rx:2,fill:c,'data-dx-tip':xnames[i]+' · '+s.n+': '+F(v)},tip(xnames[i]+' · '+s.n+': '+F(v)));if(sp.stacked){if(v>=0)positive[i]+=v;else negative[i]+=v;}});
     }else{
      let path='',gap=true;idx.forEach(i=>{const v=s.v[i];if(!finite(v)){gap=true;return;}const xx=sp.kind==='mixed'?L+IW*(i-start+.5)/n:X(i);path+=gap?' M'+xx.toFixed(2)+','+Y(v).toFixed(2):sp.step?' H'+xx.toFixed(2)+' V'+Y(v).toFixed(2):' L'+xx.toFixed(2)+','+Y(v).toFixed(2);gap=false;});put('path',{d:path.trim(),fill:'none',stroke:col(s.c),'stroke-width':si===vis.length-1?2.6:1.8,'stroke-linejoin':'round','stroke-linecap':'round'});
      if(n<=16)idx.forEach(i=>{const v=s.v[i];if(!finite(v))return;const xx=sp.kind==='mixed'?L+IW*(i-start+.5)/n:X(i);put('circle',{cx:xx,cy:Y(v),r:3,fill:col(s.c),stroke:'#fff','stroke-width':1,'data-dx-tip':xnames[i]+' · '+s.n+': '+F(v)},tip(xnames[i]+' · '+s.n+': '+F(v)));});
     }
    });
   }
   if(sp.v54&&sp.showTotals&&sp.stacked&&bar)idx.forEach(i=>{const total=sum(vis.map(s=>s.v[i]));if(total>0)text(X(i),Math.max(12,Y(total)-5),NF(total,3),{class:'val','text-anchor':'middle',style:'font-size:10px;font-weight:700;fill:#1A3A5C'});});
   if(sp.zoom||['line','bandline','mixed'].includes(sp.kind))put('rect',{x:L,y:T,width:IW,height:IH,fill:'transparent','data-dx-hover':'1','data-left':L,'data-right':W-R,'data-start':start,'data-end':end,'data-bar':bar?'1':'0'});
   put('line',{x1:L,x2:L,y1:T,y2:H-B,stroke:'#94A3B8','stroke-width':1,'stroke-dasharray':'3 3',visibility:'hidden','data-dx-cross':'1'});
  }
  if(sp.v54){tags.unshift('<use href="#brzlogo" x="'+(W*.35)+'" y="'+(H*.19)+'" width="'+(W*.3)+'" height="'+(H*.62)+'" opacity="0.15"/>');}
  const role=E(sp.title||''),svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+role+'" data-dx-svg="1" style="display:block;width:100%;height:100%;overflow:hidden">'+tags.join('')+'</svg>';
  return svg;
 }
 function table(sp,en=false){
  const label=en?'Item':'Item',value=en?'Value':'Valor';
  if(sp.kind==='empty')return {headers:[label],rows:[[sp.reason]]};
  if(sp.kind==='sankey')return {headers:[en?'Origin':'Origem',en?'Destination':'Destino',value+(sp.unit||'')],rows:(sp.pairs||[]).map(([n,v])=>[...n.split('→'),v])};
  if(sp.kind==='scatter')return {headers:[en?'Port':'Porto',sp.xLabel,sp.yLabel,en?'WTNG calls':'Escalas WTNG',en?'Valid arrivals':'Chegadas válidas'],rows:sp.points.map(p=>[p.n,p.x,p.y,p.size,p.valid])};
  if(sp.kind==='heat')return {headers:[sp.rowLabel||(en?'Port':'Porto'),...sp.cols],rows:sp.rows.map((r,i)=>[r,...sp.vals[i]])};
  if(sp.kind==='wfall')return {headers:[en?'Step':'Etapa',value+(sp.unit||''),en?'Type':'Tipo'],rows:sp.steps.map(s=>[s.n,s.v,s.delta?(en?'Change':'Variação'):(en?'Total':'Total')])};
  return {headers:[label,...(sp.series||[]).map(s=>s.n+(sp.unit||'')),...(sp.band?[sp.band.n+' min',sp.band.n+' max']:[])],rows:(sp.x||[]).map((x,i)=>[sp.dates?.[i]||x,...(sp.series||[]).map(s=>s.v[i]??null),...(sp.band?[sp.band.min[i],sp.band.max[i]]:[])])};
 }
 return {render,table,esc};
});

