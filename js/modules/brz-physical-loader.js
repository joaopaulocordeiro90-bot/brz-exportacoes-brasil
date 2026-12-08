
/* Embedded physical records; all processing stays local and offline. */
(function(){
 'use strict';
 const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const en=()=>window.BRZI18N?.current()==='en';
 const labels=p=>p==='DDG'?(en()?'Corn milling residues':'Resíduos de milho'):p==='Óleo'?(en()?'Crude soybean oil':'Óleo bruto'):p==='Laranja'?(en()?'Orange juices':'Sucos de laranja'):en()?({Soja:'Soybeans',Milho:'Corn',Farelo:'Soymeal','Algodão':'Cotton',Bovino:'Beef',Trigo:'Wheat','Açúcar':'Sugar','Café':'Coffee',Frango:'Chicken','Suíno':'Pork'}[p]||p):p;
 const notes=p=>p==='DDG'?(en()?'Source NCM 23021000: corn milling residues. This series is not validated as DDG.':'Fonte NCM 23021000: resíduos de tratamento de milho. Esta série não está validada como DDG.'):
  p==='Farelo'?(en()?'Original scope includes other categories in addition to conventional meal. Use Complete corridors to filter NCMs.':'O recorte original inclui outras categorias além do farelo convencional. Use Corredores completos para filtrar NCMs.'):
  p==='Óleo'?(en()?'Supplied scope: crude soybean oil, NCM 15071000.':'Cobertura recebida: óleo de soja bruto, NCM 15071000.'):
  p==='Frango'?(en()?'Coverage includes whole chicken, cuts, offal and preparations. Validated through October 2026; November input is incomplete. Use Complete corridors to select NCMs.':'A cobertura inclui frango inteiro, cortes, miudezas e preparações. Validado até outubro/2026; arquivo de novembro incompleto. Use Corredores completos para selecionar NCMs.'):
  p==='Laranja'?(en()?'Supplied orange-juice NCMs. Source net weight, without concentration-equivalent conversion.':'NCMs de sucos de laranja recebidos. Peso líquido da fonte, sem conversão de concentração.'):
  (en()?'Coverage corresponds to the NCMs supplied. URF is a customs unit, not a physical terminal.':'A cobertura corresponde aos NCMs enviados. URF é unidade aduaneira, não terminal físico.');
 function updateCoverage(){
  const sel=document.getElementById('mdic-sel');sel?.querySelectorAll('[data-mdic]').forEach(b=>b.textContent=labels(b.dataset.mdic));
  let node=document.getElementById('mdic-physical-scope');if(!node&&sel){node=document.createElement('div');node.id='mdic-physical-scope';node.dataset.deskOwned='1';node.className='mdic-physical-scope';sel.after(node);}
  if(node){node.innerHTML='<span>'+E(notes(MDIC_CUR))+'</span><button type="button">'+(en()?'Open complete corridors':'Abrir corredores completos')+'</button>';node.querySelector('button').onclick=()=>{if(!window.BRZDesk)return;Object.assign(window.BRZDesk.state,{tab:'corridors',flowProduct:MDIC_CUR,uf:'',urf:'',country:'',ncm:'',scope:'original'});window.BRZDesk.render();show('scr-desk');};}
 }
 const originalRender=window.mdicRender;window.mdicRender=function(...args){const r=originalRender.apply(this,args);updateCoverage();return r;};
 const originalDefs=mdicDefs;mdicDefs=function(prod){const defs=originalDefs(prod);if(['DDG','Óleo','Laranja'].includes(prod))defs.forEach(d=>{d[5]=d[5].replace(prod,labels(prod));});return defs;};
 updateCoverage();
 const originalLanguageSet=window.BRZI18N.set;window.BRZI18N.set=function(...args){const r=originalLanguageSet.apply(this,args);updateCoverage();return r;};
 document.getElementById('lang-switch')?.addEventListener('click',()=>setTimeout(updateCoverage,0));
 window.BRZ_PHYSICAL_READY=(async()=>{
  try{
   const encoded=document.getElementById('brz-physical-data').textContent.trim(),bin=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
   const stream=new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'));
   const payload=JSON.parse(await new Response(stream).text());
   if(!payload.snapshots?.length||new Set(payload.snapshots.map(s=>s.snapshotDate)).size!==payload.snapshots.length||Object.keys(payload.official||{}).length!==13)throw new Error('Incomplete physical dataset');
   window.BRZ_PHYSICAL_PAYLOAD=payload;window.dispatchEvent(new Event('brz:physical-ready'));return payload;
  }catch(error){const root=document.getElementById('brz-desk-root');if(root)root.innerHTML='<div class="desk-empty">'+(en()?'Could not open the embedded physical records. Reopen this HTML in an updated browser.':'Não foi possível abrir os registros físicos incorporados. Reabra este HTML em um navegador atualizado.')+'</div>';throw error;}
 })();
})();

