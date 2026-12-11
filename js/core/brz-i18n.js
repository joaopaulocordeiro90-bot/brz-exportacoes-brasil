
/* ═══════════════ SELETOR PT-BR / EN — camada isolada de interface ═══════════════ */
(function(){
  'use strict';
  const PT='pt-BR', EN='en';
  const EXACT={
    "Leitura: 3,0% acima de 2025":"Reading: 3.0% above 2025",
    "mi t · +3,2% vs 2025":"Mmt · +3.2% vs 2025",
    "mi t · −8,3% vs 2025":"Mmt · −8.3% vs 2025",
    "mi t · +3,0% vs 2025":"Mmt · +3.0% vs 2025",
    "mi t vs 08/dez":"Mmt vs Dec 8",
    "Leitura: 3,2% abaixo de 2025":"Reading: 3.2% below 2025",
    "mi t · −9,4% vs 2025":"Mmt · −9.4% vs 2025",
    "mi t · +44,7% vs 2025":"Mmt · +44.7% vs 2025",
    "mi t · −3,2% vs 2025":"Mmt · −3.2% vs 2025",
    "Posição 09/dez/2026":"Snapshot Dec 9, 2026",
    "mi t até 09/dez":"Mmt through Dec 9",
    "Média diária até 09/dez":"Daily average through Dec 9",
    "Em Mi t · programa consolidado em 09/dez":"In Mmt · consolidated program on Dec 9",
    "Fonte: planilha operacional consolidada · posição 09/dez/26":"Source: consolidated operational workbook · Dec 9, 2026 snapshot",
    "Fonte: Cargonave · posição 09/dez/26":"Source: Cargonave · Dec 9, 2026 snapshot",
    "Fonte: planilha operacional + Cargonave · reconciliação em 09/dez/26":"Source: operational workbook + Cargonave · reconciled on Dec 9, 2026",
    "Acumulado até 09/dez":"Cumulative through Dec 9",
    "Em Mi t - China vs outros, até 09/dez":"In Mmt - China vs others, through Dec 9",
    "Em Mi t - total vs China, ~09/dez":"In Mmt - total vs China, ~Dec 9",
    "Em Mi t - YTD 09/dez, 2025 → 2026":"In Mmt - YTD Dec 9, 2025 → 2026",
    "Fonte: Agrinvest BRZ · série atualizada até 09/dez/26":"Source: Agrinvest BRZ · series updated through Dec 9, 2026",
    "Fonte: Agrinvest BRZ · comparação China x outros até 09/dez":"Source: Agrinvest BRZ · China vs other destinations through Dec 9",
    "Fonte: Agrinvest BRZ · curva acumulada atualizada até 09/dez/26":"Source: Agrinvest BRZ · cumulative curve updated through Dec 9, 2026",
    "Fonte: Agrinvest BRZ · decomposição 2025 → 2026 até 09/dez":"Source: Agrinvest BRZ · 2025 → 2026 breakdown through Dec 9",
    "Fonte: Agrinvest BRZ · *dez/26 parcial até 09/dez":"Source: Agrinvest BRZ · *Dec/26 partial through Dec 9",
    "Fonte: Agrinvest BRZ · *2026 acumulado até 09/dez":"Source: Agrinvest BRZ · *2026 accumulated through Dec 9",
    "Em Mi t - por porto, 09/dez/26 vs data equivalente de 2025":"In Mmt - by port, Dec 9/26 vs Dec 9/25",
    "Em % - lineup de 09/dez/26":"In % - Dec 9/26 line-up",
    "Fonte: agências marítimas · último dado 09/12/26: 2,3 mi t":"Source: shipping agencies · latest data Dec 9/26: 2.3 Mmt",
    "Fonte: agências marítimas · 09/12/26 · cores editáveis nos seletores acima":"Source: shipping agencies · Dec 9/26 · colors editable above",
    "Em Mi t · dez/26 parcial até dia 09":"In Mmt · partial Dec/26 through day 9",
    "02/dez/26 · 09/dez/25 · 09/dez/26":"Dec 2/26 · Dec 9/25 · Dec 9/26",
    "Fonte: Cargonave · posição 09/dez/26 · WTNG + LDNG":"Source: Cargonave · snapshot Dec 9/26 · WTNG + LDNG",
    "Operacional 09/dez/2026 · MDIC nov/2026 · V53":"Operational Dec 9, 2026 · MDIC Nov 2026 · V53",
    "Posição 09/dez/2026 · 370 cargas":"Snapshot Dec 9, 2026 · 370 cargo lines",
    "09/12/2026":"12/09/2026",

    "Posição 04/dez/2026":"Snapshot Dec 4, 2026",
    "mi t até 04/dez":"Mmt through Dec 4",
    "Média diária até 04/dez":"Daily average through Dec 4",
    "Em Mi t · programa consolidado em 04/dez":"In Mmt · consolidated program on Dec 4",
    "Fonte: planilha operacional consolidada · posição 04/dez/26":"Source: consolidated operational workbook · Dec 4, 2026 snapshot",
    "Fonte: Cargonave · posição 04/dez/26":"Source: Cargonave · Dec 4, 2026 snapshot",
    "Fonte: planilha operacional + Cargonave · reconciliação em 04/dez/26":"Source: operational workbook + Cargonave · reconciled on Dec 4, 2026",
    "Acumulado até 04/dez":"Cumulative through Dec 4",
    "Em Mi t - China vs outros, até 04/dez":"In Mmt - China vs others, through Dec 4",
    "Em Mi t - total vs China, ~04/dez":"In Mmt - total vs China, ~Dec 4",
    "Em Mi t - YTD 04/dez, 2025 → 2026":"In Mmt - YTD Dec 4, 2025 → 2026",
    "Fonte: Agrinvest BRZ · série atualizada até 04/dez/26":"Source: Agrinvest BRZ · series updated through Dec 4, 2026",
    "Fonte: Agrinvest BRZ · comparação China x outros até 04/dez":"Source: Agrinvest BRZ · China vs other destinations through Dec 4",
    "Fonte: Agrinvest BRZ · curva acumulada atualizada até 04/dez/26":"Source: Agrinvest BRZ · cumulative curve updated through Dec 4, 2026",
    "Fonte: Agrinvest BRZ · decomposição 2025 → 2026 até 04/dez":"Source: Agrinvest BRZ · 2025 → 2026 breakdown through Dec 4",
    "Fonte: Agrinvest BRZ · *dez/26 parcial até 04/dez":"Source: Agrinvest BRZ · *Dec/26 partial through Dec 4",
    "Fonte: Agrinvest BRZ · *2026 acumulado até 04/dez":"Source: Agrinvest BRZ · *2026 accumulated through Dec 4",
    "Em Mi t - por porto, 04/dez/26 vs data equivalente de 2025":"In Mmt - by port, Dec 4/26 vs Dec 4/25",
    "Em % - lineup de 04/dez/26":"In % - Dec 4/26 line-up",
    "Fonte: agências marítimas · último dado 04/12/26: 2,6 mi t":"Source: shipping agencies · latest data Dec 4/26: 2.6 Mmt",
    "Fonte: agências marítimas · 04/12/26 · cores editáveis nos seletores acima":"Source: shipping agencies · Dec 4/26 · colors editable above",
    "Em Mi t · dez/26 parcial até dia 04":"In Mmt · partial Dec/26 through day 4",
    "27/nov/26 · 04/dez/25 · 04/dez/26":"Nov 27/26 · Dec 4/25 · Dec 4/26",
    "Fonte: Cargonave · posição 04/dez/26 · WTNG + LDNG":"Source: Cargonave · snapshot Dec 4/26 · WTNG + LDNG",

    "Ritmo de dezembro":"December shipment pace",
    "Posição 06/nov/2026":"Snapshot Nov 6, 2026",
    "mi t até 06/nov":"Mmt through Nov 6",
    "Em Mi t · jan–nov; dez/26 parcial":"In Mmt · Jan–Nov; partial Dec/26",
    "Média diária até 06/nov":"Daily average through Nov 6",
    "Em mil t/dia útil · YTD na mesma janela de dezembro":"In kt/business day · YTD in the same December window",
    "Em Mi t · programa consolidado em 06/nov":"In Mmt · consolidated program on Nov 6",
    "Nomeações atuais e embarques de novembro":"Current nominations and November shipments",
    "Ao ritmo de embarque de novembro":"At the November shipment pace",
    "share de novembro":"November share",
    "Fonte: planilha operacional consolidada · posição 06/nov/26":"Source: consolidated operational workbook · Nov 6, 2026 snapshot",
    "Fonte: Cargonave · posição 06/nov/26":"Source: Cargonave · Nov 6, 2026 snapshot",
    "Fonte: planilha operacional + Cargonave · reconciliação em 06/nov/26":"Source: operational workbook + Cargonave · reconciled on Nov 6, 2026",
    "Acumulado até 06/nov":"Cumulative through Nov 6",
    "Em Mi t - China vs outros, até 06/nov":"In Mmt - China vs others, through Nov 6",
    "Em Mi t - total vs China, ~06/nov":"In Mmt - total vs China, ~Nov 6",
    "Em Mi t - YTD 06/nov, 2025 → 2026":"In Mmt - YTD Nov 6, 2025 → 2026",
    "Fonte: Agrinvest BRZ · série atualizada até 06/nov/26":"Source: Agrinvest BRZ · series updated through Nov 6, 2026",
    "Fonte: Agrinvest BRZ · comparação China x outros até 06/nov":"Source: Agrinvest BRZ · China vs other destinations through Nov 6",
    "Fonte: Agrinvest BRZ · curva acumulada atualizada até 06/nov/26":"Source: Agrinvest BRZ · cumulative curve updated through Nov 6, 2026",
    "Fonte: Agrinvest BRZ · decomposição 2025 → 2026 até 06/nov":"Source: Agrinvest BRZ · 2025 → 2026 breakdown through Nov 6",
    "Fonte: Agrinvest BRZ · *dez/26 parcial até 06/nov":"Source: Agrinvest BRZ · *Dec/26 partial through Nov 6",
    "Fonte: Agrinvest BRZ · *2026 acumulado até 06/nov":"Source: Agrinvest BRZ · *2026 accumulated through Nov 6",
    "Fonte: Agrinvest BRZ · *dez/26 parcial · índice sobre junho":"Source: Agrinvest BRZ · *partial Dec/26 · index versus June",
    "Em Mi t - semanal, abr/23 a dez/26":"In Mmt - weekly, Apr/23 to Dec/26",
    "Em Mi t - por porto, 06/nov/26 vs data equivalente de 2025":"In Mmt - by port, Nov 6/26 vs Nov 6/25",
    "Em % - lineup de 06/nov/26":"In % - Nov 6/26 line-up",
    "Em mil t - média mensal, jan/24 a dez/26":"In kt - monthly average, Jan/24 to Dec/26",
    "Fonte: agências marítimas · último dado 06/11/26: 3,4 mi t":"Source: shipping agencies · latest data Nov 6/26: 3.4 Mmt",
    "Fonte: agências marítimas · 06/11/26 · cores editáveis nos seletores acima":"Source: shipping agencies · Nov 6/26 · colors editable above",
    "Em Mi t · dez/26 parcial até dia 6":"In Mmt · partial Dec/26 through day 6",
    "29/out/26 · 06/nov/25 · 06/nov/26":"Oct 29/26 · Nov 6/25 · Nov 6/26",

    "Abrir Mesa de Análise →":"Open Analysis Desk →",
    "Milho · programa, recomposição e ritmo de execução":"Corn · program, replenishment and shipment pace",
    "Soja · programa, recomposição e ritmo de execução":"Soybeans · program, replenishment and shipment pace",
    /* v34 cargonavi tabs */
    "Perfil de destino":"Destination profile",
    "Para onde vai este produto":"Where this product ships",
    "Vocação portuária":"Port vocation",
    "Volume por porto e tipo":"Volume by port and type",
    "Estrutura do complexo":"Complex structure",
    "Grão in natura x processados":"Raw grain vs processed",
    "Grão":"Grain",
    "Farelo":"Meal",
    "Óleo":"Oil",
    "Curva de embarques":"Shipment curve",
    "Volume semanal por status · linha = hoje":"Weekly volume by status · line = today",
    "Onde vai apertar":"Where pressure builds",
    "Fila aguardando por porto (WTNG)":"Waiting queue by port (WTNG)",
    "Espera mediana por porto":"Median wait by port",
    "Dias entre chegada e atracação":"Days between arrival and berthing",
    "Demanda da China no tempo":"China demand over time",
    "% do volume semanal destinado à China":"% of weekly volume to China",
    "Transição soja x milho":"Soybean × corn transition",
    "Volume semanal por grão":"Weekly volume by grain",
    "Concentração de traders":"Charterer concentration",
    "hoje":"today",
    "Soja":"Soybean",
    "Milho":"Corn",
    "China %":"China %",
    "Dias":"Days",
    "Fila":"Queue",
    "Principais traders":"Leading charterers",
    "Volume por charterer":"Volume by charterer",
    "Terminais pressionados":"Most pressured terminals",
    "Ativo em WTNG + LDNG":"Active in WTNG + LDNG",
    "Concentração portuária":"Port concentration",
    "Fila por porto":"Queue by port",
    "Volume aguardando (WTNG)":"Waiting volume (WTNG)",
    "Principais rotas":"Top routes",
    "Destino × Commodity":"Destination × Commodity",
    "Traders líderes":"Leading charterers",
    "Volume por país":"Volume by country",
    "Volume por produto":"Volume by product",
    "Volume por porto":"Volume by port",
    "Participação por volume":"Share by volume",
    "Mix de commodities":"Commodity mix",
    "Status operacional":"Operational status",
    "Portos líderes":"Leading ports",
    "Principais destinos":"Leading destinations",
    "BRZ — Soja: Exportações & Line-up":"BRZ — Soybeans: Exports & Line-up",
    "Exportações & Line-up":"Exports & Line-up",
    "Inicial":"Home",
    "Exportações de Soja":"Soybean Exports",

    "BRZ — Soja e Milho: Exportações & Line-up":"BRZ — Soybeans and Corn: Exports & Line-up",
    "Programa de Milho":"Corn Program",
    "Commitment na mesma data":"Commitment on the same date",
    "Última atualização do commitment":"Latest commitment update",
    "Commitment: semana e ano":"Commitment: week and year",
    "Ritmo embarcado no ano":"YTD shipment pace",
    "Ritmo de outubro":"October shipment pace",
    "Ritmo do mês":"Monthly pace",
    "Ritmo mês":"Monthly pace",
    "Diferença de 2026 vs 2025":"2026 difference vs 2025",
    "Por que o commitment mudou?":"Why did commitment change?",
    "Leitura do programa":"Program diagnostic",
    "Entrada líquida de commitment":"Net commitment additions",
    "Commitment & ritmo":"Commitment & pace",
    "Line-up & fluxo":"Line-up & flow",
    "Série oficial":"Official series",
    "Embarques mensais do milho":"Monthly corn shipments",
    "Programa & ritmo":"Program & pace",
    "Última variação":"Latest change",
    "Posição 22/out/2026":"Snapshot Oct 22, 2026",
    "Posição operacional:":"Operational snapshot:",
    "Leitura:":"Reading:",

    "Fonte: Cargonave · posição 29/out/26 · WTNG + LDNG":"Source: Cargonave · snapshot Oct 29/26 · WTNG + LDNG",
    "Fonte: Cargonave · posição 06/nov/26 · WTNG + LDNG":"Source: Cargonave · snapshot Nov 06/26 · WTNG + LDNG",
    "Programa de Exportação de Milho":"Corn Export Program",
    "Commitment · embarques · nomeações · portos — Equipe Agrinvest":"Commitment · shipments · nominations · ports — Agrinvest Team",
    "Posição 22/out/2026":"Snapshot Oct 22, 2026",
    "Embarcado YTD":"Shipped YTD",
    "Nomeado":"Nominated",
    "mi t até 22/out":"Mmt through Oct 22",
    "mi t em line-up":"Mmt in the line-up",
    "mi t · embarcado + nomeado":"Mmt · shipped + nominated",
    "Posição operacional:":"Operational snapshot:",
    "Cargonave (navios):":"Cargonave (vessels):",
    "SECEX/MDIC:":"SECEX/MDIC:",
    "Definição:":"Definition:",
    "jan–nov/2026":"Jan–Nov/2026",
    "commitment = embarcado no ano + nomeações ativas":"commitment = shipped YTD + active nominations",
    "Commitment do milho":"Corn commitment",
    "Embarcado no ano + nomeações ativas":"Shipped YTD + active nominations",
    "Evolução do commitment":"Commitment trend",
    "Embarcado acumulado":"Cumulative shipments",
    "Embarques mensais — 2025×2026":"Monthly shipments — 2025×2026",
    "Em Mi t · jan–out; out/26 parcial":"In Mmt · Jan–Oct; partial Oct/26",
    "Média diária até 22/out":"Daily average through Oct 22",
    "Em mil t/dia útil · acumulado do ano":"In kt/business day · YTD",
    "Em mil t/dia útil · YTD na mesma janela de outubro":"In kt/business day · YTD in the same October window",
    "Nomeações por porto":"Nominations by port",
    "Em Mi t · programa consolidado em 22/out":"In Mmt · consolidated program on Oct 22",
    "Arco Norte no line-up":"Northern Arc in the line-up",
    "Evolução dos principais portos":"Top port trend",
    "Em Mi t · últimas 13 semanas":"In Mmt · last 13 weeks",
    "Status das nomeações":"Nomination status",
    "Reconciliação Cargonave × programa consolidado":"Cargonave × consolidated program reconciliation",
    "Destinos nomeados — Cargonave":"Nominated destinations — Cargonave",
    "Traders no line-up — Cargonave":"Line-up charterers — Cargonave",
    "China no programa":"China in the program",
    "Nomeações atuais e embarques de outubro":"Current nominations and October shipments",
    "Ao ritmo de embarque de outubro":"At the October shipment pace",
    "SECEX — exportações mensais":"SECEX — monthly exports",
    "Em Mi t · série oficial; 2026 até novembro":"In Mmt · official series; 2026 through November",
    "Embarcado":"Shipped",
    "Nomeado em line-up":"Nominated in line-up",
    "Aguardando":"Waiting",
    "Carregando":"Loading",
    "Ajuste":"Reconciliation",
    "China nomeada":"Nominated for China",
    "China embarcada":"Shipped to China",
    "Nomeações China":"China nominations",
    "Embarcado China — out":"Shipped to China — Oct",
    "share do line-up":"line-up share",
    "share de outubro":"October share",
    "dias úteis de cobertura":"business days of coverage",
    "nomeações consolidadas":"consolidated nominations",
    "Cargonave ativo + ajuste da consolidação":"Active Cargonave + consolidation adjustment",
    "Fonte: planilha operacional consolidada · posição 22/out/26":"Source: consolidated operational workbook · Oct 22, 2026 snapshot",
    "Fonte: Cargonave · posição 22/out/26":"Source: Cargonave · Oct 22, 2026 snapshot",
    "Fonte: planilha operacional + Cargonave · reconciliação em 22/out/26":"Source: operational workbook + Cargonave · reconciled on Oct 22, 2026",
    "Fonte: SECEX/MDIC · dados oficiais até nov/26":"Source: SECEX/MDIC · official data through Nov/26",

    "Line-up por Portos":"Port Line-up",
    "Base":"Database",
    "Opções":"Options",
    "⚙ Edição":"⚙ Edit",
    "Ativar/desativar modo edição":"Enable/disable edit mode",
    "Idioma":"Language",
    "Português (Brasil)":"Portuguese (Brazil)",
    "Fonte":"Font",
    "Tamanho (px)":"Size (px)",
    "Cor do texto":"Text color",
    "Cor da série":"Series color",
    "Cor extra c1":"Extra color c1",
    "Cor extra c2":"Extra color c2",
    "Cor extra c3":"Extra color c3",
    "Cor extra c4":"Extra color c4",
    "Cor extra c6":"Extra color c6",
    "Cor extra c7":"Extra color c7",
    "Cor extra c8":"Extra color c8",
    "todos do card":"entire card",
    "1 clique seleciona · 2 cliques edita · arraste move · quadradinho da legenda muda a cor da série":"1 click selects · 2 clicks edit · drag to move · legend swatch changes the series color",
    "Exportações Brasileiras de Soja":"Brazilian Soybean Exports",
    "Análise de Exportações - Equipe Agrinvest":"Export Analysis - Agrinvest Team",
    "Nomeações por Porto - Equipe Agrinvest":"Port Nominations - Agrinvest Team",
    "Exportações MDIC":"MDIC Exports",
    "UF · Porto · País — 13 commodities - Equipe Agrinvest":"State · Port · Country — 13 commodities - Agrinvest Team",
    "← menu":"← menu",
    "Embarques mensais":"Monthly shipments",
    "Share China - mensal":"China share - monthly",
    "Acumulado até 22/out":"Cumulative through Oct 22",
    "Composição por destino":"Destination mix",
    "Média diária embarcada":"Daily shipment average",
    "Nomeações em line-up":"Line-up nominations",
    "Acumulado total no ano":"Total YTD",
    "Acumulado China no ano":"China YTD",
    "Vantagem 2026 vs 2025":"2026 advantage vs 2025",
    "Decomposição do ganho":"Gain breakdown",
    "Mês a mês, 25 vs 26":"Monthly, 2025 vs 2026",
    "Programa de exportação":"Export program",
    "Média diária por mês":"Daily average by month",
    "Share China - ano":"China share - year",
    "Nomeações China - share semanal":"China nominations - weekly share",
    "Entressafra - ritmo indexado":"Off-season - indexed pace",
    "Line-up - cobertura":"Line-up - coverage",
    "Em Mi t":"In Mmt",
    "Em %":"In %",
    "Em Mi t - China + outros destinos":"In Mmt - China + other destinations",
    "Em Mi t - China vs outros, até 22/out":"In Mmt - China vs others, through Oct 22",
    "Em mil t/dia útil - acumulado do ano":"In kt/business day - YTD",
    "Em Mi t - total vs China, ~22/out":"In Mmt - total vs China, ~Oct 22",
    "Em Mi t - curva diária, 4 safras":"In Mmt - daily curve, 4 crop years",
    "Em Mi t - físico mar→, curva diária":"In Mmt - physical from Mar onward, daily curve",
    "Em Mi t - Δ acumulado na mesma data":"In Mmt - cumulative Δ on the same date",
    "Em Mi t - YTD 22/out, 2025 → 2026":"In Mmt - YTD Oct 22, 2025 → 2026",
    "Em Mi t - meses encerrados, 2025 vs 2026":"In Mmt - closed months, 2025 vs 2026",
    "Em Mi t - embarcado + nomeado":"In Mmt - shipped + nominated",
    "Em mil t/dia útil - ritmo mensal":"In kt/business day - monthly pace",
    "Em % - China (mar→) / total do ano":"In % - China (Mar→) / full-year total",
    "Em % - China no line-up nomeado":"In % - China in the nominated line-up",
    "Em % de junho do mesmo ano":"In % of June in the same year",
    "Em dias de embarque à frente":"In days of forward shipments",
    "min–máx 23–25":"2023–25 min–max",
    "China 23–25":"China 2023–25",
    "média diária":"daily average",
    "share":"share",
    "nível":"level",
    "2026 (parcial)":"2026 (partial)",
    "ano completo":"full year",
    "régua 55%":"55% threshold",
    "cobertura":"coverage",
    "média 2025":"2025 average",
    "Sazonalidade mensal dos embarques":"Monthly shipment seasonality",
    "Share China mensal, 2026 e 2025 vs banda":"Monthly China share, 2026 and 2025 vs range",
    "YTD empilhado China e outros":"Stacked YTD China and others",
    "Donuts composição por destino":"Destination mix donuts",
    "Média diária embarcada":"Daily shipment average",
    "Nomeações lineup total vs China":"Total vs China line-up nominations",
    "Acumulado total por dia do ano":"Total cumulative by day of year",
    "Acumulado China mar em diante":"China cumulative from March onward",
    "Vantagem acumulada de 2026 sobre 2025":"2026 cumulative advantage over 2025",
    "Waterfall do YTD 2025 para 2026":"YTD 2025 to 2026 waterfall",
    "Mensal 2025 versus 2026":"Monthly 2025 vs 2026",
    "Programa de exportação embarcado mais nomeado":"Export program: shipped plus nominated",
    "Média diária de embarque por mês, quatro safras":"Daily shipment average by month, four crop years",
    "Participação da China nos embarques por ano, régua mesa":"China share of yearly shipments, desk range",
    "Share China nas nomeações, semanal":"Weekly China share in nominations",
    "Ritmo da entressafra indexado a junho":"Off-season pace indexed to June",
    "Cobertura do line-up em dias de embarque":"Line-up coverage in shipment days",
    "Fonte: Agrinvest BRZ · série atualizada até 22/out/26":"Source: Agrinvest BRZ · series updated through Oct 22, 2026",
    "Fonte: Agrinvest BRZ · série atualizada até 22/out/26":"Source: Agrinvest BRZ · series updated through Oct 22, 2026",
    "Fonte: Agrinvest BRZ · comparação acumulada na mesma data do calendário":"Source: Agrinvest BRZ · cumulative comparison on the same calendar date",
    "Fonte: Agrinvest BRZ · comparação China x outros até 22/out":"Source: Agrinvest BRZ · China vs other destinations through Oct 22",
    "Fonte: Agrinvest BRZ · média por dia útil até a última posição":"Source: Agrinvest BRZ · business-day average through the latest snapshot",
    "Fonte: agências marítimas · % = participação China no lineup":"Source: shipping agencies · % = China share of the line-up",
    "Fonte: Agrinvest BRZ · curva acumulada atualizada até 22/out/26":"Source: Agrinvest BRZ · cumulative curve updated through Oct 22, 2026",
    "Fonte: Agrinvest BRZ · físico destinado à China a partir de março":"Source: Agrinvest BRZ · physical China-bound volume from March onward",
    "Fonte: Agrinvest BRZ · diferença acumulada na mesma data do calendário":"Source: Agrinvest BRZ · cumulative difference on the same calendar date",
    "Fonte: Agrinvest BRZ · decomposição 2025 → 2026 até 22/out":"Source: Agrinvest BRZ · 2025 → 2026 breakdown through Oct 22",
    "Fonte: Agrinvest BRZ · meses encerrados de 2025 e 2026":"Source: Agrinvest BRZ · closed months in 2025 and 2026",
    "Fonte: Agrinvest BRZ · embarcado + nomeado na última posição":"Source: Agrinvest BRZ · shipped + nominated at the latest snapshot",
    "Fonte: Agrinvest BRZ · *out/26 parcial até 22/out":"Source: Agrinvest BRZ · *Oct/26 partial through Oct 22",
    "Fonte: Agrinvest BRZ · *2026 acumulado até 22/out":"Source: Agrinvest BRZ · *2026 accumulated through Oct 22",
    "Fonte: Agrinvest BRZ · participação semanal da China nas nomeações":"Source: Agrinvest BRZ · weekly China share in nominations",
    "Fonte: Agrinvest BRZ · *out/26 parcial · índice sobre junho":"Source: Agrinvest BRZ · *partial Oct/26 · index versus June",
    "Fonte: Agrinvest BRZ · line-up ÷ ritmo diário do mês corrente":"Source: Agrinvest BRZ · line-up ÷ current month's daily pace",
    "Line-up por Portos — evolução das nomeações":"Port Line-up — nomination trend",
    "Lineup total":"Total line-up",
    "Lineup por porto":"Line-up by port",
    "Lineup: hoje vs 1 ano":"Line-up: today vs one year ago",
    "Share por porto":"Share by port",
    "Mapa de calor por porto":"Port heatmap",
    "Sazonalidade do lineup":"Line-up seasonality",
    "Participação - grupos de porto":"Share - port groups",
    "Concentração - HHI":"Concentration - HHI",
    "Nomeações - fluxo semanal":"Nominations - weekly flow",
    "Em Mi t - semanal, abr/23 a out/26":"In Mmt - weekly, Apr/23 to Oct/26",
    "Em Mi t - empilhado semanal":"In Mmt - weekly stacked",
    "Em Mi t - por porto, 22/out/26 vs data equivalente de 2025":"In Mmt - by port, Oct 22/26 vs Oct 22/25",
    "Em % - lineup de 22/out/26":"In % - Oct 22/26 line-up",
    "Em mil t - média mensal, jan/24 a out/26":"In kt - monthly average, Jan/24 to Oct/26",
    "Em Mi t - total por semana do ano":"In Mmt - total by week of year",
    "Em % do line-up nomeado":"In % of the nominated line-up",
    "Em pontos - soma dos shares²":"In points - sum of squared shares",
    "Em Mi t - variação do total":"In Mmt - change in total",
    "semanal":"weekly",
    "média 13 sem":"13-week average",
    "SFS":"SFS",
    "Itacoat.":"Itacoat.",
    "Alta":"Increase",
    "Queda":"Decrease",
    "Arco Norte":"Northern Arc",
    "Demais":"Others",
    "volume":"volume",
    "+ escuro = + volume":"darker = higher volume",
    "+ escuro = + volume · máx 6,2 mi t/mês":"darker = higher volume · max 6.2 Mmt/month",
    "HHI":"HHI",
    "média da série":"series average",
    "média 2,1k":"average 2.1k",
    "entrada líquida":"net additions",
    "média 4 sem":"4-week average",
    "Evolução do lineup total":"Total line-up trend",
    "Lineup empilhado por porto":"Line-up stacked by port",
    "Lineup atual vs mesmo período do ano anterior":"Current line-up vs same period last year",
    "Share do lineup por porto hoje":"Today's line-up share by port",
    "Heatmap mensal de nomeações por porto":"Monthly heatmap of port nominations",
    "Sazonalidade semanal do lineup por ano":"Weekly line-up seasonality by year",
    "Participação dos grupos de porto no line-up":"Port-group share of the line-up",
    "Concentração do line-up, índice HHI":"Line-up concentration, HHI index",
    "Variação semanal do line-up total":"Weekly change in total line-up",
    "Fonte: agências marítimas · último dado 22/10/26: 4,6 mi t":"Source: shipping agencies · latest data Oct 22/26: 4.6 Mmt",
    "Fonte: agências marítimas":"Source: shipping agencies",
    "Fonte: agências marítimas · Δ em mi t à direita":"Source: shipping agencies · Δ in Mmt on the right",
    "Fonte: agências marítimas · 22/10/26 · cores editáveis nos seletores acima":"Source: shipping agencies · Oct 22/26 · colors editable above",
    "Fonte: agências marítimas · média das leituras diárias no mês":"Source: shipping agencies · monthly average of daily readings",
    "Fonte: agências marítimas · pico sazonal mar–mai; 2026 rodou no teto":"Source: shipping agencies · seasonal peak Mar–May; 2026 ran at the ceiling",
    "Fonte: agências marítimas · participação por grupos de porto":"Source: shipping agencies · port-group shares",
    "Fonte: agências marítimas · HHI do line-up por posição":"Source: shipping agencies · 1.84k today vs 2.07k average — line-up is more dispersed than history",
    "Fonte: agências marítimas · variação semanal do line-up total":"Source: shipping agencies · latest week −0.34 Mmt · ±2–3 Mmt peaks mark nomination waves",
    "Exportações MDIC — UF · Porto · País":"MDIC Exports — State · Port · Country",
    "Soja":"Soybeans",
    "Milho":"Corn",
    "Farelo":"Soybean Meal",
    "Óleo":"Soybean Oil",
    "Algodão":"Cotton",
    "Bovino":"Beef",
    "Trigo":"Wheat",
    "Açúcar":"Sugar",
    "Café":"Coffee",
    "Frango":"Chicken",
    "Laranja":"Orange juice",
    "Suíno":"Pork",
    "Visão Geral":"Overview",
    "Portos":"Ports",
    "Destinos":"Destinations",
    "UF & Fluxos":"State & Flows",
    "Exportação anual":"Annual exports",
    "Sazonalidade mensal":"Monthly seasonality",
    "Acumulado no ano":"YTD exports",
    "Variação anual":"Annual change",
    "Mapa de calor mensal":"Monthly heatmap",
    "Portos — 2025×2026":"Ports — 2025×2026",
    "Ranking portos — 2026":"Port ranking — 2026",
    "Matriz porto × ano":"Port × year matrix",
    "Slope portos 2025 → 2026":"Port slope 2025 → 2026",
    "Sazonalidade — Santos":"Seasonality — Santos",
    "Share Arco Norte":"Northern Arc share",
    "Evolução top 5 portos":"Top 5 port trend",
    "Portos — variação":"Port change",
    "Destinos — 2025×2026":"Destinations — 2025×2026",
    "Treemap destinos — 2026":"Destination treemap — 2026",
    "Share China":"China share",
    "Evolução top 5 destinos":"Top 5 destination trend",
    "Destinos — variação":"Destination change",
    "Concentração de destinos":"Destination concentration",
    "UF — 2025×2026":"State — 2025×2026",
    "Volume exportado por UF":"Export volume by state",
    "Evolução top 5 UFs":"Top 5 state trend",
    "Fluxo UF → Porto":"State → Port flow",
    "Fluxo Porto → País":"Port → Country flow",
    "Em Mi t · 2012–2026 (2026 até out)":"In Mmt · 2012–2026 (2026 through Oct)",
    "Em Mi t · 2022–2026":"In Mmt · 2022–2026",
    "Em Mi t · soma jan→dez":"In Mmt · Jan→Dec sum",
    "% vs ano anterior · 2026* = YTD jan–out":"% vs previous year · 2026* = YTD Jan–Oct",
    "Intensidade Mi t · 2019–2026":"Mmt intensity · 2019–2026",
    "Em Mi t · YTD jan–out":"In Mmt · YTD Jan–Oct",
    "Em Mi t · YTD jan–out · barras horizontais":"In Mmt · YTD Jan–Oct · horizontal bars",
    "YTD jan–out · Em Mi t":"YTD Jan–Oct · In Mmt",
    "Em Mi t · top 6 · 2021–2026":"In Mmt · top 6 · 2021–2026",
    "Em Mi t · YTD jan–out, top 6":"In Mmt · YTD Jan–Oct, top 6",
    "Porto líder · Em Mi t":"Leading port · In Mmt",
    "% do volume exportado · anual":"% of exported volume · annual",
    "Em Mi t · anual":"In Mmt · annual",
    "% do volume · top 7 + Outros · YTD jan–out":"% of volume · top 7 + Others · YTD Jan–Oct",
    "% do volume total · anual":"% of total volume · annual",
    "% líder · top 2–5 · resto":"% leader · top 2–5 · remainder",
    "Acumulado jan–nov/2026 · participação no total":"Cumulative Jan–Nov/2026 · share of total",
    "Sankey · top corredores · YTD jan–out":"Sankey · top corridors · YTD Jan–Oct",
    "Sankey · top rotas · YTD jan–out":"Sankey · top routes · YTD Jan–Oct",
    "Líder":"Leader",
    "Top 2–5":"Top 2–5",
    "Resto":"Remainder",
    "alta":"increase",
    "queda":"decrease",
    "ano":"year",
    "porto":"port",
    "anual":"annual",
    "sazonal":"seasonal",
    "acumulado":"cumulative",
    "varanual":"annual change",
    "matriz":"matrix",
    "Fluxo":"Flow",
    "Outros":"Others",
    "OUTROS":"OTHERS",
    "Países Baixo…":"Netherlands",
    "Emirados Ára…":"UAE",
    "Coreia do Sul":"South Korea",
    "Base de Dados — Exportações da Soja":"Database — Soybean Exports",
    "Base de Dados — Line-up por Portos":"Database — Port Line-up",
    "+ Adicionar linha":"+ Add row",
    "+ Adicionar coluna":"+ Add column",
    "⬇ Exportar Excel":"⬇ Export Excel",
    "Data":"Date",
    "Embarcado Total Mês":"Total Shipped This Month",
    "Embarcado Total":"Total Shipped",
    "Nomeações Totais":"Total Nominations",
    "Embarcado China Mês":"China Shipped This Month",
    "Embarcado China":"China Shipped",
    "Nomeações China":"China Nominations",
    "dif nom china":"change in China nominations",
    "Acumulado Mensal":"Monthly Cumulative",
    "Comprometido":"Committed",
    "Remover linha":"Remove row",
    "Clique em qualquer célula para editar · ✕ remove a linha · a exportação leva exatamente o que está na tela · edições vivem nesta sessão (arquivo offline, sem banco).":"Click any cell to edit · ✕ removes the row · exports match what is shown · edits remain in this session (offline file, no database).",
    "Salvar edições":"Save edits",
    "Grava um retrato de tudo que foi alterado nesta sessão — textos, cores, posições dos gráficos e as duas bases de dados (linhas e colunas). O retrato fica no navegador e é recarregado automaticamente na próxima vez que este arquivo abrir aqui.":"Saves a snapshot of everything changed in this session — text, colors, chart positions and both databases (rows and columns). The snapshot stays in the browser and reloads automatically the next time this file is opened here.",
    "💾 SALVAR":"💾 SAVE",
    "Exportar HTML atualizado":"Export updated HTML",
    "Baixa uma nova cópia deste arquivo com todas as edições salvas embutidas. A cópia abre em qualquer máquina já com o estado aplicado — é o novo canônico. Substitua o arquivo antigo por ela.":"Downloads a new copy of this file with all saved edits embedded. The copy opens on any device with the state already applied — it becomes the new master file. Replace the old file with it.",
    "⬇ EXPORTAR":"⬇ EXPORT",
    "Nenhum salvamento nesta máquina ainda.":"No saves on this device yet.",
    "Tipografia — todos os cards":"Typography — all cards",
    "Título":"Title",
    "Subtítulo":"Subtitle",
    "Legendas":"Legends",
    "Eixo Y":"Y axis",
    "Eixo X":"X axis",
    "Valores":"Values",
    "Rodapé":"Footer",
    "Mostrar rodapé":"Show footer",
    "Baixar PNG":"Download PNG",
    "Restaurar card":"Reset card",
    "Ano":"Year",
    "Nome da nova coluna:":"New column name:",
    "Edições salvas ✓":"Edits saved ✓",
    "Aviso: não coube no navegador; use EXPORTAR.":"Warning: it did not fit in browser storage; use EXPORT.",
    "HTML exportado — substitua o arquivo antigo pela cópia baixada.":"HTML exported — replace the old file with the downloaded copy.",
    "Sem acesso ao gerador .xlsx (offline). Exportei em CSV compatível com Excel.":"The .xlsx generator is unavailable offline. An Excel-compatible CSV was exported.",
    "Sem acesso ao CDN — modo dinâmico leve (offline).":"CDN unavailable — using lightweight dynamic mode (offline).",
    "Este card não tem modo dinâmico.":"This card has no dynamic mode.",
    "Modo dinâmico: zoom, tooltip, linha↔barra, dados, tela cheia, CSV":"Dynamic mode: zoom, tooltip, line↔bar, data, full screen, CSV",
    "série oculta — filtrada no modo dinâmico":"hidden series — filtered in dynamic mode",
    "⚡ mouse = valores · roda = zoom · arrastar = mover · 2 cliques = reset":"⚡ hover = values · wheel = zoom · drag = pan · double-click = reset",
    "zoom por seleção":"selection zoom",
    "desfazer zoom":"undo zoom",
    "linha":"line",
    "barra":"bar",
    "restaurar":"restore",
    "dados":"data",
    "data":"date",
    "Dados da série":"Series data",
    "fechar":"close",
    "atualizar":"refresh",
    "salvar PNG":"save PNG",
    "baixar CSV":"download CSV",
    "tela cheia":"full screen",
    "máx":"max",
    "mín":"min",
    "média":"average",
    "entrada líquida":"net additions",
    "item":"item",
    "valor":"value",
    "grupo":"group",
    "origem":"origin",
    "destino":"destination",
    "passo":"step",
    "índice":"index"
  };
  const COUNTRIES={
    "Alemanha":"Germany","Argélia":"Algeria","Arábia Saudita":"Saudi Arabia","Austrália":"Australia",
    "Colômbia":"Colombia","Coreia do Sul":"South Korea","Dinamarca":"Denmark","Egito":"Egypt",
    "Emirados Árabes Unidos":"United Arab Emirates","Equador":"Ecuador","Eslovênia":"Slovenia",
    "Espanha":"Spain","Estados Unidos":"United States","Filipinas":"Philippines","França":"France",
    "Indonésia":"Indonesia","Iraque":"Iraq","Irã":"Iran","Itália":"Italy","Japão":"Japan",
    "Jordânia":"Jordan","Líbano":"Lebanon","Malásia":"Malaysia","Marrocos":"Morocco",
    "Maurício":"Mauritius","Moçambique":"Mozambique","México":"Mexico","Nova Zelândia":"New Zealand",
    "Paquistão":"Pakistan","Países Baixos (Holanda)":"Netherlands","Polônia":"Poland",
    "Reino Unido":"United Kingdom","República Dominicana":"Dominican Republic","Romênia":"Romania",
    "Rússia":"Russia","Singapura":"Singapore","Tailândia":"Thailand","Taiwan (Formosa)":"Taiwan",
    "Tunísia":"Tunisia","Turquia":"Turkey","Uruguai":"Uruguay","Vietnã":"Vietnam","Índia":"India"
  };
  const PHRASES=[
    ["Arábia Saudi…","Saudi Arabia"],["Ranking portos","Port ranking"],["Slope portos","Port slope"],
    ["Porto líder","Leading port"],["Nomeações","Nominations"],
    ["Sazonalidade","Seasonality"],["Intensidade","Intensity"],["Portos","Ports"],["Destinos","Destinations"],["% do volume","% of volume"],
    ["participação no total","share of total"],["participação China","China share"],
    ["participação da China","China share"],["participação dos","share of"],
    ["média das leituras diárias no mês","monthly average of daily readings"],
    ["mesmo período do ano anterior","same period last year"],["ano anterior","previous year"],
    ["ano cheio","full year"],["mês corrente","current month"],["dia útil","business day"],
    ["dias úteis","business days"],["d.u.","business days"],["por semana do ano","by week of year"],
    ["barras horizontais","horizontal bars"],["top corredores","top corridors"],["top rotas","top routes"],
    ["volume exportado","exported volume"],["volume total","total volume"],["outros destinos","other destinations"],
    ["agências marítimas","shipping agencies"],["nomeações","nominations"],["nomeação","nomination"],
    ["embarques","shipments"],["embarque","shipment"],["embarcado","shipped"],["empilhado","stacked"],
    ["acumulado do ano","YTD"],["acumulado até","cumulative through"],["acumulado","cumulative"],
    ["variação anual","annual change"],["variação","change"],["evolução","trend"],
    ["sazonalidade","seasonality"],["concentração","concentration"],["composição","mix"],
    ["destinos","destinations"],["destino","destination"],["portos","ports"],
    ["fluxos","flows"],["fluxo","flow"],["cobertura","coverage"],
    ["recorde mensal da série","monthly record"],["recorde na data","record for the date"],
    ["recorde","record"],["ritmo diário","daily pace"],["ritmo mensal","monthly pace"],["ritmo","pace"],
    ["média diária","daily average"],["média mensal","monthly average"],["média","average"],
    ["mensal","monthly"],["semanal","weekly"],["anual","annual"],["parcial","partial"],
    ["até","through"],["hoje","today"],["há 1 ano","one year ago"],["mesma data","same date"],
    ["Fonte:","Source:"],["Em Mi t","In Mmt"],["Em mi t","In Mmt"],["Em mil t","In kt"],
    ["Mi t/mês","Mmt/month"],["mi t/mês","Mmt/month"],["Mi t","Mmt"],["mi t","Mmt"],
    ["mil t/dia","kt/day"],["mil t/d","kt/day"],["mil t","kt"],["dias","days"],
    ["soma","sum"],["participação","share"],["líder","leader"],["Líder","Leader"],["dia","day"],
    ["resto","remainder"],["Resto","Remainder"],["Demais","Others"],["Outros","Others"],
    ["Soja","Soybeans"],["Milho","Corn"],["Farelo","Soybean Meal"],["Óleo","Soybean Oil"],
    ["Algodão","Cotton"],["Bovino","Beef"],["Trigo","Wheat"],["Açúcar","Sugar"],["Café","Coffee"],["Frango","Chicken"],["Laranja","Orange juice"],["Suíno","Pork"],["ano completo","full year"],["ano","year"],
    ["regra","rule"],["régua","threshold"],["máximo","maximum"],["mínimo","minimum"],
    ["máx","max"],["mín","min"],["queda","decline"],["alta","increase"],["total","total"],
    ["País","Country"],["UF","State"]
  ];
  Object.entries(COUNTRIES).forEach(p=>PHRASES.push(p));
  const MONTHS=[
    ["janeiro","January"],["fevereiro","February"],["março","March"],["abril","April"],["maio","May"],["junho","June"],
    ["julho","July"],["agosto","August"],["setembro","September"],["outubro","October"],["novembro","November"],["dezembro","December"],
    ["Jan","Jan"],["Fev","Feb"],["Mar","Mar"],["Abr","Apr"],["Mai","May"],["Jun","Jun"],
    ["Jul","Jul"],["Ago","Aug"],["Set","Sep"],["Out","Oct"],["Nov","Nov"],["Dez","Dec"],
    ["jan","Jan"],["fev","Feb"],["mar","Mar"],["abr","Apr"],["mai","May"],["jun","Jun"],
    ["jul","Jul"],["ago","Aug"],["set","Sep"],["out","Oct"],["nov","Nov"],["dez","Dec"]
  ];
  const PAIRS=[...PHRASES,...MONTHS].sort((a,b)=>b[0].length-a[0].length);
  const REVERSE_EXACT={};
  Object.entries(EXACT).forEach(([pt,en])=>{if(REVERSE_EXACT[en]===undefined)REVERSE_EXACT[en]=pt;});
  const REVERSE_PAIRS=PAIRS.map(([pt,en])=>[en,pt]).sort((a,b)=>b[0].length-a[0].length);
  const escapeRE=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const replaceToken=(s,a,b)=>{
    if(!a||a===b)return s;
    const edge=/^[A-Za-zÀ-ÿ0-9]/.test(a)&&/[A-Za-zÀ-ÿ0-9]$/.test(a);
    if(!edge)return s.replace(new RegExp(escapeRE(a),'g'),b);
    return s.replace(new RegExp('(^|[^A-Za-zÀ-ÿ0-9])'+escapeRE(a)+'(?=$|[^A-Za-zÀ-ÿ0-9])','gu'),(all,prefix)=>prefix+b);
  };
  function translateCore(input,to){
    if(input==null)return input;
    const raw=String(input),m=raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if(!m||!m[2])return raw;
    let s=m[2];
    if(to===EN){
      if(EXACT[s]!==undefined)s=EXACT[s];
      else{
        s=s.replace(/^Último salvamento:\s*/,'Last saved: ')
          .replace(/^(\d+)\s+linhas\s+·\s+(\d+)\s+colunas$/,'$1 rows · $2 columns')
          .replace(/^Falha ao exportar:\s*/,'Export failed: ')
          .replace(/^Falha ao ampliar:\s*/,'Unable to enlarge: ')
          .replace(/^Dinâmico indisponível:\s*/,'Dynamic mode unavailable: ')
          .replace(/^Aviso:\s*/,'Warning: ');
        for(const [a,b] of PAIRS)s=replaceToken(s,a,b);
        s=s.replace(/\bvs\b/g,'vs').replace(/\ba\/a\b/g,'YoY').replace(/^Share (.+)$/,'$1 share').replace(/^share (.+)$/,'$1 share');
      }
    }else{
      if(REVERSE_EXACT[s]!==undefined)s=REVERSE_EXACT[s];
      else{
        s=s.replace(/^Last saved:\s*/,'Último salvamento: ')
          .replace(/^(\d+)\s+rows\s+·\s+(\d+)\s+columns$/,'$1 linhas · $2 colunas')
          .replace(/^Export failed:\s*/,'Falha ao exportar: ')
          .replace(/^Unable to enlarge:\s*/,'Falha ao ampliar: ')
          .replace(/^Dynamic mode unavailable:\s*/,'Dinâmico indisponível: ')
          .replace(/^Warning:\s*/,'Aviso: ');
        for(const [a,b] of REVERSE_PAIRS)s=replaceToken(s,a,b);
        s=s.replace(/\bYoY\b/g,'a/a');
      }
    }
    return m[1]+s+m[3];
  }

  const textSource=new WeakMap(),attrSource=new WeakMap();
  const ATTRS=['title','placeholder','aria-label','alt'];
  let current=PT,paused=false,exportPass=false,reverseUnknown=false;
  const skipNode=n=>{
    const p=n.nodeType===1?n:n.parentElement;
    return !p||!!p.closest('script,style,template,noscript,[contenteditable="true"],[data-desk-owned]');
  };
  function setText(n,to){
    if(!n||n.nodeType!==3||skipNode(n))return;
    let src=textSource.get(n);
    if(src===undefined){
      src=(to===PT&&reverseUnknown)?translateCore(n.nodeValue,PT):n.nodeValue;
      textSource.set(n,src);
    }
    const value=to===EN?translateCore(src,EN):src;
    if(n.nodeValue!==value)n.nodeValue=value;
  }
  function setAttrs(el,to){
    if(!el||el.nodeType!==1||skipNode(el))return;
    let src=attrSource.get(el);if(!src){src={};attrSource.set(el,src);}
    ATTRS.forEach(a=>{
      if(!el.hasAttribute(a))return;
      if(src[a]===undefined)src[a]=(to===PT&&reverseUnknown)?translateCore(el.getAttribute(a),PT):el.getAttribute(a);
      const value=to===EN?translateCore(src[a],EN):src[a];
      if(el.getAttribute(a)!==value)el.setAttribute(a,value);
    });
  }
  function translateTree(root,to,options){
    if(!root)return;
    const oldReverse=reverseUnknown;
    reverseUnknown=!!(options&&options.reverseUnknown);
    paused=true;
    try{
      if(root.nodeType===3)setText(root,to);
      else if(root.nodeType===1)setAttrs(root,to);
      const base=root.nodeType===9?root.documentElement:root;
      if(base){
        const w=document.createTreeWalker(base,NodeFilter.SHOW_TEXT);
        let n;while((n=w.nextNode()))setText(n,to);
        if(base.nodeType===1)setAttrs(base,to);
        base.querySelectorAll&&base.querySelectorAll('[title],[placeholder],[aria-label],[alt]').forEach(el=>setAttrs(el,to));
      }
    }finally{paused=false;reverseUnknown=oldReverse;}
  }
  function updateControls(){
    document.querySelectorAll('#lang-switch [data-lang]').forEach(b=>{
      const on=b.dataset.lang===current;
      b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));
    });
  }
  function translateHidden(from,to){
    document.querySelectorAll('.p-card').forEach(card=>{
      if(!card._hidden||!card._hidden.size)return;
      card._hidden=new Set([...card._hidden].map(x=>translateCore(x,to)));
    });
  }
  function refreshCharts(){
    try{
      if(typeof ECHM!=='undefined')ECHM.forEach((inst,card)=>{
        if(!inst||!inst.chart||!card||!card.dataset.card)return;
        const sp=specFor(card.dataset.card,card);
        if(sp)inst.chart.setOption(buildOption(sp,card,card.dataset.card,false),true);
      });
    }catch(e){}
  }
  function applyLanguage(lang,persist){
    const next=lang===EN?EN:PT,prev=current;
    if(prev!==next)translateHidden(prev,next);
    current=next;
    translateTree(document,current);
    document.documentElement.lang=current;
    document.documentElement.dataset.lang=current;
    updateControls();
    if(persist!==false){try{localStorage.setItem('brz_exp_language',current);}catch(e){}}
    try{if(typeof optStatus==='function')optStatus();}catch(e){}
    refreshCharts();
  }

  function deepTranslate(value,seen){
    if(current!==EN||value==null)return value;
    if(typeof value==='string')return translateCore(value,EN);
    if(typeof value==='function')return function(){
      const out=value.apply(this,arguments);
      return typeof out==='string'?translateCore(out,EN):out;
    };
    if(typeof value!=='object')return value;
    seen=seen||new WeakMap();if(seen.has(value))return seen.get(value);
    const out=Array.isArray(value)?[]:Object.create(Object.getPrototypeOf(value)||Object.prototype);
    seen.set(value,out);
    Object.keys(value).forEach(k=>out[k]=deepTranslate(value[k],seen));
    if(out.legend&&out.legend.selected){
      out.legend.selected=Object.fromEntries(Object.entries(out.legend.selected).map(([k,v])=>[translateCore(k,EN),v]));
    }
    return out;
  }

  const api=window.BRZI18N={
    current:()=>current,
    t:s=>current===EN?translateCore(s,EN):s,
    toEnglish:s=>translateCore(s,EN),
    toPortuguese:s=>translateCore(s,PT),
    set:lang=>applyLanguage(lang,true),
    translateTree,
    translateOption:deepTranslate
  };

  if(typeof buildOption==='function'){
    const rawBuildOption=buildOption;
    buildOption=function(){return deepTranslate(rawBuildOption.apply(this,arguments));};
  }
  if(typeof genCSV==='function'){
    const rawGenCSV=genCSV;
    genCSV=function(sp,id){return rawGenCSV(current===EN?deepTranslate(sp):sp,id);};
  }
  if(typeof optStatus==='function'){
    const rawOptStatus=optStatus;
    optStatus=function(){
      if(current!==EN){rawOptStatus();return;}
      const el=document.getElementById('opt-status');if(!el)return;
      el.textContent=window.__SAVED__?'Last saved: '+new Date(window.__SAVED__.ts).toLocaleString('en-US'):'No saves on this device yet.';
    };
  }
  if(typeof collectState==='function'){
    const rawCollectState=collectState;
    collectState=function(){
      const wanted=current;
      if(wanted===EN){
        try{if(typeof dynAllOff==='function')dynAllOff();}catch(e){}
        translateTree(document,PT,{reverseUnknown:true});
      }
      const state=rawCollectState();
      state.ui=state.ui||{};state.ui.lang=wanted;
      if(wanted===EN&&!exportPass)translateTree(document,EN);
      return state;
    };
  }
  const exportButton=document.getElementById('opt-export');
  if(exportButton&&typeof exportButton.onclick==='function'){
    const rawExport=exportButton.onclick;
    exportButton.onclick=function(){
      const wanted=current;
      exportPass=true;
      if(wanted===EN){
        try{if(typeof dynAllOff==='function')dynAllOff();}catch(e){}
        translateTree(document,PT,{reverseUnknown:true});document.documentElement.lang=PT;
      }
      try{return rawExport.apply(this,arguments);}
      finally{
        exportPass=false;
        if(wanted===EN){translateTree(document,EN);document.documentElement.lang=EN;document.documentElement.dataset.lang=EN;}
        updateControls();
      }
    };
  }
  const nativeAlert=window.alert.bind(window),nativePrompt=window.prompt.bind(window);
  window.alert=(msg)=>nativeAlert(current===EN?translateCore(msg,EN):msg);
  window.prompt=(msg,def)=>nativePrompt(current===EN?translateCore(msg,EN):msg,def);

  const observer=new MutationObserver(records=>{
    if(paused)return;
    records.forEach(r=>{
      if(r.type==='childList')r.addedNodes.forEach(n=>translateTree(n,current));
      else if(r.type==='characterData'){
        const n=r.target;if(skipNode(n))return;
        const src=textSource.get(n);
        if(current===EN){
          const expected=src===undefined?null:translateCore(src,EN);
          if(expected!==n.nodeValue)textSource.set(n,translateCore(n.nodeValue,PT));
          setText(n,EN);
        }else{textSource.set(n,n.nodeValue);}
      }else if(r.type==='attributes'){
        const el=r.target,a=r.attributeName;if(skipNode(el)||!ATTRS.includes(a))return;
        let src=attrSource.get(el);if(!src){src={};attrSource.set(el,src);}
        if(current===EN){
          const expected=src[a]===undefined?null:translateCore(src[a],EN);
          if(expected!==el.getAttribute(a))src[a]=translateCore(el.getAttribute(a),PT);
          setAttrs(el,EN);
        }else src[a]=el.getAttribute(a);
      }
    });
  });
  observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  document.getElementById('lang-switch')?.addEventListener('click',e=>{
    const b=e.target.closest('[data-lang]');if(b)applyLanguage(b.dataset.lang,true);
  });
  let initial=(window.__SAVED__&&window.__SAVED__.ui&&window.__SAVED__.ui.lang)||null;
  if(!initial){try{initial=localStorage.getItem('brz_exp_language');}catch(e){}}
  applyLanguage(initial===EN?EN:PT,false);
})();
