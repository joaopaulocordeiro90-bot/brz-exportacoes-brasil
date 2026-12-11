/* BRZ V55 — read-only operational change radar, observed execution and tested monthly scenarios. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.BRZDaily=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const products=['Soja','Milho','Farelo','Óleo','Sorgo'];
const finite=Number.isFinite, sum=a=>a.reduce((s,x)=>s+x,0), diff=(a,b)=>finite(a)&&finite(b)?a-b:null, rate=(a,b,n)=>finite(a)&&finite(b)&&n>0?(a-b)/n:null;
const date=d=>new Date(d+'T12:00:00Z'),days=(a,b)=>(date(b)-date(a))/86400000,add=(d,n)=>new Date(+date(d)+n*86400000).toISOString().slice(0,10);
const monthEnd=d=>{const x=date(d);x.setUTCMonth(x.getUTCMonth()+1,0);return x.toISOString().slice(0,10);};
const day=d=>+d.slice(8,10),month=d=>d.slice(0,7),year=d=>d.slice(0,4),next=d=>add(monthEnd(d),1).slice(0,7);
const last=(xs,d,key='date')=>xs.filter(x=>x[key]<=d).at(-1)||null;
const near=(xs,target,key='date',tolerance=3)=>{const r=last(xs,target,key);return r&&days(r[key],target)<=tolerance?r:null;};
const quantile=(a,p)=>{if(!a.length)return null;const x=a.slice().sort((a,b)=>a-b),i=(x.length-1)*p,j=Math.floor(i);return x[j]+(x[Math.min(j+1,x.length-1)]-x[j])*(i-j);};
const active=r=>['WTNG','LDNG'].includes(r.status)&&!/\bIMP\b/i.test(r.vessel||'');
const usable=r=>r.status!=='DISCH'&&!/\bIMP\b/i.test(r.vessel||'')&&finite(r.quantity)&&r.quantity>=0;
const q=r=>r.quantity/1e6;
function forecast(rows,cut){
 const r=last(rows,cut);if(!r||!finite(r.month_shipped)||r.month_shipped<0)return {available:false,reason:'missing'};
 const m=month(r.date),d=day(r.date),end=monthEnd(r.date),left=days(r.date,end),groups=new Map();
 if(left<1)return {available:false,reason:'closed',date:r.date};
 for(const x of rows.filter(x=>x.date<r.date&&finite(x.month_shipped)&&x.month_shipped>=0)){let key=month(x.date);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(x);}
 const examples=[];
 for(const [key,arr] of groups){
  if(key>=m)continue;
  const close=arr.at(-1),e=monthEnd(close.date);
  if(days(close.date,e)>2||days(close.date,e)<0||close.date>=r.date)continue;
  const valid=arr.filter(x=>Math.abs(day(x.date)-d)<=2&&x.date<close.date&&day(x.date)>0).sort((a,b)=>Math.abs(day(a.date)-d)-Math.abs(day(b.date)-d)||a.date.localeCompare(b.date));
  const start=valid[0];if(!start)continue;
  const remaining=days(start.date,close.date);if(remaining<1)continue;
  const actual=close.month_shipped,baseRate=start.month_shipped/day(start.date),error=(actual-start.month_shipped)/remaining-baseRate;
  if(!finite(error))continue;
  examples.push({start:start.date,close:close.date,remaining,actual,initial:start.month_shipped,baseRate,error});
 }
 examples.sort((a,b)=>a.close.localeCompare(b.close));
 const bt=[];
 for(const e of examples){
  const train=examples.filter(x=>x.close<e.start);if(train.length<12)continue;
  const err=quantile(train.map(x=>x.error),.5),base=e.initial+e.baseRate*e.remaining,adjust=e.initial+Math.max(0,e.baseRate+err)*e.remaining;
  bt.push({start:e.start,close:e.close,actual:e.actual,base,adjust,train:train.length,latestTraining:train.at(-1).close});
 }
 const mae=key=>bt.length?sum(bt.map(x=>Math.abs(x[key]-x.actual)))/bt.length:null;
 const baseMAE=mae('base'),adjMAE=mae('adjust'),sample=examples.length;
 if(sample<12||bt.length<6)return {available:false,reason:'sample',sample,tests:bt.length,date:r.date,examples,backtest:bt};
 const errors=examples.map(x=>x.error),useAdjusted=adjMAE<baseMAE,center=useAdjusted?quantile(errors,.5):0,lo=Math.min(center,quantile(errors,.25)),hi=Math.max(center,quantile(errors,.75)),pace=r.month_shipped/d;
 const project=e=>r.month_shipped+Math.max(0,pace+e)*left;
 return {available:true,date:r.date,month:m,shipped:r.month_shipped,left,sample,tests:bt.length,baseMAE,adjMAE,method:useAdjusted?'adjusted':'linear',low:project(lo),base:project(center),high:project(hi),linear:project(0),examples,backtest:bt};
}
function create(data,base,intel,language){
const en=language==='en',t=(a,b)=>en?b:a,fmt=base.fmt,unit=t('Mi t','Mmt'),snapshots=data.flow.snapshots,dates=snapshots.map(s=>s.snapshotDate),cut=data.flow.snapshotDate,latest=d=>last(snapshots,d,'snapshotDate'),catalog=intel.catalog,names=intel.names;
const keys=Object.keys(catalog).filter(p=>intel.known(p)),rows=(p,s,port='')=>s?s.rows.filter(r=>usable(r)&&catalog[p]?.codes?.includes(r.cargo)&&(!port||r.port===port)):[],stock=(p,s,port='')=>rows(p,s,port).filter(active),vol=a=>sum(a.map(q)),op=p=>(data.flow.programs?.[p]?.rows||[]).slice().sort((a,b)=>a.date.localeCompare(b.date));
const sr=(n,i,v)=>({n,c:'var(--c'+i+')',v}),spec=(id,title,subtitle,kind,fields,method,source)=>({id:'dx-v55-'+id,title,subtitle,kind,fmt:3,unit:' '+unit,method,source,zoom:kind==='line'&&(fields.x?.length||0)>10,v54:true,...fields});
const empty=(id,title,reason)=>spec(id,title,reason,'empty',{reason,unit:''},reason,'BRZ');
const kpi=(label,v,sub,u=unit,d=3)=>({label,v:fmt(v,d),u,sub}),story=(label,text)=>({label,text}),showDate=d=>d||'—';
const get=(r,key)=>r&&finite(r[key])?r[key]:null;
function comparison(p,d){
 const all=op(p),a=last(all,d),b=a?all.filter(x=>x.date<a.date&&year(x.date)===year(a.date)).at(-1)||null:null,w=a?near(all,add(a.date,-7)):null;
 const y=a&&p!=='Sorgo'?near(all,(+year(a.date)-1)+a.date.slice(4),'date',10):null;
 const same=(a,b)=>a&&b&&year(a.date)===year(b.date);
 const vals=(b,allow)=>['ytd_shipped','nominations','commitment'].map(k=>allow?diff(get(a,k),get(b,k)):null);
 return {p,a,b,w,y,d1:vals(b,same(a,b)),d7:vals(w,same(a,w)),dy:vals(y,!!y)};
}
function queueWindow(p,s,targetMonth,port=''){const a=stock(p,s,port);return [vol(a.filter(r=>typeof r.ets==='string'&&r.ets.startsWith(targetMonth+'-'))),vol(a.filter(r=>typeof r.ets==='string'&&r.ets.startsWith(next(targetMonth+'-01')+'-'))),vol(a)];}
function rankedDelta(p,a,b,field){
 if(!b)return [];
 const group=s=>{const m=new Map();for(const r of stock(p,s)){const key=String(r[field]||t('Não informado','Unspecified'));m.set(key,(m.get(key)||0)+q(r));}return m;};
 const x=group(a),y=group(b);return [...new Set([...x.keys(),...y.keys()])].map(k=>[k,x.get(k)||0,y.get(k)||0,(x.get(k)||0)-(y.get(k)||0)]).sort((a,b)=>Math.abs(b[3])-Math.abs(a[3]));
}
function radar(p,asof){
 const a=latest(asof||cut)||snapshots[0],d=a.snapshotDate,b=snapshots.filter(x=>x.snapshotDate<d).at(-1)||null,w=near(snapshots,add(d,-7),'snapshotDate');
 const all=products.map(p=>comparison(p,d)),selected=all.find(x=>x.p===p),monthKey=month(d),v=queueWindow(p,a,monthKey),prior=b?queueWindow(p,b,monthKey):[null,null,null],week=w?queueWindow(p,w,monthKey):[null,null,null],pdelta=rankedDelta(p,a,b,'port'),ddelta=rankedDelta(p,a,b,'destinationNorm');
 const src='Lineup · '+d+' · '+unit,cs='Cargonave · '+(b?.snapshotDate||'—')+' → '+d+' · '+unit,method=t('Variação entre posições da mesma fonte. A mudança do comprometido inclui revisão e recomposição; não representa venda nova. Comparação semanal: posição anterior ou igual ao alvo, tolerância de 3 dias.','Change between observations of the same source. Committed volume changes include revisions and replenishment; not new sales. Weekly reference: on/before target, within 3 days.');
 const namesP=all.map(x=>names(x.p)),change=(id,title,key)=>spec(id,title,t('Embarcado, nomeado e comprometido · ','Shipped, nominated and committed · ')+unit,'bars',{x:namesP,series:[sr(t('Embarcado','Shipped'),2,all.map(x=>x[key][0])),sr(t('Nomeado','Nominated'),1,all.map(x=>x[key][1])),sr(t('Comprometido','Committed'),3,all.map(x=>x[key][2]))],signed:true},method,src);
 const specs=[change('radar-d1',t('Variação desde a posição anterior','Change since previous report'),'d1'),change('radar-d7',t('Variação em uma semana','Weekly change'),'d7'),spec('radar-queue',t('Fila por janela','Queue by window')+' · '+names(p),t('Mesmo mês de saída nas posições comparadas','Same departure month across snapshots'),'bars',{x:[monthKey,next(d),t('Fila total','Total queue')],series:[sr(t('Atual','Current'),1,v),sr(t('Anterior','Previous'),2,prior),sr(t('Semana','Week'),4,week)]},t('Meses fixos na referência atual, incluindo previsões vencidas do respectivo mês. Não confundir com o painel mensal que separa vencidos.','Months fixed at current reference, including past-due dates within each month. The monthly schedule separates past-due cargo.'),cs)];
 for(const [id,title,arr] of [['radar-port',t('Mudança da fila por porto','Queue change by port'),pdelta],['radar-dest',t('Mudança da fila por destino','Queue change by destination'),ddelta]]){const top=arr.slice(0,7);specs.push(top.length?spec(id,title+' · '+names(p),t('Variação de volume, não novas vendas','Volume change, not new sales'),'hbars',{x:top.map(x=>x[0]),series:[sr(t('Variação','Change'),1,top.map(x=>x[3]))],signed:true},t('A mudança da fila pode refletir saídas, entradas, revisões ou ausência de registro. Não é embarque realizado.','Queue changes may reflect exits, additions, revisions or absent records. Not realized shipments.'),cs):empty(id,title,t('Sem posição comparável','No comparable snapshot')));}
 const sel=selected,rowsTable=all.map(x=>[names(x.p),x.a?.date,x.b?.date,x.w?.date,x.y?.date,get(x.a,'ytd_shipped'),get(x.a,'nominations'),get(x.a,'commitment'),...x.d1,...x.d7,x.dy[2]]);
 return {cutoff:d,dates,specs,comparisons:all,queue:{current:v,previous:prior,week,previousDate:b?.snapshotDate,weekDate:w?.snapshotDate,port:pdelta,destination:ddelta},kpis:[kpi(t('Comprometido','Committed'),get(sel?.a,'commitment'),showDate(sel?.a?.date)),kpi(t('Δ comprometido','Change in committed'),sel?.d1[2]??null,showDate(sel?.b?.date)+' → '+showDate(sel?.a?.date)),kpi(t('Fila Cargonave','Cargonave queue'),v[2],d),kpi(t('Δ fila vs posição anterior','Queue change vs previous'),diff(v[2],prior[2]),showDate(b?.snapshotDate)+' → '+d)],story:[story(t('Programa','Program'),method),story(t('Fila','Queue'),t('Cargonave compara estoques; não soma fotografias.','Cargonave compares stocks; snapshots are not added.')),story(t('Datas','Dates'),t('Sorgo: acumulado da série desde agosto. Data efetiva de cada comparação no CSV.','Sorghum cumulative series starts in August. Actual comparison dates are included in CSV.'))],detail:{headers:[t('Produto','Product'),t('Atual','Current'),t('Anterior','Previous'),t('Semana','Week'),t('Ano anterior','Prior year'),t('Embarcado','Shipped'),t('Nomeado','Nominated'),t('Comprometido','Committed'),t('Δ embarcado','Δ shipped'),t('Δ nomeado','Δ nominated'),t('Δ comprometido','Δ committed'),t('Δ embarcado 7d','Δ shipped 7d'),t('Δ nomeado 7d','Δ nominated 7d'),t('Δ comprometido 7d','Δ committed 7d'),t('Δ comprometido anual','Δ committed YoY')],rows:rowsTable}};
}
const transitionCache=new Map();
function transitions(p,cutoff){
 const key=p+'|'+cutoff;if(transitionCache.has(key))return transitionCache.get(key);
 const history=snapshots.filter(s=>s.snapshotDate<=cutoff),seen=new Set(),events=[],coverage=[];
 const groups=s=>{const m=new Map();for(const r of rows(p,s)){if(r.anonymous||!r.callId)continue;const k=r.callId+'|'+r.port;if(!m.has(k))m.set(k,[]);m.get(k).push(r);}return m;};
 const sailed=a=>a.length>0&&a.every(r=>r.status==='SAILED'&&r.statusObserved===true);
 let prev=null;
 for(const s of history){const m=groups(s);let linked=0,confirmed=0,activeCalls=0;
  for(const [k,a] of m){const before=prev?.m.get(k);if(a.some(active)){activeCalls++;if(before)linked++;}
   if(!seen.has(k)&&sailed(a)){seen.add(k);if(before&&before.some(active)&&!before.some(r=>r.status==='SAILED')&&days(prev.d,s.snapshotDate)<=4){const v=vol(a);events.push({id:k,port:a[0].port,date:s.snapshotDate,previous:prev.d,volume:v});confirmed+=v;}}
  }
  coverage.push({date:s.snapshotDate,confirmed,activeCalls,linked,gap:prev?days(prev.d,s.snapshotDate):null});prev={d:s.snapshotDate,m};
 }
 const result={events,coverage};transitionCache.set(key,result);return result;
}
function pace(p,asof,port=''){
 const s=latest(asof||cut)||snapshots[0],d=s.snapshotDate,all=op(p),a=last(all,d),tr=transitions(p,d),ns=[7,14,30],unitDay=t('mil t/dia','kt/day'),windows=ns.map(n=>{const b=a?near(all,add(a.date,-n)):null,s0=near(snapshots,add(d,-n),'snapshotDate'),validOp=a&&b&&year(a.date)===year(b.date)&&days(b.date,a.date)>0,observed=s0?tr.events.filter(e=>e.date>s0.snapshotDate&&e.date<=d&&(!port||e.port===port)):null;
  const total=observed?sum(observed.map(e=>e.volume)):null,elapsed=s0?days(s0.snapshotDate,d):null,opRate=validOp&&finite(a.ytd_shipped)&&finite(b.ytd_shipped)?rate(a.ytd_shipped,b.ytd_shipped,days(b.date,a.date))*1000:null,proxy=elapsed>0?total*1000/elapsed:null;
  return {n,operationalStart:b?.date,operationalEnd:a?.date,observedStart:s0?.snapshotDate,observedEnd:d,operationalRate:!port&&finite(opRate)?opRate:null,observedRate:proxy,observedVolume:total,observedDays:elapsed,observations:observed?.length??null};});
 const last7=windows[0],curr=stock(p,s,port),monthCurrent=vol(curr.filter(r=>BRZIntelligence.bucket(r,d)===1)),daysLeft=days(d,monthEnd(d))+1,required=daysLeft>0?monthCurrent*1000/daysLeft:null;
 const cutoff=last7.observedStart,ev=tr.events.filter(e=>cutoff&&e.date>cutoff&&(!port||e.port===port)),pp=new Map();for(const e of ev)pp.set(e.port,(pp.get(e.port)||0)+e.volume);const portTop=[...pp].sort((a,b)=>b[1]-a[1]).slice(0,8);
 const mt=t('Saída reportada observada: escala identificada, mesma chave porto/escala, de carga ativa para todas as parcelas SAILED observadas em duas posições consecutivas (intervalo ≤4 dias), primeira ocorrência. Volume da posição final. Exclui anônimos, ausências e transições ambíguas. Mede apenas o volume rastreado, não capacidade instalada nem total físico.','Observed reported departure: identified call, same call/port, active cargo to all observed SAILED parcels in consecutive snapshots (gap ≤4 days), first occurrence. Final volume. Excludes unnamed, missing and ambiguous transitions. Tracked volume only, not installed capacity or total physical throughput.');
 const method=t('Ritmo operacional: diferença do acumulado da mesma fonte dividida pelos dias corridos efetivos; revisões podem reduzir o acumulado. Para portos, somente saídas rastreadas Cargonave.','Operational pace: change in same-source cumulative shipments divided by actual calendar days; revisions can reduce cumulative totals. For ports, only tracked Cargonave departures.');
 const src='Cargonave · '+d+' · '+unit,source='Lineup / Cargonave · '+d+' · '+unitDay,labels=ns.map(n=>n+t(' dias',' days'));
 const specs=[spec('pace-rates',t('Ritmo de embarque','Shipment pace')+' · '+names(p),unitDay+' · '+t('Dias corridos, janelas efetivas','Calendar days, actual windows'),'bars',{x:labels,series:[sr(t('Consolidado','Consolidated'),2,windows.map(w=>w.operationalRate)),sr(t('Saídas rastreadas','Tracked departures'),1,windows.map(w=>w.observedRate))],fmt:1,unit:' '+unitDay},method+' '+mt,source),spec('pace-required',t('Ritmo necessário no mês','Required pace this month'),t('Fila prevista neste mês ÷ dias restantes, incluindo a posição','Current-month queue ÷ remaining days, including snapshot date'),'bars',{x:[t('Ritmo 7d','7d pace'),t('Ritmo 14d','14d pace'),t('Necessário','Required')],series:[sr(port?t('Rastreado / necessário','Tracked / required'):t('Consolidado / necessário','Consolidated / required'),1,[port?last7.observedRate:last7.operationalRate,port?windows[1].observedRate:windows[1].operationalRate,required])],fmt:1,unit:' '+unitDay},t('Comparação indicativa de ritmo com programação; não é previsão nem capacidade comprovada. O dia da fotografia é incluído porque o relatório pode ser intradiário.','Indicative pace versus schedule; not a forecast or verified capacity. Snapshot day included because report may be intraday.'),source),portTop.length?spec('pace-port',t('Saídas rastreadas por porto','Tracked departures by port'),t('Janela efetiva de sete dias · ','Actual seven-day window · ')+unit,'hbars',{x:portTop.map(x=>x[0]),series:[sr(t('Volume rastreado','Tracked volume'),1,portTop.map(x=>x[1]))]},mt,src):empty('pace-port',t('Saídas rastreadas por porto','Tracked departures by port'),t('Sem transições rastreadas na janela','No tracked transitions in window'))];
 const daily=tr.coverage.slice(-30);specs.push(spec('pace-history',t('Saídas reportadas por posição','Reported departures by snapshot'),t('Eventos novos rastreados, não soma do estoque embarcado','New tracked events, not a sum of sailed stock'),'bars',{x:daily.map(x=>base.dt(x.date)),dates:daily.map(x=>x.date),series:[sr(t('Saídas rastreadas','Tracked departures'),1,daily.map(x=>x.gap&&x.gap<=4?sum(tr.events.filter(e=>e.date===x.date&&(!port||e.port===port)).map(e=>e.volume)):null))]},mt,src));
 const daysCover=last7.observedStart?tr.coverage.filter(x=>x.date>last7.observedStart&&x.date<=d):[];
 const coverage=daysCover.length?daysCover.filter(x=>x.gap>4).length:null;
 return {cutoff:d,dates,specs,windows,required,events:tr.events.filter(e=>e.date>(windows[2].observedStart||d)&&(!port||e.port===port)),kpis:[kpi(t('Ritmo operacional 7d','Operational pace 7d'),last7.operationalRate,showDate(last7.operationalStart)+' → '+showDate(last7.operationalEnd),unitDay,1),kpi(t('Saídas rastreadas 7d','Tracked departures 7d'),last7.observedRate,showDate(last7.observedStart)+' → '+d,unitDay,1),kpi(t('Ritmo necessário','Required pace'),required,daysLeft+t(' dias até o fim do mês',' days to month end'),unitDay,1),kpi(t('Fila prevista no mês','Scheduled this month'),monthCurrent,d)],story:[story(t('Consolidado','Consolidated'),method),story(t('Rastreabilidade','Traceability'),mt),story(t('Cobertura','Coverage'),t('Intervalos >4 dias na janela 7d: ','Gaps >4 days in 7d window: ')+(coverage??'—')+'. '+t('Não extrapole a amostra para o total portuário.','Do not extrapolate the sample to total port throughput.'))],detail:{headers:[t('Janela nominal','Nominal window'),t('Início operacional','Operational start'),t('Fim operacional','Operational end'),t('Ritmo operacional mil t/dia','Operational pace kt/day'),t('Início Cargonave','Cargonave start'),t('Fim Cargonave','Cargonave end'),t('Saídas rastreadas Mi t','Tracked departures Mmt'),t('Ritmo rastreado mil t/dia','Tracked pace kt/day'),t('Escalas rastreadas','Tracked calls')],rows:windows.map(w=>[w.n,w.operationalStart,w.operationalEnd,w.operationalRate,w.observedStart,w.observedEnd,w.observedVolume,w.observedRate,w.observations])}};
}
function scenarios(p,asof){
 const s=latest(asof||cut)||snapshots[0],d=s.snapshotDate,all=op(p),a=last(all,d),f=forecast(all,d),src='Lineup · '+showDate(a?.date)+' · '+unit,mt=t('Cenários empíricos, não probabilidades. Analogias de meses encerrados no histórico (última posição até 2 dias antes do fim), referência no mesmo dia do mês ±2 dias. Ajuste da taxa restante por erro histórico; validação walk-forward com 12 meses mínimos de treino e seis testes. A mediana ajustada só é adotada se reduzir o MAE em relação à extrapolação simples.','Empirical scenarios, not probabilities. Historical closed-month analogues (last report within 2 days of month-end), matching day ±2 days. Remaining daily rate adjusted by historical errors; walk-forward with at least 12 training months and six tests. Adjusted median used only if MAE improves on linear extrapolation.');
 const why=t('Amostra insuficiente ou mês encerrado: não publicar projeção estatística.','Insufficient sample or closed month: no statistical projection.');
 const fSpec=f.available?spec('forecast-month',t('Cenários de fechamento mensal','Monthly closing scenarios')+' · '+names(p),t('Embarcado no mês + estimativa restante','Month-to-date shipments + estimated remainder'),'bars',{x:[t('Conservador','Conservative'),t('Base','Base'),t('Otimista','Optimistic')],series:[sr(t('Reportado','Reported'),2,[f.shipped,f.shipped,f.shipped]),sr(t('Estimado restante','Estimated remaining'),1,[f.low-f.shipped,f.base-f.shipped,f.high-f.shipped])],stacked:true,showTotals:true},mt,src):empty('forecast-month',t('Cenários de fechamento mensal','Monthly closing scenarios'),why);
 const bt=f.backtest||[],specs=[fSpec];
 if(bt.length)specs.push(spec('forecast-backtest',t('Teste histórico sem antecipação','Historical no-lookahead test'),t('Estimativas versus última posição do mês','Estimates vs last monthly observation'),'line',{x:bt.map(x=>x.start.slice(0,7)),dates:bt.map(x=>x.start),series:[sr(t('Realizado na fonte','Reported outcome'),2,bt.map(x=>x.actual)),sr(t('Linear','Linear'),4,bt.map(x=>x.base)),sr(t('Ajustado','Adjusted'),1,bt.map(x=>x.adjust))]},mt,src));
 const yearClose=f.available&&a.date.slice(5,7)==='12'&&data.flow.programs[p]?.scope!=='reported'&&p!=='Sorgo'&&finite(a.ytd_shipped)?a.ytd_shipped-a.month_shipped+f.base:null;
 return {cutoff:d,dates,forecast:f,yearClose,specs,kpis:[kpi(t('Embarcado no mês','Month-to-date shipped'),get(a,'month_shipped'),showDate(a?.date)),kpi(t('Cenário-base mensal','Monthly base scenario'),f.available?f.base:null,f.available?t('Método: ','Method: ')+f.method:why),kpi(t('Fechamento anual indicativo','Indicative annual close'),yearClose,yearClose==null?t('Somente dezembro, série anual completa','December only, full calendar-year series'):t('Acumulado + restante estimado','Cumulative + estimated remainder')),kpi(t('Amostra / testes','Sample / tests'),f.sample??null,(f.tests??0)+t(' testes walk-forward',' walk-forward tests'),t(' meses',' months'),0)],story:[story(t('Método','Method'),mt),story(t('Erro histórico','Historical error'),f.available?t('MAE linear ','Linear MAE ')+fmt(f.baseMAE,3)+' · '+t('ajustado ','adjusted ')+fmt(f.adjMAE,3)+' '+unit:why),story(t('Limite','Limit'),t('Estimativa da fonte operacional, não MDIC. Não soma nomeações e não garante execução do lineup. A cobertura do sorgo é parcial.','Operational-source estimate, not MDIC. Does not add nominations or guarantee lineup execution. Sorghum coverage is partial.'))],detail:{headers:[t('Corte','Cutoff'),t('Fechamento observado','Observed close'),t('Realizado','Reported'),t('Linear','Linear'),t('Ajustado','Adjusted'),t('Amostra treino','Training sample'),t('Último treino','Last training date')],rows:bt.map(x=>[x.start,x.close,x.actual,x.base,x.adjust,x.train,x.latestTraining])}};
}
return {radar,pace,scenarios,products,keys};
}
return {create,forecast,near,quantile,monthEnd,days};
});
