
/* ═══════════════ v35 — LINE-UP CARGONAVI · fotografia + inteligência analítica ═══════════════ */
(function(){
  'use strict';
  const PT='pt-BR',EN='en';
  let forcedLang=null,rows=[],sourceMeta=null,history=[];
  const savedCg=(window.__SAVED__&&window.__SAVED__.ui&&window.__SAVED__.ui.cg)||{};
  const validTabs=['overview','ports','flows','history','vessels','analytics'];
  const state={
    tab:validTabs.includes(savedCg.tab)?savedCg.tab:'overview',
    analyticsProduct:savedCg.analyticsProduct||'SB',search:savedCg.search||'',port:savedCg.port||'',
    cargo:savedCg.cargo||'',status:savedCg.status||'',charterer:savedCg.charterer||'',
    destination:savedCg.destination||'',page:1,pageSize:25,sort:'etb',dir:1
  };
  window.CG_LINEUP_STATE=state;
  const COLORS={SAILED:'#1A3A5C',WTNG:'#B5963E',LDNG:'#0D9488',DISCH:'#7C3AED'};
  const STATUS_ORDER=['SAILED','WTNG','LDNG','DISCH'];
  const AGRI_CODES=['SB','MZ','SP','SUG','HP','LP','SBOIL','WHEAT','RICE','DDGS','SG','SOG','SORGHUM','SORGO','WH (DISCH)','PALMOIL','SPC','MZOIL','MIDPRO','SUG/OIL VG','CARINATA OIL'];
  const ANALYTICS_PRODUCTS={
    ALL_AGRI:{label:'Todas agrícolas',codes:AGRI_CODES},SB:{label:'Soja',codes:['SB']},
    SOY_COMPLEX:{label:'Complexo soja',codes:['SB','SP','HP','LP','SBOIL','SPC','MIDPRO']},MZ:{label:'Milho',codes:['MZ']},
    MEALS:{label:'Farelos',codes:['SP','HP','LP','MIDPRO','SPC']},OILS:{label:'Óleos vegetais',codes:['SBOIL','MZOIL','PALMOIL','CARINATA OIL','SUG/OIL VG']},
    SUG:{label:'Açúcar',codes:['SUG']},WHEAT:{label:'Trigo',codes:['WHEAT','WH (DISCH)']},RICE:{label:'Arroz',codes:['RICE']},
    DDGS:{label:'DDGS',codes:['DDGS']},SG:{label:'Sorgo',codes:['SG','SOG','SORGHUM','SORGO']},FTZ:{label:'Fertilizantes',codes:['FTZ']}
  };
  if(!ANALYTICS_PRODUCTS[state.analyticsProduct])state.analyticsProduct='SB';
  const TR={
    'Line-up Cargonavi':'Cargonavi Line-up','Lineup Cargonave':'Cargonave lineup','Cargonave — Navios e programação portuária':'Cargonave — Vessels and port schedules','Cargas por situação, porto e destino na posição selecionada':'Cargo by status, port and destination in the selected snapshot','Programação semanal de atracação':'Weekly berthing schedule','Volume por situação e semana prevista':'Volume by status and scheduled week',
    'Navios · Portos · Commodities · Fluxos — Equipe Agrinvest':'Vessels · Ports · Commodities · Flows — Agrinvest Team',
    'Line-up Cargonavi — Inteligência de fluxo marítimo':'Cargonavi Line-up — Maritime flow intelligence',
    'Fotografia operacional do arquivo diário anexado':'Operational snapshot from the attached daily file',
    'Posição':'Snapshot','Filtros do Line-up Cargonavi':'Cargonavi line-up filters','Seções do dashboard Cargonavi':'Cargonavi dashboard sections','Exportar CSV filtrado':'Export filtered CSV',
    'cargas':'cargo lines','carga':'cargo line','escalas':'port calls','escala':'port call','navios':'vessels','navio':'vessel',
    'Buscar navio, porto, trader, destino ou berço':'Search vessel, port, charterer, destination or berth',
    'Todos os portos':'All ports','Todas as commodities':'All commodities','Todos os status':'All statuses','Todos os traders':'All charterers','Todos os destinos':'All destinations',
    'Limpar':'Clear','Visão Geral':'Overview','Portos & Berços':'Ports & Berths','Fluxos & Traders':'Flows & Charterers','Navios':'Vessels','Análises':'Analytics','Histórico':'History','posições':'snapshots','Posições':'Snapshots','Última posição':'Latest snapshot','Sobre a primeira posição':'Versus first snapshot','Cobertura comparável':'Comparable coverage','Embarques reportados fora da tendência':'SAILED excluded from trend','Controle de comparabilidade':'Comparability control','Fotografia atual':'Current snapshot','A aba Visão Geral continua mostrando todos os status da posição mais recente.':'The Overview tab still shows every status in the latest snapshot.','Em 04/08 e 04/11 o relatório reduziu a retenção de navios já zarpados. Por isso, a tendência usa somente aguardando + em carregamento + descarga.':'On Aug 04 and Nov 04 the report reduced retention of already sailed vessels. The trend therefore uses only aguardando + em carregamento + descarga.','Fonte: Cargonavi · posições diárias anexadas':'Source: Cargonavi · attached daily snapshots','Fonte: Cargonavi · posição atual':'Source: Cargonavi · current snapshot','Volume em operação por data':'Active pipeline over time','Série comparável: aguardando + em carregamento + descarga':'Comparable series: aguardando + em carregamento + descarga','Composição operacional':'Operational mix','Volume ativo por status em cada posição':'Active volume by status at each snapshot','Mix agrícola do pipeline':'Agricultural pipeline mix','Soja, milho e demais cargas ativas':'Soybean, corn and other active cargoes','Escalas ativas':'Active port calls','Contagem deduplicada de escalas por posição':'Deduplicated port calls by snapshot','Variação entre posições':'Change between snapshots','Mudança percentual do volume em operação':'Percentage change in the active pipeline','Portos no tempo':'Ports over time','Cinco maiores médias do volume em operação':'Five largest average active pipelines','Auditoria por posição':'Snapshot audit','Valores usados na série histórica':'Values used in the historical series','Linhas':'Rows','Volume bruto':'Gross volume','Volume bruto t':'Gross volume t','Volume em operação t':'Active pipeline t','Navios ativos':'Active vessels','Soja ativa':'Active soybean','Soja ativa t':'Active soybean t','Milho ativo t':'Active corn t','Outros ativos t':'Other active t',
    'Inteligência por produto':'Intelligence by product','Leitura integrada do estoque, execução, fila, concentração e rotas':'Integrated view of inventory, execution, queue, concentration and routes',
    'Todas agrícolas':'All agricultural','Complexo soja':'Soy complex','Farelos':'Meals','Óleos vegetais':'Vegetable oils','Fertilizantes':'Fertilizers',
    'Volume total':'Total volume','Volume em operação':'Active pipeline','Concluído':'Completed','Principal destino':'Leading destination','Pressão portuária':'Port pressure','Concentração de demanda':'Demand concentration','Definição comercial':'Commercial definition',
    'Status operacional':'Operational status','Participação de cada etapa no volume':'Share of each stage in volume','Previsão de atracação por semana':'Weekly ETB curve','Volume por semana e status':'Volume by week and status',
    'Programação das cargas em operação':'Active pipeline horizon','Distribuição dos embarques ainda não concluídos':'Distribution of port calls not yet completed','Volume ativo por porto':'Active volume by port','aguardando + em carregamento + descarga':'aguardando + em carregamento + descarga',
    'Execução por porto':'Port execution','Composição percentual por status':'Percentage composition by status','Destinos e origens':'Destinations and origins','Principais participações do line-up':'Leading line-up shares',
    'Destino líder por porto':'Leading destination by port','Concentração da principal rota de cada porto':'Concentration of each port’s leading route','Top traders por volume':'Top charterers by volume','Participação comercial no produto':'Commercial share in the product',
    'Rotas porto → destino':'Port → destination routes','Fluxos físicos mais relevantes':'Most relevant physical flows','Fila atual por porto':'Current queue by port','Espera mediana dos navios aguardando':'Median wait of WTNG vessels',
    'Perfil dos lotes':'Cargo lot profile','Escalas por faixa de tamanho':'Port calls by size bracket','Destino definido x C/P':'Defined destination vs C/P','Grau de definição do line-up':'Line-up definition level',
    'Vencido':'Overdue','0–7 dias':'0–7 days','8–15 dias':'8–15 days','16–30 dias':'16–30 days','Mais de 30 dias':'Over 30 days','>30 dias':'>30 days','Definido':'Defined','Outros':'Others',
    'Até 30 kt':'Up to 30 kt','30–50 kt':'30–50 kt','50–70 kt':'50–70 kt','Mais de 70 kt':'Over 70 kt','Escalas por faixa':'Port calls by bracket','dias de espera':'waiting days',
    'Sem dados para este produto e filtros.':'No data for this product and filters.',
    'Volume no line-up':'Line-up volume','Escalas':'Port calls','Aguardando':'Waiting','Carregando':'Loading','Embarcado':'Sailed','Descarga':'Discharging',
    'nomes de navios':'vessel names','do volume':'of volume','espera mediana':'median wait','dias':'days','dia':'day','Mi t':'Mmt','mil t':'kt','t':'t',
    'Status do line-up':'Line-up status','Participação por volume':'Share by volume','Portos líderes':'Leading ports','Volume e participação':'Volume and share',
    'Previsão de atracação por semana':'ETB weekly curve','Volume programado por status':'Scheduled volume by status','Mix de commodities':'Commodity mix','Principais destinos':'Leading destinations',
    'Fila por porto':'Queue by port','Escalas aguardando e volume':'Waiting port calls and volume','Volume em operação por terminal':'Most pressured terminals','Volume ativo em aguardando + em carregamento':'Active aguardando + em carregamento volume',
    'Desempenho por porto':'Port performance','Leitura completa da fotografia operacional':'Complete operational snapshot view','Porto':'Port','Volume':'Volume','Trader':'Charterer','Destino':'Destination','Commodity':'Commodity','Status':'Status','Berço':'Berth',
    'Fila':'Queue','Espera mediana':'Median wait','Top traders':'Top charterers','Top destinos':'Top destinations','Rotas principais':'Leading routes','Porto → commodity → destino':'Port → commodity → destination',
    'Concentração por porto':'Port concentration','Concentração por trader':'Charterer concentration','Concentração por destino':'Destination concentration','HHI':'Concentration index',
    'Lista de navios e cargas':'Vessel and cargo list','Registros filtrados da fotografia diária':'Filtered records from the daily snapshot','Navio':'Vessel','ARR / ETA':'ARR / ETA','Quantidade':'Quantity',
    'Anterior':'Previous','Próxima':'Next','Página':'Page','de':'of','Sem registros para os filtros selecionados.':'No records match the selected filters.',
    'Base filtrada':'Filtered base','registro BALANCE sem volume':'BALANCE record without volume','registros BALANCE sem volume':'BALANCE records without volume',
    'Histórico diário incorporado. A tendência comparável usa o volume em operação (aguardando + em carregamento + descarga); embarque reportado permanece na fotografia atual.':'Daily history incorporated. The comparable trend uses the active pipeline (aguardando + em carregamento + descarga); SAILED remains in the current snapshot.',
    'Carregando base Cargonavi…':'Loading Cargonavi data…','Não foi possível abrir a base Cargonavi neste navegador.':'The Cargonavi data could not be opened in this browser.',
    'Soja':'Soybeans','Milho':'Corn','Farelo/Pellets de soja':'Soybean meal/pellets','Açúcar':'Sugar','Farelo alto teor proteico':'High-protein meal','Farelo baixo teor proteico':'Low-protein meal',
    'Óleo de soja':'Soybean oil','Fertilizante':'Fertilizer','Trigo':'Wheat','Arroz':'Rice','Cavaco de madeira':'Wood chips','Ferro-gusa':'Pig iron','Concentrado de cobre':'Copper concentrate',
    'Sorgo':'Sorghum','Óleo de palma':'Palm oil','Concentrado proteico de soja':'Soy protein concentrate','Óleo de milho':'Corn oil','Farelo médio teor proteico':'Mid-protein meal','Açúcar / óleo vegetal':'Sugar / vegetable oil','Óleo de carinata':'Carinata oil'
  };
  const CARGO_PT={SB:'Soja',MZ:'Milho',SP:'Farelo/Pellets de soja',SUG:'Açúcar',HP:'Farelo alto teor proteico',LP:'Farelo baixo teor proteico',SBOIL:'Óleo de soja',FTZ:'Fertilizante',WHEAT:'Trigo',RICE:'Arroz',DDGS:'DDGS',WOODCHIPS:'Cavaco de madeira','PIG IRON':'Ferro-gusa','COPPER CONC.':'Concentrado de cobre',SG:'Sorgo',SOG:'Sorgo',SORGHUM:'Sorgo',SORGO:'Sorgo','WH (DISCH)':'Trigo',PALMOIL:'Óleo de palma',SPC:'Concentrado proteico de soja',MZOIL:'Óleo de milho',MIDPRO:'Farelo médio teor proteico','SUG/OIL VG':'Açúcar / óleo vegetal','CARINATA OIL':'Óleo de carinata'};
  const $=id=>document.getElementById(id);
  const lang=()=>forcedLang||(window.BRZI18N&&window.BRZI18N.current?window.BRZI18N.current():document.documentElement.lang===EN?EN:PT);
  const t=s=>lang()===EN?(TR[s]||s):s;
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const locale=()=>lang()===EN?'en-US':'pt-BR';
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toUpperCase();
  const normCharterer=s=>{const v=norm(s);return v==='C & D'?'C&D':v;};
  const normDestination=s=>{const v=norm(s);if(v==='HOLLAND')return 'NETHERLANDS';if(v==='SKOREA')return 'SOUTH KOREA';return v;};
  const q=r=>Number.isFinite(r.quantity)?r.quantity:0;
  const callKey=r=>[r.port,r.vessel,r.arrEta,r.etb,r.ets,r.berth].join('|');
  const days=(a,b)=>{if(!a||!b)return null;const d=(Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000;return Number.isFinite(d)?Math.round(d):null;};
  const median=a=>{const v=a.filter(Number.isFinite).sort((x,y)=>x-y);if(!v.length)return null;const m=Math.floor(v.length/2);return v.length%2?v[m]:(v[m-1]+v[m])/2;};
  const uniq=(a,key=x=>x)=>[...new Set(a.map(key))];
  function fmtNum(v,d=1){return Number(v||0).toLocaleString(locale(),{minimumFractionDigits:d,maximumFractionDigits:d});}
  function fmtVol(v){v=Number(v)||0;if(v>=1e6)return fmtNum(v/1e6,2)+' '+t('Mi t');if(v>=1000)return fmtNum(v/1000,v>=100000?0:1)+' '+t('mil t');return fmtNum(v,0)+' t';}
  function fmtVolShort(v){v=Number(v)||0;if(v>=1e6)return fmtNum(v/1e6,1)+(lang()===EN?'M':' Mi');if(v>=1000)return fmtNum(v/1000,0)+'k';return fmtNum(v,0);}
  function fmtPct(v){return fmtNum(v,1)+'%';}
  function fmtDate(iso){if(!iso)return '—';const [y,m,d]=iso.split('-').map(Number);const mon=lang()===EN?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']:['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];return lang()===EN?mon[m-1]+' '+String(d).padStart(2,'0')+', '+y:String(d).padStart(2,'0')+'/'+mon[m-1]+'/'+y;}
  function fmtWeek(iso){if(!iso)return '';const [y,m,d]=iso.split('-').map(Number);const mon=lang()===EN?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']:['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];return lang()===EN?mon[m-1]+' '+String(d).padStart(2,'0'):String(d).padStart(2,'0')+'/'+mon[m-1];}
  function statusLabel(s){return t({SAILED:'Embarcado',WTNG:'Aguardando',LDNG:'Carregando',DISCH:'Descarga'}[s]||s);}
  function cargoLabel(code){const base=CARGO_PT[code];return base?code+' · '+t(base):code;}
  function groupBy(data,keyFn){
    const m=new Map();
    data.forEach(r=>{const key=keyFn(r)||'—';let o=m.get(key);if(!o){o={key,qty:0,rows:0,calls:new Set(),items:[]};m.set(key,o);}o.qty+=q(r);o.rows++;o.calls.add(callKey(r));o.items.push(r);});
    return [...m.values()].sort((a,b)=>b.qty-a.qty||b.rows-a.rows||String(a.key).localeCompare(String(b.key)));
  }
  function hhi(data,keyFn){const g=groupBy(data,keyFn),tot=g.reduce((s,x)=>s+x.qty,0);return tot?Math.round(g.reduce((s,x)=>s+Math.pow(x.qty/tot,2),0)*10000):0;}
  function filtered(ignoreCargo=false){
    const needle=norm(state.search);
    return rows.filter(r=>{
      if(state.port&&r.port!==state.port)return false;
      if(!ignoreCargo&&state.cargo&&r.cargo!==state.cargo)return false;
      if(state.status&&r.status!==state.status)return false;
      if(state.charterer&&r.chartererNorm!==state.charterer)return false;
      if(state.destination&&r.destinationNorm!==state.destination)return false;
      if(needle&&!norm([r.vessel,r.port,r.cargo,r.chartererNorm,r.destinationNorm,r.berth].join(' ')).includes(needle))return false;
      return true;
    });
  }
  function optionHtml(value,label,selected){return '<option value="'+esc(value)+'"'+(selected===value?' selected':'')+'>'+esc(label)+'</option>';}
  function setSelect(id,allLabel,values,selected,labelFn=x=>x){const el=$(id);if(!el)return;el.innerHTML=optionHtml('',t(allLabel),selected)+values.map(v=>optionHtml(v,labelFn(v),selected)).join('');}
  function populateFilters(){
    setSelect('cg-port','Todos os portos',uniq(rows,r=>r.port).sort(),state.port);
    setSelect('cg-cargo','Todas as commodities',uniq(rows,r=>r.cargo).sort(),state.cargo,cargoLabel);
    setSelect('cg-status-filter','Todos os status',STATUS_ORDER.filter(s=>rows.some(r=>r.status===s)),state.status,statusLabel);
    setSelect('cg-charterer','Todos os traders',uniq(rows,r=>r.chartererNorm).sort(),state.charterer);
    setSelect('cg-destination','Todos os destinos',uniq(rows,r=>r.destinationNorm).sort(),state.destination);
  }
  function setStatic(){
    const pairs=[['[data-cg-entry-title]','Lineup Cargonave'],['[data-cg-entry-sub]','Navios · Portos · Commodities · Fluxos — Equipe Agrinvest'],['[data-cg-title]','Cargonave — Navios e programação portuária'],['[data-cg-subtitle]','Cargas por situação, porto e destino na posição selecionada']];
    pairs.forEach(([sel,pt])=>document.querySelectorAll(sel).forEach(el=>el.textContent=t(pt)));
    const snap=$('cg-snapshot');if(snap&&sourceMeta)snap.textContent=t('Posição')+' '+fmtDate(sourceMeta.snapshotDate)+' · '+rows.length+' '+t('cargas');
    const search=$('cg-search');if(search)search.placeholder=t('Buscar navio, porto, trader, destino ou berço');
    if($('cg-clear'))$('cg-clear').textContent=t('Limpar');
    document.querySelector('.cg-filterbar')?.setAttribute('aria-label',t('Filtros do Line-up Cargonavi'));
    document.querySelector('.cg-tabs')?.setAttribute('aria-label',t('Seções do dashboard Cargonavi'));
    $('cg-export')?.setAttribute('aria-label',t('Exportar CSV filtrado'));
    const tabs={overview:'Visão Geral',ports:'Portos & Berços',flows:'Fluxos & Traders',history:'Histórico',vessels:'Navios',analytics:'Análises'};
    document.querySelectorAll('[data-cg-tab]').forEach(b=>b.textContent=t(tabs[b.dataset.cgTab]));
    const note=$('cg-note');if(note)note.textContent=t('Histórico diário incorporado. A tendência comparável usa o volume em operação (aguardando + em carregamento + descarga); embarque reportado permanece na fotografia atual.');
  }
  function kpi(label,value,sub,color){return '<div class="cg-kpi" style="--kpi:'+color+'"><div class="cg-kpi-label">'+esc(t(label))+'</div><div class="cg-kpi-value">'+value+'</div><div class="cg-kpi-sub">'+sub+'</div></div>';}
  function renderKpis(data){
    const total=data.reduce((s,r)=>s+q(r),0),calls=new Set(data.map(callKey)).size,vessels=new Set(data.map(r=>r.vessel)).size;
    const sq=Object.fromEntries(STATUS_ORDER.map(s=>[s,data.filter(r=>r.status===s).reduce((a,r)=>a+q(r),0)]));
    const wait=median(data.filter(r=>r.status==='WTNG'||r.status==='LDNG').map(r=>days(r.arrEta,r.etb)).filter(v=>v>=0&&v<=60));
    const noQty=data.filter(r=>!Number.isFinite(r.quantity)).length;
    const volumeSub=t('Base filtrada')+(noQty?' · '+noQty+' '+t(noQty===1?'registro BALANCE sem volume':'registros BALANCE sem volume'):'');
    const share=s=>total?fmtPct(sq[s]/total*100):'0%';
    return '<div class="cg-kpis">'+
      kpi('Volume no line-up',fmtVol(total),esc(volumeSub),'#0D9488')+
      kpi('Escalas',fmtNum(calls,0),fmtNum(vessels,0)+' '+esc(t('nomes de navios'))+(wait!=null?' · '+esc(t('espera mediana'))+' '+fmtNum(wait,0)+' '+esc(t(wait===1?'dia':'dias')):''),'#1A3A5C')+
      kpi('Aguardando',fmtVol(sq.WTNG),share('WTNG')+' '+esc(t('do volume')),'#B5963E')+
      kpi('Carregando',fmtVol(sq.LDNG),share('LDNG')+' '+esc(t('do volume')),'#0D9488')+
      kpi('Embarcado',fmtVol(sq.SAILED),share('SAILED')+' '+esc(t('do volume')),'#1D4ED8')+
      kpi('Descarga',fmtVol(sq.DISCH),share('DISCH')+' '+esc(t('do volume')),'#7C3AED')+
    '</div>';
  }
  function empty(){return '<div class="cg-empty">'+esc(t('Sem registros para os filtros selecionados.'))+'</div>';}
  function card(title,sub,body,classes='',right=''){return '<section class="cg-card '+classes+'"><div class="cg-card-head"><div><div class="cg-card-title">'+esc(t(title))+'</div><div class="cg-card-sub">'+esc(t(sub))+'</div></div>'+right+'</div>'+body+'</section>';}
  function renderStatus(data){
    const total=data.reduce((s,r)=>s+q(r),0);if(!total)return empty();
    let acc=0;const seg=[];const lg=[];
    STATUS_ORDER.forEach(s=>{const v=data.filter(r=>r.status===s).reduce((a,r)=>a+q(r),0);if(v<=0)return;const p=v/total*100;seg.push(COLORS[s]+' '+acc.toFixed(3)+'% '+(acc+p).toFixed(3)+'%');acc+=p;lg.push('<div class="cg-legend-row"><i style="background:'+COLORS[s]+'"></i><span>'+esc(statusLabel(s))+'</span><strong>'+fmtPct(p)+'</strong></div>');});
    return '<div class="cg-donut-wrap"><div class="cg-donut" style="background:conic-gradient('+seg.join(',')+')"><div class="cg-donut-core"><b>'+fmtVol(total)+'</b><span>'+esc(t('Volume no line-up'))+'</span></div></div><div class="cg-legend">'+lg.join('')+'</div></div>';
  }
  function hbars(groups,limit=9,nameFn=x=>x.key){const list=groups.slice(0,limit);if(!list.length)return empty();const mx=Math.max(...list.map(x=>x.qty),1),tot=groups.reduce((s,x)=>s+x.qty,0);return '<div class="cg-hbars">'+list.map(x=>'<div class="cg-hbar-row" title="'+esc(nameFn(x))+'"><div class="cg-hbar-name">'+esc(nameFn(x))+'</div><div class="cg-hbar-track"><div class="cg-hbar-fill" style="width:'+Math.max(1,x.qty/mx*100).toFixed(2)+'%"></div></div><div class="cg-hbar-value">'+fmtVol(x.qty)+(tot?' · '+fmtPct(x.qty/tot*100):'')+'</div></div>').join('')+'</div>';}
  function weekStart(iso){const d=new Date(iso+'T00:00:00Z');if(Number.isNaN(d.getTime()))return '';const off=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-off);return d.toISOString().slice(0,10);}
  function renderWeekly(data){
    const m=new Map();data.forEach(r=>{if(!r.etb)return;const w=weekStart(r.etb);let o=m.get(w);if(!o){o={week:w,total:0,by:{SAILED:0,WTNG:0,LDNG:0,DISCH:0}};m.set(w,o);}o.total+=q(r);o.by[r.status]=(o.by[r.status]||0)+q(r);});
    const a=[...m.values()].sort((x,y)=>x.week.localeCompare(y.week));if(!a.length)return empty();const mx=Math.max(...a.map(x=>x.total),1);
    const legend='<div class="cg-mini-legend">'+STATUS_ORDER.map(s=>'<span><i style="background:'+COLORS[s]+'"></i>'+esc(statusLabel(s))+'</span>').join('')+'</div>';
    const cols=a.map(o=>{const h=o.total/mx*154;const seg=STATUS_ORDER.map(s=>o.by[s]>0?'<div class="cg-week-seg" style="height:'+(o.by[s]/mx*154).toFixed(2)+'px;background:'+COLORS[s]+'" title="'+esc(statusLabel(s))+': '+esc(fmtVol(o.by[s]))+'"></div>':'').join('');return '<div class="cg-week-col"><div class="cg-week-total" style="--h:'+h.toFixed(2)+'px">'+fmtVolShort(o.total)+'</div><div class="cg-week-stack">'+seg+'</div><div class="cg-week-label">'+fmtWeek(o.week)+'</div></div>';}).join('');
    return legend+'<div class="cg-weekly"><div class="cg-week-chart">'+cols+'</div></div>';
  }
  function renderOverview(data){
    const ports=groupBy(data,r=>r.port),cargo=groupBy(data,r=>r.cargo),dest=groupBy(data,r=>r.destinationNorm);
    return '<div class="cg-grid">'+
      card('Status do line-up','Participação por volume',renderStatus(data),'cg-compact')+
      card('Portos líderes','Volume e participação',hbars(ports,9),'cg-compact')+
      card('Previsão de atracação por semana','Volume programado por status',renderWeekly(data),'cg-wide')+
      card('Mix de commodities','Volume e participação',hbars(cargo,9,x=>cargoLabel(x.key)))+
      card('Principais destinos','Volume e participação',hbars(dest,9))+
    '</div>';
  }
  function portRows(data){return groupBy(data,r=>r.port).map(g=>{
    const d=g.items,wt=d.filter(r=>r.status==='WTNG'),ld=d.filter(r=>r.status==='LDNG'),sa=d.filter(r=>r.status==='SAILED');
    return {port:g.key,qty:g.qty,calls:g.calls.size,wtQty:wt.reduce((s,r)=>s+q(r),0),wtCalls:new Set(wt.map(callKey)).size,ldQty:ld.reduce((s,r)=>s+q(r),0),saQty:sa.reduce((s,r)=>s+q(r),0),wait:median(wt.map(r=>days(r.arrEta,r.etb)).filter(v=>v>=0&&v<=60))};
  });}
  function renderPortTable(data){const a=portRows(data);if(!a.length)return empty();return '<div class="cg-table-wrap"><table class="cg-table cg-port-table"><thead><tr><th>'+esc(t('Porto'))+'</th><th class="cg-num">'+esc(t('Volume'))+'</th><th class="cg-num">'+esc(t('Escalas'))+'</th><th class="cg-num">'+esc(t('Fila'))+'</th><th class="cg-num">'+esc(t('Carregando'))+'</th><th class="cg-num">'+esc(t('Embarcado'))+'</th><th class="cg-num">'+esc(t('Espera mediana'))+'</th></tr></thead><tbody>'+a.map(x=>'<tr><td><strong>'+esc(x.port)+'</strong></td><td class="cg-num">'+fmtVol(x.qty)+'</td><td class="cg-num">'+fmtNum(x.calls,0)+'</td><td class="cg-num">'+fmtNum(x.wtCalls,0)+' · '+fmtVol(x.wtQty)+'</td><td class="cg-num">'+fmtVol(x.ldQty)+'</td><td class="cg-num">'+fmtVol(x.saQty)+'</td><td class="cg-num">'+(x.wait==null?'—':fmtNum(x.wait,0)+' '+esc(t(x.wait===1?'dia':'dias')))+'</td></tr>').join('')+'</tbody></table></div>';}
  function renderPorts(data){
    const waiting=groupBy(data.filter(r=>r.status==='WTNG'),r=>r.port);
    const active=groupBy(data.filter(r=>r.status==='WTNG'||r.status==='LDNG'),r=>r.berth);
    return '<div class="cg-grid">'+
      card('Fila por porto','Escalas aguardando e volume',hbars(waiting,11,x=>x.key+' · '+x.calls.size+' '+t(x.calls.size===1?'escala':'escalas')))+
      card('Volume em operação por terminal','Volume ativo em aguardando + em carregamento',hbars(active,11))+
      card('Desempenho por porto','Leitura completa da fotografia operacional',renderPortTable(data),'cg-wide')+
    '</div>';
  }
  function renderFlowsList(data){
    const m=new Map();data.forEach(r=>{const key=r.port+'→'+r.destinationNorm;let o=m.get(key);if(!o){o={port:r.port,dest:r.destinationNorm,qty:0,cargos:new Map()};m.set(key,o);}o.qty+=q(r);o.cargos.set(r.cargo,(o.cargos.get(r.cargo)||0)+q(r));});
    const a=[...m.values()].sort((x,y)=>y.qty-x.qty).slice(0,12);if(!a.length)return empty();const mx=Math.max(...a.map(x=>x.qty),1);
    return '<div class="cg-flow-list">'+a.map(o=>{const lead=[...o.cargos.entries()].sort((x,y)=>y[1]-x[1])[0]?.[0]||'—';return '<div class="cg-flow-row" style="--w:'+(o.qty/mx*100).toFixed(2)+'%"><div class="cg-flow-node">'+esc(o.port)+'</div><div class="cg-flow-arrow">→</div><div class="cg-flow-node cg-flow-cargo">'+esc(cargoLabel(lead))+'</div><div class="cg-flow-arrow cargo">→</div><div class="cg-flow-node">'+esc(o.dest)+'</div><div class="cg-flow-value">'+fmtVol(o.qty)+'</div></div>';}).join('')+'</div>';
  }
  function renderFlows(data){
    const charterers=groupBy(data,r=>r.chartererNorm),dest=groupBy(data,r=>r.destinationNorm);
    const conc='<div class="cg-conc">'+[['Concentração por porto',hhi(data,r=>r.port)],['Concentração por trader',hhi(data,r=>r.chartererNorm)],['Concentração por destino',hhi(data,r=>r.destinationNorm)]].map(x=>'<div class="cg-conc-card"><span>'+esc(t(x[0]))+' · '+esc(t('HHI'))+'</span><b>'+fmtNum(x[1],0)+'</b></div>').join('')+'</div>';
    return conc+'<div class="cg-grid">'+
      card('Top traders','Volume e participação',hbars(charterers,11))+
      card('Top destinos','Volume e participação',hbars(dest,11))+
      card('Rotas principais','Porto → commodity → destino',renderFlowsList(data),'cg-wide')+
    '</div>';
  }
  function sortRows(data){const a=[...data],field=state.sort,dir=state.dir;return a.sort((x,y)=>{let A=field==='quantity'?q(x):String(x[field]||''),B=field==='quantity'?q(y):String(y[field]||'');if(typeof A==='number')return (A-B)*dir;return A.localeCompare(B,undefined,{numeric:true})*dir;});}
  function sortHead(field,label,num=false){const mark=state.sort===field?(state.dir===1?' ▲':' ▼'):'';return '<th'+(num?' class="cg-num"':'')+'><button type="button" data-cg-sort="'+field+'">'+esc(t(label))+mark+'</button></th>';}
  function renderVessels(data){
    const sorted=sortRows(data),pages=Math.max(1,Math.ceil(sorted.length/state.pageSize));state.page=Math.min(Math.max(1,state.page),pages);const start=(state.page-1)*state.pageSize,a=sorted.slice(start,start+state.pageSize);
    const body=a.map(r=>'<tr><td><strong>'+esc(r.vessel)+'</strong></td><td>'+esc(r.port)+'</td><td><span class="cg-status cg-status-'+r.status.toLowerCase()+'">'+esc(statusLabel(r.status))+'</span></td><td>'+esc(cargoLabel(r.cargo))+'</td><td class="cg-num">'+(Number.isFinite(r.quantity)?fmtVol(r.quantity):esc(r.quantityNote||'—'))+'</td><td>'+fmtDate(r.arrEta)+'</td><td>'+fmtDate(r.etb)+'</td><td>'+fmtDate(r.ets)+'</td><td>'+esc(r.chartererNorm)+'</td><td>'+esc(r.destinationNorm)+'</td><td>'+esc(r.berth)+'</td></tr>').join('');
    const table='<div class="cg-table-wrap"><table class="cg-table"><thead><tr>'+sortHead('vessel','Navio')+sortHead('port','Porto')+sortHead('status','Status')+sortHead('cargo','Commodity')+sortHead('quantity','Quantidade',true)+sortHead('arrEta','ARR / ETA')+sortHead('etb','ETB')+sortHead('ets','ETS')+sortHead('chartererNorm','Trader')+sortHead('destinationNorm','Destino')+sortHead('berth','Berço')+'</tr></thead><tbody>'+body+'</tbody></table></div>';
    const pager='<div class="cg-pager"><span>'+esc(t('Página'))+' '+state.page+' '+esc(t('de'))+' '+pages+'</span><div class="cg-pager-buttons"><button type="button" data-cg-page="prev"'+(state.page<=1?' disabled':'')+'>'+esc(t('Anterior'))+'</button><button type="button" data-cg-page="next"'+(state.page>=pages?' disabled':'')+'>'+esc(t('Próxima'))+'</button></div></div>';
    return '<div class="cg-grid">'+card('Lista de navios e cargas','Registros filtrados da fotografia diária',data.length?table+pager:empty(),'cg-wide')+'</div>';
  }

  /* ── v33: narrativa analítica por produto ── */
  const CG_CARD_STYLE='--c1:#0D9488;--c2:#1A3A5C;--c3:#B5963E;--c4:#94A3B8;--c5:#CBD5E1;--c6:#4C7FA5;--c7:#63B3A4;--c8:#C9AD6B';
  const CG_HEX={1:'#0D9488',2:'#1A3A5C',3:'#B5963E',4:'#94A3B8',5:'#CBD5E1',6:'#4C7FA5',7:'#63B3A4',8:'#C9AD6B'};
  const CG_STATUS_VAR={SAILED:'--c2',WTNG:'--c3',LDNG:'--c1',DISCH:'--c6'};
  let analyticsSig='',restoreSavedAnalytics=true,currentAnalyticsModel=null;
  function analyticsRows(){
    const p=ANALYTICS_PRODUCTS[state.analyticsProduct]||ANALYTICS_PRODUCTS.SB,set=new Set(p.codes);
    return filtered(true).filter(r=>set.has(r.cargo));
  }
  function analyticsUnit(total){return total>=1e6?{label:t('Mi t'),div:1e6,dec:2}:{label:t('mil t'),div:1000,dec:1};}
  function aggregatePairs(data,keyFn){
    const m=new Map();data.forEach(r=>{const k=keyFn(r)||'—';m.set(k,(m.get(k)||0)+q(r));});
    return [...m].map(([key,qty])=>({key,qty})).sort((a,b)=>b.qty-a.qty||String(a.key).localeCompare(String(b.key)));
  }
  function topOther(list,n){const top=list.slice(0,n),rest=list.slice(n).reduce((s,x)=>s+x.qty,0);if(rest>0)top.push({key:t('Outros'),qty:rest});return top;}
  function makeAnalyticsModel(data){
    const total=data.reduce((s,r)=>s+q(r),0),unit=analyticsUnit(total),scale=v=>v/unit.div;
    const status=STATUS_ORDER.map(key=>({key,qty:data.filter(r=>r.status===key).reduce((s,r)=>s+q(r),0)}));
    const active=data.filter(r=>r.status!=='SAILED'),activeQty=active.reduce((s,r)=>s+q(r),0),completed=status.find(x=>x.key==='SAILED').qty;
    const weekMap=new Map();data.forEach(r=>{if(!r.etb)return;const w=weekStart(r.etb);let o=weekMap.get(w);if(!o){o={key:w,SAILED:0,WTNG:0,LDNG:0,DISCH:0};weekMap.set(w,o);}o[r.status]=(o[r.status]||0)+q(r);});
    const weeks=[...weekMap.values()].filter(w=>STATUS_ORDER.reduce((s,k)=>s+(w[k]||0),0)>=Math.max(1,total*.0005)).sort((a,b)=>a.key.localeCompare(b.key));
    const snap=sourceMeta?.snapshotDate||'2026-10-13',horizonKeys=['Vencido','0–7 dias','8–15 dias','16–30 dias','Mais de 30 dias'];
    const horizon=Object.fromEntries(horizonKeys.map(k=>[k,0]));
    active.forEach(r=>{const d=days(snap,r.etb);const k=d==null||d<0?'Vencido':d<=7?'0–7 dias':d<=15?'8–15 dias':d<=30?'16–30 dias':'Mais de 30 dias';horizon[k]+=q(r);});
    const activePorts=aggregatePairs(active,r=>r.port).slice(0,8),ports=aggregatePairs(data,r=>r.port).slice(0,7);
    const portExecution=ports.map(p=>{const rr=data.filter(r=>r.port===p.key),tot=rr.reduce((s,r)=>s+q(r),0);return {key:p.key,total:tot,by:Object.fromEntries(STATUS_ORDER.map(st=>[st,tot?rr.filter(r=>r.status===st).reduce((s,r)=>s+q(r),0)/tot*100:0]))};});
    const destinations=topOther(aggregatePairs(data,r=>r.destinationNorm),6);
    const portDestination=ports.map(p=>{const g=aggregatePairs(data.filter(r=>r.port===p.key),r=>r.destinationNorm),lead=g[0]||{key:'—',qty:0};return {key:p.key,lead:lead.key,share:p.qty?lead.qty/p.qty*100:0,other:p.qty?(p.qty-lead.qty)/p.qty*100:0};});
    const traders=aggregatePairs(data,r=>r.chartererNorm).slice(0,8);
    const routePorts=new Set(aggregatePairs(data,r=>r.port).slice(0,6).map(x=>x.key)),routeMap=new Map();data.filter(r=>routePorts.has(r.port)).forEach(r=>{const k=r.port+'→'+r.destinationNorm;routeMap.set(k,(routeMap.get(k)||0)+q(r));});
    const routes=[...routeMap].map(([key,qty])=>({key,qty})).sort((a,b)=>b.qty-a.qty).slice(0,12);
    const waitCalls=new Map();data.filter(r=>r.status==='WTNG').forEach(r=>{const d=days(r.arrEta,snap);if(d!=null&&d>=0&&d<=180)waitCalls.set(callKey(r),{port:r.port,wait:d});});
    const waitByPort=new Map();[...waitCalls.values()].forEach(x=>{if(!waitByPort.has(x.port))waitByPort.set(x.port,[]);waitByPort.get(x.port).push(x.wait);});
    const queue=[...waitByPort].map(([key,a])=>({key,wait:median(a),calls:a.length})).sort((a,b)=>b.wait-a.wait||b.calls-a.calls).slice(0,8);
    const callsMap=new Map();data.forEach(r=>{const k=callKey(r);let o=callsMap.get(k);if(!o){o={key:k,qty:0};callsMap.set(k,o);}o.qty+=q(r);});
    const calls=[...callsMap.values()],lot=[{key:'Até 30 kt',n:0},{key:'30–50 kt',n:0},{key:'50–70 kt',n:0},{key:'Mais de 70 kt',n:0}];
    calls.forEach(x=>{const kt=x.qty/1000,i=kt<30?0:kt<50?1:kt<70?2:3;lot[i].n++;});
    const cp=data.filter(r=>r.destinationNorm==='C/P').reduce((s,r)=>s+q(r),0),defined=Math.max(0,total-cp);
    const leadDest=aggregatePairs(data,r=>r.destinationNorm)[0]||{key:'—',qty:0};
    const leadActivePort=activePorts[0]||{key:'—',qty:0},waitMedian=median([...waitCalls.values()].map(x=>x.wait));
    // ── v34.3: inteligência agrícola por commodity ──
    const codes=(ANALYTICS_PRODUCTS[state.analyticsProduct]||{}).codes||[];
    const isAgri=codes.some(c=>AGRI_CODES.includes(c));
    // perfil de destino (top 6 + outros)
    const destProfile=topOther(aggregatePairs(data,r=>r.destinationNorm),6);
    // matriz porto × código (vocação): top 6 portos, breakdown por code do grupo
    const portCargo=aggregatePairs(data,r=>r.port).slice(0,6).map(p=>{
      const rr=data.filter(r=>r.port===p.key);
      return {key:p.key,total:p.qty,by:Object.fromEntries(codes.map(cd=>[cd,rr.filter(r=>r.cargo===cd).reduce((s,r)=>s+q(r),0)]))};
    });
    // ratio complexo (só p/ complexo soja / grãos): farelo & óleo vs grão-base
    const grainBase=data.filter(r=>['SB','MZ'].includes(r.cargo)).reduce((s,r)=>s+q(r),0);
    const mealVol=data.filter(r=>['SP','HP','LP','MIDPRO','SPC'].includes(r.cargo)).reduce((s,r)=>s+q(r),0);
    const oilVol=data.filter(r=>['SBOIL','MZOIL','PALMOIL'].includes(r.cargo)).reduce((s,r)=>s+q(r),0);
    return {data,total,unit,scale,status,activeQty,completed,weeks,horizonKeys,horizon,activePorts,ports,portExecution,destinations,portDestination,traders,routes,queue,calls,lot,cp,defined,leadDest,leadActivePort,waitMedian,isAgri,codes,destProfile,portCargo,grainBase,mealVol,oilVol};
  }
  function cgStackedSvg(lbl,x,series,dec,percent){
    const totals=x.map((_,i)=>series.reduce((s,a)=>s+(a.values[i]||0),0)),mx=percent?100:mdicNice(Math.max(...totals,0.001));
    const x0=percent?36:24,x1=397;
    let s=mdicSvgOpen(lbl)+'<line class="axis0" x1="'+x0+'" y1="160" x2="'+x1+'" y2="160"></line>';
    for(let i=0;i<=4;i++){const v=mx*i/4,y=160-146*i/4;s+='<text class="ytick etext" x="'+(x0-4)+'" y="'+(y+2.5).toFixed(1)+'" text-anchor="end">'+mdicFmt(v,percent?0:(dec>0&&mx<10?1:0))+(percent?'%':'')+'</text>';}
    const n=Math.max(x.length,1),step=(x1-x0)/n,bw=Math.min(27,step*.62);
    x.forEach((lab,i)=>{let y=160;series.forEach(sr=>{const v=sr.values[i]||0,h=146*v/mx;if(h<=0)return;y-=h;s+='<rect x="'+(x0+i*step+(step-bw)/2).toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+Math.max(h,.5).toFixed(1)+'" rx="1" fill="var('+sr.vr+')"><title>'+esc(sr.name)+': '+mdicFmt(v,dec)+(percent?'%':'')+'</title></rect>';});
      const cx=x0+(i+.5)*step;s+='<text class="xlab etext" x="'+cx.toFixed(1)+'" y="172" text-anchor="middle">'+esc(lab)+'</text>';if(!percent&&totals[i]>0)s+='<text class="val etext" x="'+cx.toFixed(1)+'" y="'+Math.max(9,160-146*totals[i]/mx-3).toFixed(1)+'" text-anchor="middle">'+mdicFmt(totals[i],dec)+'</text>';});
    return s+'</svg>';
  }
  function cgChips(items){return items.map(x=>[x[0],x[1],CG_HEX[+x[1].slice(3)]||'#0D9488']);}
  function cgForwardCurve(lbl,weeks,series,nowWk,dec){
    // weeks:[{key,...}], series:[{name,vr,values:[]}], nowWk = índice da semana "agora"
    const totals=weeks.map((_,i)=>series.reduce((s,a)=>s+(a.values[i]||0),0)),mx=mdicNice(Math.max(...totals,0.001));
    const x0=24,x1=397;let s=mdicSvgOpen(lbl)+'<line class="axis0" x1="'+x0+'" y1="160" x2="'+x1+'" y2="160"></line>';
    for(let i=0;i<=4;i++){const v=mx*i/4,y=160-146*i/4;s+='<text class="ytick etext" x="'+(x0-4)+'" y="'+(y+2.5).toFixed(1)+'" text-anchor="end">'+mdicFmt(v,dec>0&&mx<10?1:0)+'</text>';}
    const n=Math.max(weeks.length,1),step=(x1-x0)/n,bw=Math.min(24,step*.6);
    // faixa "futuro" sombreada
    if(nowWk>=0&&nowWk<n){const fx=x0+nowWk*step;s+='<rect x="'+fx.toFixed(1)+'" y="12" width="'+(x1-fx).toFixed(1)+'" height="148" fill="var(--c1)" fill-opacity="0.04"></rect>';}
    weeks.forEach((wk,i)=>{let y=160;const isFut=i>=nowWk;
      series.forEach(sr=>{const v=sr.values[i]||0,h=146*v/mx;if(h<=0)return;y-=h;
        s+='<rect x="'+(x0+i*step+(step-bw)/2).toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+Math.max(h,.5).toFixed(1)+'" rx="1" fill="var('+sr.vr+')" fill-opacity="'+(isFut?0.55:1)+'"><title>'+esc(sr.name)+': '+mdicFmt(v,dec)+'</title></rect>';});
      const cx=x0+(i+.5)*step;
      if(i%Math.max(1,Math.ceil(n/6))===0)s+='<text class="xlab etext" x="'+cx.toFixed(1)+'" y="172" text-anchor="middle">'+esc(fmtWeek(wk.key))+'</text>';});
    // linha do agora
    if(nowWk>=0&&nowWk<n){const lx=x0+nowWk*step;s+='<line x1="'+lx.toFixed(1)+'" y1="10" x2="'+lx.toFixed(1)+'" y2="160" stroke="#B5963E" stroke-width="1.3" stroke-dasharray="3 2"></line><text class="val etext" x="'+(lx+2).toFixed(1)+'" y="16" text-anchor="start" style="fill:#B5963E">'+esc(t('hoje'))+'</text>';}
    return s+'</svg>';
  }
  function cgWeekModel(data){
    const m=new Map();data.forEach(r=>{if(!r.etb)return;const w=weekStart(r.etb);if(!w)return;let o=m.get(w);if(!o){o={key:w,SAILED:0,WTNG:0,LDNG:0,DISCH:0};m.set(w,o);}o[r.status]=(o[r.status]||0)+q(r);});
    return [...m.values()].sort((a,b)=>a.key<b.key?-1:1);
  }

  function cgShortPort(s){return ({'SÃO FRANCISCO DO SUL':'S.FCO','RIO GRANDE':'RIO GDE.','ITACOATIARA':'ITACOAT.','BARRA DOS COQUEIROS':'B.COQ.','PARANAGUÁ':'PARAN.','BARCARENA':'BARC.'}[s]||s).slice(0,9);}
  function cgShortDest(s){const m={'NETHERLANDS':'NETH.','SOUTH KOREA':'S.KOREA','UNITED KINGDOM':'UK','SAUDI ARABIA':'SAUDI AR.'};return m[s]||(s.length>9?s.slice(0,8)+'…':s);}
  function cgShortRoute(s){const q=s.split('→');return cgShortPort(q[0])+'→'+cgShortDest(q[1]||'—');}
  function cgStaticWeeks(weeks){let last='';return weeks.map((w,i)=>{const full=fmtWeek(w.key),part=full.split('/');if(lang()===EN){const p=full.split(' '),mon=p[0],out=i===0||mon!==last?full:p[1];last=mon;return out;}const mon=part[1]||'',out=i===0||mon!==last?full:part[0];last=mon;return out;});}
  function analyticsCardDefs(m){
    const U=m.unit,sv=v=>m.scale(v),src=t('Fonte: Cargonavi · posição atual')+' '+fmtDate((sourceMeta&&sourceMeta.snapshotDate)||'2026-10-13');
    const st=m.status.filter(x=>x.qty>0),stSeries=st.map(x=>({name:statusLabel(x.key),vr:CG_STATUS_VAR[x.key],values:m.weeks.map(w=>sv(w[x.key]||0))}));
    const statusPie=st.filter(x=>x.qty/m.total>=.0005).map(x=>[x.key,sv(x.qty),CG_STATUS_VAR[x.key]]);
    const weekX=cgStaticWeeks(m.weeks);
    const horizonItems=m.horizonKeys.filter(k=>m.horizon[k]>0).map(k=>[t(k==='Mais de 30 dias'?'>30 dias':k),sv(m.horizon[k])]);
    const activePortItems=m.activePorts.map(x=>[esc(cgShortPort(x.key)),sv(x.qty)]);
    const execSeries=st.map(x=>({name:statusLabel(x.key),vr:CG_STATUS_VAR[x.key],values:m.portExecution.map(p=>p.by[x.key]||0)}));
    const destVars=['--c2','--c1','--c3','--c6','--c7','--c8','--c5'],destPie=m.destinations.map((x,i)=>[esc(cgShortDest(x.key)),sv(x.qty),destVars[i%destVars.length]]);
    const leadSeries=[{name:t('Principal destino'),vr:'--c1',values:m.portDestination.map(x=>x.share)},{name:t('Outros'),vr:'--c4',values:m.portDestination.map(x=>x.other)}];
    const traderItems=m.traders.map(x=>[esc(x.key),sv(x.qty)]),routePairs=m.routes.map(x=>[cgShortRoute(x.key),sv(x.qty)]),queueItems=m.queue.map(x=>[esc(cgShortPort(x.key)+' · '+x.calls),x.wait]);
    const lotItems=m.lot.map(x=>[t(x.key),x.n]),definedPie=[[t('Definido'),sv(m.defined),'--c1'],['C/P',sv(m.cp),'--c3']].filter(x=>x[1]>0);
    const chipsStatus=cgChips(st.map(x=>[statusLabel(x.key),CG_STATUS_VAR[x.key]]));
    return [
      {id:'cg1',html:mdicCardHTML(t('Status operacional'),t('Participação de cada etapa no volume'),[],mdicPie('cg-status',statusPie,[U.label,1,U.dec]),src,U.label)},
      {id:'cg2',html:mdicCardHTML(t('Previsão de atracação por semana'),t('Volume por semana e status'),chipsStatus,cgStackedSvg('cg-etb',weekX,stSeries,U.dec,false),src,U.label)},
      {id:'cg3',html:mdicCardHTML(t('Programação das cargas em operação'),t('Distribuição dos embarques ainda não concluídos'),cgChips([[t('Volume em operação'),'--c1']]),mdicBars('cg-horizonte',horizonItems,'--c1',U.dec),src,U.label)},
      {id:'cg4',html:mdicCardHTML(t('Volume ativo por porto'),t('aguardando + em carregamento + descarga'),cgChips([[t('Volume em operação'),'--c1']]),mdicHBars('cg-portos-ativos',activePortItems,'--c1',U.dec),src,U.label)},
      {id:'cg5',html:mdicCardHTML(t('Execução por porto'),t('Composição percentual por status'),chipsStatus,cgStackedSvg('cg-execucao',m.portExecution.map(x=>cgShortPort(x.key)),execSeries,1,true),src,'%')},
      {id:'cg6',html:mdicCardHTML(t('Destinos e origens'),t('Principais participações do line-up'),[],mdicPie('cg-destinos',destPie,[U.label,1,U.dec]),src,U.label)},
      {id:'cg7',html:mdicCardHTML(t('Destino líder por porto'),t('Concentração da principal rota de cada porto'),cgChips([[t('Principal destino'),'--c1'],[t('Outros'),'--c4']]),cgStackedSvg('cg-lider-porto',m.portDestination.map(x=>cgShortPort(x.key)),leadSeries,1,true),src,'%')},
      {id:'cg8',html:mdicCardHTML(t('Top traders por volume'),t('Participação comercial no produto'),cgChips([[t('Trader'),'--c2']]),mdicHBars('cg-traders',traderItems,'--c2',U.dec),src,U.label)},
      {id:'cg9',html:mdicCardHTML(t('Rotas porto → destino'),t('Fluxos físicos mais relevantes'),[],mdicSankey('cg-rotas',routePairs,[U.label,1,U.dec]),src,U.label)},
      {id:'cg10',html:mdicCardHTML(t('Fila atual por porto'),t('Espera mediana dos navios aguardando'),cgChips([[t('dias de espera'),'--c3']]),mdicHBars('cg-fila',queueItems,'--c3',0),src,t('dias'))},
      {id:'cg11',html:mdicCardHTML(t('Perfil dos lotes'),t('Escalas por faixa de tamanho'),cgChips([[t('Escalas por faixa'),'--c2']]),mdicBars('cg-lotes',lotItems,'--c2',0),src,t('escalas'))},
      {id:'cg12',html:mdicCardHTML(t('Destino definido x C/P'),t('Grau de definição do line-up'),[],mdicPie('cg-definicao',definedPie,[U.label,1,U.dec]),src,U.label)}
    ].concat(m.isAgri?agriCardDefs(m,U,sv,src):[]);
  }
  function agriCardDefs(m,U,sv,src){
    const dv=['--c2','--c1','--c3','--c6','--c7','--c8','--c5'];
    // card 13: perfil de destino do grão
    const destPie=m.destProfile.map((x,i)=>[cgShortDest(x.key),sv(x.qty),dv[i%dv.length]]);
    // card 14: matriz porto × código (vocação portuária do produto)
    const codes=m.codes.slice(0,4);
    const stackSeries=codes.map((cd,i)=>({name:cd,vr:dv[i%dv.length],values:m.portCargo.map(p=>sv(p.by[cd]||0))}));
    const portX=m.portCargo.map(p=>cgShortPort(p.key));
    // card 15: estrutura do complexo (grão × farelo × óleo)
    const complexo=[[t('Grão'),sv(m.grainBase),'--c2'],[t('Farelo'),sv(m.mealVol),'--c1'],[t('Óleo'),sv(m.oilVol),'--c3']].filter(x=>x[1]>0);
    const out=[
      {id:'cg13',html:mdicCardHTML(t('Perfil de destino'),t('Para onde vai este produto'),[],mdicPie('cg-agridest',destPie,[U.label,1,U.dec]),src,U.label)},
      {id:'cg14',html:mdicCardHTML(t('Vocação portuária'),t('Volume por porto e tipo'),cgChips(codes.map((cd,i)=>[cd,dv[i%dv.length]])),cgStackedSvg('cg-agriporto',portX,stackSeries,U.dec,false),src,U.label)}
    ];
    if(complexo.length>1)out.push({id:'cg15',html:mdicCardHTML(t('Estrutura do complexo'),t('Grão in natura x processados'),[],mdicPie('cg-complexo',complexo,[U.label,1,U.dec]),src,U.label)});
    return out;
  }
  function cardColor(card,n){return getComputedStyle(card).getPropertyValue('--c'+n).trim()||CG_HEX[n];}
  function analyticsSpecs(m,card){
    const c=n=>cardColor(card,n),U=m.unit,sv=v=>m.scale(v),st=m.status.filter(x=>x.qty>0),statusColor={SAILED:c(2),WTNG:c(3),LDNG:c(1),DISCH:c(6)},destColors=[c(2),c(1),c(3),c(6),c(7),c(8),c(5)];
    return {
      cg1:{kind:'donut',callouts:true,items:st.filter(x=>x.qty/m.total>=.0005).map(x=>({n:x.key,v:sv(x.qty),c:statusColor[x.key]})),fmt:U.dec,unit:' '+U.label},
      cg2:{kind:'bars',x:m.weeks.map(w=>fmtWeek(w.key)),stacked:true,series:st.map(x=>({n:statusLabel(x.key),c:statusColor[x.key],v:m.weeks.map(w=>sv(w[x.key]||0))})),fmt:U.dec,unit:' '+U.label},
      cg3:{kind:'bars',x:m.horizonKeys.filter(k=>m.horizon[k]>0).map(k=>t(k==='Mais de 30 dias'?'>30 dias':k)),series:[{n:t('Volume em operação'),c:c(1),v:m.horizonKeys.filter(k=>m.horizon[k]>0).map(k=>sv(m.horizon[k]))}],fmt:U.dec,unit:' '+U.label},
      cg4:{kind:'hbars',x:m.activePorts.map(x=>cgShortPort(x.key)),series:[{n:t('Volume em operação'),c:c(1),v:m.activePorts.map(x=>sv(x.qty))}],fmt:U.dec,unit:' '+U.label},
      cg5:{kind:'bars',x:m.portExecution.map(x=>cgShortPort(x.key)),stacked:true,ymin:0,ymax:100,series:st.map(x=>({n:statusLabel(x.key),c:statusColor[x.key],v:m.portExecution.map(p=>p.by[x.key]||0)})),fmt:1,unit:'%'},
      cg6:{kind:'donut',callouts:true,items:m.destinations.map((x,i)=>({n:cgShortDest(x.key),v:sv(x.qty),c:destColors[i%destColors.length]})),fmt:U.dec,unit:' '+U.label},
      cg7:{kind:'bars',x:m.portDestination.map(x=>cgShortPort(x.key)),stacked:true,ymin:0,ymax:100,series:[{n:t('Principal destino'),c:c(1),v:m.portDestination.map(x=>x.share)},{n:t('Outros'),c:c(4),v:m.portDestination.map(x=>x.other)}],fmt:1,unit:'%'},
      cg8:{kind:'hbars',x:m.traders.map(x=>x.key),series:[{n:t('Trader'),c:c(2),v:m.traders.map(x=>sv(x.qty))}],fmt:U.dec,unit:' '+U.label},
      cg9:{kind:'sankey',pairs:m.routes.map(x=>[cgShortRoute(x.key),sv(x.qty)]),fmt:U.dec,unit:' '+U.label},
      cg10:{kind:'hbars',x:m.queue.map(x=>cgShortPort(x.key)+' · '+x.calls),series:[{n:t('dias de espera'),c:c(3),v:m.queue.map(x=>x.wait)}],fmt:0,unit:' '+t('dias')},
      cg11:{kind:'bars',x:m.lot.map(x=>t(x.key)),series:[{n:t('Escalas'),c:c(2),v:m.lot.map(x=>x.n)}],fmt:0,unit:''},
      cg12:{kind:'donut',callouts:true,items:[{n:t('Definido'),v:sv(m.defined),c:c(1)},{n:'C/P',v:sv(m.cp),c:c(3)}].filter(x=>x.v>0),fmt:U.dec,unit:' '+U.label},
      cg13:{kind:'donut',callouts:true,items:m.destProfile.map((x,i)=>({n:cgShortDest(x.key),v:sv(x.qty),c:destColors[i%destColors.length]})),fmt:U.dec,unit:' '+U.label},
      cg14:{kind:'bars',stacked:true,x:m.portCargo.map(p=>cgShortPort(p.key)),series:m.codes.slice(0,4).map((cd,i)=>({n:cd,c:destColors[i%destColors.length],v:m.portCargo.map(p=>sv(p.by[cd]||0))})),fmt:U.dec,unit:' '+U.label},
      cg15:{kind:'donut',callouts:true,items:[[t('Grão'),m.grainBase,c(2)],[t('Farelo'),m.mealVol,c(1)],[t('Óleo'),m.oilVol,c(3)]].filter(x=>x[1]>0).map(x=>({n:x[0],v:sv(x[1]),c:x[2]})),fmt:U.dec,unit:' '+U.label}
    };
  }
  /* ── v34: cards padrão-casa para Visão Geral / Portos / Fluxos ── */
  let cgTabModel=null,historyModel=null;
  function cgTabDefs(data){
    const total=data.reduce((s,r)=>s+q(r),0),U=analyticsUnit(total||1),sv=v=>v/U.div,src=t('Fonte: Cargonavi · posição atual')+' '+fmtDate((sourceMeta&&sourceMeta.snapshotDate)||'2026-10-13');
    const ports=groupBy(data,r=>r.port),cargo=groupBy(data,r=>r.cargo),dest=groupBy(data,r=>r.destinationNorm),chart=groupBy(data,r=>r.chartererNorm);
    const st=STATUS_ORDER.map(k=>({key:k,qty:data.filter(r=>r.status===k).reduce((s,r)=>s+q(r),0)})).filter(x=>x.qty>0);
    const statusPie=st.map(x=>[statusLabel(x.key),sv(x.qty),CG_STATUS_VAR[x.key]]);
    const wtng=groupBy(data.filter(r=>r.status==='WTNG'),r=>r.port);
    const active=groupBy(data.filter(r=>r.status==='WTNG'||r.status==='LDNG'),r=>r.berth);
    const flows=aggFlows(data,r=>r.port,r=>r.destinationNorm,7,sv);
    const ufflow=aggFlows(data,r=>r.destinationNorm,r=>r.cargo,7,sv);
    const dv=['--c2','--c1','--c3','--c6','--c7','--c8','--c5'];
    const destPie=dest.slice(0,7).map((x,i)=>[cgShortDest(x.key),sv(x.qty),dv[i%dv.length]]);
    const defs={
      overview:(function(){
        const snap=(sourceMeta&&sourceMeta.snapshotDate)||'2026-10-13',nowW=weekStart(snap);
        const weeks=cgWeekModel(data),nowIdx=weeks.findIndex(w=>w.key>=nowW);
        const stSeries=STATUS_ORDER.filter(k=>data.some(r=>r.status===k)).map(k=>({name:statusLabel(k),vr:CG_STATUS_VAR[k],values:weeks.map(w=>sv(w[k]||0))}));
        const chipsStatus=cgChips(STATUS_ORDER.filter(k=>data.some(r=>r.status===k)).map(k=>[statusLabel(k),CG_STATUS_VAR[k]]));
        // share China por semana
        const chinaShare=weeks.map(w=>{const wr=data.filter(r=>r.etb&&weekStart(r.etb)===w.key);const tt=wr.reduce((s,r)=>s+q(r),0);const ch=wr.filter(r=>/CHINA/i.test(r.destinationNorm)).reduce((s,r)=>s+q(r),0);return tt>0?ch/tt*100:null;});
        // soja x milho por semana
        const sojaW=weeks.map(w=>sv(data.filter(r=>r.etb&&weekStart(r.etb)===w.key&&r.cargo==='SB').reduce((s,r)=>s+q(r),0)));
        const milhoW=weeks.map(w=>sv(data.filter(r=>r.etb&&weekStart(r.etb)===w.key&&/^(CN|MZ|CORN)$/.test(r.cargo)).reduce((s,r)=>s+q(r),0)));
        // espera por porto (aguardando)
        const waitPort=ports.map(g=>{const ws=g.items.filter(r=>r.status==='WTNG'&&r.arrEta&&r.etb).map(r=>days(r.arrEta,r.etb)).filter(v=>v>=0&&v<=90);return {key:g.key,wait:ws.length?ws.sort((a,b)=>a-b)[Math.floor(ws.length/2)]:0};}).filter(x=>x.wait>0).sort((a,b)=>b.wait-a.wait).slice(0,8);
        // fila que vem (WTNG por porto)
        const queue=groupBy(data.filter(r=>r.status==='WTNG'),r=>r.port).slice(0,8);
        const wkX=weeks.map(w=>w.key);
        return [
          {id:'cgo1',t:t('Programação semanal de atracação'),s:t('Volume por situação e semana prevista'),chips:chipsStatus,svg:cgForwardCurve('cgo1',weeks,stSeries,nowIdx,U.dec),wide:true},
          {id:'cgo2',t:t('Volume aguardando por porto'),s:t('Fila aguardando por porto (aguardando)'),chips:[],svg:mdicHBars('cgo2',queue.map(x=>[cgShortPort(x.key),sv(x.qty)]),'--c3',U.dec)},
          {id:'cgo3',t:t('Espera mediana por porto'),s:t('Dias entre chegada e atracação'),chips:[],svg:mdicHBars('cgo3',waitPort.map(x=>[cgShortPort(x.key),x.wait]),'--c6',0)},
          {id:'cgo4',t:t('Demanda da China no tempo'),s:t('% do volume semanal destinado à China'),chips:[],svg:mdicLines('cgo4',[{v:'--c1',pts:chinaShare}],weeks.map(w=>fmtWeek(w.key)),0,'%')},
          {id:'cgo5',t:t('Transição soja x milho'),s:t('Volume semanal por grão'),chips:cgChips([[t('Soja'),'--c2'],[t('Milho'),'--c3']]),svg:mdicLines('cgo5',[{v:'--c2',pts:sojaW},{v:'--c3',pts:milhoW}],weeks.map(w=>fmtWeek(w.key)),U.dec)},
          {id:'cgo6',t:t('Concentração de traders'),s:t('Volume por charterer'),chips:[],svg:mdicHBars('cgo6',chart.slice(0,8).map(x=>[x.key,sv(x.qty)]),'--c1',U.dec)}
        ];
      })(),
      ports:[
        {id:'cgp1',t:t('Fila por porto'),s:t('Volume aguardando (aguardando)'),chips:[],svg:mdicHBars('cgp1',wtng.slice(0,10).map(x=>[cgShortPort(x.key),sv(x.qty)]),'--c3',U.dec)},
        {id:'cgp2',t:t('Volume em operação por terminal'),s:t('Ativo em aguardando + em carregamento'),chips:[],svg:mdicHBars('cgp2',active.slice(0,10).map(x=>[cgShortBerth(x.key),sv(x.qty)]),'--c1',U.dec)},
        {id:'cgp3',t:t('Concentração portuária'),s:t('Volume por porto'),chips:[],svg:mdicPie('cgp3',ports.slice(0,7).map((x,i)=>[cgShortPort(x.key),sv(x.qty),dv[i%dv.length]]),[U.label,1,U.dec])}
      ],
      flows:[
        {id:'cgf1',t:t('Fluxo Porto → País'),s:t('Principais rotas'),chips:[],svg:mdicSankey('cgf1',flows,[U.label,U.div,U.dec])},
        {id:'cgf2',t:t('Destino × Commodity'),s:t('Sankey de composição'),chips:[],svg:mdicSankey('cgf2',ufflow,[U.label,U.div,U.dec])},
        {id:'cgf3',t:t('Traders líderes'),s:t('Volume por charterer'),chips:[],svg:mdicHBars('cgf3',chart.slice(0,9).map(x=>[x.key,sv(x.qty)]),'--c1',U.dec)}
      ]
    };
    cgTabModel={data:data,U:U,sv:sv,ports:ports,cargo:cargo,dest:dest,chart:chart,st:st,wtng:wtng,active:active,flows:flows,ufflow:ufflow};
    const list=defs[state.tab]||[];
    return list.map(d=>({id:d.id,wide:!!d.wide,html:mdicCardHTML(d.t,d.s,d.chips,d.svg,src,U.label)}));
  }
  function aggFlows(data,fromFn,toFn,limit,sv){
    const m=new Map();data.forEach(r=>{const k=(fromFn(r)||'—')+'\u2192'+(toFn(r)||'—');m.set(k,(m.get(k)||0)+q(r));});
    return [...m.entries()].map(([k,v])=>[k,sv(v)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,limit);
  }
  function cargoShort(c){return (CARGO_PT[c]?c:c).slice(0,10);}
  function cgShortBerth(s){s=String(s||'—');return s.length>13?s.slice(0,12)+'\u2026':s;}
  function cgTabSpecs(card){
    if(!cgTabModel)return {};
    const m=cgTabModel,c=n=>cardColor(card,n),U=m.U,sv=m.sv;
    const statusColor={SAILED:c(2),WTNG:c(3),LDNG:c(1),DISCH:c(6)},dv=[c(2),c(1),c(3),c(6),c(7),c(8),c(5)];
    return {
      cgo1:(function(){const snap=(sourceMeta&&sourceMeta.snapshotDate)||'2026-10-13',nowW=weekStart(snap),weeks=cgWeekModel(m.data),nowIdx=weeks.findIndex(w=>w.key>=nowW);const st=STATUS_ORDER.filter(k=>m.data.some(r=>r.status===k));return {kind:'bars',stacked:true,x:weeks.map(w=>fmtWeek(w.key)),series:st.map(k=>({n:statusLabel(k),c:statusColor[k],v:weeks.map(w=>sv(w[k]||0))})),fmt:U.dec,unit:' '+U.label};})(),
      cgo2:{kind:'hbars',x:m.wtng.slice(0,8).map(x=>cgShortPort(x.key)),series:[{n:t('Fila'),c:c(3),v:m.wtng.slice(0,8).map(x=>sv(x.qty))}],fmt:U.dec,unit:' '+U.label},
      cgo3:(function(){const wp=m.ports.map(g=>{const ws=g.items.filter(r=>r.status==='WTNG'&&r.arrEta&&r.etb).map(r=>days(r.arrEta,r.etb)).filter(v=>v>=0&&v<=90);return {key:g.key,wait:ws.length?ws.sort((a,b)=>a-b)[Math.floor(ws.length/2)]:0};}).filter(x=>x.wait>0).sort((a,b)=>b.wait-a.wait).slice(0,8);return {kind:'hbars',x:wp.map(x=>cgShortPort(x.key)),series:[{n:t('Dias'),c:c(6),v:wp.map(x=>x.wait)}],fmt:0,unit:' d'};})(),
      cgo4:(function(){const weeks=cgWeekModel(m.data);const cs=weeks.map(w=>{const wr=m.data.filter(r=>r.etb&&weekStart(r.etb)===w.key);const tt=wr.reduce((s,r)=>s+q(r),0);const ch=wr.filter(r=>/CHINA/i.test(r.destinationNorm)).reduce((s,r)=>s+q(r),0);return tt>0?ch/tt*100:null;});return {kind:'line',x:weeks.map(w=>fmtWeek(w.key)),series:[{n:t('China %'),c:c(1),v:cs}],fmt:0,unit:'%'};})(),
      cgo5:(function(){const weeks=cgWeekModel(m.data);return {kind:'line',x:weeks.map(w=>fmtWeek(w.key)),series:[{n:t('Soja'),c:c(2),v:weeks.map(w=>sv(m.data.filter(r=>r.etb&&weekStart(r.etb)===w.key&&r.cargo==='SB').reduce((s,r)=>s+q(r),0)))},{n:t('Milho'),c:c(3),v:weeks.map(w=>sv(m.data.filter(r=>r.etb&&weekStart(r.etb)===w.key&&/^(CN|MZ|CORN)$/.test(r.cargo)).reduce((s,r)=>s+q(r),0)))}],fmt:U.dec,unit:' '+U.label};})(),
      cgo6:{kind:'hbars',x:m.chart.slice(0,8).map(x=>x.key),series:[{n:t('Volume'),c:c(1),v:m.chart.slice(0,8).map(x=>sv(x.qty))}],fmt:U.dec,unit:' '+U.label},
      cgp1:{kind:'hbars',x:m.wtng.slice(0,10).map(x=>cgShortPort(x.key)),series:[{n:t('Fila'),c:c(3),v:m.wtng.slice(0,10).map(x=>sv(x.qty))}],fmt:U.dec,unit:' '+U.label},
      cgp2:{kind:'hbars',x:m.active.slice(0,10).map(x=>cgShortBerth(x.key)),series:[{n:t('Ativo'),c:c(1),v:m.active.slice(0,10).map(x=>sv(x.qty))}],fmt:U.dec,unit:' '+U.label},
      cgp3:{kind:'donut',callouts:true,items:m.ports.slice(0,7).map((x,i)=>({n:cgShortPort(x.key),v:sv(x.qty),c:dv[i%dv.length]})),fmt:U.dec,unit:' '+U.label},
      cgf3:{kind:'hbars',x:m.chart.slice(0,9).map(x=>x.key),series:[{n:t('Volume'),c:c(1),v:m.chart.slice(0,9).map(x=>sv(x.qty))}],fmt:U.dec,unit:' '+U.label}
    };
  }
  window.cgSpecFor=function(id,card){
    if(/^cgh\d$/.test(id)){const sp=historySpecs(card);return sp[id]||null;}
    if(/^cg[ofp]\d$/.test(id)){const sp=cgTabSpecs(card);return sp[id]||null;}
    if(!currentAnalyticsModel||!/^cg(?:[1-9]|1[0-5])$/.test(id))return null;return analyticsSpecs(currentAnalyticsModel,card)[id]||null;};
  function analyticsKpis(m){
    const total=m.total||1,activeShare=m.activeQty/total*100,doneShare=m.completed/total*100,leadShare=m.leadDest.qty/total*100;
    return '<div class="cg-analytics-kpis">'+
      kpi('Volume total',fmtVol(m.total),esc(t((ANALYTICS_PRODUCTS[state.analyticsProduct]||{}).label||'Soja')),'#0D9488')+
      kpi('Volume em operação',fmtVol(m.activeQty),fmtPct(activeShare)+' '+esc(t('do volume')),'#B5963E')+
      kpi('Concluído',fmtVol(m.completed),fmtPct(doneShare)+' '+esc(t('do volume')),'#1A3A5C')+
      kpi('Escalas',fmtNum(m.calls.length,0),fmtNum(new Set(m.data.map(r=>r.vessel)).size,0)+' '+esc(t('nomes de navios')),'#4C7FA5')+
      kpi('Principal destino',esc(m.leadDest.key),fmtPct(leadShare)+' '+esc(t('do volume')),'#0D9488')+
      kpi('Espera mediana',m.waitMedian==null?'—':fmtNum(m.waitMedian,0)+' '+esc(t('dias')),fmtNum(m.queue.reduce((s,x)=>s+x.calls,0),0)+' '+esc(t('escalas')),'#B5963E')+
    '</div>';
  }
  function analyticsStory(m){
    const total=m.total||1,activeShare=m.activeQty/total*100,portShare=m.activeQty?m.leadActivePort.qty/m.activeQty*100:0,leadShare=m.leadDest.qty/total*100,cpShare=m.cp/total*100,name=t((ANALYTICS_PRODUCTS[state.analyticsProduct]||{}).label||'Soja');
    const a=lang()===EN?name+' totals '+fmtVol(m.total)+' in the line-up; '+fmtPct(activeShare)+' remains active between queue, loading or discharge.':name+' soma '+fmtVol(m.total)+' no line-up; '+fmtPct(activeShare)+' ainda está ativo entre espera, carregamento ou descarga.';
    const b=lang()===EN?m.leadActivePort.key+' concentrates '+fmtPct(portShare)+' of the active pipeline'+(m.waitMedian!=null?', while the current median wait is '+fmtNum(m.waitMedian,0)+' days.':'.'):m.leadActivePort.key+' concentra '+fmtPct(portShare)+' do volume em operação'+(m.waitMedian!=null?', enquanto a espera mediana atual é de '+fmtNum(m.waitMedian,0)+' dias.':'.');
    const c=lang()===EN?m.leadDest.key+' represents '+fmtPct(leadShare)+' of volume; '+fmtPct(cpShare)+' is still reported as C/P.':m.leadDest.key+' responde por '+fmtPct(leadShare)+' do volume; '+fmtPct(cpShare)+' ainda aparece como C/P.';
    return '<div class="cg-story"><div class="cg-story-item"><b>'+esc(t('Pressão portuária'))+'</b><span>'+esc(a)+'</span></div><div class="cg-story-item"><b>'+esc(t('Concentração de demanda'))+'</b><span>'+esc(b)+'</span></div><div class="cg-story-item"><b>'+esc(t('Definição comercial'))+'</b><span>'+esc(c)+'</span></div></div>';
  }
  function renderAnalytics(data){
    const box=$('cg-analytics-dashboard');if(!box)return;
    const sig=[state.analyticsProduct,state.search,state.port,state.status,state.charterer,state.destination,lang(),data.length,data.reduce((s,r)=>s+q(r),0)].join('|');
    if(sig===analyticsSig&&box.querySelector('.cg-analytics-grid'))return;
    const oldStyles={};box.querySelectorAll('.p-card').forEach(c=>oldStyles[c.dataset.card]=c.getAttribute('style')||CG_CARD_STYLE);
    const product=(ANALYTICS_PRODUCTS[state.analyticsProduct]||ANALYTICS_PRODUCTS.SB),buttons=Object.entries(ANALYTICS_PRODUCTS).map(([key,p])=>'<button type="button" data-cg-product="'+key+'" class="'+(key===state.analyticsProduct?'on':'')+'">'+esc(t(p.label))+'</button>').join('');
    if(!data.length){currentAnalyticsModel=null;box.innerHTML='<div class="cg-analytics-head"><div class="cg-analytics-headline"><div><div class="cg-analytics-title">'+esc(t('Inteligência por produto'))+'</div><div class="cg-analytics-sub">'+esc(t('Leitura integrada do estoque, execução, fila, concentração e rotas'))+'</div></div></div><div class="cg-product-selector">'+buttons+'</div></div><div class="cg-analytics-empty cg-empty">'+esc(t('Sem dados para este produto e filtros.'))+'</div>';analyticsSig=sig;return;}
    const m=makeAnalyticsModel(data);currentAnalyticsModel=m;
    box.innerHTML='<div class="cg-analytics-head"><div class="cg-analytics-headline"><div><div class="cg-analytics-title">'+esc(t('Inteligência por produto'))+' · '+esc(t(product.label))+'</div><div class="cg-analytics-sub">'+esc(t('Leitura integrada do estoque, execução, fila, concentração e rotas'))+'</div></div><span class="cg-chip">'+fmtNum(data.length,0)+' '+esc(t(data.length===1?'carga':'cargas'))+'</span></div><div class="cg-product-selector" role="listbox">'+buttons+'</div></div>'+analyticsKpis(m)+analyticsStory(m)+'<div class="grid2 cg-analytics-grid"></div>';
    const grid=box.querySelector('.cg-analytics-grid'),defs=analyticsCardDefs(m),savedCards=(window.__SAVED__&&window.__SAVED__.cards)||{};
    defs.forEach(def=>{const c=document.createElement('div');c.className='p-card';c.dataset.card=def.id;const saved=restoreSavedAnalytics&&savedCards[def.id];const style=oldStyles[def.id]||(saved&&saved.style)||CG_CARD_STYLE;c.setAttribute('style',style);c.innerHTML=def.html;c.dataset.orig=def.html;c.dataset.style=style;grid.appendChild(c);wirePal(c);if(window.injectDynBtn)window.injectDynBtn(c);if(window.typoApplyCard)window.typoApplyCard(c);});
    restoreSavedAnalytics=false;analyticsSig=sig;
  }

  function historyDateLabel(iso){
    const p=fmtDate(iso);if(lang()===EN)return p.replace(/, 2026$/,'');return p.replace('/2026','');
  }
  function makeHistoryModel(){
    const H=[...history].sort((a,b)=>a.date.localeCompare(b.date));
    const max=H.reduce((m,x)=>Math.max(m,x.activeQty||0),0),U=analyticsUnit(max||1),sv=v=>(Number(v)||0)/U.div;
    const x=H.map(h=>historyDateLabel(h.date));
    const statusKeys=['WTNG','LDNG','DISCH'];
    const topPorts=[...new Set(H.flatMap(h=>Object.keys(h.activePorts||{})))].map(p=>({p,avg:H.reduce((s,h)=>s+Number((h.activePorts||{})[p]||0),0)/Math.max(H.length,1)})).sort((a,b)=>b.avg-a.avg).slice(0,5).map(o=>o.p);
    const delta=H.map((h,i)=>i&&H[i-1].activeQty?((h.activeQty/H[i-1].activeQty)-1)*100:0);
    return {H,U,sv,x,statusKeys,topPorts,delta};
  }
  function historyCardDefs(m){
    const src=t('Fonte: Cargonavi · posições diárias anexadas'),chipsStatus=cgChips([[statusLabel('WTNG'),'--c3'],[statusLabel('LDNG'),'--c1'],[statusLabel('DISCH'),'--c6']]);
    const statusSeries=m.statusKeys.map(k=>({name:statusLabel(k),vr:CG_STATUS_VAR[k],values:m.H.map(h=>m.sv((h.byStatus||{})[k]||0))}));
    const cargoSeries=[
      {name:t('Soja'),vr:'--c2',values:m.H.map(h=>m.sv((h.activeCargo||{}).SB||0))},
      {name:t('Milho'),vr:'--c3',values:m.H.map(h=>m.sv((h.activeCargo||{}).MZ||0))},
      {name:t('Outros'),vr:'--c4',values:m.H.map(h=>m.sv((h.activeCargo||{}).OTHER||0))}
    ];
    const portVars=['--c2','--c1','--c3','--c6','--c7'];
    const portSeries=m.topPorts.map((p,i)=>({v:portVars[i],pts:m.H.map(h=>m.sv((h.activePorts||{})[p]||0))}));
    return [
      {id:'cgh1',html:mdicCardHTML(t('Volume em operação por data'),t('Série comparável: aguardando + em carregamento + descarga'),cgChips([[t('Volume em operação'),'--c1']]),mdicLines('cgh1',[{v:'--c1',pts:m.H.map(h=>m.sv(h.activeQty))}],m.x,m.U.dec),src,m.U.label)},
      {id:'cgh2',html:mdicCardHTML(t('Composição operacional'),t('Volume ativo por status em cada posição'),chipsStatus,cgStackedSvg('cgh2',m.x,statusSeries,m.U.dec,false),src,m.U.label)},
      {id:'cgh3',html:mdicCardHTML(t('Mix agrícola do pipeline'),t('Soja, milho e demais cargas ativas'),cgChips([[t('Soja'),'--c2'],[t('Milho'),'--c3'],[t('Outros'),'--c4']]),cgStackedSvg('cgh3',m.x,cargoSeries,m.U.dec,false),src,m.U.label)},
      {id:'cgh4',html:mdicCardHTML(t('Escalas ativas'),t('Contagem deduplicada de escalas por posição'),cgChips([[t('Escalas'),'--c2']]),mdicLines('cgh4',[{v:'--c2',pts:m.H.map(h=>h.activeCalls)}],m.x,0),src,t('escalas'))},
      {id:'cgh5',nodyn:true,html:mdicCardHTML(t('Variação entre posições'),t('Mudança percentual do volume em operação'),cgChips([[t('alta'),'--c1'],[t('queda'),'--c3']]),mdicDelta('cgh5',m.x.map((x,i)=>[x,m.delta[i]])),src,'%')},
      {id:'cgh6',html:mdicCardHTML(t('Portos no tempo'),t('Cinco maiores médias do volume em operação'),m.topPorts.map((p,i)=>[cgShortPort(p),portVars[i],CG_HEX[[2,1,3,6,7][i]]]),mdicLines('cgh6',portSeries,m.x,m.U.dec),src,m.U.label)}
    ];
  }
  function historySpecs(card){
    if(!historyModel)return {};const m=historyModel,c=n=>cardColor(card,n),un=' '+m.U.label;
    return {
      cgh1:{kind:'line',x:m.x,series:[{n:t('Volume em operação'),c:c(1),v:m.H.map(h=>m.sv(h.activeQty))}],fmt:m.U.dec,unit:un},
      cgh2:{kind:'bars',stacked:true,x:m.x,series:[{n:statusLabel('WTNG'),c:c(3),v:m.H.map(h=>m.sv((h.byStatus||{}).WTNG||0))},{n:statusLabel('LDNG'),c:c(1),v:m.H.map(h=>m.sv((h.byStatus||{}).LDNG||0))},{n:statusLabel('DISCH'),c:c(6),v:m.H.map(h=>m.sv((h.byStatus||{}).DISCH||0))}],fmt:m.U.dec,unit:un},
      cgh3:{kind:'bars',stacked:true,x:m.x,series:[{n:t('Soja'),c:c(2),v:m.H.map(h=>m.sv((h.activeCargo||{}).SB||0))},{n:t('Milho'),c:c(3),v:m.H.map(h=>m.sv((h.activeCargo||{}).MZ||0))},{n:t('Outros'),c:c(4),v:m.H.map(h=>m.sv((h.activeCargo||{}).OTHER||0))}],fmt:m.U.dec,unit:un},
      cgh4:{kind:'line',x:m.x,series:[{n:t('Escalas'),c:c(2),v:m.H.map(h=>h.activeCalls)}],fmt:0,unit:' '+t('escalas')},
      cgh6:{kind:'line',x:m.x,series:m.topPorts.map((p,i)=>({n:cgShortPort(p),c:c([2,1,3,6,7][i]),v:m.H.map(h=>m.sv((h.activePorts||{})[p]||0))})),fmt:m.U.dec,unit:un}
    };
  }
  function historyTable(m){
    const head=['Posição','Linhas','Volume bruto','Volume em operação','Escalas ativas','Aguardando','Carregando','Descarga'];
    const body=m.H.map(h=>'<tr><td><strong>'+fmtDate(h.date)+'</strong></td><td class="cg-num">'+fmtNum(h.rows,0)+'</td><td class="cg-num">'+fmtVol(h.totalQty)+'</td><td class="cg-num">'+fmtVol(h.activeQty)+'</td><td class="cg-num">'+fmtNum(h.activeCalls,0)+'</td><td class="cg-num">'+fmtVol((h.byStatus||{}).WTNG||0)+'</td><td class="cg-num">'+fmtVol((h.byStatus||{}).LDNG||0)+'</td><td class="cg-num">'+fmtVol((h.byStatus||{}).DISCH||0)+'</td></tr>').join('');
    return '<div class="cg-table-wrap"><table class="cg-table"><thead><tr>'+head.map(x=>'<th>'+esc(t(x))+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>';
  }
  function renderHistory(){
    const dash=$('cg-dashboard');if(!dash||!history.length)return;
    const m=makeHistoryModel();historyModel=m;const first=m.H[0],last=m.H[m.H.length-1],change=first.activeQty?((last.activeQty/first.activeQty)-1)*100:0;
    const kp='<div class="cg-kpis">'+
      kpi('Posições',fmtNum(m.H.length,0),fmtDate(first.date)+' → '+fmtDate(last.date),'#1A3A5C')+
      kpi('Volume em operação',fmtVol(last.activeQty),t('Última posição'),'#0D9488')+
      kpi('Variação no período',(change>=0?'+':'')+fmtPct(change),t('Sobre a primeira posição'),change>=0?'#0D9488':'#B5963E')+
      kpi('Escalas ativas',fmtNum(last.activeCalls,0),fmtNum(last.activeVessels,0)+' '+t('navios'),'#4C7FA5')+
      kpi('Soja ativa',fmtVol((last.activeCargo||{}).SB||0),last.activeQty?fmtPct(((last.activeCargo||{}).SB||0)/last.activeQty*100):'0%','#1A3A5C')+
      kpi('Cobertura comparável',t('Volume em operação'),t('Embarques reportados fora da tendência'),'#B5963E')+'</div>';
    const story='<div class="cg-story"><div class="cg-story-item"><b>'+esc(t('Controle de comparabilidade'))+'</b><span>'+esc(t('Em 04/08 e 04/11 o relatório reduziu a retenção de navios já zarpados. Por isso, a tendência usa somente aguardando + em carregamento + descarga.'))+'</span></div><div class="cg-story-item"><b>'+esc(t('Fotografia atual'))+'</b><span>'+esc(t('A aba Visão Geral continua mostrando todos os status da posição mais recente.'))+'</span></div></div>';
    dash.innerHTML=kp+story+'<div class="grid2 cg-analytics-grid"></div><div class="cg-grid">'+card('Auditoria por posição','Valores usados na série histórica',historyTable(m),'cg-wide')+'</div>';
    const grid=dash.querySelector('.cg-analytics-grid'),saved=(window.__SAVED__&&window.__SAVED__.cards)||{};
    historyCardDefs(m).forEach(def=>{const cd=document.createElement('div');cd.className='p-card'+(def.nodyn?' nodyn':'');cd.dataset.card=def.id;const s=saved[def.id],style=(s&&s.style)||CG_CARD_STYLE;cd.setAttribute('style',style);cd.innerHTML=def.html;cd.dataset.orig=def.html;cd.dataset.style=style;grid.appendChild(cd);wirePal(cd);if(window.injectDynBtn)window.injectDynBtn(cd);if(window.typoApplyCard)window.typoApplyCard(cd);});
  }
  function exportHistoryCsv(){
    const cols=['Data','Linhas','Volume bruto t','Volume em operação t','Escalas ativas','Navios ativos','WTNG t','LDNG t','DISCH t','Soja ativa t','Milho ativo t','Outros ativos t'];
    const data=history.map(h=>[h.date,h.rows,h.totalQty,h.activeQty,h.activeCalls,h.activeVessels,(h.byStatus||{}).WTNG||0,(h.byStatus||{}).LDNG||0,(h.byStatus||{}).DISCH||0,(h.activeCargo||{}).SB||0,(h.activeCargo||{}).MZ||0,(h.activeCargo||{}).OTHER||0]);
    const quote=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',lines=[cols,...data].map(r=>r.map(quote).join(';'));
    const blob=new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='cargonavi_historico_'+history[0].date+'_'+history[history.length-1].date+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  function render(){
    if(!rows.length)return;
    const isAnalytics=state.tab==='analytics',isHistory=state.tab==='history';
    const dash=$('cg-dashboard'),ana=$('cg-analytics-dashboard');if(!dash||!ana)return;
    const controls=['cg-search','cg-port','cg-cargo','cg-status-filter','cg-charterer','cg-destination','cg-clear'];
    controls.forEach(id=>{const el=$(id);if(el)el.disabled=isHistory||(id==='cg-cargo'&&isAnalytics);});
    document.querySelectorAll('[data-cg-tab]').forEach(b=>b.classList.toggle('on',b.dataset.cgTab===state.tab));
    dash.style.display=isAnalytics?'none':'block';ana.style.display=isAnalytics?'block':'none';
    if(isHistory){const res=$('cg-results');if(res)res.textContent=fmtNum(history.length,0)+' '+t('posições');renderHistory();return;}
    const data=isAnalytics?analyticsRows():filtered(),calls=new Set(data.map(callKey)).size,res=$('cg-results');
    if(res)res.textContent=fmtNum(calls,0)+' '+t(calls===1?'escala':'escalas')+' · '+fmtNum(data.length,0)+' '+t(data.length===1?'carga':'cargas');
    if(isAnalytics){renderAnalytics(data);return;}
    if(state.tab==='vessels'){dash.innerHTML=renderKpis(data)+renderVessels(data);}
    else{
      const defs=cgTabDefs(data),saved=(window.__SAVED__&&window.__SAVED__.cards)||{};
      dash.innerHTML=renderKpis(data)+'<div class="grid2 cg-analytics-grid"></div>';
      const grid=dash.querySelector('.cg-analytics-grid');
      defs.forEach(def=>{const cd=document.createElement('div');cd.className='p-card';cd.dataset.card=def.id;const s=saved[def.id];let style=(s&&s.style)||CG_CARD_STYLE;style=style.replace(/;grid-column:span 2/g,'');if(def.wide)style+=';grid-column:span 2';cd.setAttribute('style',style);cd.innerHTML=def.html;cd.dataset.orig=def.html;cd.dataset.style=style;grid.appendChild(cd);wirePal(cd);if(window.injectDynBtn)window.injectDynBtn(cd);if(window.typoApplyCard)window.typoApplyCard(cd);});
    }
  }
  function exportCsv(){
    if(state.tab==='history'){exportHistoryCsv();return;}
    const data=sortRows(state.tab==='analytics'?analyticsRows():filtered()),cols=lang()===EN?['Port','Vessel','ARR / ETA','ETB','ETS','Status','Quantity t','Commodity','Charterer','Destination','Berth']:['Porto','Navio','Chegada / previsão','Previsão de atracação','Previsão de saída','Status','Quantidade t','Commodity','Trader','Destino','Berço'];
    const quote=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
    const lines=[cols,data.map(r=>[r.port,r.vessel,r.arrEta,r.etb,r.ets,statusLabel(r.status),Number.isFinite(r.quantity)?r.quantity:r.quantityNote,r.cargo,r.chartererNorm,r.destinationNorm,r.berth])].flatMap((x,i)=>i===1?x:[x]).map(r=>r.map(quote).join(';'));
    const blob=new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='cargonavi_lineup_filtrado_'+(sourceMeta?.snapshotDate||'snapshot')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  function bind(){
    const map={cgPort:'port',cgCargo:'cargo',cgStatusFilter:'status',cgCharterer:'charterer',cgDestination:'destination'};
    ['cg-port','cg-cargo','cg-status-filter','cg-charterer','cg-destination'].forEach(id=>$(id)?.addEventListener('change',e=>{state[map[e.target.id.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]]=e.target.value;state.page=1;render();}));
    $('cg-search')?.addEventListener('input',e=>{state.search=e.target.value;state.page=1;render();});
    $('cg-clear')?.addEventListener('click',()=>{Object.assign(state,{search:'',port:'',cargo:'',status:'',charterer:'',destination:'',page:1});$('cg-search').value='';populateFilters();render();});
    $('cg-export')?.addEventListener('click',exportCsv);
    document.querySelector('.cg-tabs')?.addEventListener('click',e=>{const b=e.target.closest('[data-cg-tab]');if(!b)return;state.tab=b.dataset.cgTab;state.page=1;render();});
    $('cg-analytics-dashboard')?.addEventListener('click',e=>{const b=e.target.closest('[data-cg-product]');if(!b||b.dataset.cgProduct===state.analyticsProduct)return;state.analyticsProduct=b.dataset.cgProduct;state.page=1;analyticsSig='';render();});
    $('cg-dashboard')?.addEventListener('click',e=>{const s=e.target.closest('[data-cg-sort]');if(s){const f=s.dataset.cgSort;if(state.sort===f)state.dir*=-1;else{state.sort=f;state.dir=1;}render();return;}const p=e.target.closest('[data-cg-page]');if(p&&!p.disabled){state.page+=p.dataset.cgPage==='next'?1:-1;render();}});
    $('lang-switch')?.addEventListener('click',()=>setTimeout(()=>{setStatic();populateFilters();render();},0));
  }
  function wrapExport(){
    const b=$('opt-export');if(!b||typeof b.onclick!=='function'||b.dataset.cgWrapped)return;const raw=b.onclick;b.dataset.cgWrapped='1';
    b.onclick=function(){const wanted=lang();if(wanted===EN){forcedLang=PT;setStatic();populateFilters();render();}try{return raw.apply(this,arguments);}finally{forcedLang=null;if(wanted===EN){setStatic();populateFilters();render();}}};
  }
  async function load(){
    const b64=$('cargonavi-data')?.textContent.trim();if(!b64)throw new Error('empty payload');
    const bin=atob(b64),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    if(typeof DecompressionStream==='undefined')throw new Error('gzip unsupported');
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return JSON.parse(await new Response(stream).text());
  }
  load().then(payload=>{
    sourceMeta=payload;history=payload.history||[];
    window.CG_LINEUP_PAYLOAD=payload;window.dispatchEvent(new Event("brz:cargo-ready"));
    rows=payload.rows.map(r=>Object.assign(r,{chartererNorm:normCharterer(r.charterer),destinationNorm:normDestination(r.destination)}));
    setStatic();populateFilters();if($('cg-search'))$('cg-search').value=state.search;bind();render();wrapExport();
  }).catch(()=>{const d=$('cg-dashboard');if(d)d.innerHTML='<div class="cg-empty">'+esc(t('Não foi possível abrir a base Cargonavi neste navegador.'))+'</div>';setStatic();});
})();
