
const LOGO_HREF=document.querySelector('#brzlogo image').getAttribute('href');
const EDIT=()=>document.body.classList.contains('edit');
function show(id){
  const cur=document.querySelector('.screen.on');
  if(cur&&cur.id==='scr-base'&&id!=='scr-base'&&typeof dbSync==='function'){
    dbSync();
    if(window.dynAllOff)window.dynAllOff();
  }
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('on'));
  const next=document.getElementById(id);if(next)next.classList.add('on');
  document.querySelectorAll('.topmenu button').forEach(b=>b.classList.toggle('active',b.dataset.go===id));
  window.scrollTo(0,0);
}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]'); if(g && !moved) show(g.dataset.go);});

/* ══════ v30_10: MDIC — motor multi-card (UF/Porto/País/Fluxos) ══════ */
// MDIC loaded from data/mdic-legacy.js

const MDIC_PRODS=["Soja","Milho","Farelo","Óleo","Algodão","Bovino","DDG","Trigo","Açúcar","Café","Frango","Laranja","Suíno"];
const MDIC_SUBS=[['geral','Visão Geral'],['portos','Portos'],['dest','Destinos'],['fluxo','UF & Fluxos']];
const MDIC_ARCO=['São Luís','Itaqui','Barcarena','Vila do Conde','Belém','Santarém','Manaus','Santana','Porto Velho','Itacoatiara','Bonfim'];
const MDIC_PORT_ALIASES={
  'Chui':'Chuí','Corumba':'Corumbá','Foz Do Iguacu':'Foz Do Iguaçu',
  'Dionisio Cerqueira':'Dionísio Cerqueira','Itaguai':'Itaguaí',
  'Jaguarao':'Jaguarão','Uberlandia':'Uberlândia'
};
function mdicMergeRec(dst,src){
  if(!dst)return JSON.parse(JSON.stringify(src));
  Object.keys(src||{}).forEach(k=>{
    if(k==='y'){
      dst.y=dst.y||{};
      Object.keys(src.y||{}).forEach(a=>dst.y[a]=(dst.y[a]||0)+(src.y[a]||0));
    }else if(Array.isArray(src[k])){
      const n=Math.max((dst[k]||[]).length,src[k].length),a=dst[k]||[];
      dst[k]=Array.from({length:n},(_,i)=>(a[i]||0)+(src[k][i]||0));
    }
  });
  return dst;
}
function mdicNormalizePorts(){
  MDIC_PRODS.forEach(prod=>{
    const D=MDIC[prod];if(!D)return;
    Object.keys(MDIC_PORT_ALIASES).forEach(old=>{
      const neo=MDIC_PORT_ALIASES[old];if(!D.porto[old])return;
      D.porto[neo]=mdicMergeRec(D.porto[neo],D.porto[old]);delete D.porto[old];
    });
    [['fup',1],['fpp',0]].forEach(([dim,side])=>{
      const out={};Object.keys(D[dim]||{}).forEach(route=>{
        const p=route.split('→');if(p.length===2)p[side]=MDIC_PORT_ALIASES[p[side]]||p[side];
        const key=p.join('→');out[key]=mdicMergeRec(out[key],D[dim][route]);
      });D[dim]=out;
    });
  });
}
mdicNormalizePorts();
let MDIC_CUR='Soja', MDIC_SUB='geral', MDIC_ANO='2026';
function mdicValY(dim,e,A,L,prod){const E=MDIC[prod][dim][e]||{};return A==='2026'?mdicYTD(E.m26,L):((E.y||{})[A]||0);}
function mdicValY1(dim,e,A,L,prod){const E=MDIC[prod][dim][e]||{};const A1=String(+A-1);return A==='2026'?mdicYTD(E.m25,L):((E.y||{})[A1]||0);}
function mdicTopAno(prod,dim,A,L,n){return Object.keys(MDIC[prod][dim]).filter(e=>e!=='Outros').map(e=>[e,mdicValY(dim,e,A,L,prod)]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);}
const MDIC_UFSIG={'Mato Grosso':'MT','Paraná':'PR','Rio Grande do Sul':'RS','Goiás':'GO','Mato Grosso do Sul':'MS','Minas Gerais':'MG','São Paulo':'SP','Bahia':'BA','Tocantins':'TO','Maranhão':'MA','Piauí':'PI','Santa Catarina':'SC','Pará':'PA','Rondônia':'RO','Distrito Federal':'DF','Amazonas':'AM','Acre':'AC','Roraima':'RR','Amapá':'AP','Ceará':'CE','Pernambuco':'PE','Alagoas':'AL','Sergipe':'SE','Paraíba':'PB','Rio Grande do Norte':'RN','Espírito Santo':'ES','Rio de Janeiro':'RJ'};
const MDIC_MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function mdicFmt(v,d){return v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});}
function mdicNice(v){if(v<=0)return 1;const p=Math.pow(10,Math.floor(Math.log10(v)));for(const s of[1,1.5,2,2.5,3,4,5,6,8,10]){if(s*p>=v)return s*p;}return 10*p;}
function mdicUnit(prod){let mx=0;Object.values(MDIC[prod].m).forEach(a=>{const s=a.reduce((x,y)=>x+y,0);if(s>mx)mx=s;});return mx>=5000?['Mi t',1000,1]:['mil t',1,0];}
function mdicLastM(prod){const explicit=(MDIC[prod]||{}).cutoffMonth;if(explicit>=1&&explicit<=12)return explicit-1;const a=MDIC[prod].m['2026']||[];let L=-1;for(let i=0;i<12;i++)if(a[i]>0)L=i;return Math.max(L,0);}
function mdicYears(){const y=[];for(let a=2012;a<=2026;a++)y.push(String(a));return y;}
function mdicTotY(prod,y){const a=MDIC[prod].m[y];return a?a.reduce((x,c)=>x+c,0):0;}
function mdicYTD(arr,L){return (arr||[]).slice(0,L+1).reduce((x,y)=>x+y,0);}
function mdicSvgOpen(lbl){return '<svg viewBox="0 0 405 176" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+lbl+'"><use href="#brzlogo" x="140" y="29" width="140" height="115" opacity="0.25"></use>';}
function mdicAxis(mx,dec){let s='<line class="axis0" x1="24" y1="160" x2="397" y2="160"></line>';for(let i=0;i<=4;i++){const v=mx*i/4,y=160-146*i/4;s+='<text class="ytick etext" x="20" y="'+(y+2.5).toFixed(1)+'" text-anchor="end">'+mdicFmt(v,dec>0&&mx<10?1:0)+'</text>';}return s;}
function mdicYrSel(A){return '<select class="mdic-yr" title="Ano">'+mdicYears().map(a=>'<option value="'+a+'"'+(a===A?' selected':'')+'>'+a+'</option>').join('')+'</select>';}
function mdicCardHTML(t,s,chips,svg,fL,fR,yrSel){
  const lg=chips.length?'<div class="lg">'+chips.map(c=>'<span><input type="color" class="lgc" data-var="'+c[1]+'" value="'+c[2]+'" title="Cor da série"><b class="etext">'+c[0]+'</b></span>').join('')+'</div>':'';
  return '<div class="p-card-h"><div style="min-width:0"><div class="p-card-t etext">'+t+'</div><div class="p-card-s etext">'+s+'</div></div><div class="cardtools">'+lg+(yrSel||'')+'<div class="pal"><button class="mini png" title="Baixar PNG">\u2934</button><button class="mini rst" title="Restaurar card">\u21ba</button></div></div></div><div class="chart">'+svg+'</div><div class="foot"><span class="etext">'+fL+'</span><span class="etext">'+fR+'</span></div>';
}
/* ── builders ── */
function mdicBars(lbl,items,vr,dec){ // items:[label,valor]
  const mx=mdicNice(Math.max.apply(null,items.map(i=>i[1]).concat([0.001])));
  let s=mdicSvgOpen(lbl)+mdicAxis(mx,dec);
  const n=items.length,step=373/n,bw=Math.min(22,step*0.6);
  items.forEach((it,i)=>{const v=it[1],h=146*v/mx,x=24+i*step+(step-bw)/2,y=160-h;
    s+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+Math.max(h,0.5).toFixed(1)+'" rx="1.5" fill="var('+vr+')"></rect>';
    s+='<text class="val etext" x="'+(x+bw/2).toFixed(1)+'" y="'+(y-3).toFixed(1)+'" text-anchor="middle">'+mdicFmt(v,dec)+'</text>';
    s+='<text class="xlab etext" x="'+(x+bw/2).toFixed(1)+'" y="172" text-anchor="middle">'+it[0]+'</text>';});
  return s+'</svg>';
}
function mdicLines(lbl,series,xlabs,dec,suf){
  let mx=0;series.forEach(sr=>sr.pts.forEach(p=>{if(p!=null&&p>mx)mx=p;}));mx=mdicNice(mx);
  let s=mdicSvgOpen(lbl)+ (suf==='%'? (function(){let t='<line class="axis0" x1="24" y1="160" x2="397" y2="160"></line>';for(let i=0;i<=4;i++){const v=mx*i/4,y=160-146*i/4;t+='<text class="ytick etext" x="20" y="'+(y+2.5).toFixed(1)+'" text-anchor="end">'+mdicFmt(v,0)+'%</text>';}return t;})() : mdicAxis(mx,dec));
  const n=xlabs.length,step=373/n;
  xlabs.forEach((x,i)=>{if(x!=null&&x!=='')s+='<text class="xlab etext" x="'+(24+(i+0.5)*step).toFixed(1)+'" y="172" text-anchor="middle">'+x+'</text>';});
  series.forEach(sr=>{const pts=[];sr.pts.forEach((p,i)=>{if(p==null)return;pts.push((24+(i+0.5)*step).toFixed(1)+','+(160-146*p/mx).toFixed(1));});
    if(pts.length)s+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="var('+sr.v+')" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></polyline>';});
  return s+'</svg>';
}
function mdicPares(lbl,ents,dec){ // ents:[label,v25,v26]
  const mx=mdicNice(Math.max.apply(null,ents.map(e=>Math.max(e[1],e[2])).concat([0.001])));
  let s=mdicSvgOpen(lbl)+mdicAxis(mx,dec);
  const n=ents.length,step=373/n,bw=Math.min(16,(step-10)/2);
  ents.forEach((e,i)=>{const cx=24+i*step+step/2;
    [[e[1],'--c4',-bw-1],[e[2],'--c1',1]].forEach(pr=>{
      const h=146*pr[0]/mx,x=cx+pr[2],y=160-h;
      s+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+Math.max(h,0.5).toFixed(1)+'" rx="1.5" fill="var('+pr[1]+')"></rect>';
      s+='<text class="val etext" x="'+(x+bw/2).toFixed(1)+'" y="'+(y-3).toFixed(1)+'" text-anchor="middle">'+mdicFmt(pr[0],dec)+'</text>';});
    s+='<text class="xlab etext" x="'+cx.toFixed(1)+'" y="172" text-anchor="middle">'+e[0]+'</text>';});
  return s+'</svg>';
}
function mdicDelta(lbl,items){ // items:[label,pct]
  let mx=0;items.forEach(it=>{const a=Math.abs(it[1]);if(a>mx)mx=a;});mx=mdicNice(mx);
  const y0=87;
  let s=mdicSvgOpen(lbl)+'<line class="axis0" x1="24" y1="'+y0+'" x2="397" y2="'+y0+'"></line>';
  [[mx,14],[0,y0],[-mx,160]].forEach(t=>{s+='<text class="ytick etext" x="20" y="'+(t[1]+2.5)+'" text-anchor="end">'+(t[0]>0?'+':'')+mdicFmt(t[0],0)+'%</text>';});
  const n=items.length,step=373/n,bw=Math.min(20,step*0.55);
  items.forEach((it,i)=>{const v=it[1],h=73*Math.abs(v)/mx,x=24+i*step+(step-bw)/2,y=v>=0?y0-h:y0;
    s+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+Math.max(h,0.5).toFixed(1)+'" rx="1.5" fill="var('+(v>=0?'--c1':'--c3')+')"></rect>';
    s+='<text class="val etext" x="'+(x+bw/2).toFixed(1)+'" y="'+(v>=0?(y-3):(y0+h+9)).toFixed(1)+'" text-anchor="middle">'+(v>=0?'+':'\u2212')+mdicFmt(Math.abs(v),0)+'%</text>';
    s+='<text class="xlab etext" x="'+(x+bw/2).toFixed(1)+'" y="172" text-anchor="middle">'+it[0]+'</text>';});
  return s+'</svg>';
}
function mdicStack(lbl,years,rows){ // rows: [fracLider,fracTop,fracResto] por ano
  let s=mdicSvgOpen(lbl)+'<line class="axis0" x1="24" y1="160" x2="397" y2="160"></line>';
  [[100,14],[75,50.5],[50,87],[25,123.5],[0,160]].forEach(t=>{s+='<text class="ytick etext" x="20" y="'+(t[1]+2.5)+'" text-anchor="end">'+t[0]+'%</text>';});
  const n=years.length,step=373/n,bw=Math.min(20,step*0.62),vars=['--c2','--c1','--c5'];
  years.forEach((a,i)=>{const x=24+i*step+(step-bw)/2;let y=160;
    rows[i].forEach((f,k)=>{const h=146*f;y-=h;
      s+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+Math.max(h,0.3).toFixed(1)+'" fill="var('+vars[k]+')"></rect>';});
    s+='<text class="val etext" x="'+(x+bw/2).toFixed(1)+'" y="'+(160-146*rows[i][0]/2+2.5).toFixed(1)+'" text-anchor="middle" fill="#fff" style="fill:#fff">'+Math.round(rows[i][0]*100)+'</text>';
    s+='<text class="xlab etext" x="'+(x+bw/2).toFixed(1)+'" y="172" text-anchor="middle">'+a+'</text>';});
  return s+'</svg>';
}
function mdicUfPieData(prod,L){
  const colors=[2,1,3,6,7,8,5];
  const ranked=Object.keys(MDIC[prod].uf||{}).filter(e=>e!=='Outros').map(e=>({
    full:e,n:MDIC_UFSIG[e]||(e.indexOf('Declarada')>=0?'N/D':mdicShort(e)),v:mdicValY('uf',e,'2026',L,prod)
  })).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);
  const items=ranked.slice(0,6);
  const rest=ranked.slice(6).reduce((s,x)=>s+x.v,0)+mdicValY('uf','Outros','2026',L,prod);
  if(rest>0)items.push({full:'Outros',n:'Outros',v:rest});
  return items.map((x,i)=>({...x,ci:colors[Math.min(i,colors.length-1)]}));
}
function mdicPieCalloutLayout(values,cx,cy,R){
  const tot=values.reduce((s,v)=>s+v,0),out=[];
  let a=-Math.PI/2;
  values.forEach((v,i)=>{
    const share=tot>0?v/tot:0,b=a+2*Math.PI*share;
    const m=values.length===1?-Math.PI/2:a+(b-a)/2;
    const side=Math.cos(m)>=0?'right':'left';
    out.push({i,a,b,m,share,side,wantY:cy+(R+17)*Math.sin(m),y:cy});
    a=b;
  });
  ['left','right'].forEach(side=>{
    const g=out.filter(q=>q.side===side).sort((x,y)=>x.wantY-y.wantY);
    if(!g.length)return;
    const minY=12,maxY=164,step=Math.min(24,(maxY-minY)/Math.max(g.length-1,1));
    g.forEach((q,i)=>{q.y=Math.max(minY,q.wantY,i?g[i-1].y+step:minY);});
    if(g[g.length-1].y>maxY){g[g.length-1].y=maxY;for(let i=g.length-2;i>=0;i--)g[i].y=Math.min(g[i].y,g[i+1].y-step);}
    if(g[0].y<minY){const d=minY-g[0].y;g.forEach(q=>q.y+=d);}
  });
  return out;
}
function mdicPie(lbl,items,U){ // items: [sigla, volume, variável de cor]
  const tot=items.reduce((s,it)=>s+it[1],0);
  let s=mdicSvgOpen(lbl);
  if(tot<=0)return s+'</svg>';
  const cx=202.5,cy=88,R=55,bw=58,bh=21;
  const pt=(ang,rr=R)=>(cx+rr*Math.cos(ang)).toFixed(2)+','+(cy+rr*Math.sin(ang)).toFixed(2);
  const layout=mdicPieCalloutLayout(items.map(it=>it[1]),cx,cy,R);
  items.forEach((it,i)=>{
    const q=layout[i],share=q.share,lg=(q.b-q.a)>Math.PI?1:0;
    if(items.length===1)s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="var('+it[2]+')"><title>'+it[0]+': '+mdicFmt(it[1],U[2])+' '+U[0]+' · 100%</title></circle>';
    else s+='<path d="M'+cx+','+cy+' L'+pt(q.a)+' A'+R+','+R+' 0 '+lg+' 1 '+pt(q.b)+' Z" fill="var('+it[2]+')" stroke="#fff" stroke-width="1"><title>'+it[0]+': '+mdicFmt(it[1],U[2])+' '+U[0]+' · '+mdicFmt(share*100,1)+'%</title></path>';
  });
  layout.forEach(q=>{const it=items[q.i],right=q.side==='right';
    const start=pt(q.m),elbow=pt(q.m,R+9),bx=right?343:4,edge=right?bx:bx+bw;
    s+='<polyline points="'+start+' '+elbow+' '+edge.toFixed(1)+','+q.y.toFixed(1)+'" fill="none" stroke="#111" stroke-width="0.8" stroke-linejoin="round"></polyline>';
    s+='<rect x="'+bx+'" y="'+(q.y-bh/2).toFixed(1)+'" width="'+bw+'" height="'+bh+'" fill="#fff" stroke="#111" stroke-width="0.8"></rect>';
    s+='<text class="xlab etext" x="'+(bx+bw/2)+'" y="'+(q.y-2).toFixed(1)+'" text-anchor="middle" style="font-weight:700">'+it[0]+'</text>';
    s+='<text class="val etext" x="'+(bx+bw/2)+'" y="'+(q.y+7).toFixed(1)+'" text-anchor="middle" style="font-weight:700">'+mdicFmt(q.share*100,1)+'%</text>';
  });
  return s+'</svg>';
}
function mdicHeat(lbl,prod,U){
  const anos=mdicYears().filter(a=>+a>=2019);
  let mx=0;anos.forEach(a=>(MDIC[prod].m[a]||[]).forEach(v=>{if(v>mx)mx=v;}));
  const rh=146/anos.length,cw=373/12;
  let s=mdicSvgOpen(lbl);
  anos.forEach((a,r)=>{
    s+='<text class="ytick etext" x="20" y="'+(14+r*rh+rh/2+2.5).toFixed(1)+'" text-anchor="end">'+a+'</text>';
    const arr=MDIC[prod].m[a]||[];
    for(let c=0;c<12;c++){const v=arr[c]||0;
      s+='<rect x="'+(24+c*cw+0.5).toFixed(1)+'" y="'+(14+r*rh+0.5).toFixed(1)+'" width="'+(cw-1).toFixed(1)+'" height="'+(rh-1).toFixed(1)+'" fill="var(--c1)" fill-opacity="'+(v>0?(0.08+0.92*v/mx).toFixed(2):'0.03')+'"><title>'+a+' '+MDIC_MESES[c]+': '+mdicFmt(v/U[1],U[2])+' '+U[0]+'</title></rect>';}});
  MDIC_MESES.forEach((m,c)=>{s+='<text class="xlab etext" x="'+(24+c*cw+cw/2).toFixed(1)+'" y="172" text-anchor="middle">'+m+'</text>';});
  return s+'</svg>';
}
/* ── seleção de entidades ── */
function mdicTopEnts(prod,dim,by,n){
  const D=MDIC[prod][dim];
  return Object.keys(D).filter(e=>e!=='Outros').map(e=>{
    let k=0;
    if(by==='y25')k=(D[e].y||{})['2025']||0;
    else if(by==='ytd26')k=mdicYTD(D[e].m26,mdicLastM(prod));
    else k=Object.values(D[e].y||{}).reduce((x,y)=>x+y,0);
    return [e,k];
  }).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);
}
function mdicShort(e){return e.length>13?e.slice(0,12)+'\u2026':e;}
/* ── catálogo de cards ── */
function mdicDefs(prod){
  const U=mdicUnit(prod),L=mdicLastM(prod);
  const A=MDIC_ANO,A1=String(+A-1),ytd=A==='2026';
  const per=ytd?('jan\u2013'+MDIC_MESES[L]):'ano cheio';
  const perLbl=ytd?('YTD jan\u2013'+MDIC_MESES[L]):('ano cheio '+A);
  const fonte='Fonte: MDIC/Comex Stat \u00b7 '+prod;
  const anos=mdicYears(), anosLab=anos;
  const cT=[['Total','--c2','#1A3A5C']];
  const cYr=[['2022','--c8','#C9AD6B'],['2023','--c5','#CBD5E1'],['2024','--c4','#94A3B8'],['2025','--c2','#1A3A5C'],['2026','--c1','#0D9488']];
  const cPar=[[A1+' ('+per+')','--c4','#94A3B8'],[A+' ('+per+')','--c1','#0D9488']];
  const cPN=[['alta','--c1','#0D9488'],['queda','--c3','#B5963E']];
  const T5V=['--c2','--c1','--c3','--c6','--c7'], T5C=['#1A3A5C','#0D9488','#B5963E','#4C7FA5','#63B3A4'];
  const yrSeries=(getPts)=>[['22','m22','--c8'],['23','m23','--c5'],['24','m24','--c4'],['25','m25','--c2'],['26','m26','--c1']].map(y=>({v:y[2],pts:getPts(y[1],y[0])}));
  const D={};
  /* m1 anual */
  D.m1=['Exporta\u00e7\u00e3o anual','Em '+U[0]+' \u00b7 2012\u20132026 (2026 at\u00e9 '+MDIC_MESES[L]+')',cT,
    mdicBars('anual',anos.map(a=>[a,mdicTotY(prod,a)/U[1]]),'--c2',U[2]),U[0]];
  /* m2 sazonalidade geral */
  D.m2=['Sazonalidade mensal','Em '+U[0]+' \u00b7 2022\u20132026',cYr,
    mdicLines('sazonal',yrSeries((mk,yy)=>{const arr=MDIC[prod].m['20'+yy]||[];const lim=yy==='26'?L:11;return arr.map((v,i)=>i<=lim?v/U[1]:null);}),MDIC_MESES,U[2]),U[0]];
  /* m6 acumulado */
  D.m6=['Acumulado no ano','Em '+U[0]+' \u00b7 soma jan\u2192dez',cYr,
    mdicLines('acumulado',yrSeries((mk,yy)=>{const arr=MDIC[prod].m['20'+yy]||[];const lim=yy==='26'?L:11;let c=0;return arr.map((v,i)=>{if(i>lim)return null;c+=v;return c/U[1];});}),MDIC_MESES,U[2]),U[0]];
  /* m7 variação anual % (26 = YTD vs YTD) */
  D.m7=['Varia\u00e7\u00e3o anual','% vs ano anterior \u00b7 2026* = YTD '+per,cPN,
    mdicDelta('varanual',anos.slice(1).map(a=>{
      if(a==='2026'){const c=mdicYTD(MDIC[prod].m['2026'],L),pv=mdicYTD(MDIC[prod].m['2025'],L);return ['2026*',pv>0?(c/pv-1)*100:0];}
      const t=mdicTotY(prod,a),pv=mdicTotY(prod,String(+a-1));return [a,pv>0?(t/pv-1)*100:0];})),'%'];
  /* m20 heatmap */
  D.m20=['Mapa de calor mensal','Intensidade '+U[0]+' \u00b7 2019\u20132026',[['volume','--c1','#0D9488']],mdicHeat('heat',prod,U),U[0]];
  /* portos */
  const pTop=mdicTopAno(prod,'porto',A,L,7);
  D.m4=['Portos \u2014 '+A1+'\u00d7'+A,'Em '+U[0]+' \u00b7 '+perLbl,cPar,
    mdicPares('portosytd',pTop.map(e=>[mdicShort(e),mdicValY1('porto',e,A,L,prod)/U[1],mdicValY('porto',e,A,L,prod)/U[1]]),U[2]),U[0]];
  D.m8=['Ranking portos \u2014 '+A,perLbl+' \u00b7 Em '+U[0],cT,
    mdicBars('rankportos',pTop.map(e=>[mdicShort(e),mdicValY('porto',e,A,L,prod)/U[1]]),'--c2',U[2]),U[0]];
  const lead=pTop[0]||'—';
  D.m9=['Sazonalidade \u2014 '+lead,'Porto l\u00edder \u00b7 Em '+U[0],cYr,
    mdicLines('sazporto',yrSeries((mk,yy)=>{const arr=(MDIC[prod].porto[lead]||{})[mk]||[];const lim=yy==='26'?L:11;return MDIC_MESES.map((x,i)=>i<=lim?(arr[i]||0)/U[1]:null);}),MDIC_MESES,U[2]),U[0]];
  const arcoPts=anos.map(a=>{const t=mdicTotY(prod,a);if(t<=0)return null;
    let an=0;MDIC_ARCO.forEach(pp=>{const E=MDIC[prod].porto[pp];if(E)an+=(E.y||{})[a]||0;});return an/t*100;});
  D.m10=['Share Arco Norte','% do volume exportado \u00b7 anual',[['Arco Norte','--c1','#0D9488'],['Demais','--c4','#94A3B8']],
    mdicLines('arco',[{v:'--c1',pts:arcoPts},{v:'--c4',pts:arcoPts.map(v=>v==null?null:100-v)}],anosLab,0,'%'),'%'];
  const p5=mdicTopEnts(prod,'porto','y25',5);
  D.m11=['Evolu\u00e7\u00e3o top 5 portos','Em '+U[0]+' \u00b7 anual',p5.map((e,i)=>[mdicShort(e),T5V[i],T5C[i]]),
    mdicLines('top5portos',p5.map((e,i)=>({v:T5V[i],pts:anos.map(a=>((MDIC[prod].porto[e].y||{})[a]||0)/U[1])})),anosLab,U[2]),U[0]];
  D.m12=['Portos \u2014 varia\u00e7\u00e3o',''+A+' vs '+A1+' \u00b7 '+perLbl,cPN,
    mdicDelta('deltaportos',pTop.map(e=>{const a=mdicValY1('porto',e,A,L,prod),c2=mdicValY('porto',e,A,L,prod);return [mdicShort(e),a>0?(c2/a-1)*100:(c2>0?100:0)];})),'%'];
  /* destinos */
  const dTop=mdicTopAno(prod,'pais',A,L,7);
  D.m5=['Destinos \u2014 '+A1+'\u00d7'+A,'Em '+U[0]+' \u00b7 '+perLbl,cPar,
    mdicPares('paisesytd',dTop.map(e=>[mdicShort(e),mdicValY1('pais',e,A,L,prod)/U[1],mdicValY('pais',e,A,L,prod)/U[1]]),U[2]),U[0]];
  const liderP=mdicTopEnts(prod,'pais','all',1)[0]||'—';
  D.m13=['Share '+liderP,'% do volume total \u00b7 anual',[[liderP,'--c2','#1A3A5C']],
    mdicLines('sharelider',[{v:'--c2',pts:anos.map(a=>{const t=mdicTotY(prod,a);if(t<=0)return null;return (((MDIC[prod].pais[liderP]||{}).y||{})[a]||0)/t*100;})}],anosLab,0,'%'),'%'];
  const d5=mdicTopEnts(prod,'pais','y25',5);
  D.m14=['Evolu\u00e7\u00e3o top 5 destinos','Em '+U[0]+' \u00b7 anual',d5.map((e,i)=>[mdicShort(e),T5V[i],T5C[i]]),
    mdicLines('top5paises',d5.map((e,i)=>({v:T5V[i],pts:anos.map(a=>((MDIC[prod].pais[e].y||{})[a]||0)/U[1])})),anosLab,U[2]),U[0]];
  D.m15=['Destinos \u2014 varia\u00e7\u00e3o',''+A+' vs '+A1+' \u00b7 '+perLbl,cPN,
    mdicDelta('deltapaises',dTop.map(e=>{const a=mdicValY1('pais',e,A,L,prod),c2=mdicValY('pais',e,A,L,prod);return [mdicShort(e),a>0?(c2/a-1)*100:(c2>0?100:0)];})),'%'];
  const stackRows=anos.map(a=>{const t=mdicTotY(prod,a);if(t<=0)return [0,0,1];
    const ord=Object.keys(MDIC[prod].pais).filter(e=>e!=='Outros').map(e=>[(MDIC[prod].pais[e].y||{})[a]||0]).map((v,i)=>v[0]);
    const byY=Object.keys(MDIC[prod].pais).filter(e=>e!=='Outros').map(e=>((MDIC[prod].pais[e].y||{})[a]||0)).sort((x,y)=>y-x);
    const l=byY[0]||0, t25=byY.slice(1,5).reduce((x,y)=>x+y,0);
    return [l/t,t25/t,Math.max(1-l/t-t25/t,0)];});
  D.m16=['Concentra\u00e7\u00e3o de destinos','% l\u00edder \u00b7 top 2\u20135 \u00b7 resto',[['L\u00edder','--c2','#1A3A5C'],['Top 2\u20135','--c1','#0D9488'],['Resto','--c5','#CBD5E1']],
    mdicStack('conc',anos,stackRows),'%'];
  /* uf & fluxos */
  const uTop=mdicTopAno(prod,'uf',A,L,7);
  D.m3=['UF \u2014 '+A1+'\u00d7'+A,'Em '+U[0]+' \u00b7 '+perLbl,cPar,
    mdicPares('ufytd',uTop.map(e=>[MDIC_UFSIG[e]||e.slice(0,3).toUpperCase(),mdicValY1('uf',e,A,L,prod)/U[1],mdicValY('uf',e,A,L,prod)/U[1]]),U[2]),U[0]];
  const uPie=mdicUfPieData(prod,L);
  D.m25=['Volume exportado por UF','Acumulado jan\u2013'+MDIC_MESES[L]+'/2026 \u00b7 participa\u00e7\u00e3o no total',[],
    mdicPie('uf-pizza',uPie.map(x=>[x.n,x.v/U[1],'--c'+x.ci]),U),U[0]];
  const u5=mdicTopEnts(prod,'uf','y25',5);
  D.m17=['Evolu\u00e7\u00e3o top 5 UFs','Em '+U[0]+' \u00b7 anual',u5.map((e,i)=>[MDIC_UFSIG[e]||e,T5V[i],T5C[i]]),
    mdicLines('top5uf',u5.map((e,i)=>({v:T5V[i],pts:anos.map(a=>((MDIC[prod].uf[e].y||{})[a]||0)/U[1])})),anosLab,U[2]),U[0]];
  const fAll=(dim)=>Object.keys(MDIC[prod][dim]).map(e=>[e,mdicValY(dim,e,A,L,prod)]).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]);
  D.m18=['Fluxo UF \u2192 Porto','Sankey \u00b7 top corredores \u00b7 '+perLbl,[['fluxo','--c1','#0D9488']],
    mdicSankey('fup',fAll('fup'),U),U[0]];
  D.m19=['Fluxo Porto \u2192 Pa\u00eds','Sankey \u00b7 top rotas \u00b7 '+perLbl,[['fluxo','--c1','#0D9488']],
    mdicSankey('fpp',fAll('fpp'),U),U[0]];
  D.m21=['Ranking portos \u2014 '+A,'Em '+U[0]+' \u00b7 '+perLbl+' \u00b7 barras horizontais',[[A,'--c1','#0D9488']],
    mdicHBars('rankh',pTop.map(e=>[mdicShort(e),mdicValY('porto',e,A,L,prod)/U[1]]),'--c1',U[2]),U[0]];
  D.m22=['Matriz porto \u00d7 ano','Em '+U[0]+' \u00b7 top 6 \u00b7 2021\u20132026',[['volume','--c1','#0D9488']],
    mdicMatriz('matriz',prod,U),U[0]];
  D.m23=['Treemap destinos \u2014 '+A,'% do volume \u00b7 top 7 + Outros \u00b7 '+perLbl,[['share','--c2','#1A3A5C']],
    mdicTreemap('treemap',(function(){const e=dTop.map(x=>[x,mdicValY('pais',x,A,L,prod)/U[1]]);const known=e.reduce((q,i)=>q+i[1],0);const tot=(ytd?mdicYTD(MDIC[prod].m['2026'],L):mdicTotY(prod,A))/U[1];if(tot-known>0.001)e.push(['Outros',tot-known]);return e;})(),U),U[0]];
  window.__MDIC_SLOPE_A=A;
  D.m24=['Slope portos '+A1+' \u2192 '+A,'Em '+U[0]+' \u00b7 '+perLbl+', top 6',[[A1+'\u2192'+A,'--c2','#1A3A5C']],
    mdicSlope('slope',pTop.slice(0,6).map(e=>[e,mdicValY1('porto',e,A,L,prod)/U[1],mdicValY('porto',e,A,L,prod)/U[1]]),U),U[0]];
  /* montar retorno [id, titulo, sub, chips, svg, unidadeFoot] */
  const out=[];Object.keys(D).forEach(id=>{const d=D[id];out.push([id,d[0],d[1],d[2],d[3],fonte,d[4]]);});
  return out;
}
const MDIC_YR_CARDS=new Set(['m3','m4','m5','m8','m12','m15','m18','m19','m21','m23','m24']);
window.mdicRenderCard=function(id){
  const c=document.querySelector('.p-card[data-card="'+id+'"]');if(!c)return;
  const prod=MDIC_CUR;
  const save=MDIC_ANO;
  MDIC_ANO=(MDIC_YR_CARDS.has(id)&&c.dataset.mano)?c.dataset.mano:'2026';
  const d=mdicDefs(prod).find(x=>x[0]===id);
  const A=MDIC_ANO; MDIC_ANO=save;
  if(!d)return;
  const tag=id==='m1'?' <span class="mdic-tag" data-prod="'+prod+'" style="display:none"></span>':'';
  const yr=MDIC_YR_CARDS.has(id)?mdicYrSel(A):'';
  c.innerHTML=mdicCardHTML(d[1],d[2],d[3],d[4],d[5]+tag,d[6],yr);
  c.dataset.orig=c.innerHTML;c.dataset.style=c.getAttribute('style')||'';
  if(typeof wirePal==='function')wirePal(c);
  if(window.injectDynBtn)injectDynBtn(c);
  if(window.typoApplyCard)typoApplyCard(c);/*v30_17*/
};
window.mdicRender=function(prod){
  MDIC_CUR=prod;
  if(window.dynAllOff)dynAllOff();/*v30_11*/
  mdicDefs(prod).forEach(d=>{mdicRenderCard(d[0]);});
  const sel=document.getElementById('mdic-sel');
  if(sel)sel.innerHTML=MDIC_PRODS.map(pp=>'<button data-mdic="'+pp+'" class="'+(pp===prod?'on':'')+'">'+pp+'</button>').join('');
  mdicSubShow(MDIC_SUB);
};
window.mdicSubShow=function(t){
  MDIC_SUB=t;
  document.querySelectorAll('.mdic-g').forEach(g=>g.classList.toggle('on',g.id==='mdic-g-'+t));
  const sub=document.getElementById('mdic-sub');
  if(sub)sub.innerHTML=MDIC_SUBS.map(s=>'<button data-msub="'+s[0]+'" class="'+(s[0]===t?'on':'')+'">'+s[1]+'</button>').join('');
};
document.addEventListener('change',e=>{
  const sel=e.target.closest('select.mdic-yr');if(!sel)return;
  const card=sel.closest('.p-card');if(!card)return;
  card.dataset.mano=sel.value;
  if(window.dynOff)dynOff(card,true);
  mdicRenderCard(card.dataset.card);
});
document.addEventListener('click',e=>{
  const bs=e.target.closest('[data-msub]');if(bs){mdicSubShow(bs.dataset.msub);return;}
  const bt=e.target.closest('[data-mdic]');if(bt){mdicRender(bt.dataset.mdic);return;}
  const g=e.target.closest('[data-go]');
  if(g&&g.dataset.go==='scr-mdic'){const tag=document.querySelector('#scr-mdic .mdic-tag');
    if(tag&&tag.dataset.prod&&tag.dataset.prod!==MDIC_CUR){MDIC_CUR=tag.dataset.prod;
      const sel=document.getElementById('mdic-sel');
      if(sel)sel.innerHTML=MDIC_PRODS.map(pp=>'<button data-mdic="'+pp+'" class="'+(pp===MDIC_CUR?'on':'')+'">'+pp+'</button>').join('');}}
});
(function mdicEnsureUfPieCard(){
  const grid=document.getElementById('mdic-g-fluxo');
  if(!grid||grid.querySelector('.p-card[data-card="m25"]'))return;
  const card=document.createElement('div');
  card.className='p-card';card.dataset.card='m25';
  card.setAttribute('style','--c1:#0D9488;--c2:#1A3A5C;--c3:#B5963E;--c4:#94A3B8;--c5:#CBD5E1;--c6:#4C7FA5;--c7:#63B3A4;--c8:#C9AD6B');
  grid.insertBefore(card,grid.querySelector('.p-card[data-card="m17"]'));
})();
mdicRender('Soja');
/* ── v30_12: builders novos — sankey · hbars · matriz · treemap · slope ── */
function mdicSankey(lbl,pairs,U){ // pairs:[['A→B',kt],...] já ordenados desc
  const T5=['--c2','--c1','--c3','--c6','--c7','--c8'];
  const L={},R={};
  pairs.forEach(p=>{const [a,bq]=p[0].split('\u2192');L[a]=(L[a]||0)+p[1];R[bq]=(R[bq]||0)+p[1];});
  const rOrd=Object.keys(R).sort((a,b)=>R[b]-R[a]);
  const rTop=rOrd.slice(0,6), rHasOut=rOrd.length>6;
  const rn=x=>rTop.indexOf(x)>=0?x:'Outros';
  const R2={};pairs.forEach(p=>{const t=rn(p[0].split('\u2192')[1]);R2[t]=(R2[t]||0)+p[1];});
  const rNodes=rTop.concat(rHasOut?['Outros']:[]);
  const lNodes=Object.keys(L).sort((a,b)=>L[b]-L[a]);
  const tot=pairs.reduce((q,p)=>q+p[1],0);if(tot<=0)return mdicSvgOpen(lbl)+'</svg>';
  const x0=92,x1=316,top=12,bot=168,gap=3;
  const hL=(bot-top)-(lNodes.length-1)*gap, hR=(bot-top)-(rNodes.length-1)*gap;
  const posL={},posR={};let y=top;
  lNodes.forEach(n=>{const h=L[n]/tot*hL;posL[n]={y:y,h:h,cur:y};y+=h+gap;});
  y=top;rNodes.forEach(n=>{const h=(R2[n]||0)/tot*hR;posR[n]={y:y,h:h,cur:y};y+=h+gap;});
  const vr={};rNodes.forEach((n,i)=>vr[n]=T5[i%T5.length]);
  let links='';
  pairs.forEach(p=>{const [a,bq0]=p[0].split('\u2192');const bq=rn(bq0);
    const h=p[1]/tot*Math.min(hL,hR);
    const sy=posL[a].cur,ty=posR[bq].cur;posL[a].cur+=h;posR[bq].cur+=h;
    const m1=x0+(x1-x0)*0.45,m2=x0+(x1-x0)*0.55;
    links+='<path d="M'+x0+' '+sy.toFixed(1)+' C'+m1.toFixed(1)+' '+sy.toFixed(1)+' '+m2.toFixed(1)+' '+ty.toFixed(1)+' '+x1+' '+ty.toFixed(1)+' L'+x1+' '+(ty+h).toFixed(1)+' C'+m2.toFixed(1)+' '+(ty+h).toFixed(1)+' '+m1.toFixed(1)+' '+(sy+h).toFixed(1)+' '+x0+' '+(sy+h).toFixed(1)+' Z" fill="var('+vr[bq]+')" fill-opacity="0.45"></path>';});
  function antiCol(ns,pos){ // cascata: min 10px entre centros, clamp e volta
    const ys=ns.map(n=>pos[n].y+pos[n].h/2);
    for(let i=1;i<ys.length;i++)if(ys[i]-ys[i-1]<10)ys[i]=ys[i-1]+10;
    const over=ys[ys.length-1]-(bot-2);
    if(over>0){ys[ys.length-1]=bot-2;for(let i=ys.length-2;i>=0;i--)if(ys[i+1]-ys[i]<10)ys[i]=ys[i+1]-10;}
    const out={};ns.forEach((n,i)=>out[n]=ys[i]);return out;}
  const lyL=antiCol(lNodes,posL),lyR=antiCol(rNodes,posR);
  let nodes='';
  lNodes.forEach(n=>{nodes+='<rect x="'+(x0-7)+'" y="'+posL[n].y.toFixed(1)+'" width="7" height="'+Math.max(posL[n].h,1).toFixed(1)+'" fill="#1A3A5C"></rect><text class="xlab etext" x="'+(x0-10)+'" y="'+(lyL[n]+3).toFixed(1)+'" text-anchor="end">'+n+'</text>';});
  rNodes.forEach(n=>{nodes+='<rect x="'+x1+'" y="'+posR[n].y.toFixed(1)+'" width="7" height="'+Math.max(posR[n].h,1).toFixed(1)+'" fill="var('+vr[n]+')"></rect><text class="xlab etext" x="'+(x1+10)+'" y="'+(lyR[n]+3).toFixed(1)+'" text-anchor="start">'+mdicShort(n)+'</text>';});
  return mdicSvgOpen(lbl)+links+nodes+'</svg>';
}
function mdicHBars(lbl,items,vr,dec){ // horizontal, items desc
  const mx=mdicNice(Math.max.apply(null,items.map(i=>i[1]).concat([0.001])));
  const x0=92,x1=360,top=12,bot=166;
  const n=items.length,step=(bot-top)/n,bh=Math.min(14,step*0.62);
  let s=mdicSvgOpen(lbl);
  items.forEach((it,i)=>{const y=top+i*step+(step-bh)/2,w=(x1-x0)*it[1]/mx;
    s+='<rect x="'+x0+'" y="'+y.toFixed(1)+'" width="'+Math.max(w,0.5).toFixed(1)+'" height="'+bh.toFixed(1)+'" rx="1.5" fill="var('+vr+')"></rect>';
    s+='<text class="xlab etext" x="'+(x0-6)+'" y="'+(y+bh/2+3).toFixed(1)+'" text-anchor="end">'+it[0]+'</text>';
    s+='<text class="val etext" x="'+(x0+w+4).toFixed(1)+'" y="'+(y+bh/2+3).toFixed(1)+'" text-anchor="start">'+mdicFmt(it[1],dec)+'</text>';});
  return s+'</svg>';
}
function mdicMatriz(lbl,prod,U){ // top6 portos × últimos 6 anos, barra na célula + valor
  const anos=mdicYears().slice(-6);
  const ports=mdicTopEnts(prod,'porto','y25',6);
  let mx=0;ports.forEach(e=>anos.forEach(a=>{const v=((MDIC[prod].porto[e].y||{})[a]||0)/U[1];if(v>mx)mx=v;}));
  const x0=92,top=24,rh=(168-top)/ports.length,cw=(397-x0)/anos.length;
  let s=mdicSvgOpen(lbl);
  anos.forEach((a,c)=>{s+='<text class="xlab etext" x="'+(x0+c*cw+cw/2).toFixed(1)+'" y="'+(top-7)+'" text-anchor="middle">'+a+'</text>';});
  ports.forEach((e,r)=>{
    const y=top+r*rh;
    s+='<text class="xlab etext" x="'+(x0-6)+'" y="'+(y+rh/2+3).toFixed(1)+'" text-anchor="end">'+mdicShort(e)+'</text>';
    if(r>0)s+='<line x1="'+x0+'" y1="'+y.toFixed(1)+'" x2="397" y2="'+y.toFixed(1)+'" stroke="#E7ECF2" stroke-width="0.6"></line>';
    anos.forEach((a,c)=>{const v=((MDIC[prod].porto[e].y||{})[a]||0)/U[1];const w=(cw-32)*v/mx;
      s+='<text class="val etext" x="'+(x0+c*cw+24).toFixed(1)+'" y="'+(y+rh/2+3).toFixed(1)+'" text-anchor="end">'+mdicFmt(v,U[2])+'</text>';
      s+='<rect x="'+(x0+c*cw+28).toFixed(1)+'" y="'+(y+rh/2-4).toFixed(1)+'" width="'+Math.max(w,0.4).toFixed(1)+'" height="8" fill="var(--c1)" fill-opacity="0.55"></rect>';});});
  anos.forEach((a,c)=>{if(c>0)s+='<line x1="'+(x0+c*cw).toFixed(1)+'" y1="'+(top-2)+'" x2="'+(x0+c*cw).toFixed(1)+'" y2="168" stroke="#E7ECF2" stroke-width="0.6"></line>';});
  return s+'</svg>';
}
function mdicTreemap(lbl,items,U){ // slice-and-dice: colunas por item, top→down; items desc [nome,valor]
  const tot=items.reduce((q,i)=>q+i[1],0);if(tot<=0)return mdicSvgOpen(lbl)+'</svg>';
  const T5=['--c2','--c1','--c3','--c6','--c7','--c4','--c8','--c5'];
  const x0=24,x1=397,top=12,bot=168;let x=x0;
  let s=mdicSvgOpen(lbl);
  items.forEach((it,i)=>{
    const w=(x1-x0)*it[1]/tot;
    s+='<rect x="'+x.toFixed(1)+'" y="'+top+'" width="'+Math.max(w,0.5).toFixed(1)+'" height="'+(bot-top)+'" fill="var('+T5[i%T5.length]+')" fill-opacity="0.5" stroke="#fff" stroke-width="1.2"></rect>';
    if(w>26){s+='<text class="xlab etext" x="'+(x+w/2).toFixed(1)+'" y="'+((top+bot)/2-3).toFixed(1)+'" text-anchor="middle">'+mdicShort(it[0])+'</text>';
      s+='<text class="val etext" x="'+(x+w/2).toFixed(1)+'" y="'+((top+bot)/2+9).toFixed(1)+'" text-anchor="middle">'+Math.round(it[1]/tot*100)+'%</text>';}
    else if(w>8){const cxv=(x+w/2).toFixed(1),cyv=((top+bot)/2).toFixed(1);
      s+='<text class="xlab etext" x="'+cxv+'" y="'+cyv+'" text-anchor="middle" transform="rotate(-90 '+cxv+' '+cyv+')">'+mdicShort(it[0])+' '+Math.round(it[1]/tot*100)+'%</text>';}
    x+=w;});
  return s+'</svg>';
}
function mdicSlope(lbl,items,U){ // items:[nome,v24,v25] — slopegraph
  const T5=['--c2','--c1','--c3','--c6','--c7','--c4','--c8'];
  let mx=0;items.forEach(it=>{if(it[1]>mx)mx=it[1];if(it[2]>mx)mx=it[2];});mx=mdicNice(mx);
  const xa=140,xb=310,top=14,bot=158;
  const Y=v=>bot-(bot-top)*v/mx;
  function casc(ys){const o=ys.map((y,i)=>({y:y,i:i})).sort((a,b)=>a.y-b.y);
    for(let k=1;k<o.length;k++)if(o[k].y-o[k-1].y<10)o[k].y=o[k-1].y+10;
    const over=o.length?o[o.length-1].y-(bot-2):0;
    if(over>0){o[o.length-1].y=bot-2;for(let k=o.length-2;k>=0;k--)if(o[k+1].y-o[k].y<10)o[k].y=o[k+1].y-10;}
    const r=[];o.forEach(e=>r[e.i]=e.y);return r;}
  const lys=casc(items.map(it=>Y(it[1]))),rys=casc(items.map(it=>Y(it[2])));
  let s=mdicSvgOpen(lbl);
  const _cB=(window.__MDIC_SLOPE_A||'2025'),_cA=String(+_cB-1);
  s+='<text class="xlab etext" x="'+xa+'" y="170" text-anchor="middle">'+_cA+'</text><text class="xlab etext" x="'+xb+'" y="170" text-anchor="middle">'+_cB+'</text>';
  s+='<line x1="'+xa+'" y1="'+top+'" x2="'+xa+'" y2="'+bot+'" stroke="#E7ECF2"></line><line x1="'+xb+'" y1="'+top+'" x2="'+xb+'" y2="'+bot+'" stroke="#E7ECF2"></line>';
  items.forEach((it,i)=>{const y1=Y(it[1]),y2=Y(it[2]),vr=T5[i%T5.length];
    s+='<line x1="'+xa+'" y1="'+y1.toFixed(1)+'" x2="'+xb+'" y2="'+y2.toFixed(1)+'" stroke="var('+vr+')" stroke-width="2" stroke-linecap="round"></line>';
    s+='<circle cx="'+xa+'" cy="'+y1.toFixed(1)+'" r="2.4" fill="var('+vr+')"></circle><circle cx="'+xb+'" cy="'+y2.toFixed(1)+'" r="2.4" fill="var('+vr+')"></circle>';
    s+='<text class="xlab etext" x="'+(xa-7)+'" y="'+(lys[i]+3).toFixed(1)+'" text-anchor="end">'+mdicShort(it[0])+' '+mdicFmt(it[1],U[2])+'</text>';
    s+='<text class="xlab etext" x="'+(xb+7)+'" y="'+(rys[i]+3).toFixed(1)+'" text-anchor="start">'+mdicFmt(it[2],U[2])+'</text>';});
  return s+'</svg>';
}
/* ── v30_11: specs dinâmicos MDIC (⚡) ── */
window.mdicSpec=function(id,card){
  const c=n=>C(card,n);
  const prod=MDIC_CUR,U=mdicUnit(prod),L=mdicLastM(prod);
  const A=(card&&card.dataset&&card.dataset.mano)?card.dataset.mano:'2026';
  const A1=String(+A-1),per=A==='2026'?('jan\u2013'+MDIC_MESES[L]):'ano cheio';
  const anos=mdicYears(),anosLab=anos,un=' '+U[0];
  const YRV={'2022':8,'2023':5,'2024':4,'2025':2,'2026':1};
  const yrSer=(fn)=>Object.keys(YRV).map(y=>({n:y,c:c(YRV[y]),v:fn(y)}));
  const mArr=y=>MDIC[prod].m[y]||[];
  const lim=y=>y==='2026'?L:11;
  const parVals=(dim,ents)=>({a:ents.map(e=>mdicYTD((MDIC[prod][dim][e]||{}).m25,L)/U[1]),b:ents.map(e=>mdicYTD((MDIC[prod][dim][e]||{}).m26,L)/U[1])});
  switch(id){
    case 'm1':return {kind:'bars',x:anosLab,series:[{n:'Total',c:c(2),v:anos.map(a=>mdicTotY(prod,a)/U[1])}],fmt:U[2],unit:un};
    case 'm2':return {kind:'line',x:MDIC_MESES,series:yrSer(y=>mArr(y).map((v,i)=>i<=lim(y)?v/U[1]:null)),fmt:U[2],unit:un};
    case 'm6':return {kind:'line',x:MDIC_MESES,series:yrSer(y=>{let s=0;return mArr(y).map((v,i)=>{if(i>lim(y))return null;s+=v;return s/U[1];});}),fmt:U[2],unit:un};
    case 'm7':return {kind:'bars',x:anos.slice(1).map(a=>a==='2026'?'2026*':a),series:[{n:'\u0394 a/a',c:c(1),v:anos.slice(1).map(a=>{if(a==='2026'){const cu=mdicYTD(mArr('2026'),L),pv=mdicYTD(mArr('2025'),L);return pv>0?(cu/pv-1)*100:0;}const t=mdicTotY(prod,a),pv=mdicTotY(prod,String(+a-1));return pv>0?(t/pv-1)*100:0;})}],fmt:0,unit:'%'};
    case 'm20':{const ay=anos.filter(a=>+a>=2019);
      return {kind:'heat',rows:ay,cols:MDIC_MESES,vals:ay.map(a=>MDIC_MESES.map((_,i)=>i<=lim(a)?(mArr(a)[i]||0)/U[1]:0)),c:c(1),fmt:U[2],unit:un,rowLabel:'ano'};}
    case 'm3':{const e=mdicTopAno(prod,'uf',A,L,7);
      return {kind:'bars',x:e.map(x=>MDIC_UFSIG[x]||x.slice(0,3).toUpperCase()),series:[{n:A1+' ('+per+')',c:c(4),v:e.map(x=>mdicValY1('uf',x,A,L,prod)/U[1])},{n:A+' ('+per+')',c:c(1),v:e.map(x=>mdicValY('uf',x,A,L,prod)/U[1])}],fmt:U[2],unit:un};}
    case 'm25':{const items=mdicUfPieData(prod,L).map(x=>({n:x.n,c:c(x.ci),v:x.v/U[1]}));
      return {kind:'donut',solid:true,callouts:true,items,fmt:U[2],unit:un,period:'YTD jan\u2013'+MDIC_MESES[L]+'/2026'};}
    case 'm4':{const e=mdicTopAno(prod,'porto',A,L,7);
      return {kind:'bars',x:e.map(mdicShort),series:[{n:A1+' ('+per+')',c:c(4),v:e.map(x=>mdicValY1('porto',x,A,L,prod)/U[1])},{n:A+' ('+per+')',c:c(1),v:e.map(x=>mdicValY('porto',x,A,L,prod)/U[1])}],fmt:U[2],unit:un};}
    case 'm8':{const e=mdicTopAno(prod,'porto',A,L,7);
      return {kind:'bars',x:e.map(mdicShort),series:[{n:'Total',c:c(2),v:e.map(x=>mdicValY('porto',x,A,L,prod)/U[1])}],fmt:U[2],unit:un};}
    case 'm9':{const lead=mdicTopEnts(prod,'porto','ytd26',1)[0];
      return {kind:'line',x:MDIC_MESES,series:yrSer(y=>{const arr=(MDIC[prod].porto[lead]||{})['m'+y.slice(2)]||[];return MDIC_MESES.map((x,i)=>i<=lim(y)?(arr[i]||0)/U[1]:null);}),fmt:U[2],unit:un};}
    case 'm10':{const pts=anos.map(a=>{const t=mdicTotY(prod,a);if(t<=0)return null;let an=0;MDIC_ARCO.forEach(pp=>{const E=MDIC[prod].porto[pp];if(E)an+=(E.y||{})[a]||0;});return an/t*100;});
      return {kind:'line',x:anosLab,series:[{n:'Arco Norte',c:c(1),v:pts},{n:'Demais',c:c(4),v:pts.map(v=>v==null?null:100-v)}],fmt:0,unit:'%',ymin:0,ymax:100};}
    case 'm11':case 'm14':case 'm17':{
      const dim=id==='m11'?'porto':(id==='m14'?'pais':'uf');
      const T5=[2,1,3,6,7];const e5=mdicTopEnts(prod,dim,'y25',5);
      const nm=x=>dim==='uf'?(MDIC_UFSIG[x]||x):mdicShort(x);
      return {kind:'line',x:anosLab,series:e5.map((x,i)=>({n:nm(x),c:c(T5[i]),v:anos.map(a=>((MDIC[prod][dim][x].y||{})[a]||0)/U[1])})),fmt:U[2],unit:un};}
    case 'm12':case 'm15':{const dim=id==='m12'?'porto':'pais';const e=mdicTopAno(prod,dim,A,L,7);
      return {kind:'bars',x:e.map(mdicShort),series:[{n:'\u0394 '+A+'/'+A1,c:c(1),v:e.map(x=>{const a=mdicValY1(dim,x,A,L,prod),cu=mdicValY(dim,x,A,L,prod);return a>0?(cu/a-1)*100:(cu>0?100:0);})}],fmt:0,unit:'%'};}
    case 'm5':{const e=mdicTopAno(prod,'pais',A,L,7);
      return {kind:'bars',x:e.map(mdicShort),series:[{n:A1+' ('+per+')',c:c(4),v:e.map(x=>mdicValY1('pais',x,A,L,prod)/U[1])},{n:A+' ('+per+')',c:c(1),v:e.map(x=>mdicValY('pais',x,A,L,prod)/U[1])}],fmt:U[2],unit:un};}
    case 'm13':{const lid=mdicTopEnts(prod,'pais','all',1)[0];
      return {kind:'line',x:anosLab,series:[{n:lid,c:c(2),v:anos.map(a=>{const t=mdicTotY(prod,a);if(t<=0)return null;return (((MDIC[prod].pais[lid]||{}).y||{})[a]||0)/t*100;})}],fmt:0,unit:'%',ymin:0};}
    case 'm16':{const rows=anos.map(a=>{const t=mdicTotY(prod,a);if(t<=0)return [0,0,0];
      const byY=Object.keys(MDIC[prod].pais).filter(e=>e!=='Outros').map(e=>((MDIC[prod].pais[e].y||{})[a]||0)).sort((x,y)=>y-x);
      const l=byY[0]||0,t25=byY.slice(1,5).reduce((x,y)=>x+y,0);return [l/t*100,t25/t*100,Math.max(100-l/t*100-t25/t*100,0)];});
      return {kind:'bars',x:anosLab,stacked:true,series:[{n:'L\u00edder',c:c(2),v:rows.map(r=>r[0])},{n:'Top 2\u20135',c:c(1),v:rows.map(r=>r[1])},{n:'Resto',c:c(5),v:rows.map(r=>r[2])}],fmt:0,unit:'%'};}
    case 'm21':{const e=mdicTopAno(prod,'porto',A,L,7);
      return {kind:'hbars',x:e.map(mdicShort),series:[{n:A,c:c(1),v:e.map(x=>mdicValY('porto',x,A,L,prod)/U[1])}],fmt:U[2],unit:un};}
    case 'm22':{const a6=anos.slice(-6),e6=mdicTopEnts(prod,'porto','y25',6);
      return {kind:'heat',rows:e6.map(mdicShort),cols:a6,vals:e6.map(x=>a6.map(a=>((MDIC[prod].porto[x].y||{})[a]||0)/U[1])),c:c(1),fmt:U[2],unit:un,rowLabel:'porto'};}
    case 'm23':{const e=mdicTopAno(prod,'pais',A,L,7),T5=[2,1,3,6,7,4,8,5];
      const items=e.map((x,i)=>({n:mdicShort(x),c:c(T5[i%T5.length]),v:mdicValY('pais',x,A,L,prod)/U[1]}));
      const tot=(A==='2026'?mdicYTD(MDIC[prod].m['2026'],L):mdicTotY(prod,A))/U[1];
      const known=items.reduce((s,x)=>s+x.v,0);if(tot-known>0.001)items.push({n:'Outros',c:c(5),v:tot-known});
      return {kind:'treemap',items,fmt:U[2],unit:un};}
    case 'm24':{const e=mdicTopAno(prod,'porto',A,L,6);const T5=[2,1,3,6,7,4];
      return {kind:'line',x:[A1,A],series:e.map((x,i)=>({n:mdicShort(x),c:c(T5[i]),v:[mdicValY1('porto',x,A,L,prod)/U[1],mdicValY('porto',x,A,L,prod)/U[1]]})),fmt:U[2],unit:un};}
    case 'm18':case 'm19':{const dim=id==='m18'?'fup':'fpp';
      const pairs=Object.keys(MDIC[prod][dim]).map(x=>[x,mdicValY(dim,x,A,L,prod)/U[1]]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
      return {kind:'sankey',pairs,fmt:U[2],unit:un,period:A==='2026'?'YTD '+per:A};}
  }
  return null;
};
/* \u2550\u2550\u2550\u2550\u2550\u2550 fim v30_11 \u2550\u2550\u2550\u2550\u2550\u2550 */

document.querySelectorAll('.p-card').forEach(c=>{c.dataset.orig=c.innerHTML; c.dataset.style=c.getAttribute('style')||'';});

const gear=document.getElementById('gear');
const inl=document.getElementById('inl');
gear.onclick=()=>{
  const on=document.body.classList.toggle('edit');
  gear.classList.toggle('on',on);
  document.getElementById('editctrls').style.display=on?'flex':'none';
  const _tp=document.getElementById('typo-panel');
  if(_tp){_tp.style.display=on?'block':'none'; if(on&&window.typoRefresh)typoRefresh();}/*v30_7*/
  if(!on){select(null); inl.style.display='none';}
};

let SEL=null;
function isSvgEl(el){return el && el.namespaceURI==='http://www.w3.org/2000/svg';}
function getSize(el){return parseFloat(getComputedStyle(el).fontSize)||10;}
function select(el){ if(SEL)SEL.classList.remove('sel'); SEL=el; if(el){el.classList.add('sel'); document.getElementById('fsz').value=Math.round(getSize(el));} }
/* estilos inline vencem classes tanto em HTML quanto em SVG */
function setSize(el,v){ el.style.fontSize=v+'px'; }
function setColor(el,v){ if(isSvgEl(el)) el.style.fill=v; else el.style.color=v; }
function setFam(el,v){ el.style.fontFamily=v; }
function togBold(el){ el.style.fontWeight=(parseInt(getComputedStyle(el).fontWeight)>=700)?'400':'800'; }
function togItal(el){ el.style.fontStyle=(getComputedStyle(el).fontStyle==='italic')?'normal':'italic'; }

/* ── v30_7: TIPOGRAFIA GLOBAL (modo edição) — aplica em todos os cards de uma vez ── */
const TYPO_CATS=[
 ['T\u00edtulo','.p-card .p-card-t'],
 ['Subt\u00edtulo','.p-card .p-card-s'],
 ['Legendas','.p-card .lg span b'],
 ['Eixo Y','.p-card .chart svg .ytick'],
 ['Eixo X','.p-card .chart svg .xlab'],
 ['Valores','.p-card .chart svg .val'],
 ['Rodap\u00e9','.p-card .foot span']
];
window.TYPO=(function(){try{return JSON.parse(document.body.dataset.typo||'{}');}catch(e){return {};}})();
window.typoSave=function(){document.body.dataset.typo=JSON.stringify(window.TYPO||{});};
window.typoApplyCard=function(c){
  const T=window.TYPO||{};const S=T.sizes||{};
  TYPO_CATS.forEach((cat,i)=>{if(S[i])c.querySelectorAll(cat[1].replace('.p-card ','')).forEach(el=>{el.style.fontSize=S[i]+'px';});});
  if(T.foot===false){const f=c.querySelector('.foot');if(f)f.style.display='none';}
};
function buildTypoPanel(){
  document.querySelectorAll('#typo-panel').forEach(el=>el.remove());
  const tp=document.createElement('div'); tp.id='typo-panel';
  tp.style.cssText='position:fixed;top:64px;right:14px;z-index:60;background:var(--card,#fff);border:1px solid var(--line,#E7ECF2);border-radius:10px;box-shadow:0 2px 8px rgba(16,32,52,.10);padding:10px 12px;display:none;font-family:var(--cond,Arial);min-width:180px;';
  tp.innerHTML='<div style="font-weight:700;font-size:12px;margin-bottom:6px">Tipografia \u2014 todos os cards</div>'+
    TYPO_CATS.map((c,i)=>'<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:3px 0"><span style="font-size:11px">'+c[0]+'</span><input type="number" data-ti="'+i+'" min="5" max="48" step="1" style="width:52px;font-size:11px;font-family:inherit"></div>').join('')+
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:6px 0 0;padding-top:6px;border-top:1px solid var(--line,#E7ECF2)"><span style="font-size:11px">Mostrar rodap\u00e9</span><input type="checkbox" id="typo-foot" checked></div>';
  document.body.appendChild(tp);
  tp.querySelector('#typo-foot').addEventListener('change',e=>{
    if(window.dynAllOff)dynAllOff();
    document.querySelectorAll('.p-card .foot').forEach(f=>{f.style.display=e.target.checked?'':'none';});
    window.TYPO=window.TYPO||{};window.TYPO.foot=e.target.checked;typoSave();/*v30_17*/
  });
  window.typoRefresh=function(){TYPO_CATS.forEach((c,i)=>{const el=document.querySelector(c[1]);const inp=tp.querySelector('[data-ti="'+i+'"]');if(inp)inp.value=el?Math.round(getSize(el)):'';});
    const ft=document.querySelector('.p-card .foot'); const cb=tp.querySelector('#typo-foot');
    if(ft&&cb)cb.checked=getComputedStyle(ft).display!=='none';};
  tp.addEventListener('input',e=>{
    const i=e.target.dataset.ti; if(i==null)return;
    const v=parseFloat(e.target.value); if(!v||v<5||v>48)return;
    if(window.dynAllOff)dynAllOff();
    document.querySelectorAll(TYPO_CATS[i][1]).forEach(el=>setSize(el,v));
    window.TYPO=window.TYPO||{};window.TYPO.sizes=window.TYPO.sizes||{};window.TYPO.sizes[i]=v;typoSave();/*v30_17*/
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',buildTypoPanel);else buildTypoPanel();

let drag=null, moved=false;
document.addEventListener('pointerdown',e=>{
  if(!EDIT())return;
  if(e.target.closest('.topnav')||e.target.closest('.editbar')||e.target.closest('.pal')||e.target.closest('input')||e.target===inl)return;
  let el=null,type=null,f=1;
  const sv=e.target.closest('.chart svg');
  if(sv && sv.closest('.chart.dynon')) return;
  if(sv && e.target!==sv){ el=e.target; type='svg'; f=(sv.viewBox?.baseVal?.width||405)/sv.getBoundingClientRect().width; }
  else { el=e.target.closest('.lg span')||e.target.closest('.etext'); if(el) type='html'; }
  if(!el)return;
  drag={el,type,f,sx:e.clientX,sy:e.clientY,bx:parseFloat(el.dataset.tx||0),by:parseFloat(el.dataset.ty||0)};
  moved=false;
});
document.addEventListener('pointermove',e=>{
  if(!drag)return;
  const dx=e.clientX-drag.sx, dy=e.clientY-drag.sy;
  if(Math.abs(dx)+Math.abs(dy)>3)moved=true;
  if(!moved)return;
  e.preventDefault();
  const tx=drag.bx+dx*(drag.type==='svg'?drag.f:1);
  const ty=drag.by+dy*(drag.type==='svg'?drag.f:1);
  if(drag.type==='svg'){ drag.el.setAttribute('transform',`translate(${tx.toFixed(1)} ${ty.toFixed(1)})`); }
  else { drag.el.style.position='relative'; drag.el.style.left=tx+'px'; drag.el.style.top=ty+'px'; }
  drag.el.dataset.tx=tx; drag.el.dataset.ty=ty;
});
document.addEventListener('pointerup',()=>{ drag=null; setTimeout(()=>{moved=false;},0); });

document.addEventListener('click',e=>{
  if(!EDIT())return;
  if(moved)return;
  if(e.target.closest('.newscard')||e.target.closest('.topnav')||e.target.closest('.editbar')||e.target.closest('.pal')||e.target.closest('input')||e.target===inl) return;
  const t=e.target.closest('.etext');
  if(t) select(t); else select(null);
});
document.addEventListener('dblclick',e=>{
  if(!EDIT())return;
  const t=e.target.closest('.etext'); if(!t)return;
  select(t);
  const r=t.getBoundingClientRect();
  inl.style.display='block';
  inl.style.left=(r.left+window.scrollX)+'px';
  inl.style.top=(r.top+window.scrollY-2)+'px';
  inl.style.width=Math.max(70,r.width+30)+'px';
  inl.value=t.textContent;
  inl.focus(); inl.select();
  const commit=()=>{t.textContent=inl.value; inl.style.display='none';};
  inl.onkeydown=ev=>{ if(ev.key==='Enter')commit(); if(ev.key==='Escape')inl.style.display='none'; };
  inl.onblur=()=>{ if(inl.style.display!=='none')commit(); };
});
function applyScope(fn){
  if(!SEL) return;
  if(document.getElementById('allcard').checked){
    const card=SEL.closest('.p-card')||SEL.closest('.screen');
    card.querySelectorAll('.etext').forEach(fn);
  } else fn(SEL);
}
document.getElementById('fsz').addEventListener('input',e=>applyScope(el=>setSize(el,parseFloat(e.target.value)||9)));
document.getElementById('szm').onclick=()=>applyScope(el=>setSize(el,getSize(el)-1));
document.getElementById('szp').onclick=()=>applyScope(el=>setSize(el,getSize(el)+1));
document.getElementById('fcol').addEventListener('input',e=>applyScope(el=>setColor(el,e.target.value)));
document.getElementById('ffam').addEventListener('change',e=>applyScope(el=>setFam(el,e.target.value)));
document.getElementById('fb').onclick=()=>applyScope(togBold);
document.getElementById('fi').onclick=()=>applyScope(togItal);

/* legenda = fonte de verdade da cor da série; sincroniza inputs irmãos com mesma var */
function wirePal(card){
  card.querySelectorAll('input.lgc').forEach(inp=>{
    const current=getComputedStyle(card).getPropertyValue(inp.dataset.var).trim();
    if(/^#[0-9a-f]{6}$/i.test(current))inp.value=current;
    inp.oninput=e=>{
      const v=e.target.dataset.var, val=e.target.value;
      card.style.setProperty(v,val);
      card.querySelectorAll(`input.lgc[data-var="${v}"]`).forEach(o=>{if(o!==e.target)o.value=val;});
      if(window.refreshDynCard)window.refreshDynCard(card);
    };
  });
}
document.querySelectorAll('.p-card').forEach(wirePal);
document.addEventListener('click',e=>{
  if(e.target.classList.contains('rst')){
    select(null);
    const c=e.target.closest('.p-card');
    if(window.dynOff) dynOff(c,true);
    c._hidden=null; c.innerHTML=c.dataset.orig;
    c.setAttribute('style',c.dataset.style);
    wirePal(c);
    if(window.injectDynBtn) injectDynBtn(c);
    if(window.typoApplyCard)window.typoApplyCard(c);
  }
});

function chartToImage(card){
  return new Promise((resolve,reject)=>{
    const svg=card.querySelector('.chart svg');
    if(!svg){resolve(null);return;}
    const cs=getComputedStyle(card);
    const clone=svg.cloneNode(true);
    clone.querySelectorAll('.sel').forEach(el=>el.classList.remove('sel'));
    const originalMarks=svg.querySelectorAll('text, path, line'), clonedMarks=clone.querySelectorAll('text, path, line');
    originalMarks.forEach((el,i)=>{const c=clonedMarks[i],s=getComputedStyle(el);if(!c)return;if(el.tagName.toLowerCase()==='text'){c.style.fontSize=s.fontSize;c.style.visibility=s.visibility;}if(el.hasAttribute('stroke-dasharray'))c.style.strokeDasharray=s.strokeDasharray;});
    clone.querySelectorAll('use').forEach(u=>{
      const img=document.createElementNS('http://www.w3.org/2000/svg','image');
      ['x','y','width','height','opacity','transform'].forEach(a=>{const v=u.getAttribute(a); if(v)img.setAttribute(a,v);});
      img.setAttribute('href',LOGO_HREF);
      img.setAttribute('preserveAspectRatio','xMidYMid meet');
      u.replaceWith(img);
    });
    let vars='';
    for(let i=1;i<=8;i++){const v=cs.getPropertyValue('--c'+i).trim(); if(v) vars+=`--c${i}:${v};`;}
    const st=document.createElementNS('http://www.w3.org/2000/svg','style');
    st.textContent=`svg{${vars}--line:#E7ECF2;--line-strong:#D6DEE8;--g300:#CBD5E1;--g400:#94A3B8;--g500:#64748B;--g600:#475569;--g700:#334155;--navy-ink:#12293f;--cond:'Arial Nova Cond','Arial Narrow',Arial,sans-serif;}
.grid{stroke:#E7ECF2;stroke-width:1;}.axis0{stroke:#000;stroke-width:1.2;}
.ytick{font:600 8px 'Arial Nova Cond','Arial Narrow',Arial;fill:#000;}.xlab{font:700 8.5px 'Arial Nova Cond','Arial Narrow',Arial;fill:#000;}.val{font:700 8px 'Arial Nova Cond','Arial Narrow',Arial;fill:#334155;}`;
    clone.insertBefore(st,clone.firstChild);
    const xml=new XMLSerializer().serializeToString(clone);
    const img=new Image();
    img.onload=()=>resolve(img);
    img.onerror=reject;
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);
  });
}
function fontOf(el){
  const s=getComputedStyle(el);
  const it=s.fontStyle==='italic'?'italic ':'';
  return {font:`${it}${s.fontWeight} ${parseFloat(s.fontSize)}px ${s.fontFamily}`, size:parseFloat(s.fontSize), color:s.color};
}
function drawTextEl(ctx,el,rc,k){
  if(!el) return;
  const r=el.getBoundingClientRect(); if(r.width===0) return;
  if(el.closest('.p-card')&&el.getClientRects().length){
    const f=fontOf(el),walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),lines=[];
    let node;
    while(node=walker.nextNode()){
      const range=document.createRange();
      for(let i=0;i<node.length;i++){
        range.setStart(node,i);range.setEnd(node,i+1);
        const b=range.getBoundingClientRect();if(!b.width||!b.height)continue;
        let line=lines.find(x=>Math.abs(x.top-b.top)<1);
        if(!line){line={top:b.top,left:b.left,height:b.height,text:''};lines.push(line);}
        line.text+=node.textContent[i];line.left=Math.min(line.left,b.left);
      }
    }
    ctx.save();ctx.scale(k,k);ctx.font=f.font;ctx.fillStyle=f.color;ctx.textBaseline='alphabetic';
    lines.sort((a,b)=>a.top-b.top).forEach(l=>ctx.fillText(l.text,l.left-rc.left,l.top-rc.top+l.height*.81));
    ctx.restore();return;
  }
  const f=fontOf(el);
  ctx.save(); ctx.scale(k,k);
  ctx.font=f.font; ctx.fillStyle=f.color; ctx.textBaseline='alphabetic';
  ctx.fillText(el.textContent,(r.left-rc.left),((r.top-rc.top)+f.size*0.82));
  ctx.restore();
}
async function exportCard(card){
  const wasSel=SEL; select(null);
  if(window.dynOff) dynOff(card);
  const rc=card.getBoundingClientRect();
  const k=3;
  const cv=document.createElement('canvas');
  cv.width=Math.round(rc.width*k); cv.height=Math.round(rc.height*k);
  const ctx=cv.getContext('2d');
  ctx.fillStyle='#FFFFFF';
  ctx.fillStyle='#FFFFFF'; ctx.fillRect(0,0,cv.width,cv.height);
  drawTextEl(ctx,card.querySelector('.p-card-t'),rc,k);
  drawTextEl(ctx,card.querySelector('.p-card-s'),rc,k);
  card.querySelectorAll('.lg span').forEach(sp=>{
    if(sp.title&&sp.title.indexOf('oculta')>-1)return;
    const sw=sp.querySelector('input.lgc'), lb=sp.querySelector('b');
    if(sw){
      const r=sw.getBoundingClientRect();
      ctx.fillStyle=sw.value;
      const x=(r.left-rc.left)*k, y=(r.top-rc.top)*k;
      if(ctx.roundRect){ctx.beginPath(); ctx.roundRect(x,y,r.width*k,r.height*k,2*k); ctx.fill();}else{ctx.fillRect(x,y,r.width*k,r.height*k);}
    }
    drawTextEl(ctx,lb,rc,k);
  });
  const svg=card.querySelector('.chart svg');
  if(svg){
    const img=await chartToImage(card);
    if(img){
      const r=svg.getBoundingClientRect();
      ctx.drawImage(img,(r.left-rc.left)*k,(r.top-rc.top)*k,r.width*k,r.height*k);
    }
  }
  const foot=card.querySelector('.foot');
  if(foot){/*v30_8: divisoria removida da foto*/
    foot.querySelectorAll('span').forEach(sp=>drawTextEl(ctx,sp,rc,k));
  }
  const a=document.createElement('a');
  a.download=(card.dataset.card||'card')+'.png';
  a.href=cv.toDataURL('image/png');
  a.click();
  if(wasSel) select(wasSel);
}
document.addEventListener('click',e=>{
  if(e.target.classList.contains('png')){
    exportCard(e.target.closest('.p-card')).catch(err=>alert('Falha ao exportar: '+err));
  }
});

/* ═══════════ ABA BASE ═══════════ */
// DB loaded from data/operational-legacy.js

function dbNormalize(){
  const rows=(DB.lin&&DB.lin.rows)||[];if(!rows.length)return;
  const groups=new Map();rows.forEach((r,i)=>{const k=String(r[0]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push({r,i});});
  groups.forEach((g,date)=>{
    if(g.length<2)return;
    const first=g[0].i,last=g[g.length-1].i;
    const prev=rows[first-1]||null,next=rows[last+1]||null;
    const score=r=>{
      let s=0,n=0;for(let j=1;j<r.length;j++){
        const a=prev?Number(prev[j]):NaN,b=next?Number(next[j]):NaN,v=Number(r[j]);
        const vals=[a,b].filter(Number.isFinite);if(!Number.isFinite(v)||!vals.length)continue;
        const target=vals.reduce((x,y)=>x+y,0)/vals.length;s+=Math.abs(v-target)/(Math.abs(target)+1);n++;
      }return n?s/n:Number.POSITIVE_INFINITY;
    };
    g.sort((a,b)=>score(a.r)-score(b.r));const keep=g[0].r;
    DB.lin.rows=DB.lin.rows.filter(r=>String(r[0])!==date);DB.lin.rows.push(keep);
    DB.lin.rows.sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
  });
}
dbNormalize();
let DBCUR='exp';
function dbRender(){
  const d=DB[DBCUR], t=document.getElementById('db-table');
  let html='<thead><tr>'+d.cols.map(c=>`<th>${c}</th>`).join('')+'<th></th></tr></thead><tbody>';
  for(const row of d.rows){
    html+='<tr>'+row.map(v=>`<td contenteditable="true">${v}</td>`).join('')+'<td class="del" title="Remover linha">✕</td></tr>';
  }
  t.innerHTML=html+'</tbody>';
  dbMeta();
}
function dbMeta(){
  const n=document.querySelectorAll('#db-table tbody tr').length;
  document.getElementById('db-meta').textContent=`${n} linhas · ${DB[DBCUR].cols.length} colunas`;
}
function dbSync(){ DB[DBCUR].rows=dbReadDOM(); }
document.querySelectorAll('.subtabs button').forEach(b=>{
  b.onclick=()=>{
    dbSync();
    document.querySelectorAll('.subtabs button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active'); DBCUR=b.dataset.db; dbRender();
  };
});
document.getElementById('db-add').onclick=()=>{
  const d=DB[DBCUR], tb=document.querySelector('#db-table tbody');
  const today=new Date().toISOString().slice(0,10);
  const row=d.cols.map((c,i)=>i===0?today:'');d.rows.push(row);
  const tr=document.createElement('tr');
  tr.innerHTML=row.map(v=>`<td contenteditable="true">${v}</td>`).join('')+'<td class="del" title="Remover linha">✕</td>';
  tb.appendChild(tr);
  tr.querySelector('td').focus();
  tr.scrollIntoView({block:'center'});
  dbMeta();
};
document.addEventListener('click',e=>{
  if(e.target.classList.contains('del') && e.target.closest('#db-table')){
    const tr=e.target.closest('tr'),tb=tr.parentElement,idx=[...tb.children].indexOf(tr);
    if(idx>=0)DB[DBCUR].rows.splice(idx,1);tr.remove();dbMeta();
  }
});
function dbParseCell(raw,i){
  raw=String(raw??'').trim();if(i===0)return raw;if(raw==='')return '';
  const parsed=parseFloat(raw.replace(/\./g,raw.includes(',')?'':'.').replace(',','.'));
  return isNaN(parsed)?raw:parsed;
}
function dbReadDOM(){
  const d=DB[DBCUR];
  const rows=[];
  document.querySelectorAll('#db-table tbody tr').forEach(tr=>{
    const cells=[...tr.querySelectorAll('td')].slice(0,d.cols.length);
    rows.push(cells.map((td,i)=>{
      const raw=td.textContent.trim();
      return dbParseCell(raw,i);
    }));
  });
  return rows;
}
document.getElementById('db-table').addEventListener('input',e=>{
  const td=e.target.closest('td[contenteditable="true"]');if(!td)return;
  const tr=td.parentElement,ri=[...tr.parentElement.children].indexOf(tr),ci=[...tr.children].indexOf(td);
  if(ri<0||ci<0||ci>=DB[DBCUR].cols.length)return;
  if(!DB[DBCUR].rows[ri])DB[DBCUR].rows[ri]=DB[DBCUR].cols.map(()=>"");
  DB[DBCUR].rows[ri][ci]=dbParseCell(td.textContent,ci);
});
function dbCSV(){
  const d=DB[DBCUR], rows=dbReadDOM();
  const en=!!(window.BRZI18N&&window.BRZI18N.current()==='en');
  const cols=d.cols.map(c=>en?window.BRZI18N.toEnglish(c):c);
  let csv='\uFEFF'+cols.map(c=>`"${c}"`).join(';')+'\n';
  csv+=rows.map(r=>r.map(v=>typeof v==='number'?String(v).replace('.',','):`"${String(v).replace(/"/g,'""')}"`).join(';')).join('\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  a.download=(en?(DBCUR==='exp'?'soybean_exports_database':'port_lineup_database'):(DBCUR==='exp'?'base_exportacoes_soja':'base_lineup_portos'))+'.csv';
  a.click();
}
let XLSXP=null;
function loadXLSX(){
  if(window.XLSX) return Promise.resolve();
  if(XLSXP) return XLSXP;
  XLSXP=new Promise((res,rej)=>{
    const s=document.createElement('script');
    s.src='https://cdn.sheetjs.com/xlsx-0.20.2/package/dist/xlsx.full.min.js';
    s.onload=res; s.onerror=rej;
    setTimeout(()=>rej(new Error('timeout')),6000);
    document.head.appendChild(s);
  });
  return XLSXP;
}
document.getElementById('db-xlsx').onclick=async()=>{
  const d=DB[DBCUR], rows=dbReadDOM();
  const en=!!(window.BRZI18N&&window.BRZI18N.current()==='en');
  const cols=d.cols.map(c=>en?window.BRZI18N.toEnglish(c):c);
  try{
    await loadXLSX();
    const ws=XLSX.utils.aoa_to_sheet([cols,...rows]);
    const wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,ws,DBCUR==='exp'?(en?'Exports':'Exportações'):'Lineup');
    XLSX.writeFile(wb,(en?(DBCUR==='exp'?'soybean_exports_database':'port_lineup_database'):(DBCUR==='exp'?'base_exportacoes_soja':'base_lineup_portos'))+'.xlsx');
  }catch(err){
    dbCSV();
    alert('Sem acesso ao gerador .xlsx (offline). Exportei em CSV compatível com Excel.');
  }
};
dbRender();

/* ── coluna nova ── */
document.getElementById('db-addcol').onclick=()=>{
  const nome=prompt('Nome da nova coluna:'); if(!nome) return;
  dbSync();
  DB[DBCUR].cols.push(nome.trim());
  DB[DBCUR].rows.forEach(r=>r.push(''));
  dbRender();
};
/* ── barra de rolagem horizontal no topo da tabela ── */
const HS=document.getElementById('db-hscroll'), WRAP=document.querySelector('.dbwrap');
function hsSync(){ HS.firstElementChild.style.width=document.getElementById('db-table').scrollWidth+'px'; }
HS.addEventListener('scroll',()=>{ WRAP.scrollLeft=HS.scrollLeft; });
WRAP.addEventListener('scroll',()=>{ HS.scrollLeft=WRAP.scrollLeft; });
new ResizeObserver(hsSync).observe(document.getElementById('db-table'));
const _dbRender=dbRender; dbRender=function(){ _dbRender(); hsSync(); };
hsSync();
/* ── SALVAR / EXPORTAR ── */
function toast(msg){ const t=document.getElementById('toast'); t.textContent=msg; t.style.display='block'; setTimeout(()=>t.style.display='none',2600); }
window.__SAVED__=window.__SAVED__||null;
const STATE_CODE_REV='brz-exp-soybean-51-programs20261118-mdic202610';
let STATE_REV=(window.__SAVED__&&window.__SAVED__.revision)||STATE_CODE_REV;
function collectState(){
  dbSync();
  dbNormalize();
  if(window.dynAllOff) dynAllOff();
  const cards={};
  document.querySelectorAll('.p-card').forEach(c=>{
    const cl=c.cloneNode(true);
    cl.querySelectorAll('.mini.dyn').forEach(b=>b.remove());
    const chd=cl.querySelector('.chart'); if(chd) chd.classList.remove('dynon');
    cards[c.dataset.card]={html:cl.innerHTML,style:c.getAttribute('style')||'',mano:c.dataset.mano||null};
  });
  return {v:2,ts:Date.now(),revision:STATE_REV,sourceRevision:STATE_REV,cards,
    db:JSON.parse(JSON.stringify(DB)),typo:JSON.parse(JSON.stringify(window.TYPO||{})),
    ui:{mdicCur:MDIC_CUR,mdicSub:MDIC_SUB,dbCur:DBCUR,cg:window.CG_LINEUP_STATE?{
      tab:window.CG_LINEUP_STATE.tab,analyticsProduct:window.CG_LINEUP_STATE.analyticsProduct,
      search:window.CG_LINEUP_STATE.search,port:window.CG_LINEUP_STATE.port,cargo:window.CG_LINEUP_STATE.cargo,
      status:window.CG_LINEUP_STATE.status,charterer:window.CG_LINEUP_STATE.charterer,destination:window.CG_LINEUP_STATE.destination
    }:null}};
}
function saveState(){
  window.__SAVED__=collectState();
  try{ localStorage.setItem('brz_soja_state', JSON.stringify(window.__SAVED__)); }
  catch(e){ toast('Aviso: não coube no navegador; use EXPORTAR.'); }
  optStatus();
  toast('Edições salvas ✓');
}
function optStatus(){
  const el=document.getElementById('opt-status');
  if(window.__SAVED__) el.textContent='Último salvamento: '+new Date(window.__SAVED__.ts).toLocaleString('pt-BR');
  else el.textContent='Nenhum salvamento nesta máquina ainda.';
}
document.getElementById('opt-save').onclick=saveState;
document.getElementById('opt-export').onclick=()=>{
  saveState();
  select(null); document.body.classList.remove('edit'); gear.classList.remove('on');
  document.getElementById('editctrls').style.display='none'; inl.style.display='none';
  const _t=document.getElementById('toast'); _t.style.display='none'; _t.textContent='';
  const _tp=document.getElementById('dyntip'); if(_tp) _tp.style.display='none';
  const _ty=document.getElementById('typo-panel');if(_ty)_ty.remove();/*v30_7*/
  const _dm=document.getElementById('dynmodal');if(_dm)_dm.remove();
  const curScr=(document.querySelector('.screen.on')||{}).id||'scr-menu';
  show('scr-menu');
  document.querySelectorAll('.mini.dyn').forEach(b=>b.remove());
  document.querySelectorAll('script[src]').forEach(s=>{if(/echarts|sheetjs|xlsx/i.test(s.src)) s.remove();});
  const exportRev='exp-'+Date.now();STATE_REV=exportRev;
  window.__SAVED__.revision=exportRev;window.__SAVED__.sourceRevision=exportRev;
  try{localStorage.setItem('brz_soja_state',JSON.stringify(window.__SAVED__));}catch(e){}
  const st=document.getElementById('brz-state');
  st.textContent='window.__SAVED__='+JSON.stringify(window.__SAVED__).replace(/<\/script/gi,'<\\/script')+';';
  const html=window.BRZStandaloneHTML?window.BRZStandaloneHTML():('<!DOCTYPE html>\n'+document.documentElement.outerHTML);
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  a.download='BRZ_Exportacoes_Brasil_V53.html';
  a.click();
  buildTypoPanel();
  document.querySelectorAll('.p-card').forEach(injectDynBtn);
  show(curScr);
  toast('HTML exportado — substitua o arquivo antigo pela cópia baixada.');
};
/* ── aplicar estado salvo (embutido no arquivo ou rascunho do navegador) ── */
(function(){
  let ls=null;
  try{ ls=JSON.parse(localStorage.getItem('brz_soja_state')||'null'); }catch(e){}
  const emb=window.__SAVED__;
  const embRev=(emb&&emb.revision)||STATE_CODE_REV;
  const compatible=!!(ls&&ls.sourceRevision&&ls.sourceRevision===embRev);
  const pick=(compatible&&emb)?(ls.ts>=emb.ts?ls:emb):(emb||ls);
  if(!pick) { optStatus(); return; }
  window.__SAVED__=pick;
  STATE_REV=(pick&&pick.revision)||embRev;
  if(pick.typo){window.TYPO=pick.typo;document.body.dataset.typo=JSON.stringify(pick.typo);}
  if(pick.ui){
    if(MDIC_PRODS.includes(pick.ui.mdicCur))MDIC_CUR=pick.ui.mdicCur;
    if(MDIC_SUBS.some(s=>s[0]===pick.ui.mdicSub))MDIC_SUB=pick.ui.mdicSub;
    if(DB[pick.ui.dbCur])DBCUR=pick.ui.dbCur;
  }
  for(const id in pick.cards){
    const c=document.querySelector(`.p-card[data-card="${id}"]`);
    if(!c) continue;
    c.innerHTML=pick.cards[id].html;
    c.setAttribute('style',pick.cards[id].style);
    const mano=pick.cards[id].mano||c.querySelector('select.mdic-yr')?.value;
    if(mano)c.dataset.mano=mano;else delete c.dataset.mano;
    wirePal(c);
    if(window.typoApplyCard)window.typoApplyCard(c);
  }
  if(pick.db){DB.exp=pick.db.exp;DB.lin=pick.db.lin;dbNormalize();dbRender();}
  document.querySelectorAll('.subtabs button').forEach(b=>b.classList.toggle('active',b.dataset.db===DBCUR));
  const tag=document.querySelector('#scr-mdic .mdic-tag');if(!pick.ui&&tag&&MDIC_PRODS.includes(tag.dataset.prod))MDIC_CUR=tag.dataset.prod;
  const ps=document.getElementById('mdic-sel');if(ps)ps.innerHTML=MDIC_PRODS.map(pp=>'<button data-mdic="'+pp+'" class="'+(pp===MDIC_CUR?'on':'')+'">'+pp+'</button>').join('');
  if(!pick.cards.m25)mdicRenderCard('m25');
  mdicSubShow(MDIC_SUB);
  optStatus();
})();

/* ═══════════════ MODO DINÂMICO — deriva da aba Base em tempo real ═══════════════ */
/*DERIV-BEGIN*/
const HOLFIX=['01-01','04-21','05-01','09-07','10-12','11-02','11-15','11-20','12-25'];
const HOLMOV={2023:['2023-02-20','2023-02-21','2023-04-07','2023-06-08'],2024:['2024-02-12','2024-02-13','2024-03-29','2024-05-30'],2025:['2025-03-03','2025-03-04','2025-04-18','2025-06-19'],2026:['2026-02-16','2026-02-17','2026-04-03','2026-06-04']};
function holSet(y){const s=new Set(HOLFIX.map(d=>y+'-'+d));(HOLMOV[y]||[]).forEach(d=>s.add(d));return s;}
function duMes(y,m,lastDay){const hs=holSet(y);let n=0;const dim=new Date(y,m,0).getDate();const L=lastDay||dim;
  for(let d=1;d<=Math.min(L,dim);d++){const dt=new Date(y,m-1,d);const wd=dt.getDay();
    const iso=y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
    if(wd!==0&&wd!==6&&!hs.has(iso))n++;}return n;}
function num(v){if(v===''||v==null)return null;const n=typeof v==='number'?v:parseFloat(String(v).replace(/\./g,String(v).includes(',')?'':'.').replace(',','.'));return isNaN(n)?null:n;}
function expRows(){return DB.exp.rows.map(r=>({d:r[0],y:+r[0].slice(0,4),m:+r[0].slice(5,7),dd:+r[0].slice(8,10),tot:num(r[2]),nt:num(r[3]),ch:num(r[5]),nc:num(r[6]),comp:num(r[9])})).filter(r=>r.tot!=null).sort((a,b)=>a.d<b.d?-1:1);}
function linRows(){const cols=DB.lin.cols.slice(1);return DB.lin.rows.map(r=>{const o={d:r[0]};let t=0;cols.forEach((c,i)=>{const v=num(r[i+1])||0;o[c]=v;t+=v;});o.TOT=t;return o;}).filter(r=>r.TOT>0).sort((a,b)=>a.d<b.d?-1:1);}
function monthClose(rows){const M={};rows.forEach(r=>{M[r.y+'-'+r.m]=r;});return M;}
function mdMensal(rows){const M=monthClose(rows),out={};const lastR=rows[rows.length-1];
  for(const k in M){const[y,m]=k.split('-').map(Number);const r=M[k];
    const partial=(y===lastR.y&&m===lastR.m);
    const du=duMes(y,m,partial?r.dd:null);if(!du)continue;
    (out[y]=out[y]||{})[m]=Math.round(r.tot*1000/du);}
  return out;}
function shMensal(rows){const M=monthClose(rows),out={};
  for(const k in M){const[y,m]=k.split('-').map(Number);const r=M[k];
    if(r.tot>0&&r.ch!=null)(out[y]=out[y]||{})[m]=Math.min(r.ch,r.tot)/r.tot*100;}
  return out;}
function ytdDaily(rows){const M=monthClose(rows),out={};
  rows.forEach(r=>{let pT=0,pC=0;
    for(let m=1;m<r.m;m++){const c=M[r.y+'-'+m];if(c){pT+=c.tot;if(m>=3)pC+=Math.min(c.ch??0,c.tot);}}
    const doy=Math.round((new Date(r.y,r.m-1,r.dd)-new Date(r.y,0,1))/864e5)+1;
    const ci=Math.min(r.ch??0,r.tot);
    (out[r.y]=out[r.y]||[]).push({d:r.d,doy,t:pT+r.tot,c:pC+(r.m>=3?ci:0),k:r.comp});});
  return out;}
function wfri(items,get){const out=[];let cur=null,curKey=null;
  items.forEach(it=>{const dt=new Date(it.d+'T12:00:00');const day=dt.getDay();const off=(5-day+7)%7;
    const fri=new Date(dt);fri.setDate(dt.getDate()+off);const key=fri.toISOString().slice(0,10);
    if(key!==curKey&&cur)out.push(cur);curKey=key;cur={d:key,v:get(it),src:it};});
  if(cur)out.push(cur);return out;}
function linFiltered(){const rows=linRows();const med=[];
  for(let i=0;i<rows.length;i++){const a=Math.max(0,i-3),b=Math.min(rows.length,i+4);
    const w=rows.slice(a,b).map(r=>r.TOT).sort((x,y)=>x-y);med.push(w[Math.floor(w.length/2)]);}
  return rows.filter((r,i)=>r.TOT<=1.45*med[i]);}
function nomShareWeekly(){const rows=expRows().filter(r=>r.nt>1&&r.nc!=null);
  return wfri(rows,r=>r.nc/r.nt*100);}
function coverage(){const wk=wfri(linFiltered(),r=>r.TOT);const er=expRows();const out=[];
  wk.forEach(w=>{let r=null;for(let i=er.length-1;i>=0;i--){if(er[i].d<=w.d){r=er[i];break;}}
    if(!r||r.dd<3)return;const rate=r.tot*1000/r.dd;if(rate>60)out.push({d:w.d,v:w.v/rate});});
  return out;}
function linWeeklyPorts(){return wfri(linFiltered(),r=>r);}
/*DERIV-END*/

const NF=(v,d=1)=>v==null?'—':v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const C=(card,n)=>getComputedStyle(card).getPropertyValue('--c'+n).trim()||'#888';
const MESL=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const YRSTY={2023:5,2024:4,2025:2,2026:1};


const CORN_PROGRAM=JSON.parse(document.getElementById('corn-program-data').textContent);
function cornRows(){const c=CORN_PROGRAM.operationalColumns;return CORN_PROGRAM.operationalRows.map(a=>{const o={};c.forEach((k,i)=>o[k]=a[i]);return {d:o.date,y:+o.date.slice(0,4),m:+o.date.slice(5,7),dd:+o.date.slice(8,10),mt:+o.month_total||0,ms:+o.month_shipped||0,nt:+o.nominations||0,mc:+o.month_china||0,nc:+o.china_nominations||0,ytd:+o.ytd_shipped||0,k:+o.commitment||0};}).sort((a,b)=>a.d.localeCompare(b.d));}
function cornPortRows(){const c=CORN_PROGRAM.portColumns;return CORN_PROGRAM.portRows.map(a=>{const o={};c.forEach((k,i)=>o[k]=a[i]);o.d=o.date;return o;}).sort((a,b)=>a.d.localeCompare(b.d));}
function cornCut(rows,y,md){const p=rows.filter(r=>r.y===y&&r.d.slice(5)<=md);return p[p.length-1]||null;}
function cornMonth(rows,y,m){const p=rows.filter(r=>r.y===y&&r.m===m);return p[p.length-1]||null;}
function cornPaceMonth(r){return r&&r.ms?Math.round(r.ms*1000/duMes(r.y,r.m,r.dd)):0;}
function cornPaceYtd(r){if(!r)return 0;let du=0;for(let m=1;m<r.m;m++)du+=duMes(r.y,m);du+=duMes(r.y,r.m,r.dd);return Math.round(r.ytd*1000/du);}
function cornInterp(arr,doy,key){let lo=null,hi=null;for(const r of arr){if(r.doy===doy)return r[key];if(r.doy<doy)lo=r;if(r.doy>doy){hi=r;break;}}if(!lo)return hi?hi[key]:0;if(!hi)return lo[key];const f=(doy-lo.doy)/(hi.doy-lo.doy);return lo[key]+f*(hi[key]-lo[key]);}
function cornDoy(r){return Math.round((new Date(r.d+'T12:00:00')-new Date(r.y+'-01-01T12:00:00'))/864e5)+1;}
function cornWeekly(rows,get){const by={};rows.forEach(r=>{const dt=new Date(r.d+'T12:00:00'),m=new Date(dt);m.setDate(dt.getDate()-((dt.getDay()+6)%7));const key=m.toISOString().slice(0,10);by[key]={d:r.d,v:get(r)};});return Object.values(by).sort((a,b)=>a.d.localeCompare(b.d));}
function cornLineupRank(field,limit){const g={};(CORN_PROGRAM.cargonaveActiveCorn||[]).forEach(r=>{const k=(r[field]||'A DEFINIR').trim()||'A DEFINIR';g[k]=(g[k]||0)+(+r.quantity||0)/1e6;});const a=Object.entries(g).sort((x,y)=>y[1]-x[1]);const out=a.slice(0,limit),other=a.slice(limit).reduce((s,x)=>s+x[1],0);if(other>.001)out.push(['Outros',other]);return out;}

function specFor(id,card){
  if(id&&id.indexOf('cg')===0&&window.cgSpecFor){const s=window.cgSpecFor(id,card);if(s)return s;}/*v33*/
  if(id&&id.charAt(0)==='m'&&window.mdicSpec){const s=mdicSpec(id,card);if(s)return s;}/*v30_11*/
  const c=n=>C(card,n);
  const er=()=>expRows();
  const cutMD=rows=>(rows[rows.length-1]||{d:'2026-11-18'}).d.slice(5);
  const atCut=(arr,y,md)=>{const p=(arr[y]||[]).filter(q=>q.d&&q.d.slice(5)<=md);return p[p.length-1]||null;};
  const rowCut=(rows,y,md,extra)=>{const p=rows.filter(r=>r.y===y&&r.d.slice(5)<=md&&(!extra||extra(r)));return p[p.length-1]||null;};
  switch(id){

    case 'c1':{const rows=cornRows(),last=rows[rows.length-1];const vals=y=>MESL.map((_,i)=>{const r=cornMonth(rows,y,i+1);return r?r.ms:null;});return {kind:'line',x:MESL,series:[2023,2024,2025,2026].map(y=>({n:''+y,c:c(YRSTY[y]),v:vals(y)})),fmt:1,unit:' Mi t'};}
    case 'c2':{const rows=cornRows(),md=rows[rows.length-1].d.slice(5),yr=[2023,2024,2025,2026].map(y=>cornCut(rows,y,md));return {kind:'bars',x:yr.map(r=>''+r.y),stacked:true,series:[{n:'Embarcado',c:c(2),v:yr.map(r=>r.ytd)},{n:'Nomeado',c:c(1),v:yr.map(r=>r.nt)}],fmt:1,unit:' Mi t'};}
    case 'c3':{const rows=cornRows(),b=rows[rows.length-2],a=rows[rows.length-1],lab=r=>r.d.slice(8,10)+'/'+MESL[r.m-1].toLowerCase();return {kind:'wfall',steps:[{n:lab(b),v:b.k,c:c(2)},{n:'Embarques',v:a.ytd-b.ytd,c:c(3),delta:true},{n:'Nomeações',v:a.nt-b.nt,c:c(1),delta:true},{n:lab(a),v:a.k,c:c(2)}],fmt:3,unit:' Mi t'};}
    case 'c4':{const rows=cornRows(),a=rows[rows.length-1],dt=new Date(a.d+'T12:00:00');dt.setDate(dt.getDate()-7);const wd=dt.toISOString().slice(0,10),w=rows.filter(r=>r.y===a.y&&r.d<=wd).slice(-1)[0],p=cornCut(rows,a.y-1,a.d.slice(5)),q=[w,p,a],lbl=r=>r.d.slice(8,10)+'/'+MESL[r.m-1].toLowerCase()+'/'+r.d.slice(2,4);return {kind:'bars',x:q.map(lbl),stacked:true,series:[{n:'Embarcado',c:c(2),v:q.map(r=>r.ytd)},{n:'Nomeado',c:c(1),v:q.map(r=>r.nt)}],fmt:1,unit:' Mi t'};}
    case 'c5':{const rows=cornRows(),md=rows[rows.length-1].d.slice(5),yr=[2023,2024,2025,2026].map(y=>cornCut(rows,y,md));return {kind:'bars',x:yr.map(r=>''+r.y),series:[{n:'ritmo YTD',c:c(1),v:yr.map(cornPaceYtd),ci:[c(4),c(4),c(2),c(1)]}],fmt:0,unit:' mil t/d.u.'};}
    case 'c6':{const rows=cornRows(),md=rows[rows.length-1].d.slice(5),yr=[2023,2024,2025,2026].map(y=>cornCut(rows,y,md));return {kind:'bars',x:yr.map(r=>''+r.y),series:[{n:'Ritmo do mês',c:c(1),v:yr.map(cornPaceMonth),ci:[c(4),c(4),c(2),c(1)]}],fmt:0,unit:' mil t/d.u.'};}
    case 'c7':case 'c8':{const rows=cornRows(),key=id==='c7'?'ytd':'k';const s=[2023,2024,2025,2026].map(y=>({n:''+y,c:c(YRSTY[y]),xy:rows.filter(r=>r.y===y).map(r=>[cornDoy(r),r[key]])}));return {kind:'xline',series:s,xdom:[1,366],xticks:[[1,'Jan'],[91,'Abr'],[182,'Jul'],[274,'Out']],fmt:1,unit:' Mi t',zoom:true};}
    case 'c9':{const rows=cornRows(),a=rows.filter(r=>r.y===2026).map(r=>({...r,doy:cornDoy(r)})),b=rows.filter(r=>r.y===2025).map(r=>({...r,doy:cornDoy(r)})),xmax=a[a.length-1].doy;return {kind:'xline',series:[{n:'Δ commitment',c:c(1),xy:a.map(r=>[r.doy,r.k-cornInterp(b,r.doy,'k')])},{n:'Δ embarcado',c:c(3),xy:a.map(r=>[r.doy,r.ytd-cornInterp(b,r.doy,'ytd')])}],xdom:[1,xmax],fmt:2,unit:' Mi t',ref:[{y:0}],zoom:true};}
    case 'c10':{const rows=cornRows(),a=rows[rows.length-1],b=cornCut(rows,2025,a.d.slice(5));return {kind:'wfall',steps:[{n:'2025',v:b.k,c:c(2)},{n:'Embarcado',v:a.ytd-b.ytd,c:c(3),delta:true},{n:'Nomeado',v:a.nt-b.nt,c:c(1),delta:true},{n:'2026',v:a.k,c:c(2)}],fmt:2,unit:' Mi t'};}
    case 'c11':{const rows=cornRows(),last=rows[rows.length-1],x=MESL.slice(0,last.m),v=y=>x.map((_,i)=>{const r=cornMonth(rows,y,i+1);return r?r.ms:null;});return {kind:'bars',x,series:[{n:'2025',c:c(2),v:v(2025)},{n:'2026',c:c(1),v:v(2026)}],fmt:1,unit:' Mi t'};}
    case 'c12':{const rows=cornRows(),md=rows[rows.length-1].d.slice(5),hist=[2023,2024,2025].map(y=>cornCut(rows,y,md)),a=cornCut(rows,2026,md),avg=k=>hist.reduce((s,r)=>s+r[k],0)/hist.length,paceAvg=hist.reduce((s,r)=>s+cornPaceMonth(r),0)/hist.length;return {kind:'bars',x:['Commit.','Embarcado','Nomeado','Ritmo mês'],series:[{n:'2026 / média',c:c(1),v:[a.k/avg('k')*100,a.ytd/avg('ytd')*100,a.nt/avg('nt')*100,cornPaceMonth(a)/paceAvg*100],ci:[c(1),c(1),c(1),c(1)]},{n:'Referência',c:c(4),v:[100,100,100,100]}],fmt:0,unit:' pts',ymin:0,ymax:120};}
    case 'c13':{const rows=cornRows().filter(r=>r.y===2026),wk=cornWeekly(rows,r=>r.k),tv=wk.slice(1).map((p,i)=>[p.d,p.v-wk[i].v]);return {kind:'tbars',tv,cpos:c(1),cneg:'#b3564d',fmt:2,unit:' Mi t'};}
    case 'c14':{const rows=cornPortRows(),a=rows[rows.length-1],names=CORN_PROGRAM.portColumns.slice(1,-2).filter(k=>a[k]>0).sort((x,y)=>a[y]-a[x]),top=names.slice(0,7),other=names.slice(7).reduce((s,k)=>s+a[k],0),x=top.map(n=>n.replace('S. Fco. do Sul','S. Fco. Sul')),v=top.map(n=>a[n]);if(other>.005){x.push('Outros');v.push(other);}return {kind:'hbars',x,series:[{n:'Volume',c:c(1),v}],fmt:2,unit:' Mi t'};}
    case 'c15':{const rows=cornPortRows().filter(r=>r.d>='2026-05-01'),tv=rows.map(r=>[r.d,r.Total?r['Arco Norte']/r.Total*100:0]);return {kind:'tline',series:[{n:'Arco Norte',c:c(1),tv}],fmt:1,unit:'%',zoom:true};}
    case 'c16':{const rows=cornRows(),md=rows[rows.length-1].d.slice(5),yr=[2023,2024,2025,2026].map(y=>cornCut(rows,y,md));return {kind:'bars',x:yr.map(r=>''+r.y),series:[{n:'Total',c:c(2),v:yr.map(r=>r.nt)},{n:'China',c:c(1),v:yr.map(r=>r.nc)}],fmt:2,unit:' Mi t'};}
    case 'c17':{const rows=cornRows().filter(r=>r.y===2026&&r.ms>0),tv=rows.filter(r=>duMes(r.y,r.m,r.dd)>0).map(r=>[r.d,r.nt*1000/(r.ms*1000/duMes(r.y,r.m,r.dd))]).filter(p=>isFinite(p[1])&&p[1]<120);return {kind:'tline',series:[{n:'cobertura',c:c(1),tv}],fmt:1,unit:' dias',zoom:true};}
    case 'c18':case 'c19':{const field=id==='c18'?'destination':'charterer',a=cornLineupRank(field,6),names={"C/P":"A definir (C/P)","EGYPT":"Egito","VIETNAM":"Vietnã","SPAIN":"Espanha","SAUDI ARABIA":"Arábia Saudita"};return {kind:'hbars',x:a.map(q=>names[q[0]]||q[0]),series:[{n:'Volume',c:id==='c18'?c(1):c(2),v:a.map(q=>q[1])}],fmt:2,unit:' Mi t'};}
    case 'c20':{const L=mdicLastM('Milho')+1,x=MESL.slice(0,L),v=y=>(CORN_PROGRAM.secexMonthly[''+y]||[]).slice(0,L);return {kind:'line',x,series:[{n:'2024',c:c(4),v:v(2024)},{n:'2025',c:c(2),v:v(2025)},{n:'2026',c:c(1),v:v(2026)}],fmt:1,unit:' Mi t'};}

    case 'e1':{const rows=er(),M=monthClose(rows),last=rows[rows.length-1],partial=last.dd<new Date(last.y,last.m,0).getDate();const s=[2023,2024,2025,2026].map(y=>({n:''+y,c:c(YRSTY[y]),v:MESL.map((_,i)=>y===last.y&&i+1===last.m&&partial?null:(M[y+'-'+(i+1)]?M[y+'-'+(i+1)].tot:null))}));
      return {kind:'line',x:MESL,series:s,fmt:1,unit:' Mi t'};}
    case 'e2':{const rows=er(),S=shMensal(rows),last=rows[rows.length-1],partial=last.dd<new Date(last.y,last.m,0).getDate(),x=MESL.slice(2);
      const vals=y=>x.map((_,i)=>y===last.y&&i+3===last.m&&partial?null:(S[y]&&S[y][i+3]!=null?S[y][i+3]:null));
      const hist=[2023,2024,2025].map(vals),mn=x.map((_,i)=>Math.min(...hist.map(v=>v[i]).filter(v=>v!=null))),mx=x.map((_,i)=>Math.max(...hist.map(v=>v[i]).filter(v=>v!=null)));
      return {kind:'bandline',x,series:[{n:'2025',c:c(2),v:vals(2025)},{n:'2026',c:c(1),v:vals(2026)}],band:{n:'min–máx 23–25',c:c(3),min:mn,max:mx},fmt:1,unit:'%',ymin:55,ymax:100};}
    case 'e3':{const rows=er(),yr=[2023,2024,2025,2026],md=cutMD(rows),Y=ytdDaily(rows);
      const cut=yr.map(y=>atCut(Y,y,md));
      return {kind:'bars',x:yr.map(String),stacked:true,series:[{n:'China (mar→)',c:c(1),v:cut.map(q=>q.c)},{n:'Outros',c:c(3),v:cut.map(q=>q.t-q.c)}],fmt:1,unit:' Mi t'};}
    case 'e4':{const rows=er(),md=cutMD(rows),Y=ytdDaily(rows),a=atCut(Y,2025,md),b=atCut(Y,2026,md);
      return {kind:'donutCompare',groups:[
        {n:'2025',items:[{n:'China 2025',c:c(2),v:a.c},{n:'Outros 2025',c:c(3),v:a.t-a.c}]},
        {n:'2026',items:[{n:'China 2026',c:c(1),v:b.c},{n:'Outros 2026',c:c(3),v:b.t-b.c}]}
      ],fmt:1,unit:' Mi t'};}
    case 'e5':{const rows=er(),md=cutMD(rows),Y=ytdDaily(rows);const v=y=>{const q=atCut(Y,y,md),rr=rowCut(rows,y,md);const du=(()=>{let n=0;for(let m=1;m<rr.m;m++)n+=duMes(y,m);return n+duMes(y,rr.m,rr.dd);})();return Math.round(q.t*1000/du);};
      return {kind:'hbars',x:['2026','2025','2024','2023'],series:[{n:'média diária',c:c(1),v:[v(2026),v(2025),v(2024),v(2023)]}],fmt:0,unit:' mil t/d.u.'};}
    case 'e6':{const rows=er(),md=cutMD(rows),g=y=>rowCut(rows,y,md,r=>r.nt!=null);const yr=[2023,2024,2025,2026].map(g);
      return {kind:'bars',x:['2023','2024','2025','2026'],series:[{n:'Total',c:c(2),v:yr.map(r=>r.nt)},{n:'China',c:c(1),v:yr.map(r=>r.nc)}],fmt:2,unit:' Mi t'};}
    case 'e7':case 'e8':{const Y=ytdDaily(er());const key=id==='e7'?'t':'c';
      const s=[2023,2024,2025,2026].map(y=>({n:''+y,c:c(YRSTY[y]),xy:Y[y].filter(p=>key==='t'||p.doy>=59).map(p=>[p.doy,p[key]])}));
      return {kind:'xline',series:s,xdom:[1,366],xticks:[[1,'Jan'],[91,'Abr'],[182,'Jul'],[274,'Out']],fmt:1,unit:' Mi t',zoom:true};}
    case 'e9':{const Y=ytdDaily(er());const a=Y[2026],b=Y[2025];const bi={};b.forEach(p=>bi[p.doy]=p);const interp=doy=>{if(bi[doy])return bi[doy];let lo=null,hi=null;for(const p of b){if(p.doy<doy)lo=p;if(p.doy>doy){hi=p;break;}}if(!lo||!hi)return lo||hi;const f=(doy-lo.doy)/(hi.doy-lo.doy);return {t:lo.t+f*(hi.t-lo.t),c:lo.c+f*(hi.c-lo.c)};};const gt=a.map(p=>[p.doy,p.t-interp(p.doy).t]),gc=a.map(p=>[p.doy,p.c-interp(p.doy).c]);return {kind:'xline',series:[{n:'Δ total',c:c(1),xy:gt},{n:'Δ China',c:c(3),xy:gc}],xdom:[1,a[a.length-1].doy],fmt:2,unit:' Mi t',ref:[{y:0}],zoom:true};}
    case 'e10':{const rows=er(),md=cutMD(rows),Y=ytdDaily(rows),a=atCut(Y,2025,md),b=atCut(Y,2026,md),dC=b.c-a.c,dO=(b.t-b.c)-(a.t-a.c);
      return {kind:'wfall',steps:[{n:'YTD 2025',v:a.t,c:c(2)},{n:'China',v:dC,c:'#b3564d',delta:true},{n:'Outros',v:dO,c:c(1),delta:true},{n:'YTD 2026',v:b.t,c:c(2)}],fmt:2,unit:' Mi t'};}
    case 'e11':{const rows=er(),M=monthClose(rows),last=rows[rows.length-1],dim=new Date(last.y,last.m,0).getDate(),n=Math.max(1,last.dd<dim?last.m-1:last.m),ms=Array.from({length:n},(_,i)=>i+1),g=(y,m)=>M[y+'-'+m]?M[y+'-'+m].tot:null;
      return {kind:'bars',x:MESL.slice(0,n),series:[{n:'2025',c:c(2),v:ms.map(m=>g(2025,m))},{n:'2026',c:c(1),v:ms.map(m=>g(2026,m))}],fmt:2,unit:' Mi t'};}
    case 'e12':{const er_=er(),last=er_[er_.length-1],fmt=d=>d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(2,4),prev=(last.y-1)+'-'+last.d.slice(5),at=d=>{let r=null;for(const q of er_){if(q.d<=d)r=q;else break;}return r?r.comp:null;};
      return {kind:'bars',x:[fmt(last.d),fmt(prev),'29/08/25','30/09/25','31/10/25'],series:[{n:'comprometido',c:c(2),v:[at(last.d),at(prev),at('2025-08-29'),at('2025-09-30'),at('2025-10-31')],ci:[c(1),c(2),c(2),c(2),c(2)]}],fmt:1,unit:' Mi t',ymin:70};}
    case 'e13':{const MDx=mdMensal(er());const s=[2023,2024,2025,2026].map(y=>({n:''+y,c:c(YRSTY[y]),v:MESL.map((_,i)=>MDx[y]&&MDx[y][i+1]!=null?MDx[y][i+1]:null)}));
      return {kind:'bars',x:MESL,series:s,fmt:0,unit:' mil t/d.u.'};}
    case 'e14':{const Y=ytdDaily(er());const M=monthClose(er());
      const full=y=>{let T=0,Cc=0;for(let m=1;m<=12;m++){const r=M[y+'-'+m];if(r){T+=r.tot;if(m>=3)Cc+=Math.min(r.ch??0,r.tot);}}return Cc/T*100;};
      const p26=(()=>{const p=Y[2026];const q=p[p.length-1];return q.c/q.t*100;})();
      return {kind:'bars',x:['2023','2024','2025','2026*'],series:[{n:'share',c:c(2),v:[full(2023),full(2024),full(2025),p26],ci:[c(2),c(2),c(2),c(1)]}],fmt:1,unit:'%'};}
    case 'e15':{const w=nomShareWeekly();return {kind:'tline',series:[{n:'share China',c:c(1),tv:w.map(p=>[p.d,p.v])}],fmt:1,unit:'%',ref:[{y:55,c:c(3),n:'régua 55%'}],zoom:true};}
    case 'e16':{const MDx=mdMensal(er());const s=[2023,2024,2025,2026].map(y=>({n:''+y,c:c(YRSTY[y]),v:[6,7,8,9,10,11,12].map(m=>MDx[y]&&MDx[y][m]!=null&&MDx[y][6]?Math.round(MDx[y][m]/MDx[y][6]*100):null)}));
      return {kind:'line',x:['Jun','Jul','Ago','Set','Out','Nov','Dez'],series:s,fmt:0,unit:''};}
    case 'e17':{const cv=coverage();return {kind:'tline',series:[{n:'cobertura',c:c(1),tv:cv.map(p=>[p.d,p.v])}],fmt:1,unit:' dias',zoom:true};}
    case 'l1':{const wk=wfri(linFiltered(),r=>r.TOT/1000);const mm=wk.map((p,i)=>{const a=Math.max(0,i-12);const w=wk.slice(a,i+1).map(q=>q.v);return w.length>=5?[p.d,w.reduce((x,y)=>x+y,0)/w.length]:null;}).filter(Boolean);
      return {kind:'tline',series:[{n:'semanal',c:c(1),tv:wk.map(p=>[p.d,p.v])},{n:'média 13 sem',c:c(2),tv:mm}],fmt:1,unit:' Mi t',zoom:true};}
    case 'l2':{const wp=linWeeklyPorts();const TOP=['SANTOS','ITAQUI','BARCARENA','PARANAGUÁ','SÃO F.DO SUL','ITACOATIARA'];const cn=[1,2,3,6,7,8];
      const s=TOP.map((p,i)=>({n:p,c:c(cn[i]),tv:wp.map(w=>[w.d,(w.v[p]||0)/1000])}));
      s.push({n:'OUTROS',c:c(4),tv:wp.map(w=>{let o=0;for(const k in w.v){if(k!=='TOT'&&k!=='d'&&!TOP.includes(k)&&typeof w.v[k]==='number')o+=w.v[k];}return [w.d,o/1000];})});
      return {kind:'tstack',series:s,fmt:2,unit:' Mi t',zoom:true};}
    case 'l3':{const rows=linRows();const a=rows[rows.length-1];const tgt=new Date(a.d);tgt.setDate(tgt.getDate()-364);
      let b=rows[0],bd=1e12;rows.forEach(r=>{const dd=Math.abs(new Date(r.d)-tgt);if(dd<bd){bd=dd;b=r;}});
      const ports=['SANTOS','ITAQUI','PARANAGUÁ','BARCARENA','ARATU','SÃO F.DO SUL','TUBARÃO','RIO GRANDE','ITACOATIARA','SANTARÉM'];
      return {kind:'dumb',cats:ports,a:ports.map(p=>a[p]/1000),b:ports.map(p=>b[p]/1000),la:a.d,lb:b.d,ca:c(1),cb:c(3),fmt:2,unit:' Mi t'};}
    case 'l4':{const rows=linRows();const a=rows[rows.length-1];const ports=Object.keys(a).filter(k=>k!=='d'&&k!=='TOT'&&a[k]>0).sort((x,y)=>a[y]-a[x]);
      const cn=[1,2,3,6,7,8];const items=ports.slice(0,6).map((p,i)=>({n:p,c:c(cn[i]),v:a[p]/1000}));
      const o=ports.slice(6).reduce((s,p)=>s+a[p],0);if(o>0)items.push({n:'OUTROS',c:c(4),v:o/1000});
      return {kind:'donut',items,fmt:2,unit:' Mi t'};}
    case 'l5':{const rows=linFiltered().filter(r=>r.d>='2024-01-01');const ports=['SANTOS','ITAQUI','BARCARENA','PARANAGUÁ','SÃO F.DO SUL','ITACOATIARA','SANTARÉM','ARATU','RIO GRANDE','TUBARÃO'];
      const bym={};rows.forEach(r=>{const k=r.d.slice(0,7);(bym[k]=bym[k]||[]).push(r);});
      const cols=Object.keys(bym).sort();const vals=ports.map(p=>cols.map(k=>{const a=bym[k];return a.reduce((s,r)=>s+r[p],0)/a.length/1000;}));
      return {kind:'heat',rows:ports,cols,vals,c:c(1),fmt:2,unit:' Mi t/mês'};}
    case 'l6':{const wk=wfri(linFiltered(),r=>r.TOT/1000);const per={};
      wk.forEach(p=>{const dt=new Date(p.d+'T12:00:00');const y=dt.getFullYear();const on=new Date(dt);on.setDate(dt.getDate()+3-((dt.getDay()+6)%7));const w1=new Date(on.getFullYear(),0,4);const woy=1+Math.round(((on-w1)/864e5-3+((w1.getDay()+6)%7))/7);
        if(woy>=1&&woy<=52)(per[y]=per[y]||{})[woy]=p.v;});
      const s=[2023,2024,2025,2026].map(y=>({n:''+y,c:c(YRSTY[y]),xy:Object.keys(per[y]||{}).map(Number).sort((a,b)=>a-b).map(w=>[w,per[y][w]])}));
      return {kind:'xline',series:s,xdom:[1,52],xticks:[[1,'Jan'],[14,'Abr'],[27,'Jul'],[40,'Out']],fmt:1,unit:' Mi t',zoom:true};}
    case 'l7':{const wp=linWeeklyPorts();const AN=['ITAQUI','BARCARENA','SANTARÉM','ITACOATIARA'];
      const mk=f=>wp.map(w=>[w.d,f(w.v)]);
      return {kind:'tline',series:[{n:'Santos',c:c(1),tv:mk(v=>v.SANTOS/v.TOT*100)},{n:'Arco Norte',c:c(2),tv:mk(v=>AN.reduce((s,p)=>s+(v[p]||0),0)/v.TOT*100)},{n:'Demais',c:c(4),tv:mk(v=>100-v.SANTOS/v.TOT*100-AN.reduce((s,p)=>s+(v[p]||0),0)/v.TOT*100)}],fmt:1,unit:'%',zoom:true};}
    case 'l8':{const wp=linWeeklyPorts();const tv=wp.map(w=>{let s=0;for(const k in w.v){if(k!=='d'&&k!=='TOT'&&typeof w.v[k]==='number')s+=Math.pow(w.v[k]/w.v.TOT,2);}return [w.d,s*10000];});
      return {kind:'tline',series:[{n:'HHI',c:c(2),tv}],fmt:0,unit:' pts',zoom:true};}
    case 'l9':{const wk=wfri(linFiltered(),r=>r.TOT/1000);const tv=wk.slice(1).map((p,i)=>[p.d,p.v-wk[i].v]);
      return {kind:'tbars',tv,cpos:c(1),cneg:'#b3564d',fmt:2,unit:' Mi t'};}
  }
  return null;
}

/* ── frame + tooltip ── */
const TIP=document.getElementById('dyntip');
function tipShow(ev,html){if(!TIP)return;TIP.innerHTML=html;TIP.style.display='block';
  const x=Math.min(ev.clientX+14,innerWidth-TIP.offsetWidth-8),y=Math.min(ev.clientY+14,innerHeight-TIP.offsetHeight-8);
  TIP.style.left=x+'px';TIP.style.top=y+'px';}
function tipHide(){if(TIP)TIP.style.display='none';}
const SVGNS='http://www.w3.org/2000/svg';
function el(t,at){const e=document.createElementNS(SVGNS,t);for(const k in at)e.setAttribute(k,at[k]);return e;}
function frame(){const s=el('svg',{viewBox:'0 0 405 176'});s.style.width='100%';s.style.height='100%';s.style.display='block';return s;}
function nice(lo,hi){if(lo===hi){hi=lo+1;}const span=hi-lo,step=Math.pow(10,Math.floor(Math.log10(span/3)));
  const m=span/step<=3?step/2:span/step<=6?step:step*2;
  return [Math.floor(lo/m)*m,Math.ceil(hi/m)*m,m];}

function renderLite(card,id){
  const sp=specFor(id,card);if(!sp)return null;
  const box=document.createElement('div');box.style.height='100%';box.style.display='flex';box.style.flexDirection='column';
  const leg=document.createElement('div');leg.className='dyn-legend';
  const holder=document.createElement('div');holder.style.flex='1';holder.style.minHeight='0';
  box.append(leg,holder);
  const state={off:{},dom:null};
  const multi=(sp.series&&sp.series.length>1);
  (sp.series||[]).forEach((s,i)=>{const ch=document.createElement('span');ch.className='chip';
    ch.innerHTML=`<i style="background:${s.c}"></i>${s.n}`;
    if(multi) ch.onclick=()=>{state.off[i]=!state.off[i];ch.classList.toggle('off',state.off[i]);draw();};
    else ch.style.cursor='default';
    leg.appendChild(ch);});
  if(sp.band){const ch=document.createElement('span');ch.className='chip';ch.style.cursor='default';
    ch.innerHTML=`<i style="background:${sp.band.c};opacity:.55"></i>${sp.band.n}`;leg.appendChild(ch);}
  const hint=document.createElement('span');hint.className='chip hintchip';
  hint.textContent='⚡ mouse = valores'+((sp.zoom)?' · roda = zoom · arrastar = mover · 2 cliques = reset':'');
  leg.appendChild(hint);

  const liteTools=document.createElement('span');liteTools.className='lite-tools';
  const dataBtn=document.createElement('button');dataBtn.textContent='dados';dataBtn.title='Dados da série';dataBtn.onclick=()=>showLiteData(sp,id);
  const csvBtn=document.createElement('button');csvBtn.textContent='CSV';csvBtn.title='baixar CSV';csvBtn.onclick=()=>genCSV(sp,id);
  if(sp.kind==='line'||(sp.kind==='bars'&&!sp.stacked)){const typeBtn=document.createElement('button');typeBtn.textContent='linha↔barra';typeBtn.title='linha↔barra';typeBtn.onclick=()=>{sp.kind=sp.kind==='line'?'bars':'line';draw();};liteTools.appendChild(typeBtn);}
  const restoreBtn=document.createElement('button');restoreBtn.textContent='↺';restoreBtn.title='restaurar';restoreBtn.onclick=()=>{state.dom=null;draw();};
  const fullBtn=document.createElement('button');fullBtn.textContent='⛶';fullBtn.title='tela cheia';fullBtn.onclick=()=>openDynModal(card,id);
  liteTools.append(dataBtn,csvBtn,restoreBtn,fullBtn);leg.appendChild(liteTools);
  const M={l:36,r:8,t:8,b:16};const IW=405-M.l-M.r,IH=176-M.t-M.b;
  const fmt=v=>NF(v,sp.fmt)+(sp.unit||'');
  function yscale(vals){let lo=sp.ymin??Math.min(...vals),hi=sp.ymax??Math.max(...vals);
    if(sp.ymin==null||sp.ymax==null){const[a,b]=nice(Math.min(lo,sp.ref?Math.min(...sp.ref.map(r=>r.y)):lo),Math.max(hi,sp.ref?Math.max(...sp.ref.map(r=>r.y)):hi));lo=sp.ymin??a;hi=sp.ymax??b;}
    return {lo,hi,y:v=>M.t+IH*(hi-v)/(hi-lo)};}
  function axes(svg,ys,fmtY){svg.appendChild(el('line',{class:'axis0',x1:M.l,y1:M.t+IH,x2:405-M.r,y2:M.t+IH}));
    const[a,b,st]=nice(ys.lo,ys.hi);
    for(let g=ys.lo;g<=ys.hi+1e-9;g+=(ys.hi-ys.lo)/4){const t=el('text',{class:'ytick','text-anchor':'end',x:M.l-4,y:ys.y(g)+2.5});t.textContent=(fmtY||(v=>NF(v,0)))(g);svg.appendChild(t);}}
  function draw(){
    holder.innerHTML='';
    if(sp.kind==='sankey'){holder.innerHTML=mdicSankey('sankey',sp.pairs,[sp.unit||'',1,sp.fmt||0]);return;}
    if(sp.kind==='treemap'){holder.innerHTML=mdicTreemap('treemap',sp.items.map(i=>[i.n,i.v]),[sp.unit||'',1,sp.fmt||0]);return;}
    const svg=frame();holder.appendChild(svg);
    /* séries visíveis */
    const vis=i=>!state.off[i];
    if(sp.kind==='line'||sp.kind==='bandline'||sp.kind==='xline'||sp.kind==='tline'||sp.kind==='tstack'||sp.kind==='tbars'){
      let pts;/* normaliza para [{x(0-1 abstrato via idx/valor), label, vals[]}] */
      if(sp.kind==='line'||sp.kind==='bandline'){
        const n=sp.x.length;const X=i=>M.l+IW*i/Math.max(1,n-1);
        const all=sp.series.flatMap((s,i)=>vis(i)?s.v.filter(v=>v!=null):[]);
        if(sp.band){all.push(...sp.band.min.filter(v=>v!=null),...sp.band.max.filter(v=>v!=null));}
        const ys=yscale(all);axes(svg,ys,v=>NF(v,0)+(sp.unit==='%'?'%':''));
        sp.x.forEach((lb,i)=>{if(n<=12||i%2===0){const t=el('text',{class:'xlab','text-anchor':'middle',x:X(i),y:172});t.textContent=lb;svg.appendChild(t);}});
        (sp.ref||[]).forEach(r=>svg.appendChild(el('line',{x1:M.l,x2:405-M.r,y1:ys.y(r.y),y2:ys.y(r.y),stroke:r.c||'var(--g400)','stroke-width':1.2,'stroke-dasharray':'5 3'})));
        if(sp.band){const bi=sp.x.map((_,i)=>i).filter(i=>sp.band.min[i]!=null&&sp.band.max[i]!=null);
          if(bi.length){const top=bi.map((i,k)=>(k?'L':'M')+X(i).toFixed(1)+','+ys.y(sp.band.max[i]).toFixed(1)).join(' ');
            const bot=bi.slice().reverse().map(i=>'L'+X(i).toFixed(1)+','+ys.y(sp.band.min[i]).toFixed(1)).join(' ');
            svg.appendChild(el('path',{d:top+' '+bot+' Z',fill:sp.band.c,opacity:.20,stroke:'none'}));
            [sp.band.min,sp.band.max].forEach(v=>{let d='';bi.forEach(i=>{d+=(d?' L':'M')+X(i).toFixed(1)+','+ys.y(v[i]).toFixed(1);});
              svg.appendChild(el('path',{d,fill:'none',stroke:sp.band.c,'stroke-width':.8,opacity:.7}));});}}
        sp.series.forEach((s,si)=>{if(!vis(si))return;let d='';s.v.forEach((v,i)=>{if(v==null){return;}d+=(d?' L':'M')+X(i).toFixed(1)+','+ys.y(v).toFixed(1);});
          svg.appendChild(el('path',{d,fill:'none',stroke:s.c,'stroke-width':si===sp.series.length-1?2.4:1.7}));});
        hover(svg,x=>{const i=Math.max(0,Math.min(n-1,Math.round((x-M.l)/IW*(n-1))));const rows=sp.series.map((s,si)=>vis(si)&&s.v[i]!=null?{c:s.c,n:s.n,t:fmt(s.v[i])}:null).filter(Boolean);
          if(sp.band&&sp.band.min[i]!=null&&sp.band.max[i]!=null)rows.push({c:sp.band.c,n:sp.band.n,t:fmt(sp.band.min[i])+' – '+fmt(sp.band.max[i])});
          return {cx:X(i),label:sp.x[i],rows};});
      } else if(sp.kind==='xline'){
        state.dom=state.dom||sp.xdom.slice();
        const [x0,x1]=state.dom;const X=v=>M.l+IW*(v-x0)/(x1-x0);
        const allv=sp.series.flatMap((s,i)=>vis(i)?s.xy.filter(p=>p[0]>=x0&&p[0]<=x1).map(p=>p[1]):[]);
        const ys=yscale(allv.length?allv:[0,1]);axes(svg,ys);
        (sp.xticks||[]).forEach(([v,lb])=>{if(v>=x0&&v<=x1){const t=el('text',{class:'xlab','text-anchor':'middle',x:X(v),y:172});t.textContent=lb;svg.appendChild(t);}});
        (sp.ref||[]).forEach(r=>svg.appendChild(el('line',{x1:M.l,x2:405-M.r,y1:ys.y(r.y),y2:ys.y(r.y),stroke:'var(--g400)','stroke-width':1,'stroke-dasharray':'4 3'})));
        sp.series.forEach((s,si)=>{if(!vis(si))return;let d='';s.xy.forEach(p=>{if(p[0]<x0||p[0]>x1)return;d+=(d?' L':'M')+X(p[0]).toFixed(1)+','+ys.y(p[1]).toFixed(1);});
          if(d)svg.appendChild(el('path',{d,fill:'none',stroke:s.c,'stroke-width':1.8}));});
        hover(svg,mx=>{const xv=x0+(mx-M.l)/IW*(x1-x0);
          const rows=sp.series.map((s,si)=>{if(!vis(si))return null;let best=null,bd=1e18;s.xy.forEach(p=>{const dd=Math.abs(p[0]-xv);if(dd<bd){bd=dd;best=p;}});
            return best&&bd<=(x1-x0)/20?{c:s.c,n:s.n,t:fmt(best[1]),xr:best[0]}:null;}).filter(Boolean);
          const xr=rows.length?rows[0].xr:Math.round(xv);
          return {cx:X(xr),label:'dia '+Math.round(xr),rows};},sp.zoom?{get:()=>state.dom,set:d=>{state.dom=d;draw();},full:sp.xdom}:null);
      } else if(sp.kind==='tline'||sp.kind==='tstack'||sp.kind==='tbars'){
        const base=sp.kind==='tbars'?sp.tv:sp.series[0].tv;
        const N=base.length;state.dom=state.dom||[0,N-1];
        const [i0,i1]=state.dom;const X=i=>M.l+IW*(i-i0)/Math.max(1,i1-i0);
        const dts=base.map(p=>p[0]);
        if(sp.kind==='tbars'){
          const seg=sp.tv.slice(Math.floor(i0),Math.ceil(i1)+1);
          const ma=sp.tv.map((p,i)=>{const a=Math.max(0,i-3),w=sp.tv.slice(a,i+1).map(q=>q[1]);return w.reduce((x,y)=>x+y,0)/w.length;});
          const vals=seg.map(p=>p[1]);const mas=ma.slice(Math.floor(i0),Math.ceil(i1)+1);const ys=yscale([Math.min(0,...vals,...mas),Math.max(0,...vals,...mas)]);axes(svg,ys,v=>NF(v,1));
          yearMarks();
          const bw=Math.max(1.4,IW/(i1-i0+1)-1);
          sp.tv.forEach((p,i)=>{if(i<i0-1||i>i1+1)return;const v=p[1];
            svg.appendChild(el('rect',{x:X(i)-bw/2,y:ys.y(Math.max(v,0)),width:bw,height:Math.abs(ys.y(v)-ys.y(0)),fill:v>=0?sp.cpos:sp.cneg}));});
          let dm='';ma.forEach((v,i)=>{if(i<i0||i>i1)return;dm+=(dm?' L':'M')+X(i).toFixed(1)+','+ys.y(v).toFixed(1);});
          if(dm)svg.appendChild(el('path',{d:dm,fill:'none',stroke:'#1A3A5C','stroke-width':1.8}));
          hover(svg,mx=>{const i=Math.max(0,Math.min(N-1,Math.round(i0+(mx-M.l)/IW*(i1-i0))));
            return {cx:X(i),label:sp.tv[i][0],rows:[{c:sp.tv[i][1]>=0?sp.cpos:sp.cneg,n:'Δ',t:fmt(sp.tv[i][1])}]};},{get:()=>state.dom,set:d=>{state.dom=d;draw();},full:[0,N-1]});
        } else if(sp.kind==='tstack'){
          const ys=(()=>{let mx=0;for(let i=Math.floor(i0);i<=Math.ceil(i1);i++){let s=0;sp.series.forEach((sr,si)=>{if(vis(si))s+=sr.tv[i]?sr.tv[i][1]:0;});mx=Math.max(mx,s);}return yscale([0,mx]);})();
          axes(svg,ys);yearMarks();
          let baseArr=new Array(N).fill(0);
          sp.series.forEach((s,si)=>{if(!vis(si))return;
            let top='';for(let i=Math.floor(i0);i<=Math.ceil(i1);i++){const v=baseArr[i]+(s.tv[i]?s.tv[i][1]:0);top+=(top?' L':'M')+X(i).toFixed(1)+','+ys.y(v).toFixed(1);}
            let bot='';for(let i=Math.ceil(i1);i>=Math.floor(i0);i--){bot+=' L'+X(i).toFixed(1)+','+ys.y(baseArr[i]).toFixed(1);}
            svg.appendChild(el('path',{d:top+bot+' Z',fill:s.c,opacity:.92}));
            for(let i=0;i<N;i++)baseArr[i]+=(s.tv[i]?s.tv[i][1]:0);});
          hover(svg,mx=>{const i=Math.max(0,Math.min(N-1,Math.round(i0+(mx-M.l)/IW*(i1-i0))));
            return {cx:X(i),label:dts[i],rows:sp.series.map((s,si)=>vis(si)?{c:s.c,n:s.n,t:fmt(s.tv[i]?s.tv[i][1]:null)}:null).filter(Boolean).reverse()};},{get:()=>state.dom,set:d=>{state.dom=d;draw();},full:[0,N-1]});
        } else {
          const allv=[];sp.series.forEach((s,si)=>{if(vis(si))s.tv.forEach((p,i)=>{if(i>=i0&&i<=i1&&p[1]!=null)allv.push(p[1]);});});
          const ys=yscale(allv.length?allv:[0,1]);axes(svg,ys,v=>NF(v,sp.unit==='%'?0:0)+(sp.unit==='%'?'%':''));
          yearMarks();
          if(sp.series.length===1){const av=allv.reduce((x,y)=>x+y,0)/Math.max(allv.length,1);svg.appendChild(el('line',{x1:M.l,x2:405-M.r,y1:ys.y(av),y2:ys.y(av),stroke:'var(--g400)','stroke-width':1.1,'stroke-dasharray':'5 3'}));}
          (sp.ref||[]).forEach(r=>{svg.appendChild(el('line',{x1:M.l,x2:405-M.r,y1:ys.y(r.y),y2:ys.y(r.y),stroke:r.c||'var(--g400)','stroke-width':1.3,'stroke-dasharray':'5 3'}));});
          sp.series.forEach((s,si)=>{if(!vis(si))return;let d='';
            s.tv.forEach((p,i)=>{if(i<i0||i>i1||p[1]==null)return;d+=(d?' L':'M')+X(i).toFixed(1)+','+ys.y(p[1]).toFixed(1);});
            if(d)svg.appendChild(el('path',{d,fill:'none',stroke:s.c,'stroke-width':si===0?2:1.7}));});
          hover(svg,mx=>{const i=Math.max(0,Math.min(N-1,Math.round(i0+(mx-M.l)/IW*(i1-i0))));
            return {cx:X(i),label:dts[i],rows:sp.series.map((s,si)=>vis(si)&&s.tv[i]&&s.tv[i][1]!=null?{c:s.c,n:s.n,t:fmt(s.tv[i][1])}:null).filter(Boolean)};},sp.zoom?{get:()=>state.dom,set:d=>{state.dom=d;draw();},full:[0,N-1]}:null);
        }
        function yearMarks(){let last='';for(let i=Math.floor(i0);i<=Math.ceil(i1)&&i<N;i++){const y=String(dts[i]).slice(0,4);
          if(y!==last){last=y;const t=el('text',{class:'xlab',x:X(i)+2,y:172});t.textContent=y;svg.appendChild(t);
            if(i>i0)svg.appendChild(el('line',{x1:X(i),x2:X(i),y1:M.t,y2:M.t+IH,stroke:'var(--line-strong)','stroke-width':1,'stroke-dasharray':'2 3'}));}}}
      }
    }
    else if(sp.kind==='bars'||sp.kind==='hbars'){
      if(sp.kind==='bars'){
        const n=sp.x.length,ns=sp.series.length;
        const slot=IW/n;const stacked=!!sp.stacked;
        const sums=sp.x.map((_,i)=>stacked?sp.series.reduce((s,sr,si)=>s+(vis(si)?(sr.v[i]||0):0),0):Math.max(...sp.series.map((sr,si)=>vis(si)?(sr.v[i]||0):0)));
        const ys=yscale([sp.ymin??0,Math.max(...sums)]);axes(svg,ys);
        sp.x.forEach((lb,i)=>{const t=el('text',{class:'xlab','text-anchor':'middle',x:M.l+slot*i+slot/2,y:172});t.textContent=lb;svg.appendChild(t);});
        const visIdx=sp.series.map((_,si)=>si).filter(vis);
        sp.x.forEach((_,i)=>{
          if(stacked){let acc=sp.ymin??0;visIdx.forEach(si=>{const v=sp.series[si].v[i]||0;
            svg.appendChild(el('rect',{x:M.l+slot*i+slot*0.18,y:ys.y(acc+v),width:slot*0.64,height:ys.y(acc)-ys.y(acc+v),fill:sp.series[si].c,rx:1.5}));acc+=v;});}
          else{const bw=slot*0.8/visIdx.length;visIdx.forEach((si,k)=>{const v=sp.series[si].v[i];if(v==null)return;
            const col=(sp.series[si].ci&&sp.series[si].ci[i])||sp.series[si].c;
            svg.appendChild(el('rect',{x:M.l+slot*i+slot*0.1+k*bw,y:ys.y(v),width:bw-1,height:(M.t+IH)-ys.y(v)+ (sp.ymin?ys.y(sp.ymin)-(M.t+IH):0),fill:col,rx:1}));});}});
        hover(svg,mx=>{const i=Math.max(0,Math.min(n-1,Math.floor((mx-M.l)/slot)));
          return {cx:M.l+slot*i+slot/2,label:sp.x[i],rows:sp.series.map((s,si)=>vis(si)&&s.v[i]!=null?{c:(s.ci&&s.ci[i])||s.c,n:s.n,t:fmt(s.v[i])}:null).filter(Boolean)};});
      } else {
        const cats=sp.x,v=sp.series[0].v;const ys={lo:0,hi:Math.max(...v)*1.1};
        const bx=val=>M.l+IW*val/ys.hi;const rh=IH/cats.length;
        svg.appendChild(el('line',{class:'axis0',x1:M.l,y1:M.t,x2:M.l,y2:M.t+IH}));
        cats.forEach((cName,i)=>{const yy=M.t+rh*i+rh*0.18;
          svg.appendChild(el('rect',{x:M.l,y:yy,width:bx(v[i])-M.l,height:rh*0.64,fill:sp.series[0].c,rx:1.5}));
          const t=el('text',{class:'xlab','text-anchor':'end',x:M.l-5,y:yy+rh*0.32+3});t.textContent=cName;svg.appendChild(t);
          const tv=el('text',{class:'val',x:bx(v[i])+4,y:yy+rh*0.32+3});tv.textContent=NF(v[i],sp.fmt);svg.appendChild(tv);});
        svg.addEventListener('pointermove',ev=>{const r=svg.getBoundingClientRect();const my=(ev.clientY-r.top)/r.height*176;
          const i=Math.max(0,Math.min(cats.length-1,Math.floor((my-M.t)/rh)));
          tipShow(ev,`<b>${cats[i]}</b><div class="row"><i style="background:${sp.series[0].c}"></i>${fmt(v[i])}</div>`);});
        svg.addEventListener('pointerleave',tipHide);
      }
    }
    else if(sp.kind==='donutCompare'){
      const centers=[112,293],cy=88,R=51,Ri=31;
      sp.groups.forEach((g,gi)=>{
        const tot=g.items.reduce((s,it)=>s+it.v,0),cx=centers[gi];let a=-Math.PI/2;
        g.items.forEach(it=>{const b=a+2*Math.PI*it.v/tot,lg=(b-a)>Math.PI?1:0;
          const p=(rr,ang)=>`${cx+rr*Math.cos(ang)},${cy+rr*Math.sin(ang)}`;
          const path=el('path',{d:`M${p(R,a)} A${R},${R} 0 ${lg} 1 ${p(R,b)} L${p(Ri,b)} A${Ri},${Ri} 0 ${lg} 0 ${p(Ri,a)} Z`,fill:it.c});
          path.addEventListener('pointermove',ev=>tipShow(ev,`<b>${g.n} · ${it.n.replace(/\s20\d\d$/,'')}</b><div class="row"><i style="background:${it.c}"></i>${fmt(it.v)} · ${NF(it.v/tot*100,0)}%</div>`));
          path.addEventListener('pointerleave',tipHide);svg.appendChild(path);a=b;
        });
        const yr=el('text',{class:'xlab',x:cx,y:20,'text-anchor':'middle'});yr.textContent=g.n;svg.appendChild(yr);
        const total=el('text',{x:cx,y:cy+4,'text-anchor':'middle',style:'font:800 12px var(--font);fill:#000'});total.textContent=NF(tot,sp.fmt);svg.appendChild(total);
        const share=g.items[0].v/tot*100,sh=el('text',{class:'val',x:cx,y:151,'text-anchor':'middle'});sh.textContent='China '+NF(share,0)+'%';svg.appendChild(sh);
      });
    }
    else if(sp.kind==='donut'){
      const tot=sp.items.reduce((s,it)=>s+it.v,0);
      if(sp.callouts){
        const cx=202.5,cy=88,R=55,bw=58,bh=21;
        const layout=mdicPieCalloutLayout(sp.items.map(it=>it.v),cx,cy,R);
        const p=(rr,ang)=>`${cx+rr*Math.cos(ang)},${cy+rr*Math.sin(ang)}`;
        layout.forEach(q=>{const it=sp.items[q.i],lg=(q.b-q.a)>Math.PI?1:0;
          const path=sp.items.length===1?el('circle',{cx,cy,r:R,fill:it.c}):el('path',{d:`M${cx},${cy} L${p(R,q.a)} A${R},${R} 0 ${lg} 1 ${p(R,q.b)} Z`,fill:it.c,stroke:'#fff','stroke-width':1});
          path.addEventListener('pointermove',ev=>tipShow(ev,`<b>${it.n}</b><div class="row"><i style="background:${it.c}"></i>${fmt(it.v)} · ${NF(q.share*100,1)}%</div>`));
          path.addEventListener('pointerleave',tipHide);svg.appendChild(path);
        });
        layout.forEach(q=>{const it=sp.items[q.i],right=q.side==='right',bx=right?343:4,edge=right?bx:bx+bw;
          svg.appendChild(el('polyline',{points:`${p(R,q.m)} ${p(R+9,q.m)} ${edge},${q.y}`,fill:'none',stroke:'#111','stroke-width':.8,'stroke-linejoin':'round'}));
          svg.appendChild(el('rect',{x:bx,y:q.y-bh/2,width:bw,height:bh,fill:'#fff',stroke:'#111','stroke-width':.8}));
          const n=el('text',{class:'xlab',x:bx+bw/2,y:q.y-2,'text-anchor':'middle',style:'font-weight:700'});n.textContent=it.n;svg.appendChild(n);
          const sh=el('text',{class:'val',x:bx+bw/2,y:q.y+7,'text-anchor':'middle',style:'font-weight:700'});sh.textContent=NF(q.share*100,1)+'%';svg.appendChild(sh);
        });
      }else{
        const cx=120,cy=88,R=56,Ri=sp.solid?0:34;let a=-Math.PI/2;
        sp.items.forEach(it=>{const b=a+2*Math.PI*it.v/tot;const lg=(b-a)>Math.PI?1:0;
          const p=(rr,ang)=>`${cx+rr*Math.cos(ang)},${cy+rr*Math.sin(ang)}`;
          const path=sp.items.length===1?el('circle',{cx,cy,r:R,fill:it.c}):el('path',{d:sp.solid?`M${cx},${cy} L${p(R,a)} A${R},${R} 0 ${lg} 1 ${p(R,b)} Z`:`M${p(R,a)} A${R},${R} 0 ${lg} 1 ${p(R,b)} L${p(Ri,b)} A${Ri},${Ri} 0 ${lg} 0 ${p(Ri,a)} Z`,fill:it.c});
          path.addEventListener('pointermove',ev=>tipShow(ev,`<b>${it.n}</b><div class="row"><i style="background:${it.c}"></i>${fmt(it.v)} · ${NF(it.v/tot*100,0)}%</div>`));
          path.addEventListener('pointerleave',tipHide);
          svg.appendChild(path);a=b;});
        if(!sp.solid){const tc=el('text',{x:cx,y:cy+4,'text-anchor':'middle',style:'font:800 13px var(--font);fill:#000'});tc.textContent=NF(tot,sp.fmt);svg.appendChild(tc);}
        sp.items.forEach((it,k)=>{const yy=26+k*19;
          svg.appendChild(el('rect',{x:225,y:yy-7,width:9,height:9,rx:2,fill:it.c}));
          const t=el('text',{class:'xlab',x:239,y:yy+1});t.textContent=it.n;svg.appendChild(t);
          const v=el('text',{class:'val',x:397,y:yy+1,'text-anchor':'end'});v.textContent=NF(it.v,sp.fmt);svg.appendChild(v);});
      }
    }
    else if(sp.kind==='heat'){
      const rh=IH/sp.rows.length,cw=IW/sp.cols.length;
      const mx=Math.max(...sp.vals.flat());
      sp.rows.forEach((rname,ri)=>{const t=el('text',{class:'xlab','text-anchor':'end',x:M.l-4,y:M.t+rh*ri+rh/2+3});t.textContent=rname;svg.appendChild(t);
        sp.cols.forEach((cnm,ci)=>{const v=sp.vals[ri][ci];const op=0.06+0.94*Math.pow(v/mx,0.6);
          const rc=el('rect',{x:M.l+cw*ci,y:M.t+rh*ri,width:cw+0.3,height:rh+0.3,fill:sp.c,opacity:op});
          rc.addEventListener('pointermove',ev=>tipShow(ev,`<b>${rname} · ${cnm}</b><div class="row"><i style="background:${sp.c}"></i>${fmt(v)}</div>`));
          rc.addEventListener('pointerleave',tipHide);svg.appendChild(rc);});});
      const timeline=sp.cols.every(c=>/^\d{4}-\d{2}$/.test(c));
      sp.cols.forEach((cnm,ci)=>{
        if(timeline&&cnm.endsWith('-01')){const x=M.l+cw*ci;
          svg.appendChild(el('line',{x1:x,x2:x,y1:M.t,y2:M.t+IH,stroke:'#fff','stroke-width':1}));
          const t=el('text',{class:'xlab',x:x+2,y:M.t-1});t.textContent=cnm.slice(0,4);svg.appendChild(t);
        }else if(!timeline){const t=el('text',{class:'xlab','text-anchor':'middle',x:M.l+cw*ci+cw/2,y:172});t.textContent=cnm;svg.appendChild(t);}
      });
    }
    else if(sp.kind==='dumb'){
      const n=sp.cats.length,rh=IH/n,mx=Math.max(...sp.a,...sp.b)*1.15;
      const bx=v=>M.l+30+ (IW-70)*v/mx;
      sp.cats.forEach((cn,i)=>{const cy=M.t+rh*i+rh/2;
        const t=el('text',{class:'xlab','text-anchor':'end',x:M.l+24,y:cy+3});t.textContent=cn;svg.appendChild(t);
        svg.appendChild(el('line',{x1:bx(Math.min(sp.a[i],sp.b[i])),x2:bx(Math.max(sp.a[i],sp.b[i])),y1:cy,y2:cy,stroke:'var(--g300)','stroke-width':2}));
        const db=el('circle',{cx:bx(sp.b[i]),cy,r:3.2,fill:sp.cb}),da=el('circle',{cx:bx(sp.a[i]),cy,r:3.8,fill:sp.ca,stroke:'#fff','stroke-width':1});
        [[da,sp.la,sp.a[i],sp.ca],[db,sp.lb,sp.b[i],sp.cb]].forEach(([e2,lb,v,c])=>{
          e2.addEventListener('pointermove',ev=>tipShow(ev,`<b>${cn}</b><div class="row"><i style="background:${c}"></i>${lb}: ${fmt(v)}</div><div class="row"><i style="background:${sp.ca}"></i>Δ ${NF(sp.a[i]-sp.b[i],2)}</div>`));
          e2.addEventListener('pointerleave',tipHide);});
        svg.append(db,da);});
    }
    else if(sp.kind==='wfall'){
      let acc=0;const levels=[];sp.steps.forEach(s=>{if(s.delta){levels.push([acc+Math.min(0,s.v),acc+Math.max(0,s.v)]);acc+=s.v;}else{levels.push([0,s.v]);acc=s.v;}});
      const lo=Math.min(...levels.map(l=>l[0]))*0.9,hi=Math.max(...levels.map(l=>l[1]))*1.02;
      const ys={lo:lo,hi:hi,y:v=>M.t+IH*(hi-v)/(hi-lo)};
      svg.appendChild(el('line',{class:'axis0',x1:M.l,y1:M.t+IH,x2:405-M.r,y2:M.t+IH}));
      const slot=IW/sp.steps.length;
      sp.steps.forEach((s,i)=>{const[a,b]=levels[i];
        const rc=el('rect',{x:M.l+slot*i+slot*0.2,y:ys.y(b),width:slot*0.6,height:ys.y(a)-ys.y(b),fill:s.c,rx:1.5});
        rc.addEventListener('pointermove',ev=>tipShow(ev,`<b>${s.n}</b><div class="row"><i style="background:${s.c}"></i>${s.delta?(s.v>=0?'+':'−')+NF(Math.abs(s.v),sp.fmt):NF(s.v,sp.fmt)}${sp.unit}</div>`));
        rc.addEventListener('pointerleave',tipHide);svg.appendChild(rc);
        const t=el('text',{class:'xlab','text-anchor':'middle',x:M.l+slot*i+slot/2,y:172});t.textContent=s.n;svg.appendChild(t);});
    }
    /* crosshair/zoom genérico p/ tipos x-contínuos */
    function hover(svg,pick,zoomctl){
      const cross=el('line',{y1:M.t,y2:M.t+IH,stroke:'var(--g400)','stroke-width':1,'stroke-dasharray':'3 3',visibility:'hidden'});svg.appendChild(cross);
      const toVB=ev=>{const r=holder.getBoundingClientRect();return (ev.clientX-r.left)/r.width*405;};
      let pan=null;
      holder.onpointermove=ev=>{
        const mx=toVB(ev);
        if(pan&&zoomctl){
          const dx=(mx-pan.x)/IW*(pan.dom[1]-pan.dom[0]);
          let na=pan.dom[0]-dx,nb=pan.dom[1]-dx;const span=nb-na;
          if(na<zoomctl.full[0]){na=zoomctl.full[0];nb=na+span;}
          if(nb>zoomctl.full[1]){nb=zoomctl.full[1];na=nb-span;}
          zoomctl.set([na,nb]);return;
        }
        if(mx<M.l||mx>405-M.r){tipHide();cross.setAttribute('visibility','hidden');return;}
        const p=pick(mx);if(!p||!p.rows.length){tipHide();cross.setAttribute('visibility','hidden');return;}
        cross.setAttribute('x1',p.cx);cross.setAttribute('x2',p.cx);cross.setAttribute('visibility','visible');
        tipShow(ev,`<b>${p.label}</b>`+p.rows.map(r=>`<div class="row"><i style="background:${r.c}"></i>${r.n}: ${r.t}</div>`).join(''));
      };
      holder.onpointerleave=()=>{tipHide();cross.setAttribute('visibility','hidden');pan=null;};
      if(zoomctl){
        holder.onwheel=ev=>{ev.preventDefault();const mx=toVB(ev);const f=(mx-M.l)/IW;
          let[a,b]=zoomctl.get();const span=b-a;const ns=Math.max((zoomctl.full[1]-zoomctl.full[0])/60,span*(ev.deltaY>0?1.18:0.85));
          let na=a+(span-ns)*f,nb=na+ns;
          if(na<zoomctl.full[0]){na=zoomctl.full[0];nb=na+ns;}
          if(nb>zoomctl.full[1]){nb=zoomctl.full[1];na=nb-ns;}
          zoomctl.set([na,nb]);};
        holder.onpointerdown=ev=>{pan={x:toVB(ev),dom:zoomctl.get().slice()};try{holder.setPointerCapture(ev.pointerId);}catch(e){}};
        holder.onpointerup=()=>pan=null;
        holder.ondblclick=()=>zoomctl.set(zoomctl.full.slice());
      } else { holder.onwheel=null; holder.onpointerdown=null; holder.onpointerup=null; holder.ondblclick=null; }
    }
  }
  draw();
  return box;
}


/* ═══════════ CAMADA PRO (ECharts via CDN · fallback = motor leve offline) ═══════════ */
let ECH_P=null;
function ensureECharts(){
  if(window.echarts) return Promise.resolve();
  if(ECH_P) return ECH_P;
  const urls=['https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js',
              'https://unpkg.com/echarts@5.5.1/dist/echarts.min.js'];
  ECH_P=urls.reduce((p,u)=>p.catch(()=>new Promise((res,rej)=>{
    const s=document.createElement('script');s.src=u;s.onload=res;s.onerror=()=>rej(new Error('cdn'));
    setTimeout(()=>rej(new Error('timeout')),7000);document.head.appendChild(s);
  })),Promise.reject()).catch(e=>{ECH_P=null;throw e;});
  return ECH_P;
}
const ECHM=new Map();
const FONT="'Arial Nova Cond','Arial Nova Condensed','Arial Narrow',Arial,sans-serif";
const DOYM=[[1,'Jan'],[32,'Fev'],[60,'Mar'],[91,'Abr'],[121,'Mai'],[152,'Jun'],[182,'Jul'],[213,'Ago'],[244,'Set'],[274,'Out'],[305,'Nov'],[335,'Dez']];
const doyLab=v=>{let lb='';for(const[d,l]of DOYM){if(v>=d)lb=l;}return lb;};
const ICO_FULL='path://M3 3h7v2H5v5H3V3zm18 0v7h-2V5h-5V3h7zM3 21v-7h2v5h5v2H3zm18 0h-7v-2h5v-5h2v7z';
const ICO_CSV='path://M4 2h10l6 6v14H4V2zm10 1.5V8h4.5L14 3.5zM7 12h2v6H7v-6zm4-2h2v8h-2v-8zm4 3h2v5h-2v-5z';

function genCSV(sp,id){
  let head=[],rows=[];
  const S=sp.series||[];
  const gt=s=>window.BRZI18N&&window.BRZI18N.current()==='en'?window.BRZI18N.toEnglish(s):s;
  if(sp.kind==='bandline'){
    head=['x',...S.map(s=>s.n),sp.band.n+' — '+gt('mínimo'),sp.band.n+' — '+gt('máximo')];
    sp.x.forEach((lb,i)=>rows.push([lb,...S.map(s=>s.v[i]??''),sp.band.min[i]??'',sp.band.max[i]??'']));
  } else if(sp.kind==='line'||(sp.kind==='bars'&&!sp.stacked)||sp.kind==='hbars'){
    head=['x',...S.map(s=>s.n)];
    sp.x.forEach((lb,i)=>rows.push([lb,...S.map(s=>s.v[i]??'')]));
  } else if(sp.kind==='bars'&&sp.stacked){
    head=['x',...S.map(s=>s.n)];
    sp.x.forEach((lb,i)=>rows.push([lb,...S.map(s=>s.v[i]??'')]));
  } else if(sp.kind==='tline'||sp.kind==='tstack'){
    head=[gt('data'),...S.map(s=>s.n)];
    const base=S[0].tv;
    base.forEach((p,i)=>rows.push([p[0],...S.map(s=>s.tv[i]?s.tv[i][1]:'')]));
  } else if(sp.kind==='xline'){
    head=['x',...S.map(s=>s.n)];
    const xs=[...new Set(S.flatMap(s=>s.xy.map(p=>p[0])))].sort((a,b)=>a-b);
    const idx=S.map(s=>{const m={};s.xy.forEach(p=>m[p[0]]=p[1]);return m;});
    xs.forEach(x=>rows.push([x,...idx.map(m=>m[x]??'')]));
  } else if(sp.kind==='tbars'){
    head=[gt('data'),'delta'];sp.tv.forEach(p=>rows.push([p[0],p[1]]));
  } else if(sp.kind==='donut'){
    head=[gt('item'),gt('valor')];sp.items.forEach(it=>rows.push([it.n,it.v]));
  } else if(sp.kind==='donutCompare'){
    head=[gt('grupo'),gt('item'),gt('valor')];sp.groups.forEach(g=>g.items.forEach(it=>rows.push([g.n,it.n,it.v])));
  } else if(sp.kind==='treemap'){
    head=[gt('item'),gt('valor')];sp.items.forEach(it=>rows.push([it.n,it.v]));
  } else if(sp.kind==='sankey'){
    head=[gt('origem'),gt('destino'),gt('valor')];sp.pairs.forEach(p=>{const q=p[0].split('→');rows.push([q[0]||'',q[1]||'',p[1]]);});
  } else if(sp.kind==='heat'){
    head=[sp.rowLabel||gt('linha'),...sp.cols];sp.rows.forEach((r,ri)=>rows.push([r,...sp.vals[ri]]));
  } else if(sp.kind==='dumb'){
    head=[gt('porto'),sp.la,sp.lb,'delta'];sp.cats.forEach((c,i)=>rows.push([c,sp.a[i],sp.b[i],sp.a[i]-sp.b[i]]));
  } else if(sp.kind==='wfall'){
    head=[gt('passo'),gt('valor')];sp.steps.forEach(s=>rows.push([s.n,s.v]));
  } else return;
  const csv='\uFEFF'+head.join(';')+'\n'+rows.map(r=>r.map(v=>typeof v==='number'?String(v).replace('.',','):v).join(';')).join('\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  a.download=id+'.csv';a.click();
}

function buildOption(sp,card,id,big){
  const vf=v=>NF(v,sp.fmt)+(sp.unit||'');
  const _T=(window.TYPO&&window.TYPO.sizes)||{};/*v30_17*/
  const fs=big?12:(_T[2]||9.5), fsAx=big?11:8.5;
  const fsY=(_T[3]||13), fsX=(_T[4]||13);
  const FEAT={
    dataZoom:{yAxisIndex:'none',title:{zoom:'zoom por seleção',back:'desfazer zoom'}},
    magicType:{type:['line','bar'],title:{line:'linha',bar:'barra'}},
    restore:{title:'restaurar'},
    dataView:{readOnly:true,title:'dados',lang:['Dados da série','fechar','atualizar'],textareaBorderColor:'#D1D5DB',buttonColor:'#0D9488'},
    saveAsImage:{title:'salvar PNG',name:id,pixelRatio:2},
    myCSV:{show:true,title:'baixar CSV',icon:ICO_CSV,onclick:()=>genCSV(sp,id)}
  };
  if(!big) FEAT.myFull={show:true,title:'tela cheia',icon:ICO_FULL,onclick:()=>openDynModal(card,id)};
  const base={
    textStyle:{fontFamily:FONT,color:'#000'},
    animationDuration:250,
    tooltip:{trigger:'axis',confine:true,
      axisPointer:{type:'cross',label:{backgroundColor:'#0F2638',fontSize:fsAx},crossStyle:{color:'#94A3B8'}},
      backgroundColor:'#0F2638',borderWidth:0,textStyle:{color:'#fff',fontSize:big?12:10.5,fontFamily:FONT},
      valueFormatter:vf},
    legend:Object.assign({top:0,right:0,itemWidth:11,itemHeight:8,icon:'roundRect',textStyle:{fontSize:fs,fontFamily:FONT,color:'#000'}},(card&&card._hidden&&card._hidden.size)?{selected:Object.fromEntries([...card._hidden].map(n=>[n,false]))}:{}),
    grid:{left:big?56:40,right:big?24:14,top:big?40:26,bottom:big?64:40,containLabel:false},
    toolbox:{right:0,top:0,itemSize:big?16:11,itemGap:big?9:5,
      feature:FEAT},
    axisPointer:{link:[{xAxisIndex:'all'}]}
  };
  const yAxis={type:'value',axisLabel:{fontSize:fsY,fontFamily:FONT,color:'#000',formatter:v=>NF(v,0)},
    axisLine:{show:true,lineStyle:{color:'#000'}},splitLine:{show:false}};
  const catX=x=>({type:'category',data:x,axisLabel:{fontSize:fsX,fontFamily:FONT,color:'#000'},
    axisLine:{lineStyle:{color:'#000'}},axisTick:{alignWithLabel:true}});
  const dz=on=>on?[{type:'inside',xAxisIndex:0},{type:'slider',xAxisIndex:0,height:big?20:13,bottom:big?8:3,
    borderColor:'#D1D5DB',fillerColor:'rgba(13,148,136,.18)',handleStyle:{color:'#0D9488'},
    textStyle:{fontSize:fsAx-1,fontFamily:FONT}}]:[];
  const mk=(single)=>single?{markPoint:{data:[{type:'max',name:'máx'},{type:'min',name:'mín'}],symbolSize:big?46:36,
      label:{fontSize:big?10:8,fontFamily:FONT,formatter:p=>NF(p.value,sp.fmt)},itemStyle:{color:'#0F2638'}},
    markLine:{data:[{type:'average',name:'média'}],symbol:'none',
      label:{fontSize:fsAx,fontFamily:FONT,formatter:p=>'média '+NF(p.value,sp.fmt)},lineStyle:{type:'dashed',color:'#94A3B8'}}}:{};

  if(sp.kind==='bandline'){
    const lo=sp.band.min,range=sp.band.max.map((v,i)=>v==null||lo[i]==null?null:v-lo[i]);
    const names=new Set(sp.series.map(s=>s.n));
    return {...base,
      tooltip:{...base.tooltip,formatter:ps=>{const i=(ps[0]&&ps[0].dataIndex)||0;let h=`<b>${sp.x[i]}</b>`;
        if(ps.some(p=>p.seriesName===sp.band.n)&&lo[i]!=null&&sp.band.max[i]!=null)h+=`<div><i style="background:${sp.band.c};width:7px;height:7px;border-radius:2px;display:inline-block;margin-right:5px"></i>${sp.band.n}: ${vf(lo[i])} – ${vf(sp.band.max[i])}</div>`;
        ps.filter(p=>names.has(p.seriesName)&&p.value!=null).forEach(p=>{h+=`<div><i style="background:${p.color};width:7px;height:7px;border-radius:2px;display:inline-block;margin-right:5px"></i>${p.seriesName}: ${vf(p.value)}</div>`;});return h;}},
      legend:{...base.legend,data:[sp.band.n,...sp.series.map(s=>s.n)]},xAxis:catX(sp.x),
      yAxis:{...yAxis,min:sp.ymin,max:sp.ymax},dataZoom:dz(false),
      series:[{name:'_base-faixa',type:'line',stack:'faixa',data:lo,symbol:'none',silent:true,
          lineStyle:{opacity:0},areaStyle:{opacity:0},tooltip:{show:false}},
        {name:sp.band.n,type:'line',stack:'faixa',data:range,color:sp.band.c,symbol:'none',
          lineStyle:{width:1,opacity:.7},areaStyle:{color:sp.band.c,opacity:.20}},
        ...sp.series.map((s,i)=>({name:s.n,type:'line',data:s.v,color:s.c,symbol:'circle',symbolSize:5,
          lineStyle:{width:i===sp.series.length-1?2.4:1.8},connectNulls:false}))]};
  }
  if(sp.kind==='line'){
    return {...base,xAxis:catX(sp.x),yAxis:{...yAxis,min:sp.ymin,max:sp.ymax},dataZoom:dz(false),
      series:sp.series.map(s=>({name:s.n,type:'line',data:s.v,color:s.c,symbol:'circle',symbolSize:5,
        lineStyle:{width:2},connectNulls:false,...(sp.series.length===1?mk(true):{})}))};
  }
  if(sp.kind==='tline'){
    const cats=sp.series[0].tv.map(p=>p[0]);
    const opt={...base,xAxis:catX(cats),yAxis,dataZoom:dz(true),
      series:sp.series.map((s,i)=>({name:s.n,type:'line',data:s.tv.map(p=>p[1]),color:s.c,symbol:'none',
        lineStyle:{width:i===0?2.2:1.6},sampling:'lttb',...(sp.series.length===1?mk(true):{})}))};
    (sp.ref||[]).forEach(r=>{opt.series[0].markLine=opt.series[0].markLine||{data:[],symbol:'none',lineStyle:{type:'dashed'}};
      opt.series[0].markLine.data.push({yAxis:r.y,name:r.n||'',lineStyle:{color:r.c||'#B5963E'},
        label:{formatter:r.n||String(r.y),fontSize:fsAx,fontFamily:FONT}});});
    opt.xAxis.axisLabel.formatter=v=>v.slice(2,7);
    return opt;
  }
  if(sp.kind==='xline'){
    const opt={...base,xAxis:{type:'value',min:sp.xdom[0],max:sp.xdom[1],
        axisLabel:{fontSize:fsAx,fontFamily:FONT,color:'#000',formatter:doyLab},splitLine:{show:false},
        axisLine:{lineStyle:{color:'#000'}}},
      yAxis,dataZoom:dz(true),
      tooltip:{...base.tooltip,formatter:ps=>{const d=Math.round(ps[0].value[0]);
        return `<b>dia ${d} · ${doyLab(d)}</b>`+ps.map(p=>`<div class="row"><i style="background:${p.color};width:7px;height:7px;border-radius:2px;display:inline-block;margin-right:5px"></i>${p.seriesName}: ${vf(p.value[1])}</div>`).join('');}},
      series:sp.series.map(s=>({name:s.n,type:'line',data:s.xy,color:s.c,symbol:'none',lineStyle:{width:1.8}}))};
    (sp.ref||[]).forEach(r=>{opt.series[0].markLine={data:[{yAxis:r.y}],symbol:'none',
      lineStyle:{type:'dashed',color:'#94A3B8'},label:{show:false}};});
    return opt;
  }
  if(sp.kind==='tstack'){
    const cats=sp.series[0].tv.map(p=>p[0]);
    return {...base,xAxis:{...catX(cats),axisLabel:{...catX(cats).axisLabel,formatter:v=>v.slice(2,7)}},
      yAxis,dataZoom:dz(true),
      series:sp.series.map(s=>({name:s.n,type:'line',stack:'t',areaStyle:{opacity:.92},symbol:'none',
        data:s.tv.map(p=>p[1]),color:s.c,lineStyle:{width:.6}}))};
  }
  if(sp.kind==='tbars'){
    const cats=sp.tv.map(p=>p[0]);
    const ma=sp.tv.map((p,i)=>{const a=Math.max(0,i-3);const w=sp.tv.slice(a,i+1).map(q=>q[1]);
      return +(w.reduce((x,y)=>x+y,0)/w.length).toFixed(3);});
    return {...base,xAxis:{...catX(cats),axisLabel:{...catX(cats).axisLabel,formatter:v=>v.slice(2,7)}},
      yAxis,dataZoom:dz(true),
      series:[{name:'entrada líquida',type:'bar',data:sp.tv.map(p=>({value:p[1],itemStyle:{color:p[1]>=0?sp.cpos:sp.cneg}})),barMaxWidth:8},
              {name:'média 4 sem',type:'line',data:ma,color:'#1A3A5C',symbol:'none',lineStyle:{width:1.8}}]};
  }
  if(sp.kind==='bars'){
    return {...base,xAxis:catX(sp.x),yAxis:{...yAxis,min:sp.ymin,max:sp.ymax},dataZoom:dz(sp.x.length>14),
      series:sp.series.map(s=>({name:s.n,type:'bar',stack:sp.stacked?'s':undefined,
        data:s.v.map((v,i)=>s.ci?{value:v,itemStyle:{color:s.ci[i]}}:v),color:s.c,barMaxWidth:big?46:28,
        label:sp.series.length===1?{show:true,position:'top',fontSize:fsAx,fontFamily:FONT,formatter:p=>NF(p.value,sp.fmt)}:undefined}))};
  }
  if(sp.kind==='hbars'){
    return {...base,tooltip:{...base.tooltip,axisPointer:{type:'shadow'}},
      yAxis:{type:'category',data:sp.x,axisLabel:{fontSize:fsAx,fontFamily:FONT,color:'#000'},axisLine:{lineStyle:{color:'#000'}}},
      xAxis:{type:'value',axisLabel:{fontSize:fsAx,fontFamily:FONT,color:'#000'},splitLine:{show:false}},
      series:[{name:sp.series[0].n,type:'bar',data:sp.series[0].v,color:sp.series[0].c,barMaxWidth:22,
        label:{show:true,position:'right',fontSize:fsAx,fontFamily:FONT,formatter:p=>NF(p.value,sp.fmt)}}]};
  }
  if(sp.kind==='donut'){
    const callouts=!!sp.callouts;
    return {...base,tooltip:{trigger:'item',backgroundColor:'#0F2638',borderWidth:0,
        textStyle:{color:'#fff',fontFamily:FONT},formatter:p=>`<b>${p.name}</b><br>${vf(p.value)} · ${p.percent}%`},
      legend:callouts?{show:false}:{...base.legend,orient:'vertical',right:0,top:'middle',left:'auto'},
      grid:undefined,
      series:[{type:'pie',radius:callouts?(big?'64%':'58%'):(sp.solid?'74%':['46%','74%']),center:callouts?['50%','53%']:['36%','54%'],
        data:sp.items.map(it=>({name:it.n,value:+it.v.toFixed(3),itemStyle:{color:it.c}})),
        avoidLabelOverlap:true,
        label:callouts?{show:true,position:'outside',formatter:'{name|{b}}\n{pct|{d}%}',backgroundColor:'#fff',borderColor:'#111',borderWidth:1,padding:[3,6],lineHeight:big?15:11,
          rich:{name:{fontSize:big?12:fsAx,fontFamily:FONT,fontWeight:700,color:'#000',align:'center'},pct:{fontSize:big?11:fsAx,fontFamily:FONT,fontWeight:700,color:'#000',align:'center'}}}:{fontSize:fsAx,fontFamily:FONT,formatter:'{d}%'},
        labelLine:callouts?{show:true,length:big?18:10,length2:big?16:9,lineStyle:{color:'#111',width:1}}:undefined,
        labelLayout:callouts?{hideOverlap:false,moveOverlap:'shiftY'}:undefined,
        emphasis:{scale:true,scaleSize:6}}]};
  }
  if(sp.kind==='donutCompare'){
    const centers=big?['28%','72%']:['27%','73%'];
    return {...base,tooltip:{trigger:'item',backgroundColor:'#0F2638',borderWidth:0,
        textStyle:{color:'#fff',fontFamily:FONT},formatter:p=>`<b>${p.seriesName} · ${p.name.replace(/\s20\d\d$/,'')}</b><br>${vf(p.value)} · ${p.percent}%`},
      legend:{...base.legend,top:0,left:'center'},
      graphic:sp.groups.flatMap((g,i)=>{const tot=g.items.reduce((s,it)=>s+it.v,0);return [
        {type:'text',left:centers[i],top:big?'44%':'45%',style:{text:g.n+'\n'+NF(tot,sp.fmt),textAlign:'center',font:(big?'800 14px ':'800 11px ')+FONT,fill:'#000'},silent:true}
      ];}),
      series:sp.groups.map((g,i)=>({name:g.n,type:'pie',radius:big?['31%','49%']:['28%','45%'],center:[centers[i],'57%'],
        data:g.items.map(it=>({name:it.n,value:+it.v.toFixed(3),itemStyle:{color:it.c}})),
        label:{fontSize:fsAx,fontFamily:FONT,formatter:'{d}%'},emphasis:{scale:true,scaleSize:5}}))};
  }
  if(sp.kind==='treemap'){
    const tot=sp.items.reduce((s,it)=>s+it.v,0);
    return {...base,tooltip:{trigger:'item',backgroundColor:'#0F2638',borderWidth:0,textStyle:{color:'#fff',fontFamily:FONT},
        formatter:p=>`<b>${p.name}</b><br>${vf(p.value)} · ${NF(p.value/tot*100,0)}%`},
      legend:{show:false},grid:undefined,
      series:[{type:'treemap',roam:false,nodeClick:false,breadcrumb:{show:false},top:8,left:4,right:4,bottom:4,
        data:sp.items.map(it=>({name:it.n,value:+it.v.toFixed(3),itemStyle:{color:it.c}})),
        label:{show:true,fontFamily:FONT,fontSize:fsAx,formatter:p=>p.name+'\n'+NF(p.value/tot*100,0)+'%'},
        upperLabel:{show:false},itemStyle:{borderColor:'#fff',borderWidth:1.5,gapWidth:1}}]};
  }
  if(sp.kind==='sankey'){
    const left={},right={};sp.pairs.forEach(p=>{const q=p[0].split('→');left[q[0]]=1;right[q[1]]=1;});
    const nodes=[...Object.keys(left).map(n=>({name:'L:'+n,label:{formatter:n}})),...Object.keys(right).map(n=>({name:'R:'+n,label:{formatter:n}}))];
    const links=sp.pairs.map(p=>{const q=p[0].split('→');return {source:'L:'+q[0],target:'R:'+q[1],value:+p[1].toFixed(3)};});
    return {...base,legend:{show:false},tooltip:{trigger:'item',backgroundColor:'#0F2638',borderWidth:0,textStyle:{color:'#fff',fontFamily:FONT},
        formatter:p=>p.dataType==='edge'?`<b>${p.data.source.slice(2)} → ${p.data.target.slice(2)}</b><br>${vf(p.data.value)}`:`<b>${p.name.slice(2)}</b>`},
      series:[{type:'sankey',data:nodes,links,top:8,bottom:8,left:big?110:84,right:big?110:84,nodeWidth:8,nodeGap:5,
        emphasis:{focus:'adjacency'},lineStyle:{color:'gradient',curveness:.5,opacity:.42},
        label:{fontFamily:FONT,fontSize:fsAx,color:'#000'}}]};
  }
  if(sp.kind==='heat'){
    return {...base,tooltip:{trigger:'item',backgroundColor:'#0F2638',borderWidth:0,textStyle:{color:'#fff',fontFamily:FONT},
        formatter:p=>`<b>${sp.rows[p.value[1]]} · ${sp.cols[p.value[0]]}</b><br>${vf(p.value[2])}`},
      grid:{left:big?90:66,right:big?60:34,top:big?30:18,bottom:big?40:26},
      xAxis:{type:'category',data:sp.cols,axisLabel:{fontSize:fsAx-1,fontFamily:FONT,color:'#000',
        formatter:v=>/^\d{4}-\d{2}$/.test(v)?(v.endsWith('-01')?v.slice(0,4):''):v},axisTick:{show:false}},
      yAxis:{type:'category',data:sp.rows,axisLabel:{fontSize:fsAx,fontFamily:FONT,color:'#000'}},
      visualMap:{min:0,max:Math.max(...sp.vals.flat()),calculable:true,orient:'vertical',right:0,top:'middle',
        itemHeight:big?120:70,textStyle:{fontSize:fsAx-1,fontFamily:FONT},inRange:{color:['#F0FDFA',sp.c||'#0D9488','#0F5148']}},
      series:[{type:'heatmap',data:sp.rows.flatMap((_,ri)=>sp.cols.map((__,ci)=>[ci,ri,+sp.vals[ri][ci].toFixed(3)])),
        label:{show:false}}]};
  }
  if(sp.kind==='dumb'){
    return {...base,tooltip:{...base.tooltip,axisPointer:{type:'shadow'},
        formatter:ps=>{const i=ps[0].dataIndex;
          return `<b>${sp.cats[i]}</b><br>${sp.la}: ${vf(sp.a[i])}<br>${sp.lb}: ${vf(sp.b[i])}<br>Δ ${NF(sp.a[i]-sp.b[i],2)}`;}},
      yAxis:{type:'category',data:sp.cats,inverse:true,axisLabel:{fontSize:fsAx,fontFamily:FONT,color:'#000'}},
      xAxis:{type:'value',axisLabel:{fontSize:fsAx,fontFamily:FONT,color:'#000'},splitLine:{show:false}},
      series:[{name:sp.lb,type:'scatter',data:sp.b,color:sp.cb,symbolSize:big?12:9},
              {name:sp.la,type:'scatter',data:sp.a,color:sp.ca,symbolSize:big?15:11}]};
  }
  if(sp.kind==='wfall'){
    let acc=0;const baseD=[],valD=[];
    sp.steps.forEach(s=>{
      if(s.delta){baseD.push(+(acc+Math.min(0,s.v)).toFixed(3));valD.push({value:+Math.abs(s.v).toFixed(3),itemStyle:{color:s.c}});acc+=s.v;}
      else{baseD.push(0);valD.push({value:+s.v.toFixed(3),itemStyle:{color:s.c}});acc=s.v;}});
    const lo=Math.min(...sp.steps.filter(s=>!s.delta).map(s=>s.v))*0.9;
    return {...base,tooltip:{trigger:'item',backgroundColor:'#0F2638',borderWidth:0,textStyle:{color:'#fff',fontFamily:FONT},
        formatter:p=>{const s=sp.steps[p.dataIndex];return `<b>${s.n}</b><br>${s.delta?(s.v>=0?'+':'−')+NF(Math.abs(s.v),sp.fmt):NF(s.v,sp.fmt)}${sp.unit}`;}},
      xAxis:catX(sp.steps.map(s=>s.n)),yAxis:{...yAxis,min:+lo.toFixed(0)},
      series:[{type:'bar',stack:'w',data:baseD,itemStyle:{color:'transparent'},tooltip:{show:false},barMaxWidth:52,silent:true},
              {type:'bar',stack:'w',data:valD,barMaxWidth:52,
               label:{show:true,position:'top',fontSize:fsAx,fontFamily:FONT,
                 formatter:p=>{const s=sp.steps[p.dataIndex];return s.delta?(s.v>=0?'+':'−')+NF(Math.abs(s.v),sp.fmt):NF(s.v,sp.fmt);}}}]};
  }
  return null;
}


function liteModalBase(card){
  let m=document.getElementById('dynmodal');
  if(!m){m=document.createElement('div');m.id='dynmodal';m.innerHTML='<div class="dm-box"><div class="dm-head"><b id="dm-title"></b><button id="dm-close">✕</button></div><div class="dm-body" id="dm-body"></div></div>';document.body.appendChild(m);}
  if(!m._bound){m.addEventListener('click',e=>{if(e.target===m)closeDynModal();});m.querySelector('#dm-close').onclick=closeDynModal;document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDynModal();});m._bound=true;}
  m.querySelector('#dm-title').textContent=card?card.querySelector('.p-card-t').textContent:'Dados da série';m.style.display='flex';const body=m.querySelector('#dm-body');body.innerHTML='';return {m,body};
}
function openLiteModal(card,id){const x=liteModalBase(card),view=renderLite(card,id);if(view)x.body.appendChild(view);}
function showLiteData(sp,id){
  const card=document.querySelector('.p-card[data-card="'+id+'"]'),x=liteModalBase(card),rows=[];let head=[];
  if(sp.series&&sp.x){head=['item',...sp.series.map(s=>s.n)];sp.x.forEach((v,i)=>rows.push([v,...sp.series.map(s=>s.v?s.v[i]:'')]));}
  else if(sp.series&&sp.series[0]&&sp.series[0].tv){head=['data',...sp.series.map(s=>s.n)];sp.series[0].tv.forEach((v,i)=>rows.push([v[0],...sp.series.map(s=>s.tv[i]?s.tv[i][1]:'')]));}
  else if(sp.tv){head=['data','valor'];sp.tv.forEach(v=>rows.push(v));}
  else if(sp.steps){head=['passo','valor'];sp.steps.forEach(v=>rows.push([v.n,v.v]));}
  else if(sp.items){head=['item','valor'];sp.items.forEach(v=>rows.push([v.n,v.v]));}
  x.body.style.overflow='auto';x.body.innerHTML='<table class="lite-data"><thead><tr>'+head.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}

/* ── modal tela cheia ── */
function brzNativeCompatible(sp){return !!sp && (['line','tline','xline','hbars','tbars'].includes(sp.kind)||(sp.kind==='bars'&&!sp.stacked));}
function openDynModal(card,id){
  if(!window.echarts||!brzNativeCompatible(specFor(id,card))){openLiteModal(card,id);return;}
  let m=document.getElementById('dynmodal');
  if(!m){
    m=document.createElement('div');m.id='dynmodal';
    m.innerHTML='<div class="dm-box"><div class="dm-head"><b id="dm-title"></b><button id="dm-close">✕</button></div><div class="dm-body" id="dm-body"></div></div>';
    document.body.appendChild(m);
  }
  if(!m._bound){
    m.addEventListener('click',e=>{if(e.target===m)closeDynModal();});
    m.querySelector('#dm-close').onclick=closeDynModal;
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDynModal();});
    m._bound=true;
  }
  m.querySelector('#dm-title').textContent=card.querySelector('.p-card-t').textContent;
  m.style.display='flex';
  const body=m.querySelector('#dm-body');body.innerHTML='';
  const sp=specFor(id,card);
  try{
    const ch=echarts.init(body,null,{renderer:'canvas'});
    ch.setOption(buildOption(sp,card,id,true),true);
    m._chart=ch;
    m._ro=new ResizeObserver(()=>ch.resize());m._ro.observe(body);
    requestAnimationFrame(()=>ch.resize());
  }catch(err){
    body.innerHTML='<div style="padding:22px;font:600 13px var(--font);color:#b3564d">Falha ao ampliar: '+err.message+'</div>';
  }
}
function closeDynModal(){
  const m=document.getElementById('dynmodal');
  if(!m||m.style.display==='none')return;
  if(m._chart){m._chart.dispose();m._chart=null;}
  if(m._ro){m._ro.disconnect();m._ro=null;}
  m.style.display='none';
}

/* ── render principal (ECharts → fallback leve) ── */
async function renderDyn(card,id){
  const sp=specFor(id,card);
  if(!sp) return null;
  if(!brzNativeCompatible(sp))return renderLite(card,id);
  try{ await ensureECharts(); }
  catch(e){ return renderLite(card,id); }
  const holder=document.createElement('div');
  holder.style.cssText='height:100%;min-height:0;';
  const chart=echarts.init(holder,null,{renderer:'canvas'});
  chart.setOption(buildOption(sp,card,id,false));
  const ro=new ResizeObserver(()=>chart.resize());ro.observe(holder);
  ECHM.set(card,{chart,ro});
  return holder;
}


window.refreshDynCard=async function(card){
  const ch=card&&card.querySelector('.chart');if(!ch||!ch.classList.contains('dynon'))return;
  const id=card.dataset.card,inst=ECHM.get(card);
  if(inst&&window.echarts){inst.chart.setOption(buildOption(specFor(id,card),card,id,false),true);inst.chart.resize();return;}
  const view=renderLite(card,id);if(view){ch.innerHTML='';ch.appendChild(view);}
};

/* ── toggle ⚡ ── */
const DYNSTATIC=new Map();
window.dynOff=function(card,drop){
  const ch=card.querySelector('.chart');
  const inst=ECHM.get(card);
  let sel=null;
  if(inst){
    try{const o=inst.chart.getOption();if(o&&o.legend&&o.legend[0])sel=o.legend[0].selected||null;}catch(e){}
    try{inst.chart.dispose();inst.ro.disconnect();}catch(e){} ECHM.delete(card);
  }
  if(drop){card._hidden=null;}
  else if(sel){const hid=new Set(Object.keys(sel).filter(k=>sel[k]===false));card._hidden=hid.size?hid:null;}
  if(ch&&ch.classList.contains('dynon')){
    ch.innerHTML=DYNSTATIC.get(card)||ch.innerHTML;
    ch.querySelectorAll('[style*="display"]').forEach(el=>{if(el.style.display==='none')el.style.display='';});/*v30_6*/
    ch.classList.remove('dynon');
    const bt=card.querySelector('.mini.dyn');if(bt)bt.classList.remove('on');
  }
  card.querySelectorAll('.lg span').forEach(sp=>{sp.style.opacity='';if(sp.title&&sp.title.indexOf('oculta')>-1)sp.title='';});
  if(card._hidden&&card._hidden.size&&ch){
    card.querySelectorAll('.lg span').forEach(sp=>{
      const lb=sp.querySelector('b'); if(!lb||!card._hidden.has(lb.textContent))return;
      sp.style.opacity='.35'; sp.title='s\u00e9rie oculta \u2014 filtrada no modo din\u00e2mico';
      const inp=sp.querySelector('input.lgc'); const v=inp&&inp.dataset.var;
      if(v) ch.querySelectorAll('[fill="var('+v+')"],[stroke="var('+v+')"]').forEach(el=>{el.style.display='none';});
    });
  }
  if(drop)DYNSTATIC.delete(card);
};
window.dynAllOff=function(){
  closeDynModal();
  document.querySelectorAll('.chart.dynon').forEach(ch=>dynOff(ch.closest('.p-card')));
};
window.injectDynBtn=function(card){
  if(card.classList.contains('nodyn'))return;/*v30_9*/
  const id=card.dataset.card;const pal=card.querySelector('.pal');
  if(!pal)return;
  const stale=pal.querySelector('.mini.dyn'); if(stale) stale.remove();
  const b=document.createElement('button');b.className='mini dyn';
  b.title='Modo dinâmico: zoom, tooltip, linha↔barra, dados, tela cheia, CSV';b.textContent='⚡';
  b.onclick=async()=>{
    const ch=card.querySelector('.chart');
    if(ch.classList.contains('dynon')){dynOff(card);return;}
    b.textContent='…';
    let view=null;
    try{view=await renderDyn(card,id);}catch(err){b.textContent='⚡';toast('Dinâmico indisponível: '+err.message);return;}
    b.textContent='⚡';
    if(!view){toast('Este card não tem modo dinâmico.');return;}
    DYNSTATIC.set(card,ch.innerHTML);
    ch.innerHTML='';ch.appendChild(view);ch.classList.add('dynon');b.classList.add('on');
    const inst=ECHM.get(card);if(inst)inst.chart.resize();
  };
  pal.insertBefore(b,pal.querySelector('.png'));
};
document.querySelectorAll('.p-card').forEach(injectDynBtn);
/* v30_6: reconstrói card._hidden a partir dos chips 'oculta' (a propriedade não serializa em snapshot/export) */
document.querySelectorAll('.p-card').forEach(c=>{
  const hid=new Set();
  c.querySelectorAll('.lg span').forEach(sp=>{const lb=sp.querySelector('b');if(lb&&sp.title&&sp.title.indexOf('oculta')>-1)hid.add(lb.textContent);});
  if(hid.size)c._hidden=hid;
});
/* higiene: toast/tooltip herdados de exports antigos nunca nascem visíveis */
(function(){const t=document.getElementById('toast');if(t){t.style.display='none';t.textContent='';}
const tp=document.getElementById('dyntip');if(tp)tp.style.display='none';})();
try{show('scr-menu');}catch(e){}


/* v35 — reconstitui os SVGs históricos a partir da base atualizada. */
window.addEventListener('load',()=>setTimeout(()=>{
  document.querySelectorAll('.p-card[data-card^="e"],.p-card[data-card^="c"],.p-card[data-card^="l"]').forEach(card=>{
    const id=card.dataset.card,chart=card.querySelector('.chart');if(!chart)return;
    try{
      const view=renderLite(card,id),svg=view&&view.querySelector('svg');
      if(svg){chart.innerHTML=svg.outerHTML;card.dataset.orig=card.innerHTML;card.dataset.style=card.getAttribute('style')||'';}
    }catch(e){console.warn('v35: card não recalculado',id,e);}
  });
},0));
