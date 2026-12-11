
/* v44: integrated export-program desk. All sources remain embedded and offline. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id),root=$('brz-desk-root'),E=BRZDeskSVG.esc;
 if(!root)return;
 const initial=(window.__SAVED__?.ui?.desk)||{},state={tab:initial.tab||'overview',programProduct:initial.programProduct||'Soja',pipelineProduct:initial.pipelineProduct||'Soja',officialProduct:initial.officialProduct||'Soja',asof:initial.asof||'',port:initial.port||'',period:initial.period||'ytd',sort:initial.sort||'ytd',sortDir:initial.sortDir??-1};
 Object.assign(state,{executionProduct:initial.executionProduct||'Soja',executionDate:initial.executionDate||'',startDate:initial.startDate||'',execPort:initial.execPort||'',flowProduct:initial.flowProduct||'Soja',uf:initial.uf||'',urf:initial.urf||'',country:initial.country||'',ncm:initial.ncm||'',scope:initial.scope||'original'});
 Object.assign(state,{commitProduct:initial.commitProduct||'Soja',commitAsOf:initial.commitAsOf||'',commitBenchmark:initial.commitBenchmark||'ly',commitHeat:initial.commitHeat||'share',programTargets:initial.programTargets||{}});
 Object.assign(state,{scheduleProduct:initial.scheduleProduct||'Milho',scheduleDate:initial.scheduleDate||'',schedulePort:initial.schedulePort||'',arcProduct:initial.arcProduct||'Milho',arcSource:initial.arcSource||'legacy',arcYear:initial.arcYear||'2026'});
 Object.assign(state,{dailyProduct:initial.dailyProduct||'Milho',dailyDate:initial.dailyDate||'',paceProduct:initial.paceProduct||'Milho',paceDate:initial.paceDate||'',pacePort:initial.pacePort||'',scenarioProduct:initial.scenarioProduct||'Milho',scenarioDate:initial.scenarioDate||''});
 const allowedTabs=['daily','pace','scenario','overview','commitment','arcs','schedule','execution','official','pipeline','program','corridors','radar'];if(!allowedTabs.includes(state.tab))state.tab='overview';
 let pendingNav=null,cache=initial.cache||{},currentSpecs={},model=null,intel=null,daily=null,result=null,viewKey='',ready=false;
 const lang=()=>window.BRZI18N?.current()||document.documentElement.lang||'pt-BR',en=()=>lang()==='en',t=(pt,eng)=>en()?eng:pt;
 const colors=()=>BRZDeskModel.palette;
 const product=()=>state.tab==='daily'?state.dailyProduct:state.tab==='pace'?state.paceProduct:state.tab==='scenario'?state.scenarioProduct:state.tab==='schedule'?state.scheduleProduct:state.tab==='arcs'?state.arcProduct:state.tab==='overview'?'Todos':state.tab==='commitment'?state.commitProduct:state.tab==='pipeline'?state.pipelineProduct:state.tab==='execution'?state.executionProduct:state.tab==='corridors'?state.flowProduct:state.tab==='official'?state.officialProduct:state.programProduct;
 const data=()=>({db:DB,corn:CORN_PROGRAM,mdic:MDIC,cargo:window.CG_LINEUP_PAYLOAD,flow:window.BRZ_PHYSICAL_PAYLOAD});
 const productLabel=p=>state.tab==='commitment'?model.programName(p):['official','corridors','radar'].includes(state.tab)?model.officialName(p):model.productName(p);
 const spec=id=>currentSpecs[id]||null;
 function stash(){
  root.querySelectorAll('.desk-card').forEach(card=>{
   const clone=card.cloneNode(true);clone.querySelectorAll('.mini.dyn').forEach(b=>b.remove());
   const ch=clone.querySelector('.chart');if(ch?.classList.contains('dynon')){ch.classList.remove('dynon');ch.innerHTML=BRZDeskSVG.render(spec(card.dataset.card),{lang:lang(),hidden:card._dxHidden||[],type:card._dxType});}
   cache[card.dataset.deskKey]={html:clone.innerHTML,style:card.getAttribute('style')||'',ts:Date.now(),type:card._dxType||null,hidden:card._dxHidden||[]};
  });
  const keys=Object.keys(cache).sort((a,b)=>(cache[b].ts||0)-(cache[a].ts||0));keys.slice(128).forEach(k=>delete cache[k]);
 }
 const cardStyle=BRZDeskModel.palette.map((c,i)=>'--c'+(i+1)+':'+c).join(';');
 const options=(values,value,labels)=>values.map(p=>'<option value="'+E(p)+'"'+(p===value?' selected':'')+'>'+E(labels?labels(p):p)+'</option>').join('');
 function skeleton(){
  const tabs=[['overview',t('Visão geral','Overview')],['daily',t('Radar diário','Daily radar')],['pace',t('Velocidade de embarque','Shipment speed')],['scenario',t('Cenários de fechamento','Closing scenarios')],['commitment',t('Programas por produto','Programs by product')],['arcs',t('Arcos e portos','Corridors and ports')],['schedule',t('Lineup por mês','Monthly lineup')],['execution',t('Execução das nomeações','Nomination execution')],['official',t('Exportações oficiais','Official exports')],['pipeline',t('Fila e espera nos portos','Port queue and waiting')],['program',t('Ritmo de embarque','Shipment pace')],['corridors',t('Rotas e destinos','Routes and destinations')],['radar',t('Fontes e metodologia','Sources and methodology')]];
  const cargo=data().cargo,mdicMonth=Math.max(...Object.values(MDIC).map(p=>p.cutoffMonth||0));
  return '<div class="desk-head"><div><div class="desk-eyebrow">AGRINVEST COMMODITIES / BRZ</div><h1>'+t('Inteligência de exportações','Export intelligence')+'</h1><p>'+t('Quanto embarcou, quanto falta, por onde escoa e quando está previsto.','How much shipped, what remains, where it moves and when it is scheduled.')+'</p></div><button class="desk-back" data-go="scr-menu">← '+t('Inicial','Home')+'</button></div>'+
  '<div class="desk-cuts"><span>'+t('Programa operacional: ','Operational program: ')+E(model.dt(data().corn.snapshotDate))+'/2026</span><span>Cargonave: '+E(model.dt(cargo.snapshotDate))+'/2026</span><span>SECEX/MDIC: '+t('até ','through ')+mdicMonth.toString().padStart(2,'0')+'/2026 · '+t('Frango: 10/2026 (novembro incompleto)','Chicken: 10/2026 (November incomplete)')+'</span></div>'+
  '<div class="desk-tabs" role="tablist" aria-label="'+t('Seções analíticas','Analytical sections')+'">'+tabs.map(([key,name])=>'<button type="button" role="tab" data-desk-tab="'+key+'" aria-selected="'+(key===state.tab)+'" class="'+(key===state.tab?'on':'')+'">'+E(name)+'</button>').join('')+'</div><div id="desk-filters" class="desk-filters"></div><div id="desk-content"></div>';
 }
 function filters(){
  if(['daily','pace','scenario'].includes(state.tab))return dailyFilters();
  if(state.tab==='overview')return '<span class="desk-filter-note">'+t('Posição mais recente de cada fonte. As datas e os recortes aparecem nos indicadores.','Latest observation from each source. Dates and scopes appear on the indicators.')+'</span>';
  if(state.tab==='schedule'||state.tab==='arcs')return intelFilters();
  if(state.tab==='radar')return '<div class="desk-filter-note">'+t('Treze produtos, meses fechados e bases equivalentes. Clique nos cabeçalhos para ordenar e no produto para abrir os fluxos.','Thirteen products, closed months and comparable bases. Click headers to sort and a product to open its flows.')+'</div>';
  let out='<label>'+t('Produto','Product')+'<select data-desk-filter="product">';
  const p=state.tab==='commitment'?Object.keys(model.programCatalog):state.tab==='program'?['Soja','Milho']:['pipeline','execution'].includes(state.tab)?Object.keys(BRZDeskModel.codes):Object.keys(MDIC);
  out+=options(p,product(),productLabel)+'</select></label>';
  if(state.tab==='commitment'){
   out+='<label>'+t('Posição de referência','Reference date')+'<select data-desk-filter="commitAsOf">'+options(result.dates.filter(d=>d<=data().flow.snapshotDate).slice().reverse(),result.limit,dtLabel)+'</select></label><label>'+t('Referência anual','Annual reference')+'<select data-desk-filter="commitBenchmark">'+options(['ly','custom'],state.commitBenchmark,v=>v==='ly'?t('Realizado no ano anterior','Prior full-year realized'):t('Meta informada','Entered target'))+'</select></label>';
   if(state.commitBenchmark==='custom')out+='<label>'+t('Meta em Mi t','Target in Mmt')+'<input type="number" min="0" step="0.001" data-desk-target value="'+E(state.programTargets[product()+':'+result.year]??'')+'" placeholder="'+t('Não informada','Not entered')+'"></label>';
   out+='<label>'+t('Mapa de destinos','Destination map')+'<select data-desk-filter="commitHeat">'+options(['share','volume'],state.commitHeat,v=>v==='share'?t('Participação (%)','Share (%)'):t('Volume (Mi t)','Volume (Mmt)'))+'</select></label><span class="desk-filter-note">'+t('Ano civil da fonte. Sorgo usa o acumulado informado desde agosto. Nomeações visíveis não equivalem ao outstanding do USDA.','Source calendar year. Sorghum uses reported cumulative volume since August. Visible nominations are not USDA outstanding sales.')+'</span>';
  }
  if(state.tab==='program')out+='<label>'+t('Posição de referência','Reference date')+'<select data-desk-filter="asof">'+options(result.dates.slice().reverse(),result.cutoff,d=>model.dt(d)+'/'+d.slice(0,4))+'</select></label><span class="desk-filter-note">'+t('Comparação anual com a última observação disponível até o mesmo dia do calendário. As datas efetivas aparecem nos KPIs e nos dados.','Annual comparisons use the latest available observation on or before the same calendar date. Effective dates appear in KPIs and data.')+'</span>';
  if(state.tab==='pipeline')out+='<label>'+t('Porto','Port')+'<select data-desk-filter="port"><option value="">'+t('Todos os portos','All ports')+'</option>'+options([...new Set(data().cargo.rows.map(r=>r.port))].sort(),state.port)+'</select></label><span class="desk-filter-note">'+t('Fotografia atual. aguardando + em carregamento. Navios IMP, descargas, SAILED e cargas não agrícolas não compõem o pipeline exportador desta tela.','Latest snapshot. aguardando + em carregamento. IMP vessels, discharge, SAILED and non-agricultural cargoes are outside this screen’s export pipeline.')+'</span>';
  if(['official','corridors'].includes(state.tab))out+='<label>'+t('Período fechado','Closed period')+'<select data-desk-filter="period">'+options(['ytd','three','month'],state.period,p=>({ytd:t('Acumulado no ano','Year to date'),three:t('Últimos 3 meses','Trailing 3 months'),month:t('Último mês','Latest month')})[p])+'</select></label><span class="desk-filter-note">'+t('Mesmos meses do ano anterior. URF é unidade aduaneira, sem equivalência automática com porto ou terminal físico.','Same months of the prior year. URF is a customs unit, with no automatic equivalence to a physical port or terminal.')+'</span>';
  if(state.tab==='execution'){
   out+='<label>'+t('Posição final','Closing snapshot')+'<select data-desk-filter="executionDate">'+options(result.dates.slice().reverse(),result.cutoff,d=>dtLabel(d))+'</select></label><label>'+t('Posição inicial','Opening snapshot')+'<select data-desk-filter="startDate">'+options(result.dates.filter(d=>d<=result.cutoff).reverse(),result.start,d=>dtLabel(d))+'</select></label><label>'+t('Porto','Port')+'<select data-desk-filter="execPort"><option value="">'+t('Todos','All')+'</option>'+options([...new Set(data().flow.snapshots.flatMap(s=>s.rows.map(r=>r.port)))].sort(),state.execPort)+'</select></label><span class="desk-filter-note">'+data().flow.snapshots.length+' '+t('fotografias. Navio sem identificação permanece sem vínculo. Ausência não comprova embarque ou cancelamento.','snapshots. TBN remains unlinked. Absence does not prove shipment or cancellation.')+'</span>';
  }
  if(state.tab==='corridors'){
   for(const [key,label] of [['uf','UF'],['urf','URF'],['country',t('Destino','Destination')],['ncm','NCM']])out+='<label>'+label+'<select data-desk-filter="'+key+'"><option value="">'+t('Todos','All')+'</option>'+options(result.options[key].slice().sort(),state[key])+'</select></label>';
   if(product()==='Farelo')out+='<label>'+t('Cobertura','Scope')+'<select data-desk-filter="scope">'+options(['original','meal'],state.scope,s=>s==='meal'?'Farelo 230400':t('Recorte original','Original scope'))+'</select></label>';
   out+='<button type="button" class="desk-control-btn" data-desk-clear>'+t('Limpar recorte','Clear slice')+'</button>';
  }
  if(result?.detail)out+='<button type="button" class="desk-control-btn" data-desk-export>'+t(state.tab==='execution'?'CSV da base inicial':'CSV do recorte',state.tab==='execution'?'Opening-stock CSV':'Slice CSV')+'</button>';
  return out;
 }
 const dtLabel=d=>model.dt(d)+'/'+d.slice(0,4);

 function dailyFilters(){
  const select=(key,label,values,value,labels)=>'<label>'+E(label)+'<select data-desk-filter="'+key+'">'+options(values,value,labels)+'</select></label>';
  const prefix=state.tab==='daily'?'daily':state.tab==='pace'?'pace':'scenario',ps=prefix==='pace'?daily.keys:daily.products;
  return select(prefix+'Product',t('Produto','Product'),ps,state[prefix+'Product'],intel.names)+select(prefix+'Date',t('Posição','Snapshot'),['',...result.dates.slice().reverse()],state[prefix+'Date'],v=>v?dtLabel(v):t('Última disponível','Latest available'))+(prefix==='pace'?select('pacePort',t('Porto','Port'),['',...intel.ports],state.pacePort,v=>v||t('Todos os portos','All ports')):'')+'<button class="desk-control-btn" data-desk-export>CSV · '+t('recorte','slice')+'</button>';
 }
 function dailyCoverage(){
  const heading=state.tab==='daily'?t('Comparações por produto · Mi t','Changes by product · Mmt'):state.tab==='pace'?t('Janelas e datas efetivas','Actual windows and dates'):t('Teste histórico · Mi t','Historical test · Mmt');
  const note=state.tab==='daily'?t('— = indisponível. Variações não equivalem a novas vendas.','— = unavailable. Changes are not new sales.'):state.tab==='pace'?t('Saídas rastreadas não medem o total embarcado por porto.','Tracked departures do not measure total shipments per port.'):t('Amostras e erros do teste, sem dados futuros no treino.','Samples and test errors, no future data in training.');
  return '<section class="desk-scope v54-summary"><h2>'+heading+'</h2>'+intelTable(result.detail.headers,result.detail.rows)+'<small>'+note+'</small></section>';
 }
 function intelFilters(){
  const select=(key,label,values,value,labels)=>'<label>'+E(label)+'<select data-desk-filter="'+key+'">'+options(values,value,labels)+'</select></label>';
  if(state.tab==='schedule')return select('scheduleProduct',t('Produto','Product'),['Todos',...Object.keys(intel.catalog).filter(p=>intel.known(p))],state.scheduleProduct,intel.names)+select('scheduleDate',t('Posição','Snapshot'),result.dates.slice().reverse(),result.cutoff,dtLabel)+select('schedulePort',t('Porto','Port'),['',...intel.ports],state.schedulePort,v=>v||t('Todos os portos','All ports'))+'<button class="desk-control-btn" data-desk-export>CSV · '+t('cargas do recorte','selected cargo')+'</button>';
  return select('arcSource',t('Fonte','Source'),['legacy','cargo'],state.arcSource,v=>v==='legacy'?t('Lineup consolidado por porto','Consolidated port lineup'):'Cargonave')+select('arcProduct',t('Produto','Product'),state.arcSource==='legacy'?['Soja','Milho']:Object.keys(intel.catalog).filter(p=>intel.known(p)),state.arcProduct,intel.names)+select('arcYear',t('Ano','Year'),[...(state.arcSource==='legacy'?intel.years:[data().flow.snapshotDate.slice(0,4)]),'Todos'],state.arcYear,v=>v==='Todos'?t('Todos','All'):v)+'<button class="desk-control-btn" data-desk-export>CSV · '+t('recorte','slice')+'</button>';
 }
 function intelTable(headers,rows){return '<div class="desk-radar v54-table"><table><thead><tr>'+headers.map(v=>'<th>'+E(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+E(typeof v==='number'?model.fmt(v,3):v??'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
 function intelCoverage(){
  if(state.tab==='overview'){
   const p=result.portfolio.filter(x=>['Soja','Milho','Farelo','Óleo','Sorgo'].includes(x.product));
   return '<section class="desk-scope v54-summary"><h2>'+t('Programa consolidado por produto','Consolidated export programs')+'</h2><div class="desk-radar v54-table"><table><thead><tr>'+[t('Produto','Product'),t('Embarcado','Shipped'),t('Nomeado','Nominated'),t('Comprometido','Committed'),t('Fila Cargonave','Cargonave queue'),t('Posição','Date')].map(x=>'<th>'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+p.map(x=>'<tr><td><button data-v54-product="'+E(x.product)+'">'+E(x.name)+'</button></td>'+[x.e,x.n,x.k,x.visible].map(v=>'<td>'+E(fmtValue(v))+'</td>').join('')+'<td>'+E(x.date)+'</td></tr>').join('')+'</tbody></table></div><small>'+t('Mi t. Sorgo: acumulado da série desde agosto. Fila Cargonave e nomeado consolidado não são somados.','Mmt. Sorghum: reported since August. Cargonave queue and consolidated nominations are not added.')+'</small><div class="v54-actions"><button data-v54-nav="daily">'+t('Ver radar diário','View daily radar')+'</button><button data-v54-nav="pace">'+t('Ver velocidade','View shipment speed')+'</button><button data-v54-nav="scenario">'+t('Ver cenários','View scenarios')+'</button><button data-v54-nav="schedule">'+t('Ver programação por mês','View monthly schedule')+'</button><button data-v54-nav="arcs">'+t('Ver Arcos Norte e Sul','View North/South corridors')+'</button><button data-go="scr-cg">'+t('Consultar navios e cargas','Browse vessels and cargo')+'</button></div></section>';
  }
  if(state.tab==='schedule')return '<section class="desk-scope v54-summary"><h2>'+t('Programação por porto · Mi t','Schedule by port · Mmt')+'</h2>'+intelTable([t('Porto','Port'),...result.months,t('Total','Total')],result.matrix.map(r=>[...r,r.slice(1).reduce((a,b)=>a+b,0)]))+'</section>';
  if(state.tab==='arcs')return '<section class="desk-scope v54-summary"><h2>'+t('Primeira virada sustentada de soja para milho','First sustained soybean-to-corn transition')+'</h2>'+intelTable([t('Ano','Year'),t('Arco Norte','Northern Arc'),t('Sul/Sudeste','South/Southeast')],result.crosses)+'</section>';
  return '';
 }

 function coverage(){
  if(['daily','pace','scenario'].includes(state.tab))return dailyCoverage();
  if(['overview','schedule','arcs'].includes(state.tab))return intelCoverage();
  if(state.tab==='commitment'){
   const r=model.portfolio(state.commitAsOf),head=[t('Produto','Product'),t('Base do programa','Program basis'),t('Embarcado','Shipped'),t('Nomeado no corte','Nominated at cutoff'),t('Comprometido','Committed'),t('Data programa','Program date'),t('Fila atual','Current queue'),t('Data fila','Queue date')];
   return '<div class="desk-scope"><b>'+E(result.note)+'</b><details><summary>'+t('Ver cobertura e programa de todos os produtos','View every product’s program and coverage')+'</summary><div class="desk-radar"><table><thead><tr>'+head.map(v=>'<th>'+E(v)+'</th>').join('')+'</tr></thead><tbody>'+r.map(x=>'<tr><td><button data-desk-commit-product="'+E(x.product)+'">'+E(x.name)+'</button></td><td>'+E(x.source)+'</td><td>'+fmtValue(x.e)+'</td><td>'+fmtValue(x.n)+'</td><td>'+fmtValue(x.k)+'</td><td>'+E(x.date)+'</td><td>'+fmtValue(x.visible)+'</td><td>'+E(x.queueDate)+'</td></tr>').join('')+'</tbody></table></div><p>'+t('Volumes em Mi t. — indica componente não disponível, não zero.','Volumes in Mmt. — means an unavailable component, not zero.')+'</p></details></div>';
  }
  if(state.tab==='corridors')return '<div class="desk-scope"><b>'+E(result.note)+'</b><details><summary>'+t('Ver NCMs presentes na fonte','View NCMs in the source')+'</summary>'+Object.entries(result.definitions).map(([k,v])=>'<p><b>'+E(k)+'</b> — '+E(v)+'</p>').join('')+'</details></div>';
  if(state.tab==='official')return '<div class="desk-scope">'+t('Este painel preserva os agrupamentos históricos. Para rotas integrais e concentração antes de Outros, abra Corredores completos.','This panel preserves historical groupings. Open Complete corridors for full routes and concentration before Others grouping.')+' <button data-desk-complete>'+t('Abrir recorte completo','Open complete scope')+'</button></div>';
  return '';
 }
 const fmtValue=v=>v==null?'—':model.fmt(v,3);
 function summary(){return '<div class="desk-kpis">'+result.kpis.map(k=>'<div class="desk-kpi"><div class="desk-kpi-label">'+E(k.label)+'</div><div class="desk-kpi-value"><b>'+E(k.v)+'</b><i>'+E(k.u)+'</i></div><small>'+E(k.sub)+'</small></div>').join('')+'</div><div class="desk-reading">'+result.story.map(s=>'<article><b>'+E(s.label)+'</b>'+E(s.text)+'</article>').join('')+'</div>';}
 function legend(sp){
  let list=sp.series||[];if(sp.kind==='wfall')list=[{n:t('Total','Total'),c:'var(--c2)'},{n:t('Alta','Increase'),c:'var(--c1)'},{n:t('Redução','Decrease'),c:'var(--c3)'}];
  if(sp.kind==='sankey'||sp.kind==='scatter'||sp.kind==='heat')list=[{n:t('Escala de volume','Volume scale'),c:'var(--c1)'},{n:t('Contraste','Contrast'),c:'var(--c2)'}];
  return list.map((s,i)=>{const vr=(s.c||'').match(/--c\d/);const n=vr?+vr[0].slice(3):1;return '<span data-dx-series="'+i+'"><input type="color" class="lgc" data-var="--c'+n+'" value="'+colors()[n-1]+'" title="'+t('Cor da série','Series color')+'"><b class="etext">'+E(s.n)+'</b></span>';}).join('')+(sp.band?'<span><input type="color" class="lgc" data-var="--c4" value="'+colors()[3]+'"><b>'+E(sp.band.n)+'</b></span>':'');
 }
 function cardHTML(sp){return '<div class="p-card-h"><div class="v54-card-heading"><div class="p-card-t etext">'+E(sp.title)+'</div><div class="p-card-s etext">'+E(sp.subtitle)+'</div></div><div class="cardtools"><div class="lg">'+legend(sp)+'</div><div class="pal">'+
  '<button class="mini dx-data" title="'+t('Dados e método','Data and methodology')+'" data-dx-action="data">▤</button><button class="mini" style="font-size:8px" title="CSV" data-dx-action="csv">CSV</button><button class="mini" title="'+t('Tela cheia','Fullscreen')+'" data-dx-action="full">⛶</button><button class="mini" title="'+t('Linha ou barra','Line or bar')+'" data-dx-action="type">↔</button><button class="mini png" title="PNG">⤓</button><button class="mini rst" title="'+t('Restaurar card','Restore card')+'">↺</button></div></div></div>'+
  '<div class="desk-palette-bank">'+t('Paleta','Palette')+' '+colors().map((c,i)=>'<input type="color" class="lgc" data-var="--c'+(i+1)+'" value="'+c+'" title="'+t('Cor ','Color ')+(i+1)+'">').join('')+'</div><div class="chart">'+BRZDeskSVG.render(sp,{lang:lang()})+'</div><div class="foot"><span class="etext">'+E(sp.source)+'</span><button class="dx-method" data-dx-action="data">'+t('Método','Method')+'</button></div>';}
 function renderCards(){
  const grid=$('desk-grid');result.specs.forEach(sp=>{
   const card=document.createElement('div'),key='layout54.1|'+viewKey+'|'+sp.id,saved=cache[key],base=cardHTML(sp);card.className='p-card desk-card v54-card';card.dataset.card=sp.id;card.dataset.deskKey=key;card.dataset.orig=base;card.dataset.style=cardStyle;card.setAttribute('style',saved?.style||cardStyle);card.innerHTML=saved?.html||base;card._dxType=saved?.type||null;card._dxHidden=saved?.hidden||[];card._dxZoom=null;
   grid.appendChild(card);wirePal(card);window.injectDynBtn(card);syncLegend(card);if(!saved)window.typoApplyCard?.(card);
   card.querySelectorAll('.pal button[title]').forEach(b=>b.setAttribute('aria-label',b.title));
   const bt=card.querySelector('[data-dx-action="type"]');if(bt&&!['line','bandline','bars','mixed'].includes(sp.kind))bt.style.display='none';
  });
 }
 function syncLegend(card){card.querySelectorAll('[data-dx-series]').forEach(el=>el.classList.toggle('off',(card._dxHidden||[]).includes(+el.dataset.dxSeries)));}
 function methods(){return '<section class="desk-methods"><h2>'+t('Regras para interpretar a plataforma','How to read the platform')+'</h2><div class="desk-methods-grid">'+[
  [t('Estoque não é fluxo','Stock is not flow'),t('As fotografias Cargonave não são somadas. O pipeline exportador usa aguardando + em carregamento, excluindo navios marcados IMP. O histórico amplo da Cargonave também possui descargas e mantém sua definição original.','Cargonave snapshots are not summed. The export pipeline uses aguardando + em carregamento, excluding vessels marked IMP. The broader Cargonave history also contains discharge and retains its original definition.')],
  [t('Commitment não é venda nova','Commitment is not new sales'),t('Commitment = embarcado no ano + nomeações ativas. Mudanças incluem embarques, revisões e retirada de cargas. Redução do estoque nomeado não comprova cancelamento.','Commitment = shipped YTD + active nominations. Changes include shipments, revisions and cargo removals. A decline in nominated stock does not prove cancellation.')],
  [t('Bases e cortes separados','Separate sources and cutoffs'),t('Operacional e SECEX têm conceitos e datas distintos. Não são somados nem tratados como erro quando divergem. Meses após o corte oficial são ausentes, não zero.','Operational and SECEX data use different definitions and cutoffs. They are neither summed nor automatically treated as errors when different. Months after the official cutoff are missing, not zero.')],
  [t('Fluxos e cobertura','Flows and scope'),t('Fluxos oficiais preserva os agrupamentos anteriores. Corredores completos usa os registros conjuntos de UF, URF e país, com todos os países da extração. URF não é terminal físico. Os NCMs e filtros definem o universo analisado.','Official flows preserves prior groupings. Complete corridors uses joint state, URF and country records, including every country in the extract. URF is not a physical terminal. NCMs and filters define the analysis universe.')],
  [t('Datas operacionais são estimativas','Operational dates can be estimates'),t('ETB futuro é programação. ARR/ETA pode ser chegada ou estimativa. A idade da fila é decorrida até a fotografia, não o tempo realizado final. Navio sem identificação permanece separado para contagem de escalas.','Future ETB is a schedule. ARR/ETA can be actual arrival or estimate. Queue age is elapsed to the snapshot, not final realized waiting time. TBN records remain separate when counting calls.')],
  [t('Concentração e cenários','Concentration and scenarios'),t('Em Fluxos oficiais, o HHI conserva agrupamentos anteriores, incluindo Outros. Em Corredores completos, é calculado por país e URF antes de agrupar o residual visual. Cenários sazonais são mecânicos, sem probabilidade, e não são previsão.','Official flows HHI retains earlier groupings, including Others. Complete corridors computes HHI by country and URF before visual residual grouping. Seasonal scenarios are mechanical, without probability, and are not forecasts.')]
 ].map(([a,b])=>'<article><b>'+E(a)+'</b><p>'+E(b)+'</p></article>').join('')+'</div><details><summary>'+t('Cobertura do histórico detalhado','Detailed-history coverage')+'</summary><p>'+(data().flow.snapshots.length+' '+t('posições preservam parcelas de carga. Escalas nomeadas usam vínculo conservador por navio, porto e datas próximas; ambiguidades e TBN ficam separados. O embarque reportado exige status reportado. Ausência, previsão vencida e mudança de data não comprovam cancelamento, atraso contratual ou demurrage. Há reinícios de cobertura de SAILED nos relatórios.','snapshots preserve cargo parcels. Named calls use conservative links by vessel, port and nearby dates; ambiguity and TBN stay separate. SAILED requires reported status. Absence, past scheduled dates and date changes do not establish cancellation, contractual delay or demurrage. Reports periodically reset SAILED coverage.'))+'</p></details></section>';}
 function radar(){
  const rows=model.radar(),key=state.sort,dir=state.sortDir;
  const cuts=[...new Set(rows.map(r=>r.year+'-'+r.month))],cut=rows[0],date=cut?new Date(Date.UTC(cut.year,cut.month-1,1)):null,month=date?new Intl.DateTimeFormat(en()?'en-US':'pt-BR',{month:'long',timeZone:'UTC'}).format(date):'',shortMonth=date?new Intl.DateTimeFormat(en()?'en-US':'pt-BR',{month:'short',timeZone:'UTC'}).format(date).replace(/\.$/,''):'',cutNote=cuts.length===1?t('SECEX/MDIC até '+month+'/'+cut.year+'. YTD = jan–'+shortMonth+'. Mês = '+month+'.','SECEX/MDIC through '+month+' '+cut.year+'. YTD = Jan–'+shortMonth+'. Month = '+month+'.'):t('Cada produto usa seu último mês disponível.','Each product uses its latest available month.');rows.sort((a,b)=>typeof a[key]==='string'?dir*a[key].localeCompare(b[key]):a[key]==null?1:b[key]==null?-1:dir*(a[key]-b[key]));
  const headers=[['name',t('Produto','Product')],['ytd',t('YTD · Mi t','YTD · Mmt')],['yoy',t('YTD a/a','YTD YoY')],['delta',t('Δ YTD · Mi t','Δ YTD · Mmt')],['monthVol',t('Mês · Mi t','Month · Mmt')],['monthYoy',t('Mês a/a','Month YoY')],['china',t('China %','China %')],['coverage',t('Rotas detalhadas %','Detailed routes %')]];
  const signed=(v,n)=>v==null?'—':(v>0?'+':'')+model.fmt(v,n),pct=(v,n)=>v==null?'—':signed(v,n)+'%';
  return '<div class="desk-radar"><table><thead><tr>'+headers.map(([k,v])=>'<th data-desk-sort="'+k+'" aria-sort="'+(key===k?(dir>0?'ascending':'descending'):'none')+'">'+E(v)+(key===k?(dir>0?' ↑':' ↓'):'')+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr><td><button data-desk-radar="'+E(r.product)+'">'+E(model.officialName(r.product))+'</button></td><td>'+model.fmt(r.ytd,3)+'</td><td class="'+(r.yoy>=0?'desk-pos':'desk-neg')+'">'+pct(r.yoy,1)+'</td><td>'+signed(r.delta,3)+'</td><td>'+model.fmt(r.monthVol,3)+'</td><td class="'+(r.monthYoy>=0?'desk-pos':'desk-neg')+'">'+pct(r.monthYoy,1)+'</td><td>'+model.fmt(r.china,1)+'</td><td>'+model.fmt(r.coverage,1)+'</td></tr>').join('')+'</tbody></table></div><p class="desk-filter-note" style="margin-top:10px">'+E(cutNote)+' '+t('Sem consolidação entre commodities de perfis distintos. China não individualizada aparece como —.','Commodities with distinct profiles are not consolidated. China not separately identified appears as —.')+'</p>'+methods();
 }
 function render(stashFirst=true){
  if(!ready)return;if(stashFirst)stash();window.dynAllOff?.();model=BRZProgramsModel.create(data(),lang());intel=BRZIntelligence.create(data(),model,lang());daily=BRZDaily.create(data(),model,intel,lang());
  if(state.tab==='daily')result=daily.radar(state.dailyProduct,state.dailyDate);
  else if(state.tab==='pace')result=daily.pace(state.paceProduct,state.paceDate,state.pacePort);
  else if(state.tab==='scenario')result=daily.scenarios(state.scenarioProduct,state.scenarioDate);
  else if(state.tab==='overview')result=intel.overview();
  else if(state.tab==='schedule'){result=intel.schedule(state.scheduleProduct,state.scheduleDate,state.schedulePort);state.scheduleDate=result.cutoff;}
  else if(state.tab==='arcs'){result=intel.arcs(state.arcProduct,state.arcSource,state.arcYear);state.arcProduct=result.product;}
  else if(state.tab==='program'){result=model.program(state.programProduct,state.asof);state.asof=result.cutoff;}
  else if(state.tab==='commitment')result=model.commitment(state.commitProduct,state.commitAsOf,state.commitBenchmark,state.programTargets[state.commitProduct+':'+(state.commitAsOf||data().flow.snapshotDate).slice(0,4)],state.commitHeat);
  else if(state.tab==='pipeline')result=model.pipeline(state.pipelineProduct,state.port);
  else if(state.tab==='official')result=model.official(state.officialProduct,state.period);
  else if(state.tab==='execution'){result=model.execution(state.executionProduct,state.executionDate,state.startDate,state.execPort);state.executionDate=result.cutoff;}
  else if(state.tab==='corridors')result=model.corridors(state.flowProduct,state.period,state);
  else result=null;
  if(state.tab==='commitment'&&intel.known(state.commitProduct)){const s=intel.schedule(state.commitProduct,state.commitAsOf);result.specs.unshift({...s.specs[0],id:'dx-v54-product-month'});}
  if(result?.specs)result.specs=result.specs.map(s=>({...s,v54:true}));currentSpecs=Object.fromEntries((result?.specs||[]).map(s=>[s.id,s]));viewKey=[state.tab,product(),state.period,state.port,state.asof,state.executionDate,state.startDate,state.execPort,state.uf,state.urf,state.country,state.ncm,state.scope,state.commitAsOf,state.commitBenchmark,state.programTargets[state.commitProduct+':'+(state.commitAsOf||data().flow.snapshotDate).slice(0,4)],state.commitHeat,state.scheduleProduct,state.scheduleDate,state.schedulePort,state.arcProduct,state.arcSource,state.arcYear,state.dailyProduct,state.dailyDate,state.paceProduct,state.paceDate,state.pacePort,state.scenarioProduct,state.scenarioDate,data().flow.snapshotDate,lang()].join('|');root.dataset.v54Tab=state.tab;root.innerHTML=skeleton();syncNav();$('desk-filters').innerHTML=filters();
  if(state.tab==='radar')$('desk-content').innerHTML=radar();else{const grid='<div class="desk-grid" id="desk-grid"></div>';const cov=coverage();$('desk-content').innerHTML=summary()+(['schedule','arcs','daily','pace','scenario'].includes(state.tab)?grid+cov:cov+grid);renderCards();}
  document.querySelectorAll('[data-programs-title]').forEach(e=>e.textContent=t('Programas por produto','Programs by product'));document.querySelectorAll('[data-programs-sub]').forEach(e=>e.textContent=t('Embarcado, nomeado e comprometido. Sorgo, trigo e os demais produtos, com cobertura e datas explícitas.','Shipped, nominated and committed. Sorghum, wheat and the other products, with explicit scope and dates.'));document.querySelectorAll('[data-desk-title]').forEach(e=>e.textContent=t('Inteligência','Intelligence'));document.querySelectorAll('[data-desk-entry-sub]').forEach(e=>e.textContent=t('Radar diário · ritmo · cenários · arcos e programação','Daily radar · pace · scenarios · corridors and schedule'));
 }
 function draw(card,dynamic=false,target=null){
  const sp=spec(card.dataset.card),box=target||card.querySelector('.chart');if(!sp||!box)return;
  const range=card._dxZoom||{},hidden=card._dxHidden||[],inner=BRZDeskSVG.render(sp,{lang:lang(),hidden,type:card._dxType,start:range.start,end:range.end});
  if(dynamic){box.innerHTML='<div class="dx-viewport">'+toolsHTML(sp)+inner+'</div>';bindViewport(box,card);}else box.innerHTML=inner;
  if(typeof DYNSTATIC!=='undefined'&&card.querySelector('.chart.dynon'))DYNSTATIC.set(card,inner);
  applySvgTypo(box);syncLegend(card);
 }
 function toolsHTML(sp){return '<div class="dx-dynamic-tools">'+(sp.zoom?'<button data-dx-zoom="in">＋</button><button data-dx-zoom="out">−</button><button data-dx-zoom="reset">↺</button><small>'+t('Roda: zoom · arraste: mover · duplo clique: restaurar','Wheel: zoom · drag: pan · double-click: restore')+'</small>':'<small>'+t('Passe o mouse para os valores. Legendas alternam séries.','Hover for values. Legends toggle series.')+'</small>')+'</div>';}
 function applySvgTypo(container){const sizes=window.TYPO?.sizes||{};[['.ytick',3],['.xlab',4],['.val',5]].forEach(([selector,index])=>{if(sizes[index])container.querySelectorAll('svg '+selector).forEach(el=>el.style.fontSize=sizes[index]+'px');});}
 function viewport(card){const div=document.createElement('div');div.className='dx-viewport';div.style.height='100%';div.innerHTML=toolsHTML(spec(card.dataset.card))+BRZDeskSVG.render(spec(card.dataset.card),{lang:lang(),hidden:card._dxHidden||[],type:card._dxType,...(card._dxZoom||{})});bindViewport(div,card);applySvgTypo(div);return div;}
 function bindViewport(box,card){box.addEventListener('click',e=>{const b=e.target.closest('[data-dx-zoom]');if(b){e.preventDefault();zoom(card,b.dataset.dxZoom,box);}});box.addEventListener('wheel',e=>{if(!spec(card.dataset.card)?.zoom)return;e.preventDefault();zoom(card,e.deltaY<0?'in':'out',box);},{passive:false});box.addEventListener('dblclick',e=>{if(e.target.closest('svg'))zoom(card,'reset',box);});let p=null;box.addEventListener('pointerdown',e=>{if(e.target.closest('svg')&&spec(card.dataset.card)?.zoom)p={x:e.clientX,range:card._dxZoom?{...card._dxZoom}:null};});box.addEventListener('pointerup',e=>{if(!p)return;const sp=spec(card.dataset.card),n=sp.x?.length||0;if(Math.abs(e.clientX-p.x)>15&&n>3){const old=p.range||{start:0,end:n-1},span=old.end-old.start,shift=Math.round((p.x-e.clientX)/box.getBoundingClientRect().width*span),a=Math.max(0,Math.min(n-1-span,old.start+shift));card._dxZoom={start:a,end:a+span};draw(card,true,box);}p=null;});}
 function zoom(card,which,target){const sp=spec(card.dataset.card),n=sp?.x?.length;if(!n||n<4||!sp.zoom)return;const old=card._dxZoom||{start:0,end:n-1};if(which==='reset')card._dxZoom=null;else{const span=old.end-old.start,next=Math.min(n-1,Math.max(3,Math.round(span*(which==='in'?.72:1.4)))),mid=(old.start+old.end)/2,a=Math.max(0,Math.min(n-1-next,Math.round(mid-next/2)));card._dxZoom={start:a,end:a+next};}draw(card,true,target);}
 function downloadCSV(card){const sp=spec(card.dataset.card),table=BRZDeskSVG.table(sp,en()),cell=x=>{if(x==null)return '""';let v=typeof x==='number'?String(x).replace('.',en()?'.':','):String(x);if(typeof x==='string'&&/^[=+@-]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';},csv='\ufeff'+[table.headers,...table.rows].map(r=>r.map(cell).join(';')).join('\r\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=sp.id+'_'+product().normalize('NFD').replace(/[\u0300-\u036f]/g,'')+'_'+(result?.cutoff||'')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
 function modal(card,full){const sp=spec(card.dataset.card),x=liteModalBase(card);x.body.className='dm-body dx-modal-body';x.body.dataset.deskOwned='1';x.body.innerHTML='<p class="dx-method-text"><b>'+E(sp.source)+'</b><br>'+E(sp.method)+'</p>';
  if(full){const v=document.createElement('div');v.className='dx-modal-chart';x.body.appendChild(v);v.appendChild(viewport(card));bindHover(v,card);}
  else{const table=BRZDeskSVG.table(sp,en());x.body.innerHTML+='<table><thead><tr>'+table.headers.map(v=>'<th>'+E(v)+'</th>').join('')+'</tr></thead><tbody>'+table.rows.map(row=>'<tr>'+row.map(v=>'<td>'+E(typeof v==='number'?model.fmt(v,sp.fmt??2):v??'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table>';}
 }
 function bindHover(host,fixedCard){host.addEventListener('pointermove',e=>{if(document.body.classList.contains('edit'))return;const card=fixedCard||e.target.closest('.desk-card');if(!card)return;const sp=spec(card.dataset.card);if(!sp)return;const raw=e.target.closest('[data-dx-tip]');if(raw){tipShow(e,'<b>'+E(raw.dataset.dxTip)+'</b>');return;}const overlay=e.target.closest('[data-dx-hover]');if(!overlay){tipHide();return;}const svg=overlay.closest('svg'),rect=svg.getBoundingClientRect(),width=+svg.viewBox.baseVal.width,mx=(e.clientX-rect.left)/rect.width*width,left=+overlay.dataset.left,right=+overlay.dataset.right,start=+overlay.dataset.start,end=+overlay.dataset.end,i=Math.max(start,Math.min(end,Math.round(start+(mx-left)/(right-left)*(end-start)))),label=sp.dates?.[i]||sp.x?.[i];if(!label)return;const hidden=card._dxHidden||[],rows=(sp.series||[]).filter((_,j)=>!hidden.includes(j)).map(s=>'<div>'+E(s.n)+': <b>'+E(s.v[i]==null?'—':model.fmt(s.v[i],sp.fmt??2))+'</b>'+E(sp.unit||'')+'</div>');if(sp.band&&sp.band.min[i]!=null)rows.push('<div>'+E(sp.band.n)+': '+model.fmt(sp.band.min[i],sp.fmt??2)+' – '+model.fmt(sp.band.max[i],sp.fmt??2)+E(sp.unit||'')+'</div>');tipShow(e,'<b>'+E(label)+'</b>'+rows.join(''));const cross=svg.querySelector('[data-dx-cross]');if(cross){cross.setAttribute('visibility','visible');cross.setAttribute('x1',mx);cross.setAttribute('x2',mx);}});host.addEventListener('pointerleave',()=>{tipHide();host.querySelectorAll('[data-dx-cross]').forEach(c=>c.setAttribute('visibility','hidden'));});}
 root.addEventListener('click',e=>{
  const vnav=e.target.closest('[data-v54-nav]');if(vnav){stash();state.tab=vnav.dataset.v54Nav;render(false);return;}
  const vp=e.target.closest('[data-v54-product]');if(vp){stash();state.commitProduct=vp.dataset.v54Product;state.commitAsOf='';state.tab='commitment';render(false);return;}
  const cp=e.target.closest('[data-desk-commit-product]');if(cp){stash();state.commitProduct=cp.dataset.deskCommitProduct;state.commitAsOf='';render(false);return;}
  if(e.target.closest('[data-desk-clear]')){stash();for(const key of ['uf','urf','country','ncm'])state[key]='';state.scope='original';render(false);return;}
  if(e.target.closest('[data-desk-complete]')){stash();state.flowProduct=state.officialProduct;state.tab='corridors';render(false);return;}
  if(e.target.closest('[data-desk-export]')){exportSlice();return;}
  const tab=e.target.closest('[data-desk-tab]');if(tab){stash();state.tab=tab.dataset.deskTab;render(false);return;}
  const r=e.target.closest('[data-desk-radar]');if(r){stash();state.officialProduct=r.dataset.deskRadar;state.tab='official';state.period='ytd';render(false);return;}
  const s=e.target.closest('[data-desk-sort]');if(s){state.sortDir=state.sort===s.dataset.deskSort?-state.sortDir:-1;state.sort=s.dataset.deskSort;render();return;}
  const card=e.target.closest('.desk-card');if(!card)return;const action=e.target.closest('[data-dx-action]')?.dataset.dxAction;
  if(action==='data')modal(card,false);if(action==='csv')downloadCSV(card);if(action==='full')modal(card,true);
  if(action==='type'){const current=card._dxType||(spec(card.dataset.card).kind==='bars'?'bars':'line');card._dxType=current==='bars'?'line':'bars';draw(card,card.querySelector('.chart').classList.contains('dynon'));}
  const leg=e.target.closest('[data-dx-series]');if(leg&&spec(card.dataset.card)?.series&&!e.target.matches('input')&&!document.body.classList.contains('edit')){const i=+leg.dataset.dxSeries;card._dxHidden=card._dxHidden||[];card._dxHidden=card._dxHidden.includes(i)?card._dxHidden.filter(x=>x!==i):[...card._dxHidden,i];draw(card,card.querySelector('.chart').classList.contains('dynon'));}
  if(e.target.closest('.rst')){card._dxHidden=[];card._dxZoom=null;card._dxType=null;delete cache[card.dataset.deskKey];}
 });
 root.addEventListener('change',e=>{if(e.target.matches('[data-desk-target]')){stash();state.programTargets[product()+':'+result.year]=e.target.value===''?null:Number(e.target.value);render(false);return;}const key=e.target.dataset.deskFilter;if(!key)return;stash();if(key==='product'){if(state.tab==='commitment'){state.commitProduct=e.target.value;state.commitAsOf='';}else if(state.tab==='program')state.programProduct=e.target.value;else if(state.tab==='pipeline')state.pipelineProduct=e.target.value;else if(state.tab==='execution')state.executionProduct=e.target.value;else if(state.tab==='corridors'){state.flowProduct=e.target.value;for(const k of ['uf','urf','country','ncm'])state[k]='';state.scope='original';}else state.officialProduct=e.target.value;}else {state[key]=e.target.value;if(key==='arcSource'){if(state.arcSource==='legacy'&&!['Soja','Milho'].includes(state.arcProduct))state.arcProduct='Milho';if(state.arcSource==='cargo')state.arcYear=data().flow.snapshotDate.slice(0,4);}if(key==='executionDate'&&state.startDate>state.executionDate)state.startDate='';}render(false);});
 function exportSlice(){const table=result?.detail;if(!table)return;const cell=x=>'"'+(typeof x==='number'?String(x).replace('.',en()?'.':','):String(x??'').replace(/^[=+@-]/,"'$&")).replace(/"/g,'""')+'"',csv='\ufeff'+[table.headers,...table.rows].map(r=>r.map(cell).join(';')).join('\r\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='BRZ_'+state.tab+'_'+product().normalize('NFD').replace(/[\u0300-\u036f]/g,'')+'_'+result.cutoff+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
 bindHover(root);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-desk-product-link]');if(b){stash();state.programProduct=b.dataset.deskProductLink;state.tab='program';render(false);show('scr-desk');}});
 function syncNav(){
  if(!document.getElementById('scr-desk')?.classList.contains('on'))return;
  document.querySelectorAll('.topmenu button').forEach(b=>{const on=state.tab==='commitment'?b.hasAttribute('data-programs-open'):b.dataset.go==='scr-desk'&&!b.hasAttribute('data-programs-open');b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 }
 function openDesk(tab,prod){
  if(ready)stash();
  state.tab=tab;if(tab==='commitment'){state.commitProduct=BRZProgramsModel.catalog[prod]?prod:'Soja';state.commitAsOf='';}
  show('scr-desk');syncNav();
  if(!ready){pendingNav={tab,prod};return;}
  render(false);syncNav();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-programs-open], .topmenu [data-go="scr-desk"], #scr-menu [data-go="scr-desk"]');
  if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  openDesk(b.hasAttribute('data-programs-open')?'commitment':'overview',b.dataset.programsOpen||'Soja');
 },true);
 document.addEventListener('keydown',e=>{const b=e.target.closest('.desk-entry');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();b.click();}});
 const rawSpec=specFor;specFor=function(id,card){
  if(id&&id.startsWith('dx-'))return spec(id);
  const s=rawSpec(id,card);if(!s)return s;
  /* Align by date, never by the array index of a shorter moving average. */
  if(s.series?.some(x=>x.tv)){
   const dates=[...new Set(s.series.flatMap(x=>(x.tv||[]).map(p=>p[0])))].sort();
   s.series=s.series.map(x=>{const by=new Map(x.tv||[]);return {...x,tv:dates.map(d=>[d,by.has(d)?by.get(d):null])};});
  }
  if(id==='e2'){s.ymin=0;s.ymax=100;}
  const values=(s.series||[]).flatMap(x=>x.v||[]).filter(Number.isFinite);
  if(s.ymax!=null&&values.length&&Math.max(...values)>s.ymax)s.ymax=Math.ceil(Math.max(...values)*1.06/10)*10;
  return s;
 };
 const rawLite=renderLite;renderLite=function(card,id){if(id?.startsWith('dx-'))return viewport(card);return rawLite(card,id);};
 const rawDyn=renderDyn;renderDyn=async function(card,id){if(id?.startsWith('dx-'))return viewport(card);return rawDyn(card,id);};
 const rawRefresh=window.refreshDynCard;window.refreshDynCard=async function(card){if(card?.dataset.card?.startsWith('dx-')){if(card.querySelector('.chart.dynon'))draw(card,true);return;}return rawRefresh(card);};
 const rawClose=closeDynModal;closeDynModal=function(){rawClose();const body=$('dm-body');if(body?.dataset.deskOwned){delete body.dataset.deskOwned;body.classList.remove('dx-modal-body');body.style.cssText='';}};
 const rawCollect=collectState;collectState=function(){stash();const output=rawCollect();output.ui=output.ui||{};output.ui.desk={...state,cache};return output;};
 const originalLanguageSet=window.BRZI18N.set;window.BRZI18N.set=function(language){stash();originalLanguageSet(language);render(false);};
 $('lang-switch')?.addEventListener('click',()=>setTimeout(()=>render(),0));
 window.BRZDesk={state,render,spec,model:()=>model,result:()=>result,table:id=>BRZDeskSVG.table(spec(id),en()),modal,downloadCSV};
 function init(){if(!window.CG_LINEUP_PAYLOAD||!window.BRZ_PHYSICAL_PAYLOAD||ready)return;ready=true;const existing=Object.keys(MDIC);if(!existing.includes(state.officialProduct))state.officialProduct='Soja';if(!existing.includes(state.flowProduct))state.flowProduct='Soja';if(!BRZDeskModel.codes[state.pipelineProduct])state.pipelineProduct='Soja';if(!BRZDeskModel.codes[state.executionProduct])state.executionProduct='Soja';if(!['Soja','Milho'].includes(state.programProduct))state.programProduct='Soja';if(!BRZProgramsModel.catalog[state.commitProduct])state.commitProduct='Soja';if(pendingNav){const p=pendingNav;pendingNav=null;openDesk(p.tab,p.prod);}else render(false);}
 window.addEventListener('brz:cargo-ready',init,{once:true});window.addEventListener('brz:physical-ready',init,{once:true});if(window.CG_LINEUP_PAYLOAD&&window.BRZ_PHYSICAL_PAYLOAD)init();else root.innerHTML='<div class="desk-empty">'+t('Carregando as bases incorporadas…','Loading embedded data…')+'</div>';
})();

