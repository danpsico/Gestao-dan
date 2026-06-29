import { useState, useEffect, useMemo, useCallback } from "react";
const FERIADOS = new Set(["2026-01-01","2026-01-25","2026-04-03","2026-04-21","2026-05-01","2026-06-04","2026-07-09","2026-07-27","2026-09-07","2026-10-12","2026-11-02","2026-11-15","2026-11-20","2026-12-25"]);
function isDiaAtendimento(date) {
  const dow = date.getDay();
  if (dow===0||dow===6) return false;
  const key = date.toISOString().slice(0,10);
  if (FERIADOS.has(key)) return false;
  const y=date.getFullYear(),m=date.getMonth(),d=date.getDate();
  if (y===2026&&m===7&&d>=8&&d<=28) return false;
  if (y===2026&&m===11&&d>19) return false;
  return true;
}
function getDiasAtendimentoMes(year,month){const days=[];const d=new Date(year,month,1);while(d.getMonth()===month){if(isDiaAtendimento(d))days.push(new Date(d));d.setDate(d.getDate()+1);}return days;}
function sessoesNoMes(diaSemana,year,month){const alvo={seg:1,ter:2,qua:3,qui:4,sex:5}[diaSemana];let count=0;const d=new Date(year,month,1);while(d.getMonth()===month){if(d.getDay()===alvo&&isDiaAtendimento(d))count++;d.setDate(d.getDate()+1);}return count;}
function fmt(n){return "R$ "+Number(n||0).toLocaleString("pt-BR",{minimumFractionDigits:2});}
function mkKey(y,m){return y+"-"+String(m+1).padStart(2,"0");}
function loadStSync(key){try{const v=localStorage.getItem(key);return v?JSON.parse(v):null;}catch{return null;}}
async function loadSt(key){return loadStSync(key);}
async function saveSt(key,val){try{localStorage.setItem(key,JSON.stringify(val));}catch{}}
function maskData(v){const n=v.replace(/\D/g,"").slice(0,6);if(n.length<=2)return n;if(n.length<=4)return n.slice(0,2)+"/"+n.slice(2);return n.slice(0,2)+"/"+n.slice(2,4)+"/"+n.slice(4);}
const MESES_LIQUIDADOS=new Set(["2026-01","2026-02","2026-03","2026-04","2026-05"]);
const MESES_HISTORICOS=new Set(["2026-01","2026-02","2026-03","2026-04","2026-05","2026-06"]);
const MESES_COM_AGENDA=new Set(["2026-06","2026-07","2026-08","2026-09","2026-10","2026-11","2026-12","2027-01","2027-02","2027-03","2027-04","2027-05","2027-06","2027-07","2027-08","2027-09","2027-10","2027-11","2027-12"]);
const MESES_FULL=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const MESES_SHORT=["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
const DIAS_LABEL={seg:"Seg",ter:"Ter",qua:"Qua",qui:"Qui",sex:"Sex"};
const DIAS_COR={seg:"#6366f1",ter:"#ec4899",qua:"#06b6d4",qui:"#f59e0b",sex:"#84cc16"};
const CAT_CORES={"DAN PSICÓLOGO LTDA":"#6366f1","Nosso Lar":"#f59e0b","Saúde":"#06b6d4","Viagens":"#ef4444","Presente":"#8b5cf6","Saídas":"#ec4899","Serviços Bancários":"#64748b","Família":"#f97316","Supermercado":"#84cc16","Carro":"#dc2626","Cabeleireira":"#a855f7","Almoço de Trabalho":"#fb923c","Gatos":"#fbbf24","Video Game":"#06b6d4","Gorjeta":"#84cc16","Utensílios domésticos":"#94a3b8","Estudos":"#22d3ee","Outros":"#9ca3af","Cartão Itaú":"#3b82f6","Cartão Santander":"#ef4444"};
const PARCELAS_ITAU=[{desc:"GLOBO*Premiere",valorMensal:29.40,parcelaJul:9,totalParcelas:12},{desc:"Amazon Marketplace",valorMensal:615.24,parcelaJul:9,totalParcelas:12},{desc:"Uniodonto",valorMensal:691.24,parcelaJul:9,totalParcelas:12},{desc:"iPhone Pra Sempre (1)",valorMensal:440.50,parcelaJul:8,totalParcelas:21},{desc:"iPhone Pra Sempre (2)",valorMensal:407.30,parcelaJul:8,totalParcelas:21},{desc:"Toque de Classe",valorMensal:349.18,parcelaJul:7,totalParcelas:12},{desc:"Disney Plus",valorMensal:46.88,parcelaJul:6,totalParcelas:12},{desc:"Orinter Tour & TR",valorMensal:5298.85,parcelaJul:5,totalParcelas:10},{desc:"Amazon BR",valorMensal:248.40,parcelaJul:5,totalParcelas:10},{desc:"DM*helphbomaxcom",valorMensal:44.90,parcelaJul:5,totalParcelas:12},{desc:"Luz da Lua CV",valorMensal:899.90,parcelaJul:1,totalParcelas:2}];
function parcelasDoMes(idx){return PARCELAS_ITAU.reduce((s,p)=>{const parc=p.parcelaJul+idx;return parc<=p.totalParcelas?s+p.valorMensal:s;},0);}
const PREVISAO_FATURA_MES={"2026-07":15754.42,"2026-08":9042.39,"2026-09":8142.49,"2026-10":8142.49,"2026-11":6836.01,"2026-12":6836.01,"2027-01":939.58,"2027-02":892.70,"2027-03":847.80,"2027-04":847.80,"2027-05":847.80,"2027-06":847.80,"2027-07":847.80,"2027-08":847.80};
const FATURAS_ITAU_HIST={"2026-01":{total:18522.34,venc:"09/01/2026",label:"Janeiro/26",pago:true},"2026-02":{total:14987.24,venc:"09/02/2026",label:"Fevereiro/26",pago:true},"2026-03":{total:18049.27,venc:"09/03/2026",label:"Março/26",pago:true},"2026-04":{total:19038.74,venc:"09/04/2026",label:"Abril/26",pago:true},"2026-05":{total:24064.52,venc:"09/05/2026",label:"Maio/26",pago:true},"2026-06":{total:21985.91,venc:"09/06/2026",label:"Junho/26",pago:true}};
const JAN_PAC=[{nome:"Vivian Sant Anna",valor:320},{nome:"Mariana Cristina",valor:320},{nome:"Gabriele Siqueira",valor:600},{nome:"Brenda Santos",valor:300},{nome:"Larissa Figueiredo",valor:900},{nome:"Carolina Leno",valor:300},{nome:"Thais Pereira",valor:1200},{nome:"Daniela Cavalcanti",valor:1200},{nome:"Danielle Diana",valor:1200},{nome:"Jessica Damico",valor:1200},{nome:"Gabriela Tiecher",valor:1200},{nome:"Flávia Maria",valor:1200},{nome:"Talita Dias",valor:1200},{nome:"Mariana Frabis",valor:1200},{nome:"Marcella Laura",valor:600},{nome:"Bianca Souza",valor:1200},{nome:"Natália Gimenes",valor:1200},{nome:"Yasmin Afif",valor:1200},{nome:"Bruna Scarense",valor:1200},{nome:"Joyce Alves",valor:1200},{nome:"Nicolle Lopes",valor:900},{nome:"Bianca Berdugo",valor:1200},{nome:"Gabriele Marçal",valor:1180},{nome:"Gabriela Sanoli",valor:1200},{nome:"Maria Lívia",valor:1200},{nome:"Nicholle Prado",valor:1200},{nome:"Geovana Capelli",valor:1200},{nome:"Graciele Carvalho",valor:1200},{nome:"Havana Constantino",valor:1200},{nome:"Adriana Silva",valor:1200},{nome:"Flávia Camillo",valor:1200},{nome:"Nathália Otero",valor:1175},{nome:"Karen Fernanda",valor:1200},{nome:"Gabriela Amábile",valor:1175},{nome:"Karla Leão",valor:1200},{nome:"Amanda Segui",valor:1200},{nome:"Bruna Pereira",valor:1200},{nome:"Larissa Dias",valor:1200},{nome:"Raphaela Damico",valor:1200},{nome:"Bruna Rennó",valor:1200},{nome:"Ana Carolina",valor:1200},{nome:"Ana Paula Silva",valor:1200},{nome:"Sabrina Moraes",valor:1200},{nome:"Carolline Giralt",valor:1200},{nome:"Simone Arruda",valor:1200},{nome:"Rafaela Rodrigues",valor:1200},{nome:"Marcela Macedo",valor:1200},{nome:"Amanda Mendes",valor:1200},{nome:"Fernanda do Val",valor:1200},{nome:"Daniela Suzuki",valor:1500},{nome:"Larissa Figueiredo 2",valor:300}];
const JAN_REC=55170;
const JAN_DE=[{nome:"Fatura Santander",valor:1922.22,categoria:"Serviços Bancários"},{nome:"Licenciamento 2026",valor:174.08,categoria:"Carro"},{nome:"IPVA 2026",valor:5302.33,categoria:"Carro"},{nome:"Última parcela iPhone 17",valor:342.82,categoria:"Presente"},{nome:"Financiamento - Portal (3/99)",valor:2369.12,categoria:"Nosso Lar"},{nome:"CRP 2026",valor:507.21,categoria:"DAN PSICÓLOGO LTDA"},{nome:"Clayton - Ar condicionado",valor:120,categoria:"DAN PSICÓLOGO LTDA"},{nome:"Maranduba - Diária",valor:1400,categoria:"Viagens"},{nome:"Receitas - Fitness",valor:49.70,categoria:"Outros"},{nome:"Pai",valor:100,categoria:"Família"},{nome:"Gorjeta",valor:25,categoria:"Outros"},{nome:"Cabeleireira",valor:70,categoria:"Cabeleireira"},{nome:"Santo Sabor (06/01)",valor:284.90,categoria:"Almoço de Trabalho"},{nome:"Santo Sabor (28/01)",valor:622.30,categoria:"Almoço de Trabalho"}];
const JAN_FX={"Kompass - Contador":400,"EDP (empresa)":113.10,"Impostos - INSS/IRRF":2734.81,"Impostos - Simples Nacional":3723.55,"Aluguel - Consultório":1070.15,"Faxina":1500,"Comgás":100.86,"Condomínio - Portal do Parque":708.34,"Seguro do apartamento":73.68,"EDP (casa)":214.50,"Convênio - SulAmérica":2313.24,"Hike: Dan + Ana":990,"Tarifa - Santander":86.10,"Título de capitalização":118.49};
const FEV_PAC=[{nome:"Talita Dias",valor:1200},{nome:"Amanda Bento Alves",valor:640},{nome:"Gabriele Siqueira",valor:600},{nome:"Brenda Santos",valor:600},{nome:"Ana Paula Domene",valor:640},{nome:"Danielle Diana",valor:600},{nome:"Nicolle Lopes",valor:900},{nome:"Raphaela Damico",valor:1200},{nome:"Thais Pereira",valor:900},{nome:"Larissa Alves",valor:960},{nome:"Jessica Damico",valor:600},{nome:"Gabriela Tiecher",valor:1200},{nome:"Flávia Maria",valor:1200},{nome:"Bianca Souza",valor:900},{nome:"Natália Gimenes",valor:900},{nome:"Yasmin Afif",valor:900},{nome:"Bruna Scarense",valor:1500},{nome:"Joyce Alves",valor:600},{nome:"Nicolle Lopes 2",valor:900},{nome:"Maria Lívia",valor:1200},{nome:"Nicholle Prado",valor:900},{nome:"Geovana Capelli",valor:1200},{nome:"Graciele Carvalho",valor:1200},{nome:"Mariana Frabis",valor:1200},{nome:"Marcella Laura",valor:600},{nome:"Larissa Figueiredo",valor:900},{nome:"Rafaela Rodrigues",valor:1200},{nome:"Marcela Macedo",valor:900},{nome:"Amanda Mendes",valor:1200},{nome:"Fernanda do Val",valor:1200},{nome:"Daniela Suzuki",valor:1200},{nome:"Bianca Berdugo",valor:1200},{nome:"Gabriele Marçal",valor:1200},{nome:"Gabriela Sanoli",valor:900},{nome:"Larissa Dias",valor:1200},{nome:"Bruna Rennó",valor:1200},{nome:"Ana Carolina",valor:1200},{nome:"Ana Paula Silva",valor:900},{nome:"Sabrina Moraes",valor:1200},{nome:"Carolline Giralt",valor:1200},{nome:"Simone Arruda",valor:1200},{nome:"Rafaela Rodrigues 2",valor:1200},{nome:"Adriana Silva",valor:1200},{nome:"Flávia Camillo",valor:1200},{nome:"Nathália Otero",valor:1200},{nome:"Karen Fernanda",valor:1200},{nome:"Gabriela Amábile",valor:1200},{nome:"Karla Leão",valor:1200},{nome:"Amanda Segui",valor:1200},{nome:"Bruna Pereira",valor:1200}];
const FEV_REC=49940;const FEV_DE=[{nome:"Fatura Santander",valor:1992.88,categoria:"Serviços Bancários"},{nome:"IPTU - Portal do Parque",valor:1512.24,categoria:"Nosso Lar"},{nome:"Financiamento - Portal (4/99)",valor:2367.27,categoria:"Nosso Lar"},{nome:"Lilian - Gatos",valor:150,categoria:"Gatos"},{nome:"Pai",valor:150,categoria:"Família"},{nome:"Grip - Daniel",valor:100,categoria:"Video Game"},{nome:"Gorjeta",valor:10,categoria:"Outros"},{nome:"Cabeleireira",valor:70,categoria:"Cabeleireira"}];
const FEV_FX={"Kompass - Contador":450,"EDP (empresa)":180.72,"Impostos - INSS/IRRF":2734.77,"Impostos - Simples Nacional":4340.53,"Aluguel - Consultório":1299.58,"Faxina":1200,"Comgás":113.05,"Condomínio - Portal do Parque":724.16,"Seguro do apartamento":73.68,"EDP (casa)":149.64,"Convênio - SulAmérica":2313.24,"Hike: Dan + Ana":990,"Tarifa - Santander":82.75,"Título de capitalização":118.49};
const MAR_PAC=[{nome:"Maria Lívia",valor:1200},{nome:"Nicholle Prado",valor:1200},{nome:"Geovana Capelli",valor:1200},{nome:"Graciele Carvalho",valor:1200},{nome:"Marcella Laura",valor:600},{nome:"Ana Clara",valor:300},{nome:"Ana Carolina Kirchmeyer",valor:300},{nome:"Ana Lúcia",valor:300},{nome:"Cynthia Cristine",valor:300},{nome:"Juliana Marinho",valor:320},{nome:"Fernanda do Val",valor:900},{nome:"Paula Cristina",valor:320},{nome:"Mariana Cristina",valor:320},{nome:"Larissa Figueiredo",valor:600},{nome:"Adriana Silva",valor:1200},{nome:"Flávia Camillo",valor:1200},{nome:"Nathália Otero",valor:1200},{nome:"Karen Fernanda",valor:1200},{nome:"Gabriela Amábile",valor:1200},{nome:"Karla Leão",valor:1200},{nome:"Amanda Segui",valor:1200},{nome:"Bruna Pereira",valor:1200},{nome:"Larissa Dias",valor:1200},{nome:"Bruna Rennó",valor:1200},{nome:"Ana Carolina",valor:900},{nome:"Ana Paula Silva",valor:1200},{nome:"Sabrina Moraes",valor:900},{nome:"Carolline Giralt",valor:1200},{nome:"Simone Arruda",valor:900},{nome:"Rafaela Rodrigues",valor:1200},{nome:"Marcela Macedo",valor:900},{nome:"Amanda Mendes",valor:900},{nome:"Daniela Suzuki",valor:1200},{nome:"Bianca Berdugo",valor:1200},{nome:"Gabriele Marçal",valor:900},{nome:"Larissa Alves",valor:1280},{nome:"Camila Roberto",valor:960},{nome:"Gabriele Siqueira",valor:1000},{nome:"Mariana Frabis",valor:1500},{nome:"Brenda Santos",valor:900},{nome:"Bianca Souza",valor:1500},{nome:"Natália Gimenes",valor:1800},{nome:"Yasmin Afif",valor:1500},{nome:"Bruna Scarense",valor:1500},{nome:"Joyce Alves",valor:1500},{nome:"Nicolle Lopes",valor:1500},{nome:"Ana Luiza Maciel",valor:1600},{nome:"Raphaela Damico",valor:1500},{nome:"Amanda Bento Alves",valor:1600},{nome:"Gabriela Sanoli",valor:1500},{nome:"Jessica Damico",valor:1500},{nome:"Gabriela Tiecher",valor:1500},{nome:"Flávia Maria",valor:1500},{nome:"Talita Dias",valor:1500}];
const MAR_REC=59600;const MAR_DE=[{nome:"Fatura Santander",valor:1869.88,categoria:"Serviços Bancários"},{nome:"Financiamento - Portal (5/99)",valor:2365.71,categoria:"Nosso Lar"},{nome:"Geladeira Eletrolux",valor:5293.84,categoria:"Utensílios domésticos"},{nome:"Aline Vidal",valor:3000,categoria:"Família"},{nome:"Pai",valor:500,categoria:"Família"},{nome:"Curso de Flexibilidade",valor:49,categoria:"Estudos"},{nome:"Karen - IPhone de Papel",valor:25,categoria:"Presente"},{nome:"Sodiê - Aniversário da Carol",valor:200,categoria:"Saídas"},{nome:"Gorjeta",valor:10,categoria:"Outros"},{nome:"Cabeleireira",valor:70,categoria:"Cabeleireira"}];
const MAR_FX={"Kompass - Contador":350,"EDP (empresa)":164.13,"Impostos - INSS/IRRF":3185.61,"Impostos - Simples Nacional":3763.50,"Aluguel - Consultório":1299.58,"Faxina":1200,"Comgás":141.92,"Condomínio - Portal do Parque":713.98,"Seguro do apartamento":73.68,"EDP (casa)":169.28,"Convênio - SulAmérica":2313.24,"Hike: Dan + Ana":990,"Tarifa - Santander":82.75,"Título de capitalização":118.49};
const ABR_PAC=[{nome:"Fernanda Do Val",valor:600},{nome:"Carolina Rosa",valor:320},{nome:"Cinthya Alana",valor:640},{nome:"Gabrielle Martins",valor:320},{nome:"Manoela Siqueira",valor:320},{nome:"Vitoria Ribeiro",valor:300},{nome:"Karla Leão",valor:900},{nome:"Amanda Segui",valor:900},{nome:"Bruna Pereira",valor:900},{nome:"Larissa Dias",valor:900},{nome:"Marieli Turco",valor:320},{nome:"Marcella Laura",valor:300},{nome:"Gabriela Tiecher",valor:1200},{nome:"Flávia Maria",valor:1200},{nome:"Talita Dias",valor:1200},{nome:"Flávia Camillo",valor:900},{nome:"Nathália Otero",valor:900},{nome:"Karen Fernanda",valor:900},{nome:"Gabriela Amábile",valor:1200},{nome:"Gabriele Marçal",valor:1500},{nome:"Larissa Alves",valor:1600},{nome:"Maria Lívia",valor:1500},{nome:"Nicholle Prado",valor:1500},{nome:"Geovana Capelli",valor:1500},{nome:"Graciele Carvalho",valor:1500},{nome:"Gabriele Siqueira",valor:1000},{nome:"Adriana Silva",valor:600},{nome:"Nicolle Lopes",valor:1200},{nome:"Nayana Coutinho",valor:320},{nome:"Ana Luiza Maciel",valor:1280},{nome:"Raphaela Damico",valor:1500},{nome:"Amanda Bento Alves",valor:1280},{nome:"Gabriela Sanoli",valor:1200},{nome:"Jessica Damico",valor:1200},{nome:"Bruna Rennó",valor:1500},{nome:"Ana Carolina",valor:1500},{nome:"Ana Paula Alves",valor:1500},{nome:"Sabrina Moraes",valor:1500},{nome:"Carolline Giralt",valor:1500},{nome:"Simone Arruda",valor:1500},{nome:"Rafaela Rodrigues",valor:1500},{nome:"Marcela Macedo",valor:1500},{nome:"Amanda Mendes",valor:1500},{nome:"Daniela Suzuki",valor:1500},{nome:"Bianca Berdugo",valor:1500},{nome:"Gabriele Marçal 2",valor:1500},{nome:"Brenda Santos",valor:600},{nome:"Camila Roberto",valor:960},{nome:"Bianca Souza",valor:900},{nome:"Mariana Frabis",valor:900},{nome:"Yasmin Afif",valor:900},{nome:"Bruna Scarense",valor:1200},{nome:"Joyce Alves",valor:900}];
const ABR_REC=55760;const ABR_DE=[{nome:"Fatura Santander",valor:1772.14,categoria:"Serviços Bancários"},{nome:"Financiamento - Portal (6/99)",valor:2364.16,categoria:"Nosso Lar"},{nome:"ISS",valor:8.65,categoria:"DAN PSICÓLOGO LTDA"},{nome:"Imposto de Funcionamento",valor:167.73,categoria:"DAN PSICÓLOGO LTDA"},{nome:"Bella - Páscoa",valor:100,categoria:"Presente"},{nome:"Gravata - Matheus",valor:200,categoria:"Presente"},{nome:"Barra de cereal",valor:34,categoria:"Saídas"},{nome:"Cabeleireira (08/04)",valor:70,categoria:"Cabeleireira"},{nome:"Cabeleireira (22/04)",valor:70,categoria:"Cabeleireira"}];
const ABR_FX={"Kompass - Contador":430,"EDP (empresa)":0,"Impostos - INSS/IRRF":2705.51,"Impostos - Simples Nacional":4523.44,"Aluguel - Consultório":1299.58,"Faxina":1500,"Comgás":121.58,"Condomínio - Portal do Parque":768.67,"Seguro do apartamento":73.68,"EDP (casa)":171.20,"Convênio - SulAmérica":2313.24,"Hike: Dan + Ana":1824,"Tarifa - Santander":86.10,"Título de capitalização":118.49};
const MAI_PAC=[{nome:"Gabriela Sanoli",valor:1200},{nome:"Jessica Damico",valor:1200},{nome:"Flávia Maria",valor:1200},{nome:"Talita Dias",valor:1200},{nome:"Brenda Santos",valor:600},{nome:"Fernanda Do Val",valor:320},{nome:"Gabriela Amábile",valor:900},{nome:"Juliana Marinho",valor:320},{nome:"Larissa Azevedo",valor:320},{nome:"Larissa Figueiredo",valor:320},{nome:"Juliana Marinho 2",valor:320},{nome:"Viviane Martins",valor:320},{nome:"Cinthya Alana",valor:320},{nome:"Jessica Prado",valor:320},{nome:"Rafaela Rodrigues",valor:1200},{nome:"Marcela Macedo",valor:1200},{nome:"Amanda Mendes",valor:1200},{nome:"Daniela Suzuki",valor:1500},{nome:"Bianca Berdugo",valor:1200},{nome:"Gabriele Marçal",valor:1200},{nome:"Larissa Alves",valor:1280},{nome:"Maria Lívia",valor:1200},{nome:"Nicholle Prado",valor:900},{nome:"Geovana Capelli",valor:1200},{nome:"Graciele Carvalho",valor:1200},{nome:"Gabriele Siqueira",valor:1000},{nome:"Adriana Silva",valor:900},{nome:"Nayana Coutinho",valor:960},{nome:"Camila Roberto",valor:1280},{nome:"Sarah Souza",valor:1280},{nome:"Mariana Frabis",valor:900},{nome:"Yasmin Afif",valor:1200},{nome:"Bruna Scarense",valor:1200},{nome:"Joyce Alves",valor:1200},{nome:"Ana Luiza Maciel",valor:1280},{nome:"Raphaela Damico",valor:1200},{nome:"Amanda Bento Alves",valor:1280},{nome:"Financiamento",valor:3700},{nome:"Larissa Azevedo 2",valor:960},{nome:"Bruna Rennó",valor:1200},{nome:"Gabrielle Martins",valor:1600},{nome:"Karen Fernanda",valor:1200},{nome:"Karla Leão",valor:1200},{nome:"Amanda Segui",valor:1200},{nome:"Bruna Pereira",valor:1200},{nome:"Larissa Dias",valor:1500},{nome:"Naiane Calderaro",valor:320},{nome:"Juliana Marinho 3",valor:320},{nome:"Ana Carolina",valor:1200},{nome:"Ana Paula Alves",valor:1200},{nome:"Sabrina Moraes",valor:900},{nome:"Carolline Giralt",valor:1200}];
const MAI_REC=54720;const MAI_DE=[{nome:"Fatura Santander",valor:1522.24,categoria:"Serviços Bancários"},{nome:"Financiamento - Portal (7/99)",valor:2362.60,categoria:"Nosso Lar"},{nome:"Poupança Tiá",valor:300,categoria:"Família"},{nome:"Gravata Pai",valor:100,categoria:"Família"},{nome:"Presente Gu",valor:300,categoria:"Presente"},{nome:"Lilian - Gatos",valor:150,categoria:"Gatos"},{nome:"Osteopata",valor:280,categoria:"Saúde"},{nome:"Cabeleireira",valor:70,categoria:"Cabeleireira"}];
const MAI_FX={"Kompass - Contador":430,"EDP (empresa)":162.71,"Impostos - INSS/IRRF":3283.01,"Impostos - Simples Nacional":4139.64,"Aluguel - Consultório":1299.58,"Faxina":1200,"Comgás":121.98,"Condomínio - Portal do Parque":818.67,"Seguro do apartamento":73.68,"EDP (casa)":138.57,"Convênio - SulAmérica":2313.24,"Hike: Dan + Ana":1824,"Tarifa - Santander":86.10,"Título de capitalização":118.49};
const JUN_PAC=[{nome:"Fernanda Do Val",valor:400},{nome:"Ana Beatriz Vidal",valor:320},{nome:"Thais Braga",valor:320},{nome:"Cinthya Alana",valor:640},{nome:"Viviane Martins",valor:320},{nome:"Sarah Souza",valor:320},{nome:"Juliana Marinho",valor:320},{nome:"Karen Fernanda",valor:600},{nome:"Gabriele Marçal",valor:600},{nome:"Ana Luiza Maciel",valor:1280,dia:"seg",horario:"07h",modalidade:"Presencial"},{nome:"Talita Dias",valor:1500,dia:"seg",horario:"08h",modalidade:"Híbrido"},{nome:"Flávia Maria",valor:1500,dia:"seg",horario:"09h",modalidade:"Híbrido"},{nome:"Gabriela Tiecher",valor:1500,dia:"seg",horario:"10h",modalidade:"Presencial"},{nome:"Jessica Damico",valor:1500,dia:"seg",horario:"11h",modalidade:"Híbrido"},{nome:"Gabriela Sanoli",valor:1500,dia:"seg",horario:"13h",modalidade:"Presencial"},{nome:"Amanda Bento Alves",valor:1600,dia:"seg",horario:"14h",modalidade:"Presencial"},{nome:"Raphaela Damico",valor:1500,dia:"seg",horario:"15h",modalidade:"Presencial"},{nome:"Gabriele Siqueira",valor:1250,dia:"ter",horario:"07h",modalidade:"Híbrido"},{nome:"Joyce Alves",valor:1200,dia:"ter",horario:"08h",modalidade:"Online",obs:"-1 Sessão: Herpes dia 09/06."},{nome:"Bruna Scarense",valor:1500,dia:"ter",horario:"09h",modalidade:"Presencial"},{nome:"Yasmin Afif",valor:1500,dia:"ter",horario:"10h",modalidade:"Híbrido"},{nome:"Mariana Frabis",valor:1500,dia:"ter",horario:"11h",modalidade:"Online"},{nome:"Pollyana Mazza",valor:1280,dia:"ter",horario:"13h",modalidade:"Presencial"},{nome:"Camila Roberto",valor:1600,dia:"ter",horario:"14h",modalidade:"Presencial"},{nome:"Nayana Coutinho",valor:1600,dia:"ter",horario:"15h",modalidade:"Online"},{nome:"Adriana Silva",valor:1500,dia:"ter",horario:"16h",modalidade:"Presencial"},{nome:"Gabriela Taccolini",valor:960,dia:"ter",horario:"17h",modalidade:"Presencial"},{nome:"Graciele Carvalho",valor:1200,dia:"qua",horario:"07h",modalidade:"Presencial"},{nome:"Geovana Capelli",valor:1200,dia:"qua",horario:"08h",modalidade:"Online"},{nome:"Nicholle Prado",valor:1200,dia:"qua",horario:"09h",modalidade:"Presencial"},{nome:"Maria Lívia",valor:1200,dia:"qua",horario:"10h",modalidade:"Online"},{nome:"Larissa Alves",valor:1280,dia:"qua",horario:"11h",modalidade:"Online"},{nome:"Gisele Negrão",valor:320,dia:"qua",horario:"13h",modalidade:"Online",obs:"Paciente nova."},{nome:"Bianca Berdugo",valor:1200,dia:"qua",horario:"14h",modalidade:"Online"},{nome:"Daniela Suzuki",valor:900,dia:"qua",horario:"15h",modalidade:"Presencial",obs:"-1 Sessão: Eu faltei"},{nome:"Amanda Mendes",valor:900,dia:"qui",horario:"07h",modalidade:"Presencial",obs:"-1 Sessão: Resfriada"},{nome:"Marcela Macedo",valor:900,dia:"qui",horario:"08h",modalidade:"Híbrido",obs:"-1 Sessão: Corpus Christi"},{nome:"Rafaela Rodrigues",valor:900,dia:"qui",horario:"09h",modalidade:"Online",obs:"-1 Sessão: Corpus Christi"},{nome:"Bruna Amaral",valor:1280,dia:"qui",horario:"10h",modalidade:"Híbrido",obs:"+1 Sessão: Dia 06/06"},{nome:"Carolline Giralt",valor:900,dia:"qui",horario:"11h",modalidade:"Presencial",obs:"-1 Sessão: Resfriada"},{nome:"Sabrina Moraes",valor:900,dia:"qui",horario:"13h",modalidade:"Presencial",obs:"-1 Sessão: Resfriada"},{nome:"Ana Paula Alves",valor:600,dia:"qui",horario:"14h",modalidade:"Híbrido",obs:"-2 Sessões: Corpus Christi + outro"},{nome:"Larissa Azevedo",valor:960,dia:"qui",horario:"15h",modalidade:"Online",obs:"-1 Sessão: Resfriada"},{nome:"Ana Carolina",valor:900,dia:"qui",horario:"16h",modalidade:"Presencial",obs:"-1 Sessão: Resfriada"},{nome:"Larissa Dias",valor:900,dia:"sex",horario:"07h",modalidade:"Presencial",obs:"-1 Sessão: Resfriada 12/06"},{nome:"Bruna Rennó",valor:1200,dia:"sex",horario:"08h",modalidade:"Presencial"},{nome:"Bruna Pereira",valor:1200,dia:"sex",horario:"09h",modalidade:"Presencial"},{nome:"Amanda Segui",valor:1200,dia:"sex",horario:"10h",modalidade:"Presencial"},{nome:"Karla Leão",valor:1200,dia:"sex",horario:"11h",modalidade:"Presencial"},{nome:"Naiane Calderaro",valor:960,dia:"sex",horario:"12h",modalidade:"Online",obs:"-1 Sessão: Resfriada 12/06"},{nome:"Giovanna Alves",valor:640,dia:"sex",horario:"13h",modalidade:"Presencial"},{nome:"Gabrielle Martins",valor:960,dia:"sex",horario:"14h",modalidade:"Presencial",obs:"-1 Sessão: Resfriada 12/06"}];
const JUN_REC=54610;
const JUN_DE_INIT=[{nome:"Taxa Ubatuba",valor:26,categoria:"Viagens",id:1001,pago:true},{nome:"Nutricionista",valor:370,categoria:"Saúde",id:1002,pago:true},{nome:"Gorjeta",valor:10,categoria:"Outros",id:1003,pago:true},{nome:"Correio elegante 20/06",valor:10,categoria:"Almoço de Trabalho",id:1004,pago:true},{nome:"Santo Sabor 16/06",valor:678.30,categoria:"Almoço de Trabalho",id:1005,pago:true},{nome:"Caldinho (16/06)",valor:25,categoria:"Saídas",id:1006,pago:true},{nome:"Caldinho (10/06)",valor:50,categoria:"Saídas",id:1007,pago:true},{nome:"Cabeleireira",valor:15,categoria:"Cabeleireira",id:1008,pago:true},{nome:"Pai",valor:200,categoria:"Família",id:1009,pago:true},{nome:"Fatura Santander",valor:1240.54,categoria:"Serviços Bancários",id:1010,pago:true},{nome:"Fatura Itaú Personnalité",valor:21985.91,categoria:"Cartão Itaú",id:1011,pago:true},{nome:"Financiamento - Portal (8/99)",valor:2360.99,categoria:"Nosso Lar",id:1012,pago:true},{nome:"EDP (casa)",valor:200,categoria:"Nosso Lar",id:1013,pago:false}];
const JUN_STATUS_INIT={"Fernanda Do Val":{recebido:true},"Ana Beatriz Vidal":{recebido:true},"Thais Braga":{recebido:true},"Cinthya Alana":{recebido:true},"Viviane Martins":{recebido:true},"Sarah Souza":{recebido:true},"Juliana Marinho":{recebido:true},"Gisele Negrão":{recebido:true},"desp_fixa_Kompass - Contador":{pago:true},"desp_fixa_Faxina":{pago:true},"desp_fixa_Convênio - SulAmérica":{pago:true},"desp_fixa_Comgás":{pago:true},"desp_fixa_EDP (empresa)":{pago:true},"desp_fixa_Condomínio - Portal do Parque":{pago:true},"desp_fixa_Seguro do apartamento":{pago:true},"desp_fixa_Tarifa - Santander":{pago:true},"desp_fixa_Título de capitalização":{pago:true},"desp_fixa_Aluguel - Consultório":{pago:true},"desp_fixa_Impostos - Simples Nacional":{pago:true},"desp_fixa_Impostos - INSS/IRRF":{pago:true},"desp_fixa_Hike: Dan + Ana":{pago:true},"desp_fixa_Financiamento - Portal":{pago:true}};
function dadosHist(mk){const map={"2026-01":{pacientes:JAN_PAC,receita:JAN_REC,despExtra:JAN_DE,fixasOverride:JAN_FX,excluirFixa:"Financiamento - Portal"},"2026-02":{pacientes:FEV_PAC,receita:FEV_REC,despExtra:FEV_DE,fixasOverride:FEV_FX,excluirFixa:null},"2026-03":{pacientes:MAR_PAC,receita:MAR_REC,despExtra:MAR_DE,fixasOverride:MAR_FX,excluirFixa:null},"2026-04":{pacientes:ABR_PAC,receita:ABR_REC,despExtra:ABR_DE,fixasOverride:ABR_FX,excluirFixa:null},"2026-05":{pacientes:MAI_PAC,receita:MAI_REC,despExtra:MAI_DE,fixasOverride:MAI_FX,excluirFixa:null},"2026-06":{pacientes:JUN_PAC,receita:JUN_REC,despExtra:[],fixasOverride:null,excluirFixa:null}};return map[mk]||null;}
const PACIENTES_FIXAS_BASE=[{nome:"Ana Luiza Maciel",valor:320,dia:"seg",horario:"07h",modalidade:"Presencial"},{nome:"Talita Dias",valor:300,dia:"seg",horario:"08h",modalidade:"Híbrido"},{nome:"Flávia Maria",valor:300,dia:"seg",horario:"09h",modalidade:"Híbrido"},{nome:"Gabriela Tiecher",valor:300,dia:"seg",horario:"10h",modalidade:"Presencial"},{nome:"Jessica Damico",valor:300,dia:"seg",horario:"11h",modalidade:"Híbrido"},{nome:"Gabriela Sanoli",valor:300,dia:"seg",horario:"13h",modalidade:"Presencial"},{nome:"Amanda Bento Alves",valor:320,dia:"seg",horario:"14h",modalidade:"Presencial"},{nome:"Raphaela Damico",valor:300,dia:"seg",horario:"15h",modalidade:"Presencial"},{nome:"Gabriele Siqueira",valor:250,dia:"ter",horario:"07h",modalidade:"Híbrido"},{nome:"Joyce Alves",valor:300,dia:"ter",horario:"08h",modalidade:"Online"},{nome:"Bruna Scarense",valor:300,dia:"ter",horario:"09h",modalidade:"Presencial"},{nome:"Yasmin Afif",valor:300,dia:"ter",horario:"10h",modalidade:"Híbrido"},{nome:"Mariana Frabis",valor:300,dia:"ter",horario:"11h",modalidade:"Online"},{nome:"Pollyana Mazza",valor:320,dia:"ter",horario:"13h",modalidade:"Presencial"},{nome:"Camila Roberto",valor:320,dia:"ter",horario:"14h",modalidade:"Presencial"},{nome:"Nayana Coutinho",valor:320,dia:"ter",horario:"15h",modalidade:"Online"},{nome:"Adriana Silva",valor:300,dia:"ter",horario:"16h",modalidade:"Presencial"},{nome:"Gabriela Taccolini",valor:320,dia:"ter",horario:"17h",modalidade:"Presencial"},{nome:"Graciele Carvalho",valor:300,dia:"qua",horario:"07h",modalidade:"Presencial"},{nome:"Geovana Capelli",valor:300,dia:"qua",horario:"08h",modalidade:"Online"},{nome:"Nicholle Prado",valor:300,dia:"qua",horario:"09h",modalidade:"Presencial"},{nome:"Maria Lívia",valor:300,dia:"qua",horario:"10h",modalidade:"Online"},{nome:"Larissa Alves",valor:320,dia:"qua",horario:"11h",modalidade:"Online"},{nome:"Gisele Negrão",valor:320,dia:"qua",horario:"13h",modalidade:"Online"},{nome:"Bianca Berdugo",valor:300,dia:"qua",horario:"14h",modalidade:"Online"},{nome:"Daniela Suzuki",valor:300,dia:"qua",horario:"15h",modalidade:"Presencial"},{nome:"Amanda Mendes",valor:300,dia:"qui",horario:"07h",modalidade:"Presencial"},{nome:"Marcela Macedo",valor:300,dia:"qui",horario:"08h",modalidade:"Híbrido"},{nome:"Rafaela Rodrigues",valor:300,dia:"qui",horario:"09h",modalidade:"Online"},{nome:"Bruna Amaral",valor:320,dia:"qui",horario:"10h",modalidade:"Híbrido"},{nome:"Carolline Giralt",valor:300,dia:"qui",horario:"11h",modalidade:"Presencial"},{nome:"Sabrina Moraes",valor:300,dia:"qui",horario:"13h",modalidade:"Presencial"},{nome:"Ana Paula Alves",valor:300,dia:"qui",horario:"14h",modalidade:"Híbrido"},{nome:"Larissa Azevedo",valor:320,dia:"qui",horario:"15h",modalidade:"Online"},{nome:"Ana Carolina",valor:300,dia:"qui",horario:"16h",modalidade:"Presencial"},{nome:"Larissa Dias",valor:320,dia:"sex",horario:"07h",modalidade:"Presencial"},{nome:"Bruna Aparecida",valor:300,dia:"sex",horario:"08h",modalidade:"Híbrido"},{nome:"Amanda Segui",valor:300,dia:"sex",horario:"09h",modalidade:"Presencial"},{nome:"Karla Leão",valor:300,dia:"sex",horario:"10h",modalidade:"Presencial"},{nome:"Naiane Calderaro",valor:320,dia:"sex",horario:"11h",modalidade:"Online"},{nome:"Giovanna Alves",valor:320,dia:"sex",horario:"13h",modalidade:"Presencial"},{nome:"Gabrielle Cristina",valor:320,dia:"sex",horario:"14h",modalidade:"Presencial"},{nome:"Bruna Rennó",valor:300,dia:"sex",horario:"15h",modalidade:"Presencial"}];
const DESPESAS_FIXAS=[{nome:"Kompass - Contador",valor:430,categoria:"DAN PSICÓLOGO LTDA",venc:"dia 10"},{nome:"EDP (empresa)",valor:150,categoria:"DAN PSICÓLOGO LTDA",venc:"dia 07"},{nome:"Impostos - INSS/IRRF",valor:3500,categoria:"DAN PSICÓLOGO LTDA",venc:"dia 20"},{nome:"Impostos - Simples Nacional",valor:5000,categoria:"DAN PSICÓLOGO LTDA",venc:"dia 20"},{nome:"Aluguel - Consultório",valor:1299.58,categoria:"DAN PSICÓLOGO LTDA",venc:"dia 10"},{nome:"Faxina",valor:1200,categoria:"Nosso Lar",venc:"dia 05"},{nome:"Comgás",valor:250,categoria:"Nosso Lar",venc:"dia 02"},{nome:"Condomínio - Portal do Parque",valor:750,categoria:"Nosso Lar",venc:"dia 15"},{nome:"Financiamento - Portal",valor:2373.52,categoria:"Nosso Lar",venc:"dia 23"},{nome:"Seguro do apartamento",valor:76.73,categoria:"Nosso Lar",venc:"dia 30"},{nome:"EDP (casa)",valor:200,categoria:"Nosso Lar",venc:"dia 27"},{nome:"Convênio - SulAmérica",valor:2313.24,categoria:"Saúde",venc:"dia 07"},{nome:"Hike: Dan + Ana",valor:1824,categoria:"Saúde",venc:"dia 10"},{nome:"Tarifa - Santander",valor:86.10,categoria:"Serviços Bancários",venc:"dia 10"},{nome:"Título de capitalização",valor:118.49,categoria:"Serviços Bancários",venc:"dia 10"}];
const FERIADOS_AGENDA={"2026-01-01":{dia:"qui",nome:"Confraternização Universal"},"2026-04-03":{dia:"sex",nome:"Paixão de Cristo"},"2026-04-21":{dia:"ter",nome:"Tiradentes"},"2026-05-01":{dia:"sex",nome:"Dia do Trabalho"},"2026-06-04":{dia:"qui",nome:"Corpus Christi"},"2026-07-09":{dia:"qui",nome:"Revolução Constitucionalista"},"2026-07-27":{dia:"seg",nome:"Aniversário de SJC"},"2026-09-07":{dia:"seg",nome:"Independência do Brasil"},"2026-10-12":{dia:"seg",nome:"Nossa Sra. Aparecida"},"2026-11-02":{dia:"seg",nome:"Finados"},"2026-11-20":{dia:"sex",nome:"Consciência Negra"},"2026-12-25":{dia:"sex",nome:"Natal"}};
function feriadosDoDia(dia,year,month){const results=[];const d=new Date(year,month,1);while(d.getMonth()===month){const key=d.toISOString().slice(0,10);if(FERIADOS_AGENDA[key]&&FERIADOS_AGENDA[key].dia===dia){results.push({data:String(d.getDate()).padStart(2,"0")+"/"+String(month+1).padStart(2,"0"),nome:FERIADOS_AGENDA[key].nome});}d.setDate(d.getDate()+1);}return results;}
const JUL_ITENS=[{id:2001,data:"01/06",desc:"Ifd*br (iFood)",valor:112.99},{id:2002,data:"02/06",desc:"Dias e Garcia Comerci",valor:329.10},{id:2003,data:"02/06",desc:"CVS",valor:151.79},{id:2004,data:"02/06",desc:"Coffee Tower",valor:13.00},{id:2005,data:"02/06",desc:"Ifd*br (iFood)",valor:36.79},{id:2006,data:"02/06",desc:"Dl*uberrides",valor:14.29},{id:2007,data:"03/06",desc:"Ifd*br (iFood)",valor:36.79},{id:2008,data:"03/06",desc:"Dl*uberrides",valor:14.22},{id:2009,data:"03/06",desc:"Raia2590",valor:9.80},{id:2010,data:"03/06",desc:"Raia2590",valor:243.31},{id:2011,data:"03/06",desc:"Dl*uberrides",valor:4.71},{id:2012,data:"03/06",desc:"Y Dargham (roupa)",valor:99.90},{id:2013,data:"03/06",desc:"Dl*uberrides",valor:14.93},{id:2014,data:"03/06",desc:"Clube Latam Pass",valor:78.80},{id:2015,data:"04/06",desc:"Bona Petit",valor:14.00},{id:2016,data:"04/06",desc:"Dl*uberrides",valor:20.64},{id:2017,data:"04/06",desc:"Ifd*br (iFood)",valor:45.78},{id:2018,data:"04/06",desc:"Dl*uberrides",valor:11.55},{id:2019,data:"05/06",desc:"Coffee Tower",valor:13.00},{id:2020,data:"05/06",desc:"Ifd*br (iFood)",valor:58.99},{id:2021,data:"06/06",desc:"Outback SJC",valor:315.39},{id:2022,data:"06/06",desc:"Ingresso.com",valor:113.99},{id:2023,data:"06/06",desc:"Dl*uberrides",valor:11.49},{id:2024,data:"06/06",desc:"Bona Petit",valor:15.90},{id:2025,data:"06/06",desc:"Dharmaassessoria",valor:7.98},{id:2026,data:"07/06",desc:"Ingresso.com",valor:113.99},{id:2027,data:"07/06",desc:"Ifd*Cantina da Nena Val",valor:157.40},{id:2028,data:"07/06",desc:"Redecine-Valesul Cine",valor:50.00},{id:2029,data:"07/06",desc:"Avanti Palmeiras",valor:23.01},{id:2030,data:"08/06",desc:"Dl*uberrides",valor:17.83},{id:2031,data:"08/06",desc:"Dl*uberrides",valor:29.20},{id:2032,data:"08/06",desc:"Coffee Tower",valor:19.50},{id:2033,data:"08/06",desc:"CVS",valor:29.13},{id:2034,data:"08/06",desc:"Ifd*br (iFood)",valor:32.79},{id:2035,data:"09/06",desc:"Ifd*br (iFood)",valor:36.79},{id:2036,data:"09/06",desc:"Ifd*br (iFood)",valor:10.00},{id:2037,data:"09/06",desc:"Dl*uberrides",valor:12.77},{id:2038,data:"09/06",desc:"Ifd*br (iFood)",valor:88.59},{id:2039,data:"09/06",desc:"Ifd*br (iFood)",valor:39.69},{id:2040,data:"09/06",desc:"Dl*uberrides",valor:22.07},{id:2041,data:"10/06",desc:"Coffee Tower",valor:19.50},{id:2042,data:"10/06",desc:"Apple.com/bill",valor:34.90},{id:2043,data:"10/06",desc:"Ifd*br (iFood)",valor:42.79},{id:2044,data:"11/06",desc:"Supermercado Tauste",valor:415.49},{id:2045,data:"11/06",desc:"Dharmaassessoria",valor:15.73},{id:2046,data:"11/06",desc:"Mercadolivre*Bemestarsu",valor:484.25},{id:2047,data:"11/06",desc:"Ifd*br (iFood)",valor:30.98},{id:2048,data:"12/06",desc:"Ingresso.com (estorno)",valor:-113.99},{id:2049,data:"12/06",desc:"Coffee Tower",valor:19.50},{id:2050,data:"12/06",desc:"Ifd*iFood",valor:12.90},{id:2051,data:"12/06",desc:"Dl*uberrides",valor:11.70},{id:2052,data:"12/06",desc:"Inditex Brasil (Zara)",valor:629.50},{id:2053,data:"12/06",desc:"Dharmaassessoria",valor:7.98},{id:2054,data:"12/06",desc:"Ingresso.com",valor:113.99},{id:2055,data:"12/06",desc:"Dl*uberrides",valor:36.82},{id:2056,data:"13/06",desc:"Bona Petit",valor:21.90},{id:2057,data:"14/06",desc:"Dharmaassessoria",valor:23.98},{id:2058,data:"14/06",desc:"Sodie Delivery",valor:167.08},{id:2059,data:"14/06",desc:"Dl*uberrides",valor:9.30},{id:2060,data:"15/06",desc:"Dl*uberrides",valor:32.48},{id:2061,data:"15/06",desc:"Carrefour SJC 27",valor:10.68},{id:2062,data:"15/06",desc:"Dl*uberrides",valor:24.97},{id:2063,data:"15/06",desc:"Carrefour SJC 27",valor:148.63},{id:2064,data:"15/06",desc:"Chocolates Jardim Aquarius",valor:277.36},{id:2065,data:"15/06",desc:"Dl*uberrides",valor:10.05},{id:2066,data:"15/06",desc:"Cobasi SJC",valor:313.29},{id:2067,data:"15/06",desc:"Ifd*br (iFood)",valor:28.79},{id:2068,data:"16/06",desc:"Ifd*br (iFood)",valor:34.79},{id:2069,data:"16/06",desc:"Coffee Tower",valor:6.50},{id:2070,data:"16/06",desc:"Coffee Tower",valor:3.50},{id:2071,data:"16/06",desc:"Amazon Ad Free for Prim",valor:10.00},{id:2072,data:"16/06",desc:"Dl*uberrides",valor:23.73},{id:2073,data:"16/06",desc:"DM*Spotify",valor:40.90},{id:2074,data:"16/06",desc:"Ifd*br (iFood)",valor:33.79},{id:2075,data:"16/06",desc:"Dl*uberrides",valor:27.51},{id:2076,data:"17/06",desc:"Ingresso.com",valor:113.99},{id:2077,data:"17/06",desc:"Casa de Carnes Majesta",valor:48.00},{id:2078,data:"17/06",desc:"Dl*uberrides",valor:14.61},{id:2079,data:"17/06",desc:"Sodexo",valor:14.50},{id:2080,data:"17/06",desc:"Amazon Music",valor:11.90},{id:2081,data:"17/06",desc:"Raia2590",valor:281.93},{id:2082,data:"17/06",desc:"Dl*uberrides",valor:14.92},{id:2083,data:"18/06",desc:"Ifd*br (iFood)",valor:111.11},{id:2084,data:"18/06",desc:"Mercadolivre*Mercadoliv",valor:220.19},{id:2085,data:"18/06",desc:"Dl*uberrides",valor:14.24},{id:2086,data:"18/06",desc:"Dl*uberrides",valor:20.57},{id:2087,data:"19/06",desc:"Ifd*br (iFood)",valor:91.58},{id:2088,data:"20/06",desc:"Ingresso.com",valor:113.99},{id:2089,data:"20/06",desc:"Apple.com/bill",valor:109.40},{id:2090,data:"20/06",desc:"LCS Vale Restaurante",valor:86.35},{id:2091,data:"20/06",desc:"LCS Vale Restaurante",valor:38.38},{id:2092,data:"20/06",desc:"Uber *One Membership",valor:19.90},{id:2093,data:"20/06",desc:"Sam's SJC",valor:159.16},{id:2094,data:"21/06",desc:"Redecine-Valesul Cine",valor:110.00},{id:2095,data:"21/06",desc:"Apple.com/bill",valor:66.90},{id:2096,data:"21/06",desc:"Ifd*Cantina da Nena Val",valor:145.53},{id:2097,data:"22/06",desc:"Dl*uberrides",valor:12.50},{id:2098,data:"22/06",desc:"Mercadolivre*Mercadoliv",valor:39.99},{id:2099,data:"23/06",desc:"Mercadolivre*Mercadoli",valor:177.51},{id:2100,data:"23/06",desc:"Netflix.com",valor:59.90}];

const PARCELAS_SANTANDER=[{desc:"Mercadopago*Mercadol",valorMensal:551.33,parcelaJul:12,totalParcelas:12},{desc:"Mercadopago*Q2Pacaembu",valorMensal:365.98,parcelaJul:11,totalParcelas:12},{desc:"Oswaldo Cruz Matriz",valorMensal:283.33,parcelaJul:10,totalParcelas:12},{desc:"Casa do Saber Eve",valorMensal:39.90,parcelaJul:10,totalParcelas:12}];
const FATURAS_SANTANDER_CONF={"2026-07":{total:1240.54,venc:"10/07/2026",label:"Julho/26",pago:false},"2026-08":{total:689.21,venc:"10/08/2026",label:"Agosto/26",pago:false},"2026-09":{total:323.23,venc:"10/09/2026",label:"Setembro/26",pago:false}};
function parcelasSantanderDoMes(idx){return PARCELAS_SANTANDER.reduce((s,p)=>{const parc=p.parcelaJul+idx;return parc<=p.totalParcelas?s+p.valorMensal:s;},0);}
const FINANC={valorContratado:269880.99,parcelaValor:2359.44,taxaAnual:6.99,totalParcelas:303,parcelaAtualJul:61,saldoDevedor:231764.86,dataInicio:"23/07/2021"};
function parcelaFinancMes(ano,mes){const diff=(ano-2026)*12+(mes-6);if(diff<0)return null;const num=FINANC.parcelaAtualJul+diff;if(num>FINANC.totalParcelas)return null;return num;}
const RESERVA_INIT={saldo:483897.61,meta:1000000,cdi:14.15,dataRef:"25/06/2026",aportes:[]};
const NOMAD_INIT={saldo:7287.18,cotacao:5.1754,dataRef:"26/06/2026"};
const CONTAS_INIT={itau:{saldo:2590.35,limite:32000},santander:{saldo:95.44,limite:8000}};
const PAC_BASE_2027=[{nome:"Ana Luiza Maciel",valor:320,dia:"seg",horario:"07h",modalidade:"Presencial"},{nome:"Talita Dias",valor:320,dia:"seg",horario:"08h",modalidade:"Híbrido"},{nome:"Flávia Maria",valor:320,dia:"seg",horario:"09h",modalidade:"Híbrido"},{nome:"Gabriela Tiecher",valor:320,dia:"seg",horario:"10h",modalidade:"Presencial"},{nome:"Jessica Damico",valor:320,dia:"seg",horario:"11h",modalidade:"Híbrido"},{nome:"Gabriela Sanoli",valor:320,dia:"seg",horario:"13h",modalidade:"Presencial"},{nome:"Amanda Bento Alves",valor:320,dia:"seg",horario:"14h",modalidade:"Presencial"},{nome:"Raphaela Damico",valor:320,dia:"seg",horario:"15h",modalidade:"Presencial"},{nome:"Gabriele Siqueira",valor:320,dia:"ter",horario:"07h",modalidade:"Híbrido"},{nome:"Joyce Alves",valor:320,dia:"ter",horario:"08h",modalidade:"Online"},{nome:"Bruna Scarense",valor:320,dia:"ter",horario:"09h",modalidade:"Presencial"},{nome:"Yasmin Afif",valor:320,dia:"ter",horario:"10h",modalidade:"Híbrido"},{nome:"Mariana Frabis",valor:320,dia:"ter",horario:"11h",modalidade:"Online"},{nome:"Pollyana Mazza",valor:320,dia:"ter",horario:"13h",modalidade:"Presencial"},{nome:"Camila Roberto",valor:320,dia:"ter",horario:"14h",modalidade:"Presencial"},{nome:"Nayana Coutinho",valor:320,dia:"ter",horario:"15h",modalidade:"Online"},{nome:"Graciele Carvalho",valor:320,dia:"qua",horario:"07h",modalidade:"Presencial"},{nome:"Geovana Capelli",valor:320,dia:"qua",horario:"08h",modalidade:"Online"},{nome:"Nicholle Prado",valor:320,dia:"qua",horario:"09h",modalidade:"Presencial"},{nome:"Maria Lívia",valor:320,dia:"qua",horario:"10h",modalidade:"Online"},{nome:"Larissa Alves",valor:320,dia:"qua",horario:"11h",modalidade:"Online"},{nome:"Gisele Negrão",valor:320,dia:"qua",horario:"13h",modalidade:"Online"},{nome:"Bianca Berdugo",valor:320,dia:"qua",horario:"14h",modalidade:"Online"},{nome:"Daniela Suzuki",valor:320,dia:"qua",horario:"15h",modalidade:"Presencial"},{nome:"Amanda Mendes",valor:320,dia:"qui",horario:"07h",modalidade:"Presencial"},{nome:"Marcela Macedo",valor:320,dia:"qui",horario:"08h",modalidade:"Híbrido"},{nome:"Rafaela Rodrigues",valor:320,dia:"qui",horario:"09h",modalidade:"Online"},{nome:"Bruna Amaral",valor:320,dia:"qui",horario:"10h",modalidade:"Híbrido"},{nome:"Carolline Giralt",valor:320,dia:"qui",horario:"11h",modalidade:"Presencial"},{nome:"Sabrina Moraes",valor:320,dia:"qui",horario:"13h",modalidade:"Presencial"},{nome:"Ana Paula Alves",valor:320,dia:"qui",horario:"14h",modalidade:"Híbrido"},{nome:"Larissa Azevedo",valor:320,dia:"qui",horario:"15h",modalidade:"Online"},{nome:"Larissa Dias",valor:320,dia:"sex",horario:"07h",modalidade:"Presencial"},{nome:"Bruna Aparecida",valor:320,dia:"sex",horario:"08h",modalidade:"Híbrido"},{nome:"Amanda Segui",valor:320,dia:"sex",horario:"09h",modalidade:"Presencial"},{nome:"Karla Leão",valor:320,dia:"sex",horario:"10h",modalidade:"Presencial"},{nome:"Naiane Calderaro",valor:320,dia:"sex",horario:"11h",modalidade:"Online"},{nome:"Giovanna Alves",valor:320,dia:"sex",horario:"13h",modalidade:"Presencial"},{nome:"Gabrielle Cristina",valor:320,dia:"sex",horario:"14h",modalidade:"Presencial"},{nome:"Bruna Rennó",valor:320,dia:"sex",horario:"15h",modalidade:"Presencial"}];
const FERIADOS_2027=new Set(["2027-01-01","2027-01-25","2027-02-08","2027-02-09","2027-03-19","2027-03-26","2027-04-21","2027-05-27","2027-07-09","2027-07-27","2027-09-07","2027-10-12","2027-11-02","2027-11-15","2027-12-25"]);
function calcReservaProj(saldoInicial, cdiAnual, aporteMes, metaData){
  const hoje = new Date(2026,5,25);
  const meta = new Date(2028,6,15);
  const totalMeses = Math.round((meta-hoje)/(1000*60*60*24*30.44));
  const taxaMensal = Math.pow(1+cdiAnual/100, 1/12)-1;
  let saldo = saldoInicial;
  let totalAportes = 0;
  let totalJuros = 0;
  const meses = [];
  for(let i=0;i<totalMeses;i++){
    const juros = saldo * taxaMensal;
    saldo = saldo + juros + aporteMes;
    totalAportes += aporteMes;
    totalJuros += juros;
    const d = new Date(hoje.getFullYear(), hoje.getMonth()+i+1, 1);
    meses.push({mes:i+1, saldo, juros, totalAportes, totalJuros,
      label: MESES_SHORT[d.getMonth()]+"/"+(d.getFullYear()%100)});
  }
  const mesesAteUmMilhao = meses.findIndex(m=>m.saldo>=1000000);
  return {saldoFinal:saldo, totalAportes, totalJuros, totalMeses, meses,
    atingeMeta: saldo>=1000000,
    mesesAteUmMilhao: mesesAteUmMilhao>=0 ? mesesAteUmMilhao+1 : null};
}
function GraficoAnual({dadosAnuais}){const maxVal=Math.max(...dadosAnuais.map(d=>Math.max(d.receita,d.despesa)),1);const H=110,barW=16,gap=6,padL=6,padB=26;const totalW=dadosAnuais.length*(barW*2+gap+4)+padL;return(<div style={{overflowX:"auto"}}><svg width={totalW} height={H+padB} style={{display:"block"}}>{dadosAnuais.map((d,i)=>{const x=padL+i*(barW*2+gap+4);const rh=Math.round((d.receita/maxVal)*H);const dh=Math.round((d.despesa/maxVal)*H);return(<g key={i}><rect x={x} y={H-rh} width={barW} height={rh} fill={d.futuro?"#16a34a88":"#22c55e"} rx={3}/><rect x={x+barW+2} y={H-dh} width={barW} height={dh} fill={d.futuro?"#dc262688":"#ef4444"} rx={3}/><text x={x+barW} y={H+14} textAnchor="middle" fontSize={8} fill="#64748b" fontWeight="600">{d.label}</text></g>);})}<line x1={padL} y1={H} x2={totalW} y2={H} stroke="#334155" strokeWidth={1}/></svg><div style={{display:"flex",gap:14,marginTop:5}}>{[["#22c55e","Receita"],["#ef4444","Despesa"],["#22c55e88","Projeção"]].map(([c,l])=>(<div key={l} style={{display:"flex",alignItems:"center",gap:4}}><div style={{width:9,height:9,background:c,borderRadius:2}}/><span style={{fontSize:10,color:"#94a3b8"}}>{l}</span></div>))}</div></div>);}
const CS={card:{background:"#1e293b",borderRadius:14,padding:"14px",border:"1px solid #334155"},row:{background:"#1e293b",borderRadius:10,padding:"9px 12px",border:"1px solid #334155",display:"flex",alignItems:"center",gap:9},secLabel:{fontSize:10,color:"#64748b",fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,marginBottom:4,marginTop:6},btnNav:{background:"#1e293b",border:"1px solid #334155",borderRadius:8,color:"#94a3b8",width:30,height:30,cursor:"pointer",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center"},btnGreen:{background:"#14532d",color:"#86efac",border:"none",borderRadius:8,padding:"7px 13px",fontSize:12,fontWeight:700,cursor:"pointer"},btnGray:{background:"#1e293b",color:"#94a3b8",border:"1px solid #334155",borderRadius:8,padding:"7px 13px",fontSize:12,cursor:"pointer"},btnTiny:{background:"#1e293b",border:"1px solid #334155",borderRadius:6,color:"#94a3b8",padding:"3px 7px",fontSize:10,cursor:"pointer",fontWeight:700},input:{width:"100%",background:"#0f172a",border:"1px solid #334155",borderRadius:8,padding:"8px 11px",color:"#e2e8f0",fontSize:13,boxSizing:"border-box"},lbl:{fontSize:10,color:"#64748b",marginBottom:4}};

export default function App(){
const [tab,setTab]=useState("dashboard");
const [ano,setAno]=useState(2026);
const [mes,setMes]=useState(5);
const [statusMap,setStatusMap]=useState({});
const [despExtra,setDespExtra]=useState({});
const [avulsas,setAvulsas]=useState({});
const [pacEdits,setPacEdits]=useState({});
const [despEdits,setDespEdits]=useState({});
const [pacientasFixasEdit,setPacientasFixasEdit]=useState(PACIENTES_FIXAS_BASE);
const [faturasItau,setFaturasItau]=useState({});
const [faturasItauHist,setFaturasItauHist]=useState(FATURAS_ITAU_HIST);
const [loaded,setLoaded]=useState(false);
const [showDespForm,setShowDespForm]=useState(false);
const [showAvulsaForm,setShowAvulsaForm]=useState(false);
const [editandoPac,setEditandoPac]=useState(null);
const [editandoDesp,setEditandoDesp]=useState(null);
const [editandoFatItem,setEditandoFatItem]=useState(null);
const [showAddFatItem,setShowAddFatItem]=useState(false);
const [editandoFatHist,setEditandoFatHist]=useState(null);
const [filtroAgenda,setFiltroAgenda]=useState("todos");
const [showAddPacFixa,setShowAddPacFixa]=useState(false);
const [ndp,setNdp]=useState({nome:"",valor:300,obs:""});
const [nde,setNde]=useState({nome:"",valor:"",categoria:"Outros"});
const [editPacTemp,setEditPacTemp]=useState({nome:"",valor:"",obs:"",modalidade:"Presencial"});
const [editDespTemp,setEditDespTemp]=useState({nome:"",valor:""});
const [editFatItemTemp,setEditFatItemTemp]=useState({data:"",desc:"",valor:""});
const [newFatItem,setNewFatItem]=useState({data:"",desc:"",valor:""});
const [editFatHistTemp,setEditFatHistTemp]=useState({total:"",venc:""});
const [newPacFixa,setNewPacFixa]=useState({nome:"",valor:320,dia:"seg",horario:"08h",modalidade:"Presencial"});
const [faturasStd,setFaturasStd]=useState(FATURAS_SANTANDER_CONF);
const [reserva,setReserva]=useState(RESERVA_INIT);
const [contas,setContas]=useState(CONTAS_INIT);
const [nomad,setNomad]=useState(NOMAD_INIT);
const [nomadCotacao,setNomadCotacao]=useState(NOMAD_INIT.cotacao);
const [showReservaEdit,setShowReservaEdit]=useState(false);
const [reservaEditTemp,setReservaEditTemp]=useState("");
const [aporteMensal,setAporteMensal]=useState(10000);
const [showAporteEdit,setShowAporteEdit]=useState(false);
const [cdiProjetado,setCdiProjetado]=useState(10.0);
const [showCdiEdit,setShowCdiEdit]=useState(false);
const [nomadLancamentos,setNomadLancamentos]=useState([]);
const [showNomadForm,setShowNomadForm]=useState(false);
const [nomadFormTipo,setNomadFormTipo]=useState("gasto");
const [nomadFormDesc,setNomadFormDesc]=useState("");
const [nomadFormValor,setNomadFormValor]=useState("");
const [nomadFormMoeda,setNomadFormMoeda]=useState("USD");
const [aporteEditTemp,setAporteEditTemp]=useState("");
const [buscaCartao,setBuscaCartao]=useState("");
const [buscaCartaoPeriodo,setBuscaCartaoPeriodo]=useState("mes");
const [showBuscaCartao,setShowBuscaCartao]=useState(false);
const [buscaDespesas,setBuscaDespesas]=useState("");
const [showBuscaDespesas,setShowBuscaDespesas]=useState(false);
const [newFatItemParc,setNewFatItemParc]=useState(1);
useEffect(()=>{(async()=>{
const s=loadStSync("dan6:status");const de=loadStSync("dan6:despExtra");const av=loadStSync("dan6:avulsas");const pe=loadStSync("dan6:pacEdits");const pf=loadStSync("dan6:pacFixas");const dpe=loadStSync("dan6:despEdits");const fi=loadStSync("dan6:faturasItau");const fih=loadStSync("dan6:faturasItauHist");
const junKey="2026-06";const savedStatus=s||{};if(!savedStatus[junKey]||Object.keys(savedStatus[junKey]).length===0)savedStatus[junKey]=JUN_STATUS_INIT;setStatusMap(savedStatus);
const savedDesp=de||{};if(!savedDesp[junKey]||savedDesp[junKey].length===0)savedDesp[junKey]=JUN_DE_INIT;setDespExtra(savedDesp);
if(av)setAvulsas(av);if(pe)setPacEdits(pe);if(pf)setPacientasFixasEdit(pf);if(dpe)setDespEdits(dpe);
const savedFi=fi||{};if(!savedFi["2026-07"])savedFi["2026-07"]=JUL_ITENS;setFaturasItau(savedFi);
if(fih)setFaturasItauHist(fih);
const std=loadStSync("dan6:faturasStd");if(std)setFaturasStd(std);
const rv=loadStSync("dan6:reserva");if(rv)setReserva(rv);
const ct=loadStSync("dan6:contas");if(ct)setContas(ct);
const nm=loadStSync("dan6:nomad");if(nm)setNomad(nm);
const nc=loadStSync("dan6:nomadCotacao");if(nc)setNomadCotacao(nc);
const nl=loadStSync("dan6:nomadLanc");if(nl)setNomadLancamentos(nl);
setLoaded(true);
})();},[]);
useEffect(()=>{if(loaded)saveSt("dan6:status",statusMap);},[statusMap,loaded]);
useEffect(()=>{if(loaded)saveSt("dan6:despExtra",despExtra);},[despExtra,loaded]);
useEffect(()=>{if(loaded)saveSt("dan6:avulsas",avulsas);},[avulsas,loaded]);
useEffect(()=>{if(loaded)saveSt("dan6:pacEdits",pacEdits);},[pacEdits,loaded]);
useEffect(()=>{if(loaded)saveSt("dan6:pacFixas",pacientasFixasEdit);},[pacientasFixasEdit,loaded]);
useEffect(()=>{if(loaded)saveSt("dan6:despEdits",despEdits);},[despEdits,loaded]);
useEffect(()=>{if(loaded)saveSt("dan6:faturasItau",faturasItau);},[faturasItau,loaded]);
useEffect(()=>{if(loaded)saveSt("dan6:faturasItauHist",faturasItauHist);},[faturasItauHist,loaded]);
useEffect(()=>{if(loaded)saveSt("dan6:faturasStd",faturasStd);},[faturasStd,loaded]);
useEffect(()=>{if(loaded)saveSt("dan6:reserva",reserva);},[reserva,loaded]);
useEffect(()=>{if(loaded)saveSt("dan6:contas",contas);},[contas,loaded]);
useEffect(()=>{if(loaded)saveSt("dan6:nomad",nomad);},[nomad,loaded]);
useEffect(()=>{if(loaded)saveSt("dan6:nomadCotacao",nomadCotacao);},[nomadCotacao,loaded]);
useEffect(()=>{if(loaded)saveSt("dan6:nomadLanc",nomadLancamentos);},[nomadLancamentos,loaded]);
const mk=mkKey(ano,mes);const ehHistorico=MESES_HISTORICOS.has(mk);const ehLiquidado=MESES_LIQUIDADOS.has(mk);const ehJunho=mk==="2026-06";const ehAgosto=ano===2026&&mes===7;const ehDezembro=ano===2026&&mes===11;const temAgenda=MESES_COM_AGENDA.has(mk);const historico=dadosHist(mk);const statusMes=statusMap[mk]||{};const avulsasMes=avulsas[mk]||[];const despExtraMes=despExtra[mk]||[];const pacEditsMes=pacEdits[mk]||{};const despEditsMes=despEdits[mk]||{};
const totalFaturaItauMes=useMemo(()=>{if(faturasItauHist[mk])return faturasItauHist[mk].total;if(PREVISAO_FATURA_MES[mk])return PREVISAO_FATURA_MES[mk];const [yMk,mMk]=mk.split("-").map(Number);const idx=(yMk-2026)*12+(mMk-7);return idx>=0?parcelasDoMes(idx):0;},[faturasItauHist,faturasItau,mk]);
const parcelasAutoMes=useMemo(()=>{const [yMk,mMk]=mk.split("-").map(Number);const idx=(yMk-2026)*12+(mMk-7);if(idx<0)return[];return PARCELAS_ITAU.filter(p=>(p.parcelaJul+idx)<=p.totalParcelas).map(p=>({...p,parcelaAtual:p.parcelaJul+idx}));},[mk]);
const navMes=useCallback((dir)=>{let nm=mes+dir,ny=ano;if(nm<0){nm=11;ny=ano-1;}if(nm>11){nm=0;ny=ano+1;}setMes(nm);setAno(ny);},[mes,ano]);
const pacientesMes=useMemo(()=>{let base;if(ehHistorico&&!ehJunho){base=historico?.pacientes||[];}else if(ehJunho){base=(historico?.pacientes||[]).map(p=>{const pf=PACIENTES_FIXAS_BASE.find(x=>x.nome===p.nome);return{...p,dia:pf?.dia,horario:pf?.horario,modalidade:pf?.modalidade,sessoes:pf?sessoesNoMes(pf.dia,ano,mes):1};});}else{const baseFixas=ano>=2027?PAC_BASE_2027:pacientasFixasEdit;base=baseFixas.map(p=>({...p,sessoes:sessoesNoMes(p.dia,ano,mes)})).filter(p=>p.sessoes>0);}return base.map(p=>{const ed=pacEditsMes[p.nome]||{};return{...p,nome:ed.nomeEdit||p.nome,valor:ed.valorEdit!==undefined?ed.valorEdit:p.valor,obs:ed.obs||"",modalidade:ed.modalidade||p.modalidade,_nomeOriginal:p.nome};});},[ehHistorico,ehJunho,historico,pacientasFixasEdit,pacEditsMes,ano,mes]);
const recEsperada=useMemo(()=>{if(ehHistorico)return pacientesMes.reduce((s,p)=>s+p.valor,0)+avulsasMes.reduce((s,a)=>s+Number(a.valor),0);return pacientesMes.reduce((sum,p)=>{const st=statusMes[p._nomeOriginal||p.nome]||{};return sum+Math.max(0,(p.sessoes||1)+(st.ajuste??0))*p.valor;},0)+avulsasMes.reduce((s,a)=>s+Number(a.valor),0);},[pacientesMes,statusMes,avulsasMes,ehHistorico]);
const recRecebida=useMemo(()=>{if(ehLiquidado)return recEsperada;const fixas=pacientesMes.reduce((sum,p)=>{const key=p._nomeOriginal||p.nome;const st=statusMes[key]||{};if(!st.recebido)return sum;if(ehHistorico)return sum+p.valor;return sum+Math.max(0,(p.sessoes||1)+(st.ajuste??0))*p.valor;},0);const av=avulsasMes.reduce((s,a)=>s+(statusMes["av_"+a.id]?.recebido?Number(a.valor):0),0);return fixas+av;},[pacientesMes,statusMes,avulsasMes,ehHistorico,ehLiquidado,recEsperada]);
const recPendente=recEsperada-recRecebida;
const despMes=useMemo(()=>{const hist=dadosHist(mk);const override=hist?.fixasOverride;const excluir=hist?.excluirFixa;const fixas=DESPESAS_FIXAS.filter(d=>d.nome!==excluir).map(d=>{const val=override?(override[d.nome]??d.valor):d.valor;const ed=despEditsMes["fixa_"+d.nome]||{};return{...d,valor:ed.valorEdit!==undefined?ed.valorEdit:val,nome:ed.nomeEdit||d.nome,tipo:"fixa",_id:"fixa_"+d.nome};});const extras=ehHistorico?(hist?.despExtra||[]).map(d=>{const ed=despEditsMes["var_"+d.nome]||{};return{...d,valor:ed.valorEdit!==undefined?ed.valorEdit:d.valor,nome:ed.nomeEdit||d.nome,tipo:"variavel",_id:"var_"+d.nome};}):despExtraMes.map(d=>{const ed=despEditsMes["var_"+d.id]||{};return{...d,valor:ed.valorEdit!==undefined?ed.valorEdit:d.valor,nome:ed.nomeEdit||d.nome,tipo:"variavel",_id:"var_"+d.id};});let result=[...fixas,...extras];if(!ehHistorico&&totalFaturaItauMes>0){const ed=despEditsMes["var_fatura_itau_auto"]||{};result.push({nome:ed.nomeEdit||"Fatura Itaú",valor:ed.valorEdit!==undefined?ed.valorEdit:totalFaturaItauMes,categoria:"Cartão Itaú",tipo:"variavel",_id:"var_fatura_itau_auto",autoCartao:true});}return result;},[ehHistorico,mk,despExtraMes,despEditsMes,totalFaturaItauMes]);
const totalDesp=despMes.reduce((s,d)=>s+Number(d.valor),0);
function despEstaPaga(d){if(ehLiquidado)return true;if(d.tipo==="fixa")return!!(statusMes["desp_"+d._id]?.pago);const orig=despExtraMes.find(x=>"var_"+x.id===d._id);return!!(statusMes["desp_"+d._id]?.pago||orig?.pago);}
const totalDespPago=useMemo(()=>{if(ehLiquidado)return totalDesp;return despMes.reduce((s,d)=>s+(despEstaPaga(d)?d.valor:0),0);},[despMes,statusMes,ehLiquidado,totalDesp,despExtraMes]);
const saldo=recRecebida-totalDesp;
function toggle(nomeOriginal,chave){const k=chave||nomeOriginal;setStatusMap(prev=>{const novo={...prev,[mk]:{...(prev[mk]||{}),[k]:{...(prev[mk]?.[k]||{}),recebido:!(prev[mk]?.[k]?.recebido)}}};saveSt("dan6:status",novo);return novo;});}
function toggleDesp(id){const k="desp_"+id;setStatusMap(prev=>({...prev,[mk]:{...(prev[mk]||{}),[k]:{...(prev[mk]?.[k]||{}),pago:!(prev[mk]?.[k]?.pago)}}}));}
function toggleDespVar(id){setDespExtra(prev=>{const lista=(prev[mk]||[]).map(d=>d.id===id?{...d,pago:!d.pago}:d);return{...prev,[mk]:lista};});}
function ajustar(nomeOriginal,delta){setStatusMap(prev=>{const cur=prev[mk]?.[nomeOriginal]?.ajuste??0;const novo={...prev,[mk]:{...(prev[mk]||{}),[nomeOriginal]:{...(prev[mk]?.[nomeOriginal]||{}),ajuste:cur+delta}}};saveSt("dan6:status",novo);return novo;});}
function abrirEdicaoPac(p){setEditandoPac(p._nomeOriginal||p.nome);const ed=pacEditsMes[p._nomeOriginal||p.nome]||{};setEditPacTemp({nome:ed.nomeEdit||p.nome,valor:ed.valorEdit!==undefined?ed.valorEdit:p.valor,obs:ed.obs||p.obs||"",modalidade:ed.modalidade||p.modalidade||"Presencial"});}
function salvarEdicaoPaciente(nomeOriginal){setPacEdits(prev=>{const novo={...prev,[mk]:{...(prev[mk]||{}),[nomeOriginal]:{nomeEdit:editPacTemp.nome||undefined,valorEdit:editPacTemp.valor!==""?Number(editPacTemp.valor):undefined,obs:editPacTemp.obs,modalidade:editPacTemp.modalidade}}};saveSt("dan6:pacEdits",novo);return novo;});setPacientasFixasEdit(prev=>{const updated=prev.map(p=>p.nome===nomeOriginal?{...p,modalidade:editPacTemp.modalidade}:p);saveSt("dan6:pacFixas",updated);return updated;});setEditandoPac(null);}
function abrirEdicaoDesp(d){setEditandoDesp(d._id);const ed=despEditsMes[d._id]||{};setEditDespTemp({nome:ed.nomeEdit||d.nome,valor:ed.valorEdit!==undefined?ed.valorEdit:d.valor});}
function salvarEdicaoDesp(id){setDespEdits(prev=>({...prev,[mk]:{...(prev[mk]||{}),[id]:{nomeEdit:editDespTemp.nome||undefined,valorEdit:editDespTemp.valor!==""?Number(editDespTemp.valor):undefined}}}));setEditandoDesp(null);}
function addAvulsa(){if(!ndp.nome.trim()||!ndp.valor)return;setAvulsas(prev=>({...prev,[mk]:[...(prev[mk]||[]),{...ndp,id:Date.now()}]}));setNdp({nome:"",valor:300,obs:""});setShowAvulsaForm(false);}
function addPacFixa(){if(!newPacFixa.nome.trim()||!newPacFixa.valor)return;const nova={...newPacFixa,valor:Number(newPacFixa.valor)};setPacientasFixasEdit(prev=>{const ordem={seg:0,ter:1,qua:2,qui:3,sex:4};return[...prev,nova].sort((a,b)=>ordem[a.dia]!==ordem[b.dia]?ordem[a.dia]-ordem[b.dia]:a.horario.localeCompare(b.horario));});setNewPacFixa({nome:"",valor:300,dia:"seg",horario:"08h",modalidade:"Presencial"});setShowAddPacFixa(false);}
function deletePacFixa(nomeOrig){setPacientasFixasEdit(prev=>prev.filter(p=>p.nome!==nomeOrig));}
function toggleModalidadePac(nomeOrig,forceMk){const cycle=["Presencial","Online","Híbrido"];const targetMk=forceMk||mk;setPacientasFixasEdit(prev=>{const updated=prev.map(p=>{if(p.nome!==nomeOrig)return p;const idx=Math.max(0,cycle.indexOf(p.modalidade));const newMod=cycle[(idx+1)%3];setPacEdits(pe=>{const novo={...pe,[targetMk]:{...(pe[targetMk]||{}),[nomeOrig]:{...(pe[targetMk]?.[nomeOrig]||{}),modalidade:newMod}}};saveSt("dan6:pacEdits",novo);return novo;});return{...p,modalidade:newMod};});saveSt("dan6:pacFixas",updated);return updated;});}
function addDesp(){if(!nde.nome||!nde.valor)return;setDespExtra(prev=>({...prev,[mk]:[...(prev[mk]||[]),{...nde,id:Date.now()}]}));setNde({nome:"",valor:"",categoria:"Outros"});setShowDespForm(false);}
function togglePagoStd(mkF){setFaturasStd(prev=>({...prev,[mkF]:{...prev[mkF],pago:!prev[mkF]?.pago}}));}
function abrirEditFatItem(mkF,item){setEditandoFatItem({mk:mkF,id:item.id});setEditFatItemTemp({data:item.data,desc:item.desc,valor:String(item.valor)});}
function salvarEditFatItem(){if(!editandoFatItem)return;setFaturasItau(prev=>({...prev,[editandoFatItem.mk]:(prev[editandoFatItem.mk]||[]).map(i=>i.id===editandoFatItem.id?{...i,data:editFatItemTemp.data,desc:editFatItemTemp.desc,valor:Number(editFatItemTemp.valor)}:i)}));setEditandoFatItem(null);}
function deleteFatItem(mkF,id){setFaturasItau(prev=>({...prev,[mkF]:(prev[mkF]||[]).filter(i=>i.id!==id)}));}
function addFatItem(mkF){if(!newFatItem.desc||!newFatItem.valor)return;setFaturasItau(prev=>({...prev,[mkF]:[...(prev[mkF]||[]),{...newFatItem,id:Date.now(),valor:Number(newFatItem.valor)}]}));setNewFatItem({data:"",desc:"",valor:""});setShowAddFatItem(false);}
function abrirEditFatHist(mkF){setEditandoFatHist(mkF);const h=faturasItauHist[mkF]||{};setEditFatHistTemp({total:String(h.total||""),venc:h.venc||""});}
function salvarEditFatHist(){if(!editandoFatHist)return;setFaturasItauHist(prev=>({...prev,[editandoFatHist]:{...prev[editandoFatHist],total:Number(editFatHistTemp.total),venc:editFatHistTemp.venc}}));setEditandoFatHist(null);}
const agenda=useMemo(()=>{if(!temAgenda)return null;const g={seg:[],ter:[],qua:[],qui:[],sex:[]};if(ehJunho){JUN_PAC.forEach(p=>{const pf=PACIENTES_FIXAS_BASE.find(x=>x.nome===p.nome);if(pf&&g[pf.dia])g[pf.dia].push({...p,dia:pf.dia,horario:pf.horario,modalidade:pf.modalidade,sessoes:sessoesNoMes(pf.dia,ano,mes),_nomeOriginal:p.nome,obs:pacEditsMes[p.nome]?.obs||""});});}else{pacientesMes.forEach(p=>{if(p.dia&&g[p.dia])g[p.dia].push(p);});}return g;},[pacientesMes,temAgenda,ehJunho,statusMes,pacEditsMes,ano,mes]);
const dadosAnuais=useMemo(()=>{const recHist={"2026-01":JAN_REC,"2026-02":FEV_REC,"2026-03":MAR_REC,"2026-04":ABR_REC,"2026-05":MAI_REC,"2026-06":JUN_REC};const despFixaBase=DESPESAS_FIXAS.reduce((s,d)=>s+d.valor,0);return Array.from({length:12},(_,i)=>{const mk2=mkKey(2026,i);const isHist=MESES_HISTORICOS.has(mk2);const liq=MESES_LIQUIDADOS.has(mk2);let receita,despesa;if(isHist){receita=recHist[mk2]||0;const hist=dadosHist(mk2);const override=hist?.fixasOverride;const excluir=hist?.excluirFixa;const ft=DESPESAS_FIXAS.filter(d=>d.nome!==excluir).reduce((s,d)=>s+(override?(override[d.nome]??d.valor):d.valor),0);const vt=(hist?.despExtra||[]).reduce((s,d)=>s+d.valor,0);despesa=ft+vt;}else{receita=pacientasFixasEdit.reduce((sum,p)=>sum+p.valor*sessoesNoMes(p.dia,2026,i),0);const fatItau=PREVISAO_FATURA_MES[mk2]||(faturasItau[mk2]||[]).reduce((s,x)=>s+x.valor,0)||parcelasDoMes(i-6);despesa=despFixaBase+fatItau;}return{label:MESES_SHORT[i],receita,despesa,saldo:receita-despesa,futuro:!isHist,liq};});},[pacientasFixasEdit,faturasItauHist,faturasItau]);
const dadosAnuais2027=useMemo(()=>{const despFixaBase=DESPESAS_FIXAS.reduce((s,d)=>s+d.valor,0);return Array.from({length:12},(_,i)=>{const mk2=mkKey(2027,i);const receita=PAC_BASE_2027.reduce((sum,p)=>sum+p.valor*sessoesNoMes(p.dia,2027,i),0);const fatItau=PREVISAO_FATURA_MES[mk2]||847.80;const despesa=despFixaBase+fatItau;return{label:MESES_SHORT[i],receita,despesa,saldo:receita-despesa,futuro:true,liq:false};});},[]);
const totalReceitaAno=dadosAnuais.reduce((s,d)=>s+d.receita,0);const totalDespesaAno=dadosAnuais.reduce((s,d)=>s+d.despesa,0);const saldoAno=totalReceitaAno-totalDespesaAno;
if(!loaded)return(<div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",background:"#0f172a",color:"#94a3b8",fontFamily:"system-ui"}}>Carregando...</div>);
const itensCartaoMes=faturasItau[mk]||[];const totalItensCartaoMes=itensCartaoMes.reduce((s,i)=>s+Number(i.valor),0);const temFaturaHist=!!faturasItauHist[mk];
const modCor=(m)=>m==="Presencial"?"#22c55e":m==="Online"?"#3b82f6":"#f59e0b";
return(
<div style={{fontFamily:"system-ui,sans-serif",background:"#0f172a",minHeight:"100vh",color:"#e2e8f0"}}>
<div style={{background:"linear-gradient(135deg,#1e293b,#0f172a)",borderBottom:"1px solid #1e293b"}}>
<div style={{maxWidth:900,margin:"0 auto",padding:"14px 16px 0"}}>
<div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
<div><div style={{fontSize:9,color:"#475569",letterSpacing:2,textTransform:"uppercase",fontWeight:700}}>DAN PSICÓLOGO LTDA</div><div style={{fontSize:20,fontWeight:900,color:"#f8fafc"}}>Gestão Financeira</div></div>
<div style={{display:"flex",alignItems:"center",gap:6}}>
<button onClick={()=>navMes(-1)} style={CS.btnNav}>‹</button>
<div style={{textAlign:"center",minWidth:110}}><div style={{fontSize:14,fontWeight:800,color:"#e2e8f0"}}>{MESES_FULL[mes]}</div><div style={{fontSize:10,color:"#475569"}}>{ano}{ehLiquidado?" · ✅ liquidado":ehHistorico?" · histórico":""}</div></div>
<button onClick={()=>navMes(1)} style={CS.btnNav}>›</button>
</div>
</div>
{ehLiquidado&&<div style={{background:"#14532d",borderRadius:8,padding:"6px 12px",marginTop:8,fontSize:11,color:"#86efac"}}>✅ Mês encerrado.</div>}
{ehJunho&&!ehLiquidado&&<div style={{background:"#1a2a1a",borderRadius:8,padding:"6px 12px",marginTop:8,fontSize:11,color:"#86efac"}}>📋 Junho em andamento.</div>}
{ehAgosto&&<div style={{background:"#1e3a5f",borderRadius:8,padding:"6px 12px",marginTop:8,fontSize:11,color:"#93c5fd"}}>✈️ <b>Disney:</b> sem atendimentos 08–28/ago.</div>}
{ehDezembro&&<div style={{background:"#1a2e1a",borderRadius:8,padding:"6px 12px",marginTop:8,fontSize:11,color:"#86efac"}}>🎄 <b>Recesso:</b> só até 19/dez.</div>}
<div style={{display:"flex",gap:0,marginTop:12,overflowX:"auto"}}>
{[["dashboard","📊 Início"],["agenda","📅 Agenda"],["despesas","🔴 Despesas"],["cartao","💳 Cartão"],["projecao","📈 Projeção"]].map(([k,l])=>(<button key={k} onClick={()=>setTab(k)} style={{padding:"9px 10px",background:"none",border:"none",cursor:"pointer",borderBottom:tab===k?"2px solid #22c55e":"2px solid transparent",color:tab===k?"#22c55e":"#64748b",fontSize:11,fontWeight:700,transition:"all .15s",whiteSpace:"nowrap",flexShrink:0}}>{l}</button>))}
</div>
</div>
</div>
{editandoPac&&(<div style={{position:"fixed",inset:0,background:"#000a",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}><div style={{background:"#1e293b",borderRadius:16,padding:20,width:"100%",maxWidth:380,border:"1px solid #334155"}}><div style={{fontSize:13,fontWeight:700,color:"#e2e8f0",marginBottom:14}}>✏️ Editar Paciente</div><div style={CS.lbl}>NOME</div><input value={editPacTemp.nome} onChange={e=>setEditPacTemp(t=>({...t,nome:e.target.value}))} style={CS.input}/><div style={{...CS.lbl,marginTop:10}}>VALOR</div><input type="number" value={editPacTemp.valor} onChange={e=>setEditPacTemp(t=>({...t,valor:e.target.value}))} style={CS.input}/><div style={{...CS.lbl,marginTop:10}}>MODALIDADE</div><div style={{display:"flex",gap:6,marginTop:4}}>{["Presencial","Online","Híbrido"].map(m=>(<button key={m} onClick={()=>setEditPacTemp(t=>({...t,modalidade:m}))} style={{flex:1,padding:"8px 0",borderRadius:8,border:"2px solid "+(editPacTemp.modalidade===m?modCor(m):"#334155"),cursor:"pointer",fontSize:11,fontWeight:700,background:editPacTemp.modalidade===m?(m==="Presencial"?"#14532d":m==="Online"?"#1e3a5f":"#78350f"):"#0f172a",color:editPacTemp.modalidade===m?modCor(m):"#64748b"}}>{m}</button>))}</div><div style={{...CS.lbl,marginTop:10}}>OBSERVAÇÃO</div><textarea value={editPacTemp.obs} onChange={e=>setEditPacTemp(t=>({...t,obs:e.target.value}))} rows={3} style={{...CS.input,resize:"vertical"}}/><div style={{display:"flex",gap:8,marginTop:14}}><button onClick={()=>salvarEdicaoPaciente(editandoPac)} style={CS.btnGreen}>Salvar</button><button onClick={()=>setEditandoPac(null)} style={CS.btnGray}>Cancelar</button></div></div></div>)}
{editandoDesp&&(<div style={{position:"fixed",inset:0,background:"#000a",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}><div style={{background:"#1e293b",borderRadius:16,padding:20,width:"100%",maxWidth:380,border:"1px solid #334155"}}><div style={{fontSize:13,fontWeight:700,color:"#ef4444",marginBottom:14}}>✏️ Editar Despesa</div><div style={CS.lbl}>NOME</div><input value={editDespTemp.nome} onChange={e=>setEditDespTemp(t=>({...t,nome:e.target.value}))} style={CS.input}/><div style={{...CS.lbl,marginTop:10}}>VALOR</div><input type="number" value={editDespTemp.valor} onChange={e=>setEditDespTemp(t=>({...t,valor:e.target.value}))} style={CS.input}/><div style={{display:"flex",gap:8,marginTop:14}}><button onClick={()=>salvarEdicaoDesp(editandoDesp)} style={{...CS.btnGreen,background:"#7f1d1d",color:"#fca5a5"}}>Salvar</button><button onClick={()=>setEditandoDesp(null)} style={CS.btnGray}>Cancelar</button></div></div></div>)}
{editandoFatItem&&(<div style={{position:"fixed",inset:0,background:"#000a",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}><div style={{background:"#1e293b",borderRadius:16,padding:20,width:"100%",maxWidth:380,border:"1px solid #3b82f6"}}><div style={{fontSize:13,fontWeight:700,color:"#3b82f6",marginBottom:14}}>✏️ Editar Lançamento</div><div style={CS.lbl}>DATA</div><input value={editFatItemTemp.data} onChange={e=>setEditFatItemTemp(t=>({...t,data:e.target.value}))} style={CS.input} placeholder="dd/mm"/><div style={{...CS.lbl,marginTop:10}}>DESCRIÇÃO</div><input value={editFatItemTemp.desc} onChange={e=>setEditFatItemTemp(t=>({...t,desc:e.target.value}))} style={CS.input}/><div style={{...CS.lbl,marginTop:10}}>VALOR</div><input type="number" value={editFatItemTemp.valor} onChange={e=>setEditFatItemTemp(t=>({...t,valor:e.target.value}))} style={CS.input}/><div style={{display:"flex",gap:8,marginTop:14}}><button onClick={salvarEditFatItem} style={{...CS.btnGreen,background:"#1e3a5f",color:"#93c5fd"}}>Salvar</button><button onClick={()=>setEditandoFatItem(null)} style={CS.btnGray}>Cancelar</button></div></div></div>)}
{editandoFatHist&&(<div style={{position:"fixed",inset:0,background:"#000a",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}><div style={{background:"#1e293b",borderRadius:16,padding:20,width:"100%",maxWidth:380,border:"1px solid #3b82f6"}}><div style={{fontSize:13,fontWeight:700,color:"#3b82f6",marginBottom:14}}>✏️ Editar Fatura — {faturasItauHist[editandoFatHist]?.label}</div><div style={CS.lbl}>TOTAL</div><input type="number" value={editFatHistTemp.total} onChange={e=>setEditFatHistTemp(t=>({...t,total:e.target.value}))} style={CS.input}/><div style={{...CS.lbl,marginTop:10}}>VENCIMENTO</div><input value={editFatHistTemp.venc} onChange={e=>setEditFatHistTemp(t=>({...t,venc:e.target.value}))} style={CS.input}/><div style={{display:"flex",gap:8,marginTop:14}}><button onClick={salvarEditFatHist} style={{...CS.btnGreen,background:"#1e3a5f",color:"#93c5fd"}}>Salvar</button><button onClick={()=>setEditandoFatHist(null)} style={CS.btnGray}>Cancelar</button></div></div></div>)}
<div style={{maxWidth:900,margin:"0 auto",padding:"18px 14px"}}>

{tab==="dashboard"&&(<div>
<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:10,marginBottom:16}}>
{[{label:"Esperado",val:fmt(recEsperada),color:"#22c55e",icon:"💰"},{label:"Recebido",val:fmt(recRecebida),color:"#3b82f6",icon:"✅"},{label:"A receber",val:fmt(recPendente),color:"#f59e0b",icon:"⏳"},{label:"Despesas",val:fmt(totalDesp),color:"#ef4444",icon:"💳"},{label:"Saldo",val:fmt(saldo),color:saldo>=0?"#22c55e":"#ef4444",icon:"📊"}].map(c=>(<div key={c.label} style={{background:"#1e293b",borderRadius:12,padding:"12px 14px",border:"1px solid "+c.color+"22"}}><div style={{fontSize:16,marginBottom:4}}>{c.icon}</div><div style={{fontSize:9,color:"#64748b",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:3}}>{c.label}</div><div style={{fontSize:13,fontWeight:900,color:c.color}}>{c.val}</div></div>))}
</div>
<div style={CS.card}><div style={CS.secLabel}>Receita — {MESES_FULL[mes]}</div><div style={{background:"#0f172a",borderRadius:99,height:10,overflow:"hidden",marginTop:8}}><div style={{height:"100%",width:Math.min(100,(recRecebida/(recEsperada||1))*100)+"%",background:"linear-gradient(90deg,#22c55e,#16a34a)",borderRadius:99,transition:"width .5s"}}/></div><div style={{display:"flex",justifyContent:"space-between",marginTop:5,fontSize:11,color:"#94a3b8"}}><span>{fmt(recRecebida)}</span><span>{Math.round((recRecebida/(recEsperada||1))*100)}% de {fmt(recEsperada)}</span></div></div>
<div style={{borderRadius:18,overflow:"hidden",marginTop:10,border:"1px solid #1e3a5f"}}>
<div style={{background:"linear-gradient(135deg,#0f2744,#1e3a5f)",padding:"16px"}}>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
<div><div style={{fontSize:10,color:"#60a5fa",fontWeight:700,letterSpacing:2,textTransform:"uppercase"}}>🏦 Contas Correntes</div><div style={{fontSize:22,fontWeight:900,color:"#f0f9ff",marginTop:4}}>{fmt((contas.itau?.saldo||0)+(contas.santander?.saldo||0))}</div><div style={{fontSize:10,color:"#7dd3fc",marginTop:2}}>disponível agora</div></div>
<div style={{fontSize:32,opacity:0.3}}>🏦</div>
</div>
</div>
<div style={{background:"#0f172a",display:"grid",gridTemplateColumns:"1fr 1fr"}}>
<div style={{padding:"12px 14px",borderRight:"1px solid #1e293b"}}>
<div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}><div style={{width:10,height:10,borderRadius:3,background:"#ff6600"}}/><span style={{fontSize:10,color:"#64748b",fontWeight:700}}>ITAÚ PERSONNALITÉ</span></div>
<div style={{fontSize:16,fontWeight:900,color:"#fb923c"}}>{fmt(contas.itau?.saldo||0)}</div>
<div style={{fontSize:9,color:"#334155",marginTop:2}}>Lim: {fmt(contas.itau?.limite||0)}</div>
</div>
<div style={{padding:"12px 14px"}}>
<div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}><div style={{width:10,height:10,borderRadius:3,background:"#ef4444"}}/><span style={{fontSize:10,color:"#64748b",fontWeight:700}}>SANTANDER SELECT</span></div>
<div style={{fontSize:16,fontWeight:900,color:"#f87171"}}>{fmt(contas.santander?.saldo||0)}</div>
<div style={{fontSize:9,color:"#334155",marginTop:2}}>Encerra set/26</div>
</div>
</div>
</div>

{(()=>{
const proj0=calcReservaProj(reserva.saldo,reserva.cdi,0,new Date(2028,6,15));
const projC=calcReservaProj(reserva.saldo,reserva.cdi,aporteMensal,new Date(2028,6,15));
const pct=Math.min(100,(reserva.saldo/(reserva.meta||1))*100);
return(
<div style={{borderRadius:18,overflow:"hidden",marginTop:10,border:"1px solid #14532d"}}>
  <div style={{background:"linear-gradient(135deg,#052e16,#14532d)",padding:"16px"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
      <div>
        <div style={{fontSize:10,color:"#4ade80",fontWeight:700,letterSpacing:2,textTransform:"uppercase"}}>💰 Reserva de Emergência</div>
        <div style={{fontSize:28,fontWeight:900,color:"#f0fdf4",marginTop:4,letterSpacing:-1}}>{fmt(reserva.saldo)}</div>
        <div style={{fontSize:10,color:"#86efac",marginTop:2}}>CDB-DI 100% · Itaú Personnalité · {reserva.cdi}% a.a.</div>
      </div>
      <button onClick={()=>{setReservaEditTemp(String(reserva.saldo));setShowReservaEdit(v=>!v);}} style={{background:"#14532d",border:"1px solid #22c55e44",borderRadius:10,color:"#4ade80",padding:"6px 10px",fontSize:11,fontWeight:700,cursor:"pointer"}}>✏️ Editar</button>
    </div>
    {showReservaEdit&&(
      <div style={{marginTop:12,background:"#052e16",borderRadius:12,padding:"12px",border:"1px solid #166534"}}>
        <div style={{fontSize:10,color:"#4ade80",marginBottom:6,fontWeight:700}}>Novo saldo da reserva</div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <input type="number" value={reservaEditTemp} onChange={e=>setReservaEditTemp(e.target.value)} style={{flex:1,background:"#0f172a",border:"1px solid #166534",borderRadius:8,padding:"8px 10px",color:"#f0fdf4",fontSize:14,fontWeight:700}} placeholder="Ex: 483897.61"/>
          <button onClick={()=>{const v=Number(reservaEditTemp);if(v>0){setReserva(r=>({...r,saldo:v}));setShowReservaEdit(false);}}} style={{background:"#22c55e",border:"none",borderRadius:8,color:"#052e16",padding:"8px 14px",fontWeight:900,cursor:"pointer",fontSize:13}}>OK</button>
        </div>
        <div style={{display:"flex",gap:6,marginTop:8}}>
          {[-10000,-5000,-1000,1000,5000,10000].map(v=>(
            <button key={v} onClick={()=>setReserva(r=>({...r,saldo:Math.max(0,r.saldo+v)}))} style={{flex:1,padding:"5px 0",borderRadius:7,border:"1px solid #166534",cursor:"pointer",fontSize:10,fontWeight:700,background:v<0?"#1a0000":"#001a00",color:v<0?"#f87171":"#4ade80"}}>{v>0?"+":""}{v<0?"-":""}{Math.abs(v/1000)}k</button>
          ))}
        </div>
      </div>
    )}
    <div style={{marginTop:14}}>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#86efac",marginBottom:5}}>
        <span>{Math.round(pct)}% da meta</span><span>Meta: {fmt(reserva.meta)} · 15/07/2028</span>
      </div>
      <div style={{background:"#052e16",borderRadius:99,height:12,overflow:"hidden",border:"1px solid #166534"}}>
        <div style={{height:"100%",width:pct+"%",background:"linear-gradient(90deg,#22c55e,#4ade80)",borderRadius:99,boxShadow:"0 0 10px #22c55e88",transition:"width .5s"}}/>
      </div>
    </div>
  </div>

  <div style={{background:"#0f172a",display:"grid",gridTemplateColumns:"1fr 1fr"}}>
    <div style={{padding:"10px 14px",borderRight:"1px solid #1e293b"}}><div style={{fontSize:9,color:"#64748b",marginBottom:3}}>CDI atual</div><div style={{fontSize:15,fontWeight:900,color:"#22c55e"}}>{reserva.cdi}% a.a.</div></div>
    <div style={{padding:"10px 14px"}}><div style={{fontSize:9,color:"#64748b",marginBottom:3}}>Faltam para a meta</div><div style={{fontSize:15,fontWeight:900,color:"#f59e0b"}}>{fmt(reserva.meta-reserva.saldo)}</div></div>
  </div>

  <div style={{background:"#071a0f",borderTop:"1px solid #14532d",padding:"14px"}}>
    <div style={{fontSize:10,color:"#4ade80",fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",marginBottom:10}}>📈 Projeção até 15/07/2028</div>
    <div style={{background:"#0a2211",borderRadius:12,padding:"12px",marginBottom:8,border:"1px solid #14532d"}}>
      <div style={{fontSize:10,color:"#64748b",fontWeight:700,marginBottom:8}}>SEM APORTES — só juros compostos</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Saldo em jul/28</div><div style={{fontSize:15,fontWeight:900,color:proj0.atingeMeta?"#22c55e":"#f59e0b"}}>{fmt(proj0.saldoFinal)}</div></div>
        <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Juros no período</div><div style={{fontSize:15,fontWeight:900,color:"#22c55e"}}>+{fmt(proj0.totalJuros)}</div></div>
      </div>
      <div style={{marginTop:8,background:"#052e16",borderRadius:8,padding:"7px 10px"}}>
        {proj0.atingeMeta
          ? <div style={{fontSize:11,color:"#22c55e",fontWeight:700}}>✅ Atinge R$ 1M em {proj0.mesesAteUmMilhao} meses só com juros!</div>
          : <div style={{fontSize:11,color:"#f59e0b",fontWeight:700}}>⚠️ Sem aportes, chega a {fmt(proj0.saldoFinal)} em jul/28 — faltam {fmt(1000000-proj0.saldoFinal)}</div>
        }
      </div>
    </div>

    <div style={{background:"#0a2211",borderRadius:12,padding:"12px",border:"1px solid #22c55e44"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
        <div style={{fontSize:10,color:"#4ade80",fontWeight:700}}>COM APORTES MENSAIS</div>
        <button onClick={()=>{setAporteEditTemp(String(aporteMensal));setShowAporteEdit(v=>!v);}} style={{background:"#14532d",border:"1px solid #22c55e44",borderRadius:7,color:"#4ade80",padding:"4px 9px",fontSize:10,fontWeight:700,cursor:"pointer"}}>✏️ {fmt(aporteMensal)}/mês</button>
      </div>
      {showAporteEdit&&(
        <div style={{marginBottom:10}}>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:6}}>
            {[5000,8000,10000,12000,15000,20000].map(v=>(
              <button key={v} onClick={()=>{setAporteMensal(v);setShowAporteEdit(false);}} style={{padding:"5px 10px",borderRadius:7,border:"1px solid #166534",cursor:"pointer",fontSize:11,fontWeight:700,background:aporteMensal===v?"#22c55e":"#052e16",color:aporteMensal===v?"#052e16":"#4ade80"}}>{fmt(v)}</button>
            ))}
          </div>
          <div style={{display:"flex",gap:6}}>
            <input type="number" value={aporteEditTemp} onChange={e=>setAporteEditTemp(e.target.value)} placeholder="Valor personalizado" style={{flex:1,background:"#0f172a",border:"1px solid #166534",borderRadius:8,padding:"7px 10px",color:"#f0fdf4",fontSize:13}}/>
            <button onClick={()=>{const v=Number(aporteEditTemp);if(v>=0){setAporteMensal(v);setShowAporteEdit(false);}}} style={{background:"#22c55e",border:"none",borderRadius:8,color:"#052e16",padding:"7px 12px",fontWeight:900,cursor:"pointer"}}>OK</button>
          </div>
        </div>
      )}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Saldo em jul/28</div><div style={{fontSize:15,fontWeight:900,color:projC.atingeMeta?"#22c55e":"#f59e0b"}}>{fmt(projC.saldoFinal)}</div></div>
        <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Total aportado</div><div style={{fontSize:15,fontWeight:900,color:"#4ade80"}}>{fmt(projC.totalAportes)}</div></div>
        <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Juros no período</div><div style={{fontSize:13,fontWeight:700,color:"#22c55e"}}>+{fmt(projC.totalJuros)}</div></div>
        <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Aportes + Juros</div><div style={{fontSize:13,fontWeight:700,color:"#4ade80"}}>{fmt(projC.totalAportes+projC.totalJuros)}</div></div>
      </div>
      <div style={{marginTop:10,background:"#052e16",borderRadius:8,padding:"8px 10px"}}>
        {projC.atingeMeta
          ? <div style={{fontSize:11,color:"#22c55e",fontWeight:700}}>🎯 Atinge R$ 1M em {projC.mesesAteUmMilhao} meses com {fmt(aporteMensal)}/mês!</div>
          : <div style={{fontSize:11,color:"#f59e0b",fontWeight:700}}>⚠️ Chega a {fmt(projC.saldoFinal)} — aumente o aporte para {fmt(Math.ceil((1000000-proj0.saldoFinal)/projC.totalMeses/1000)*1000)}/mês</div>
        }
      </div>
      <div style={{marginTop:8}}>
        <div style={{background:"#052e16",borderRadius:99,height:8,overflow:"hidden",border:"1px solid #166534"}}>
          <div style={{height:"100%",width:Math.min(100,(projC.saldoFinal/1000000)*100)+"%",background:"linear-gradient(90deg,#22c55e,#4ade80)",borderRadius:99}}/>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:"#64748b",marginTop:3}}>
          <span>Hoje: {fmt(reserva.saldo)}</span><span>Meta: {fmt(reserva.meta)}</span>
        </div>
      </div>
    </div>
  </div>
</div>
);})()}

{(()=>{
const taxaMensalFinanc=Math.pow(1+FINANC.taxaAnual/100,1/12)-1;
const parcelasRestantes=FINANC.totalParcelas-FINANC.parcelaAtualJul+1;
const amortizacaoMensal=FINANC.saldoDevedor/parcelasRestantes;
let saldoF=FINANC.saldoDevedor,jurosFuturos=0,totalFuturo=0;
for(let i=0;i<parcelasRestantes;i++){const j=saldoF*taxaMensalFinanc;jurosFuturos+=j;totalFuturo+=amortizacaoMensal+j;saldoF-=amortizacaoMensal;}
const parcelasPagas=FINANC.parcelaAtualJul-1;
const totalJaPago=parcelasPagas*FINANC.parcelaValor;
const totalContrato=totalJaPago+totalFuturo;
const pctPago=Math.round((FINANC.parcelaAtualJul/FINANC.totalParcelas)*100);
const economiaQuitar=jurosFuturos;
const taxaMensalCDIproj=Math.pow(1+cdiProjetado/100,1/12)-1;
function irAliquota(meses){if(meses<=6)return 0.225;if(meses<=12)return 0.20;if(meses<=24)return 0.175;return 0.15;}
let saldoCDIliq=FINANC.saldoDevedor,totalRendBruto=0,totalIR=0;
for(let i=0;i<parcelasRestantes;i++){
  const rendBruto=saldoCDIliq*taxaMensalCDIproj;
  const ir=rendBruto*irAliquota(i+1);
  const rendLiq=rendBruto-ir;
  saldoCDIliq+=rendLiq;
  totalRendBruto+=rendBruto;
  totalIR+=ir;
}
const ganhoLiquidoCDI=saldoCDIliq-FINANC.saldoDevedor;
const vantagem=ganhoLiquidoCDI-jurosFuturos;
const valeQuitar=vantagem<0;
return(
<div style={{borderRadius:18,overflow:"hidden",marginTop:10,border:"1px solid #713f12"}}>
  <div style={{background:"linear-gradient(135deg,#1c0a00,#431407)",padding:"16px"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
      <div><div style={{fontSize:10,color:"#fb923c",fontWeight:700,letterSpacing:2,textTransform:"uppercase"}}>🏠 Financiamento Portal do Parque</div>
      <div style={{fontSize:28,fontWeight:900,color:"#fff7ed",marginTop:4,letterSpacing:-1}}>{fmt(FINANC.saldoDevedor)}</div>
      <div style={{fontSize:10,color:"#fdba74",marginTop:2}}>saldo devedor · Santander · SAC · {FINANC.taxaAnual}% a.a.</div></div>
      <div style={{fontSize:32,opacity:0.25}}>🏠</div>
    </div>
    <div style={{marginTop:14}}>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#fdba74",marginBottom:5}}>
        <span>Parcela {FINANC.parcelaAtualJul}/{FINANC.totalParcelas} · {pctPago}% pago</span>
        <span>{parcelasRestantes} restantes</span>
      </div>
      <div style={{background:"#1c0a00",borderRadius:99,height:10,overflow:"hidden",border:"1px solid #7c2d12"}}>
        <div style={{height:"100%",width:pctPago+"%",background:"linear-gradient(90deg,#f97316,#fb923c)",borderRadius:99}}/>
      </div>
    </div>
  </div>

  <div style={{background:"#0f172a",display:"grid",gridTemplateColumns:"1fr 1fr"}}>
    <div style={{padding:"10px 14px",borderRight:"1px solid #1e293b"}}><div style={{fontSize:9,color:"#64748b",marginBottom:3}}>Parcela mensal</div><div style={{fontSize:15,fontWeight:900,color:"#fb923c"}}>{fmt(FINANC.parcelaValor)}</div></div>
    <div style={{padding:"10px 14px"}}><div style={{fontSize:9,color:"#64748b",marginBottom:3}}>Início</div><div style={{fontSize:13,fontWeight:700,color:"#94a3b8"}}>{FINANC.dataInicio}</div></div>
  </div>

  <div style={{background:"#120a00",borderTop:"1px solid #713f12",padding:"14px"}}>
    <div style={{fontSize:10,color:"#fb923c",fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",marginBottom:10}}>📊 Histórico do contrato</div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
      <div style={{background:"#1c0f00",borderRadius:10,padding:"10px 12px",border:"1px solid #7c2d1244"}}>
        <div style={{fontSize:9,color:"#64748b",marginBottom:3}}>Já pago ({parcelasPagas} parc.)</div>
        <div style={{fontSize:15,fontWeight:900,color:"#fb923c"}}>{fmt(totalJaPago)}</div>
      </div>
      <div style={{background:"#1c0f00",borderRadius:10,padding:"10px 12px",border:"1px solid #7c2d1244"}}>
        <div style={{fontSize:9,color:"#64748b",marginBottom:3}}>Total do contrato</div>
        <div style={{fontSize:15,fontWeight:900,color:"#fde68a"}}>{fmt(totalContrato)}</div>
      </div>
      <div style={{background:"#1c0f00",borderRadius:10,padding:"10px 12px",border:"1px solid #7c2d1244"}}>
        <div style={{fontSize:9,color:"#64748b",marginBottom:3}}>Juros futuros</div>
        <div style={{fontSize:15,fontWeight:900,color:"#ef4444"}}>{fmt(jurosFuturos)}</div>
      </div>
      <div style={{background:"#1c0f00",borderRadius:10,padding:"10px 12px",border:"1px solid #7c2d1244"}}>
        <div style={{fontSize:9,color:"#64748b",marginBottom:3}}>Falta pagar</div>
        <div style={{fontSize:15,fontWeight:900,color:"#fca5a5"}}>{fmt(totalFuturo)}</div>
      </div>
    </div>

    <div style={{fontSize:10,color:"#fb923c",fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",marginBottom:10,marginTop:14}}>💥 Quitação antecipada</div>
    <div style={{background:"#1c0f00",borderRadius:12,padding:"12px",border:"1px solid #f9731644",marginBottom:8}}>
      <div style={{fontSize:11,color:"#fdba74",fontWeight:700,marginBottom:8}}>Quitando hoje (jul/26)</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Você pagaria</div><div style={{fontSize:16,fontWeight:900,color:"#22c55e"}}>{fmt(FINANC.saldoDevedor)}</div></div>
        <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Economia em juros</div><div style={{fontSize:16,fontWeight:900,color:"#4ade80"}}>{fmt(economiaQuitar)}</div></div>
      </div>
      <div style={{marginTop:8,background:"#052e16",borderRadius:8,padding:"7px 10px"}}>
        <div style={{fontSize:11,color:"#22c55e",fontWeight:700}}>✅ Quitando hoje, você economiza {fmt(economiaQuitar)} em juros!</div>
      </div>
    </div>

    <div style={{fontSize:10,color:"#fb923c",fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",marginBottom:10,marginTop:14}}>🧠 Vale a pena quitar?</div>
    <div style={{background:"#1a0f00",borderRadius:12,padding:"12px",border:"1px solid #92400e44",marginBottom:8}}>
      <div style={{fontSize:10,color:"#fdba74",fontWeight:700,marginBottom:8}}>📐 CDI médio projetado para os próximos ~20 anos</div>
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:8}}>
        {[7,8,9,10,11,12].map(v=>(
          <button key={v} onClick={()=>setCdiProjetado(v)} style={{flex:1,padding:"6px 0",borderRadius:8,border:"none",cursor:"pointer",fontSize:12,fontWeight:700,background:cdiProjetado===v?"#f97316":"#0f172a",color:cdiProjetado===v?"#1c0a00":"#64748b"}}>{v}%</button>
        ))}
      </div>
      {showCdiEdit
        ?(<div style={{display:"flex",gap:6,marginBottom:8}}><input type="number" defaultValue={cdiProjetado} onBlur={e=>{const v=Number(e.target.value);if(v>0&&v<30){setCdiProjetado(v);setShowCdiEdit(false);}}} autoFocus style={{flex:1,background:"#0f172a",border:"1px solid #92400e",borderRadius:8,padding:"7px 10px",color:"#fde68a",fontSize:14,fontWeight:700}}/><button onClick={()=>setShowCdiEdit(false)} style={{background:"#7c2d12",border:"none",borderRadius:8,color:"#fde68a",padding:"7px 12px",cursor:"pointer",fontWeight:700}}>OK</button></div>)
        :(<button onClick={()=>setShowCdiEdit(true)} style={{...CS.btnTiny,color:"#fb923c",width:"100%",padding:"5px",marginBottom:8}}>✏️ CDI personalizado (atual: {cdiProjetado}% a.a.)</button>)
      }
      <div style={{background:"#0a0600",borderRadius:8,padding:"8px 10px",fontSize:10,color:"#92400e",lineHeight:1.5}}>
        💡 CDI atual: {reserva.cdi}% a.a. · Historicamente oscila entre 6–14% · Expectativa de mercado: queda gradual nos próximos anos
      </div>
    </div>
    <div style={{background:valeQuitar?"#052e16":"#1a0a00",borderRadius:12,padding:"12px",border:"1px solid "+(valeQuitar?"#22c55e55":"#ef444455")}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
        <div style={{background:"#0f172a",borderRadius:10,padding:"10px 12px",border:"1px solid #ef444422"}}>
          <div style={{fontSize:9,color:"#64748b",marginBottom:4}}>🏠 Custo da dívida</div>
          <div style={{fontSize:18,fontWeight:900,color:"#ef4444"}}>{FINANC.taxaAnual}% a.a.</div>
          <div style={{height:1,background:"#1e293b",margin:"6px 0"}}/>
          <div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Juros que vai pagar</div>
          <div style={{fontSize:13,fontWeight:700,color:"#fca5a5"}}>{fmt(jurosFuturos)}</div>
        </div>
        <div style={{background:"#0f172a",borderRadius:10,padding:"10px 12px",border:"1px solid #22c55e22"}}>
          <div style={{fontSize:9,color:"#64748b",marginBottom:4}}>💰 CDI projetado (líq. IR)</div>
          <div style={{fontSize:18,fontWeight:900,color:"#22c55e"}}>{cdiProjetado}% a.a.</div>
          <div style={{height:1,background:"#1e293b",margin:"6px 0"}}/>
          <div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Ganho líq. se investir</div>
          <div style={{fontSize:13,fontWeight:700,color:"#4ade80"}}>{fmt(ganhoLiquidoCDI)}</div>
        </div>
      </div>
      <div style={{background:"#0f172a",borderRadius:10,padding:"10px 12px",marginBottom:12}}>
        <div style={{fontSize:10,color:"#64748b",marginBottom:8,fontWeight:600}}>Simulação: R$ {fmt(FINANC.saldoDevedor)} investido a {cdiProjetado}% a.a. por {Math.round(parcelasRestantes/12)} anos</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6}}>
          <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Valor inicial</div><div style={{fontSize:12,fontWeight:700,color:"#94a3b8"}}>{fmt(FINANC.saldoDevedor)}</div></div>
          <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Rend. bruto</div><div style={{fontSize:12,fontWeight:700,color:"#22c55e"}}>{fmt(totalRendBruto)}</div></div>
          <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>IR pago (~15%)</div><div style={{fontSize:12,fontWeight:700,color:"#ef4444"}}>-{fmt(totalIR)}</div></div>
          <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Saldo final</div><div style={{fontSize:12,fontWeight:700,color:"#4ade80"}}>{fmt(saldoCDIliq)}</div></div>
          <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Ganho líquido</div><div style={{fontSize:12,fontWeight:700,color:"#4ade80"}}>+{fmt(ganhoLiquidoCDI)}</div></div>
          <div><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>vs juros financ.</div><div style={{fontSize:12,fontWeight:700,color:vantagem>0?"#22c55e":"#ef4444"}}>{vantagem>0?"+":""}{fmt(vantagem)}</div></div>
        </div>
      </div>
      <div style={{background:valeQuitar?"#14532d":"#7f1d1d",borderRadius:10,padding:"12px"}}>
        <div style={{fontSize:14,fontWeight:900,color:valeQuitar?"#4ade80":"#fca5a5",marginBottom:6}}>
          {valeQuitar?"✅ COM ESSE CDI: VALE QUITAR":"❌ COM ESSE CDI: NÃO VALE QUITAR"}
        </div>
        <div style={{fontSize:11,color:valeQuitar?"#86efac":"#fca5a5",lineHeight:1.6}}>
          {valeQuitar
            ?"Com CDI projetado em "+cdiProjetado+"% a.a. (líq. IR), o investimento renderia "+fmt(ganhoLiquidoCDI)+", mas você pagaria "+fmt(jurosFuturos)+" de juros. Quitar economiza "+fmt(Math.abs(vantagem))+"."
            :"Com CDI projetado em "+cdiProjetado+"% a.a. (líq. IR), o investimento renderia "+fmt(ganhoLiquidoCDI)+" — "+fmt(vantagem)+" a mais do que os "+fmt(jurosFuturos)+" de juros do financiamento. Compensa manter investido."
          }
        </div>
        <div style={{marginTop:8,fontSize:10,color:valeQuitar?"#4ade80":"#fca5a5",opacity:0.7}}>
          ⚠️ Projeção estimada · CDI futuro incerto · Consulte um assessor para decisões de grande impacto
        </div>
      </div>
    </div>
  </div>
</div>
);})()}

{(()=>{
const totalGastos=nomadLancamentos.filter(l=>l.tipo==="gasto").reduce((s,l)=>s+(l.moeda==="BRL"?l.valor/nomadCotacao:l.valor),0);
const totalEntradas=nomadLancamentos.filter(l=>l.tipo==="entrada").reduce((s,l)=>s+(l.moeda==="BRL"?l.valor/nomadCotacao:l.valor),0);
const saldoAtual=nomad.saldo+totalEntradas-totalGastos;
const saldoReais=saldoAtual*nomadCotacao;
return(
<div style={{borderRadius:18,overflow:"hidden",marginTop:10,border:"1px solid #164e63"}}>
  <div style={{background:"linear-gradient(135deg,#082f49,#0c4a6e)",padding:"16px"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
      <div>
        <div style={{fontSize:10,color:"#38bdf8",fontWeight:700,letterSpacing:2,textTransform:"uppercase"}}>🌎 Conta Nomad — USD</div>
        <div style={{fontSize:28,fontWeight:900,color:"#f0f9ff",marginTop:4,letterSpacing:-1}}>US$ {saldoAtual.toLocaleString("pt-BR",{minimumFractionDigits:2})}</div>
        <div style={{fontSize:10,color:"#7dd3fc",marginTop:2}}>✈️ Disney · Agosto 2026 · {fmt(saldoReais)}</div>
      </div>
      <div style={{fontSize:36,opacity:0.25}}>🏰</div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginTop:12}}>
      <div style={{background:"#082f49",borderRadius:8,padding:"7px 10px",border:"1px solid #0e4d6e"}}>
        <div style={{fontSize:9,color:"#7dd3fc",marginBottom:2}}>Saldo inicial</div>
        <div style={{fontSize:12,fontWeight:700,color:"#bae6fd"}}>US$ {nomad.saldo.toFixed(2)}</div>
      </div>
      <div style={{background:"#082f49",borderRadius:8,padding:"7px 10px",border:"1px solid #0e4d6e"}}>
        <div style={{fontSize:9,color:"#4ade80",marginBottom:2}}>Entradas</div>
        <div style={{fontSize:12,fontWeight:700,color:"#4ade80"}}>+US$ {totalEntradas.toFixed(2)}</div>
      </div>
      <div style={{background:"#082f49",borderRadius:8,padding:"7px 10px",border:"1px solid #0e4d6e"}}>
        <div style={{fontSize:9,color:"#f87171",marginBottom:2}}>Gastos</div>
        <div style={{fontSize:12,fontWeight:700,color:"#f87171"}}>-US$ {totalGastos.toFixed(2)}</div>
      </div>
    </div>
  </div>

  <div style={{background:"#0a1929",padding:"12px",borderTop:"1px solid #164e63"}}>
    <div style={{display:"flex",gap:6,marginBottom:10}}>
      <button onClick={()=>{setNomadFormTipo("gasto");setNomadFormDesc("");setNomadFormValor("");setShowNomadForm(v=>!v||nomadFormTipo!=="gasto");}} style={{flex:1,padding:"10px",borderRadius:10,border:"none",cursor:"pointer",fontWeight:700,fontSize:12,background:showNomadForm&&nomadFormTipo==="gasto"?"#7f1d1d":"#1e293b",color:showNomadForm&&nomadFormTipo==="gasto"?"#fca5a5":"#94a3b8"}}>− Registrar Gasto</button>
      <button onClick={()=>{setNomadFormTipo("entrada");setNomadFormDesc("");setNomadFormValor("");setShowNomadForm(v=>!v||nomadFormTipo!=="entrada");}} style={{flex:1,padding:"10px",borderRadius:10,border:"none",cursor:"pointer",fontWeight:700,fontSize:12,background:showNomadForm&&nomadFormTipo==="entrada"?"#14532d":"#1e293b",color:showNomadForm&&nomadFormTipo==="entrada"?"#86efac":"#94a3b8"}}>+ Adicionar Saldo</button>
    </div>

    {showNomadForm&&(
      <div style={{background:"#0f172a",borderRadius:12,padding:"12px",marginBottom:10,border:"1px solid "+(nomadFormTipo==="gasto"?"#ef444433":"#22c55e33")}}>
        <div style={{fontSize:11,fontWeight:700,color:nomadFormTipo==="gasto"?"#f87171":"#4ade80",marginBottom:10}}>
          {nomadFormTipo==="gasto"?"🛍️ Novo Gasto":"💵 Adicionar Saldo"}
        </div>
        <input
          placeholder={nomadFormTipo==="gasto"?"Ex: Sorvete na Main St, Ingresso Magic Kingdom...":"Ex: Depósito, reembolso..."}
          value={nomadFormDesc}
          onChange={e=>setNomadFormDesc(e.target.value)}
          style={{...CS.input,marginBottom:8}}
        />
        <div style={{display:"flex",gap:8,marginBottom:8}}>
          <input
            type="number"
            placeholder="Valor"
            value={nomadFormValor}
            onChange={e=>setNomadFormValor(e.target.value)}
            style={{...CS.input,flex:2}}
          />
          <select value={nomadFormMoeda} onChange={e=>setNomadFormMoeda(e.target.value)} style={{...CS.input,flex:1,padding:"8px 6px"}}>
            <option value="USD">US$</option>
            <option value="BRL">R$</option>
          </select>
        </div>
        {nomadFormValor&&(
          <div style={{background:"#082f49",borderRadius:8,padding:"7px 10px",marginBottom:8,fontSize:11,color:"#7dd3fc"}}>
            {nomadFormMoeda==="USD"
              ?"US$ "+Number(nomadFormValor).toFixed(2)+" = "+fmt(Number(nomadFormValor)*nomadCotacao)
              :fmt(Number(nomadFormValor))+" = US$ "+(Number(nomadFormValor)/nomadCotacao).toFixed(2)
            }
            {" · Cotação: R$ "+nomadCotacao.toFixed(4)}
          </div>
        )}
        <div style={{display:"flex",gap:8}}>
          <button onClick={()=>{
            if(!nomadFormValor)return;
            const valorUSD=nomadFormMoeda==="USD"?Number(nomadFormValor):Number(nomadFormValor)/nomadCotacao;
            setNomadLancamentos(prev=>[{
              id:Date.now(),tipo:nomadFormTipo,desc:nomadFormDesc||"Sem descrição",
              valorUSD,valorOriginal:Number(nomadFormValor),moeda:nomadFormMoeda,
              cotacao:nomadCotacao,data:new Date().toLocaleDateString("pt-BR")
            },...prev]);
            setNomadFormDesc("");setNomadFormValor("");setShowNomadForm(false);
          }} style={{...CS.btnGreen,flex:1,background:nomadFormTipo==="gasto"?"#7f1d1d":"#14532d",color:nomadFormTipo==="gasto"?"#fca5a5":"#86efac"}}>Salvar</button>
          <button onClick={()=>setShowNomadForm(false)} style={CS.btnGray}>Cancelar</button>
        </div>
      </div>
    )}

    {nomadLancamentos.length>0&&(
      <div>
        <div style={{fontSize:9,color:"#38bdf8",fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",marginBottom:8}}>Histórico da viagem</div>
        <div style={{display:"flex",flexDirection:"column",gap:5,maxHeight:320,overflowY:"auto"}}>
          {nomadLancamentos.map(l=>(
            <div key={l.id} style={{background:"#0f172a",borderRadius:10,padding:"9px 12px",border:"1px solid "+(l.tipo==="gasto"?"#ef444422":"#22c55e22"),display:"flex",alignItems:"center",gap:8}}>
              <div style={{fontSize:16,flexShrink:0}}>{l.tipo==="gasto"?"🛍️":"💵"}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:12,fontWeight:700,color:"#e2e8f0",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{l.desc}</div>
                <div style={{fontSize:9,color:"#475569",marginTop:1}}>{l.data} · cotação R$ {l.cotacao.toFixed(4)}</div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div style={{fontSize:13,fontWeight:900,color:l.tipo==="gasto"?"#f87171":"#4ade80"}}>
                  {l.tipo==="gasto"?"-":"+"}{l.moeda==="USD"?"US$":"R$"} {l.valorOriginal.toFixed(2)}
                </div>
                <div style={{fontSize:9,color:"#475569"}}>US$ {l.valorUSD.toFixed(2)}</div>
              </div>
              <button onClick={()=>setNomadLancamentos(prev=>prev.filter(x=>x.id!==l.id))} style={{background:"none",border:"none",color:"#334155",cursor:"pointer",fontSize:16,padding:0,flexShrink:0}}>×</button>
            </div>
          ))}
        </div>
        <div style={{background:"#082f49",borderRadius:10,padding:"10px 12px",marginTop:8,border:"1px solid #164e63",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontSize:11,color:"#7dd3fc",fontWeight:700}}>Saldo restante</span>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:16,fontWeight:900,color:saldoAtual>0?"#38bdf8":"#f87171"}}>US$ {saldoAtual.toFixed(2)}</div>
            <div style={{fontSize:10,color:"#475569"}}>{fmt(saldoReais)}</div>
          </div>
        </div>
      </div>
    )}

    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginTop:8}}>
      <div style={{background:"#0f172a",borderRadius:8,padding:"8px 10px"}}><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Cotação base</div><div style={{fontSize:13,fontWeight:700,color:"#7dd3fc"}}>R$ {nomadCotacao.toFixed(4)}</div></div>
      <div style={{background:"#0f172a",borderRadius:8,padding:"8px 10px"}}><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Gastos totais</div><div style={{fontSize:13,fontWeight:700,color:"#f87171"}}>-US$ {totalGastos.toFixed(2)}</div></div>
    </div>
  </div>
</div>
);})()}
<div style={{...CS.card,marginTop:10}}><div style={CS.secLabel}>Visão Anual 2026</div>
<div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:12,marginTop:8}}>
<div style={{background:"#0f172a",borderRadius:8,padding:"8px 10px"}}><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Receita total</div><div style={{fontSize:13,fontWeight:800,color:"#22c55e"}}>{fmt(totalReceitaAno)}</div></div>
<div style={{background:"#0f172a",borderRadius:8,padding:"8px 10px"}}><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Despesa total</div><div style={{fontSize:13,fontWeight:800,color:"#ef4444"}}>{fmt(totalDespesaAno)}</div></div>
<div style={{background:"#0f172a",borderRadius:8,padding:"8px 10px"}}><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Saldo anual</div><div style={{fontSize:13,fontWeight:800,color:saldoAno>=0?"#22c55e":"#ef4444"}}>{fmt(saldoAno)}</div></div>
</div>
<GraficoAnual dadosAnuais={dadosAnuais}/>
<div style={{marginTop:10}}>{dadosAnuais.map((d,i)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"4px 0",borderBottom:"1px solid #1e293b"}}><span style={{fontSize:11,color:d.futuro?"#64748b":"#94a3b8",fontWeight:d.futuro?400:600}}>{d.label}{d.futuro?" ·proj":""}</span><span style={{fontSize:11,color:"#22c55e"}}>{fmt(d.receita)}</span><span style={{fontSize:11,color:"#ef4444"}}>{fmt(d.despesa)}</span><span style={{fontSize:11,fontWeight:700,color:d.saldo>=0?"#22c55e":"#ef4444"}}>{d.saldo>=0?"+":""}{fmt(d.saldo)}</span></div>))}</div>
</div>
<div style={{...CS.card,marginTop:10}}><div style={CS.secLabel}>Despesas por categoria — {MESES_FULL[mes]}</div>
{Object.entries(despMes.reduce((acc,d)=>{acc[d.categoria]=(acc[d.categoria]||0)+Number(d.valor);return acc;},{})).sort((a,b)=>b[1]-a[1]).map(([cat,val])=>(<div key={cat} style={{marginTop:10}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}><span style={{fontSize:12,color:"#cbd5e1"}}>{cat}</span><span style={{fontSize:12,fontWeight:700,color:CAT_CORES[cat]||"#9ca3af"}}>{fmt(val)}</span></div><div style={{background:"#0f172a",borderRadius:99,height:5}}><div style={{height:"100%",width:Math.min(100,(val/(totalDesp||1))*100)+"%",background:CAT_CORES[cat]||"#9ca3af",borderRadius:99}}/></div></div>))}
</div>
</div>)}

{tab==="agenda"&&(<div>
<div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:14}}>{[{label:"Esperado",val:fmt(recEsperada),color:"#22c55e"},{label:"Recebido",val:fmt(recRecebida),color:"#3b82f6"},{label:"Pendente",val:fmt(recPendente),color:"#f59e0b"}].map(c=>(<div key={c.label} style={{background:"#1e293b",borderRadius:10,padding:"10px",border:"1px solid "+c.color+"22"}}><div style={{fontSize:9,color:"#64748b",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:2}}>{c.label}</div><div style={{fontSize:13,fontWeight:900,color:c.color}}>{c.val}</div></div>))}</div>
<div style={{background:"#0f172a",borderRadius:99,height:7,overflow:"hidden",marginBottom:4}}><div style={{height:"100%",width:Math.min(100,(recRecebida/(recEsperada||1))*100)+"%",background:"linear-gradient(90deg,#22c55e,#16a34a)",borderRadius:99,transition:"width .5s"}}/></div>
<div style={{fontSize:10,color:"#64748b",textAlign:"right",marginBottom:14}}>{Math.round((recRecebida/(recEsperada||1))*100)}% recebido</div>
{!temAgenda?(<div style={{...CS.card,color:"#64748b",fontSize:13}}>Agenda disponível a partir de junho/2026.</div>):(<>
{!ehLiquidado&&(<div style={{marginBottom:14}}>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}><div style={{...CS.secLabel,marginTop:0}}>⚡ Avulsas{avulsasMes.length>0?" · "+avulsasMes.length:""}</div><button onClick={()=>setShowAvulsaForm(v=>!v)} style={{...CS.btnGreen,padding:"5px 12px",fontSize:11}}>+ Avulsa</button></div>
{showAvulsaForm&&(<div style={{...CS.card,marginBottom:10,border:"1px solid #22c55e44"}}><div style={{fontSize:12,fontWeight:700,color:"#22c55e",marginBottom:8}}>Encaixar Paciente Avulsa</div><input placeholder="Nome" value={ndp.nome} onChange={e=>setNdp(p=>({...p,nome:e.target.value}))} style={CS.input}/><select value={ndp.valor} onChange={e=>setNdp(p=>({...p,valor:Number(e.target.value)}))} style={{...CS.input,marginTop:6}}><option value={340}>R$ 340/sessão</option><option value={330}>R$ 330/sessão</option><option value={320}>R$ 320/sessão</option></select><input placeholder="Obs." value={ndp.obs} onChange={e=>setNdp(p=>({...p,obs:e.target.value}))} style={{...CS.input,marginTop:6}}/><div style={{display:"flex",gap:8,marginTop:8}}><button onClick={addAvulsa} style={CS.btnGreen}>Salvar</button><button onClick={()=>setShowAvulsaForm(false)} style={CS.btnGray}>Cancelar</button></div></div>)}
{avulsasMes.map(a=>{const chave="av_"+a.id;const pago=ehLiquidado||statusMes[chave]?.recebido;return(<div key={a.id} style={{...CS.row,marginBottom:5,border:"1px solid #f59e0b22"}}><div style={{width:30,height:30,borderRadius:"50%",background:"#2d2507",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#f59e0b",flexShrink:0}}>{a.nome.charAt(0)}</div><div style={{flex:1}}><div style={{fontSize:13,fontWeight:700,color:"#fde68a"}}>{a.nome}</div>{a.obs&&<div style={{fontSize:10,color:"#92400e"}}>{a.obs}</div>}</div><div style={{textAlign:"right",flexShrink:0}}><div style={{fontSize:13,fontWeight:700,color:pago?"#22c55e":"#f59e0b"}}>{fmt(a.valor)}</div><div style={{display:"flex",gap:3,marginTop:3,justifyContent:"flex-end"}}><button onClick={()=>toggle(null,chave)} style={{...CS.btnTiny,background:pago?"#14532d":"#1e293b",color:pago?"#22c55e":"#94a3b8",minWidth:56}}>{pago?"✓ Pago":"Pendente"}</button><button onClick={()=>setAvulsas(prev=>({...prev,[mk]:(prev[mk]||[]).filter(x=>x.id!==a.id)}))} style={{...CS.btnTiny,color:"#ef4444"}}>×</button></div></div></div>);})}
</div>)}
<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
<div style={{display:"flex",gap:5,flexWrap:"wrap"}}>{["todos","seg","ter","qua","qui","sex"].map(d=>(<button key={d} onClick={()=>setFiltroAgenda(d)} style={{padding:"5px 11px",borderRadius:20,border:"none",cursor:"pointer",fontSize:11,fontWeight:700,background:filtroAgenda===d?"#22c55e":"#1e293b",color:filtroAgenda===d?"#0f172a":"#94a3b8"}}>{d==="todos"?"Todos":DIAS_LABEL[d]}</button>))}</div>
{!ehHistorico&&<button onClick={()=>setShowAddPacFixa(v=>!v)} style={{...CS.btnGreen,padding:"5px 10px",fontSize:11,background:"#4c1d95",color:"#c4b5fd"}}>+ Paciente Fixa</button>}
</div>
{showAddPacFixa&&!ehHistorico&&(<div style={{...CS.card,marginBottom:12,border:"1px solid #7c3aed44"}}><div style={{fontSize:12,fontWeight:700,color:"#c4b5fd",marginBottom:10}}>Nova Paciente Fixa</div><input placeholder="Nome" value={newPacFixa.nome} onChange={e=>setNewPacFixa(p=>({...p,nome:e.target.value}))} style={CS.input}/><select value={newPacFixa.valor} onChange={e=>setNewPacFixa(p=>({...p,valor:Number(e.target.value)}))} style={{...CS.input,marginTop:6}}>
<option value={340}>R$ 340/sessão</option>
<option value={330}>R$ 330/sessão</option>
<option value={320}>R$ 320/sessão</option>
</select><div style={{display:"flex",gap:6,marginTop:6}}><select value={newPacFixa.dia} onChange={e=>setNewPacFixa(p=>({...p,dia:e.target.value}))} style={{...CS.input,flex:1}}><option value="seg">Segunda</option><option value="ter">Terça</option><option value="qua">Quarta</option><option value="qui">Quinta</option><option value="sex">Sexta</option></select><select value={newPacFixa.horario} onChange={e=>setNewPacFixa(p=>({...p,horario:e.target.value}))} style={{...CS.input,flex:1}}>{["07h","08h","09h","10h","11h","12h","13h","14h","15h","16h","17h","18h"].map(h=><option key={h} value={h}>{h}</option>)}</select></div><div style={{display:"flex",gap:6,marginTop:6}}>{["Presencial","Online","Híbrido"].map(m=>(<button key={m} onClick={()=>setNewPacFixa(p=>({...p,modalidade:m}))} style={{flex:1,padding:"6px 0",borderRadius:8,border:"none",cursor:"pointer",fontSize:11,fontWeight:700,background:newPacFixa.modalidade===m?(m==="Presencial"?"#14532d":m==="Online"?"#1e3a5f":"#78350f"):"#1e293b",color:newPacFixa.modalidade===m?"#fff":"#64748b"}}>{m}</button>))}</div><div style={{display:"flex",gap:8,marginTop:10}}><button onClick={addPacFixa} style={{...CS.btnGreen,background:"#4c1d95",color:"#c4b5fd"}}>Adicionar</button><button onClick={()=>setShowAddPacFixa(false)} style={CS.btnGray}>Cancelar</button></div></div>)}
{Object.entries(agenda||{}).filter(([dia])=>filtroAgenda==="todos"||filtroAgenda===dia).map(([dia,pacs])=>pacs.length===0?null:(<div key={dia} style={{marginBottom:18}}>
{(()=>{const totalMes=pacs.reduce((s,p)=>{const st=statusMes[p._nomeOriginal||p.nome]||{};return s+Math.max(0,(p.sessoes||1)+(st.ajuste??0))*p.valor;},0);const val1=pacs.reduce((s,p)=>s+p.valor,0);return(<div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}><div><div style={{fontSize:10,fontWeight:700,letterSpacing:2,textTransform:"uppercase",color:DIAS_COR[dia]}}>{DIAS_LABEL[dia]}feira · {pacs.length} pac</div><div style={{display:"flex",gap:8,marginTop:3}}><div style={{fontSize:10,color:"#64748b",background:"#0f172a",borderRadius:6,padding:"2px 7px"}}>1 dia: {fmt(val1)}</div><div style={{fontSize:10,color:"#22c55e",background:"#0f172a",borderRadius:6,padding:"2px 7px"}}>mês: {fmt(totalMes)}</div></div></div><div style={{fontSize:12,fontWeight:800,color:"#22c55e"}}>{fmt(totalMes)}</div></div>);})()}
{(()=>{const feriados=feriadosDoDia(dia,ano,mes);return feriados.length>0?(<div style={{marginBottom:8}}>{feriados.map((f,fi)=>(<div key={fi} style={{background:"#1a0a00",borderRadius:8,padding:"5px 10px",marginBottom:4,display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:11}}>🚫</span><span style={{fontSize:11,color:"#f97316"}}>{f.data} — {f.nome}: −1 sessão</span></div>))}</div>):null;})()}
{[...pacs].sort((a,b)=>(a.horario||"").localeCompare(b.horario||"")).map(p=>{const nomeOrig=p._nomeOriginal||p.nome;const st=statusMes[nomeOrig]||{};const aj=st.ajuste??0;const pago=ehLiquidado||st.recebido;const sess=ehHistorico?1:Math.max(0,(p.sessoes||1)+aj);const mc=modCor(p.modalidade);return(<div key={nomeOrig} style={{...CS.row,marginBottom:5,flexDirection:"column",alignItems:"stretch",gap:0}}><div style={{display:"flex",alignItems:"center",gap:7}}><div style={{fontSize:11,fontWeight:800,color:"#475569",width:28,flexShrink:0}}>{p.horario}</div><div style={{width:7,height:7,borderRadius:"50%",background:mc,flexShrink:0}}/><div style={{flex:1,minWidth:0}}><div style={{fontSize:13,fontWeight:700,color:"#e2e8f0",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.nome}</div><div style={{display:"flex",alignItems:"center",gap:4,marginTop:1}}><button onClick={()=>{if(!ehHistorico)toggleModalidadePac(nomeOrig);}} style={{display:"flex",alignItems:"center",gap:3,background:"none",border:"none",cursor:ehHistorico?"default":"pointer",padding:0}}><div style={{width:7,height:7,borderRadius:"50%",background:mc,flexShrink:0}}/><span style={{fontSize:10,color:mc,fontWeight:600}}>{p.modalidade}</span></button><span style={{fontSize:10,color:"#334155"}}>·</span><span style={{fontSize:10,color:"#475569"}}>{sess}× · R${p.valor}</span></div></div><div style={{textAlign:"right",flexShrink:0}}><div style={{fontSize:13,fontWeight:700,color:pago?"#22c55e":"#f59e0b"}}>{fmt(sess*p.valor)}</div><div style={{display:"flex",gap:2,marginTop:3,justifyContent:"flex-end"}}>{!ehHistorico&&!ehLiquidado&&<><button onClick={()=>ajustar(nomeOrig,-1)} style={CS.btnTiny}>−1</button><button onClick={()=>ajustar(nomeOrig,+1)} style={{...CS.btnTiny,color:"#22c55e"}}>+1</button></>}{!ehLiquidado&&<button onClick={()=>toggle(nomeOrig)} style={{...CS.btnTiny,background:pago?"#14532d":"#1e293b",color:pago?"#22c55e":"#94a3b8",minWidth:50}}>{pago?"✓":"Pagar"}</button>}<button onClick={()=>abrirEdicaoPac(p)} style={{...CS.btnTiny,color:"#64748b",padding:"3px 5px"}}>✏️</button>{!ehHistorico&&<button onClick={()=>{if(window.confirm("Remover "+p.nome+"?"))deletePacFixa(nomeOrig);}} style={{...CS.btnTiny,color:"#ef4444",padding:"3px 5px"}}>🗑</button>}</div></div></div>{p.obs&&<div style={{marginTop:4,marginLeft:42,fontSize:10,color:"#f59e0b",background:"#1a1500",borderRadius:5,padding:"3px 7px"}}>📝 {p.obs}</div>}</div>);})}
</div>))}
</>)}
</div>)}
{tab==="despesas"&&(<div>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}><div><div style={{fontSize:11,color:"#64748b"}}>{despMes.length} lançamentos</div><div style={{fontSize:18,fontWeight:900,color:"#ef4444"}}>{fmt(totalDesp)}</div>{!ehLiquidado&&<div style={{fontSize:11,color:"#22c55e",marginTop:2}}>✅ {fmt(totalDespPago)} pago · ⏳ {fmt(totalDesp-totalDespPago)} pendente</div>}</div><div style={{display:"flex",gap:6}}><button onClick={()=>setShowBuscaDespesas(v=>!v)} style={{...CS.btnTiny,color:showBuscaDespesas?"#f59e0b":"#94a3b8",background:showBuscaDespesas?"#1a1500":"#1e293b",padding:"5px 9px"}}>🔍</button>{!ehLiquidado&&<button onClick={()=>setShowDespForm(true)} style={{...CS.btnGreen,background:"#7f1d1d",color:"#fca5a5"}}>+ Despesa</button>}</div></div>
{showBuscaDespesas&&(<div style={{...CS.card,marginBottom:10,border:"1px solid #f59e0b33"}}><div style={{fontSize:11,fontWeight:700,color:"#f59e0b",marginBottom:8}}>🔍 Buscar — {MESES_FULL[mes]}</div><input placeholder="Ex: Faxina, Itaú..." value={buscaDespesas} onChange={e=>setBuscaDespesas(e.target.value)} style={CS.input}/>{buscaDespesas.trim().length>1&&(<div style={{marginTop:8}}>{(()=>{const res=despMes.filter(d=>d.nome.toLowerCase().includes(buscaDespesas.toLowerCase()));const total=res.reduce((s,d)=>s+Number(d.valor),0);return(<><div style={{fontSize:10,color:"#64748b",marginBottom:4}}>{res.length} resultado(s) · <span style={{color:"#f59e0b",fontWeight:700}}>{fmt(total)}</span></div>{res.map((d,i)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderTop:"1px solid #1e293b"}}><span style={{fontSize:11,color:"#e2e8f0"}}>{d.nome}</span><span style={{fontSize:11,fontWeight:700,color:"#ef4444"}}>{fmt(d.valor)}</span></div>))}</>);})()}</div>)}</div>)}
{showDespForm&&(<div style={{...CS.card,marginBottom:12,border:"1px solid #ef444444"}}><div style={{fontSize:12,fontWeight:700,color:"#ef4444",marginBottom:10}}>Nova Despesa</div><input placeholder="Descrição" value={nde.nome} onChange={e=>setNde(d=>({...d,nome:e.target.value}))} style={CS.input}/><input type="number" placeholder="Valor" value={nde.valor} onChange={e=>setNde(d=>({...d,valor:e.target.value}))} style={{...CS.input,marginTop:8}}/><select value={nde.categoria} onChange={e=>setNde(d=>({...d,categoria:e.target.value}))} style={{...CS.input,marginTop:8}}>{Object.keys(CAT_CORES).map(c=><option key={c} value={c}>{c}</option>)}</select><div style={{display:"flex",gap:8,marginTop:10}}><button onClick={addDesp} style={{...CS.btnGreen,background:"#7f1d1d",color:"#fca5a5"}}>Salvar</button><button onClick={()=>setShowDespForm(false)} style={CS.btnGray}>Cancelar</button></div></div>)}
<div style={{display:"flex",flexDirection:"column",gap:5}}>
{despMes.map((d,i)=>{const pago=despEstaPaga(d);return(<div key={d._id||i} style={{...CS.row,flexDirection:"column",alignItems:"stretch",gap:0,border:d.autoCartao?"1px solid #3b82f633":CS.row.border}}><div style={{display:"flex",alignItems:"center",gap:7}}><div style={{width:8,height:8,borderRadius:"50%",background:CAT_CORES[d.categoria]||"#9ca3af",flexShrink:0}}/><div style={{flex:1}}><div style={{fontSize:13,color:"#e2e8f0"}}>{d.nome}</div><div style={{fontSize:10,color:CAT_CORES[d.categoria]||"#9ca3af"}}>{d.categoria}{d.tipo==="fixa"?" · fixa":""}</div></div><div style={{display:"flex",alignItems:"center",gap:5,flexShrink:0}}><div style={{fontSize:13,fontWeight:700,color:pago?"#22c55e":"#ef4444"}}>{fmt(d.valor)}</div>{!ehLiquidado&&<button onClick={()=>{if(d.tipo==="fixa"){toggleDesp(d._id);}else{const orig=despExtraMes.find(x=>"var_"+x.id===d._id);if(orig)toggleDespVar(orig.id);else toggleDesp(d._id);}}} style={{...CS.btnTiny,background:pago?"#14532d":"#1e293b",color:pago?"#22c55e":"#94a3b8",minWidth:48}}>{pago?"✓":"Pagar"}</button>}<button onClick={()=>abrirEdicaoDesp(d)} style={{...CS.btnTiny,color:"#94a3b8",padding:"3px 5px"}}>✏️</button>{d.tipo!=="fixa"&&!ehHistorico&&!d.autoCartao&&<button onClick={()=>setDespExtra(prev=>({...prev,[mk]:(prev[mk]||[]).filter(x=>x.id!==d.id)}))} style={{background:"none",border:"none",color:"#475569",cursor:"pointer",fontSize:16,padding:0}}>×</button>}</div></div>{!ehHistorico&&d.tipo==="fixa"&&d.venc&&<div style={{marginTop:3,marginLeft:15,fontSize:10,color:"#475569"}}>📅 Vence: {d.venc}</div>}</div>);})}
</div>
</div>)}
{tab==="cartao"&&(<div>
<div style={{background:"linear-gradient(135deg,#1e3a5f,#0f172a)",borderRadius:14,padding:"14px 16px",marginBottom:14,border:"1px solid #3b82f644"}}><div style={{fontSize:8,color:"#60a5fa",letterSpacing:2,textTransform:"uppercase",fontWeight:700}}>Itaú Personnalité · VISA Infinite</div><div style={{fontSize:17,fontWeight:900,color:"#f8fafc",marginTop:2}}>Cartão Itaú ····0475</div><div style={{display:"flex",gap:10,marginTop:10}}><div style={{flex:1}}><div style={{fontSize:9,color:"#64748b"}}>Jan–Jun pago</div><div style={{fontSize:13,fontWeight:800,color:"#22c55e"}}>{fmt(Object.values(faturasItauHist).reduce((s,f)=>s+f.total,0))}</div></div><div style={{flex:1}}><div style={{fontSize:9,color:"#64748b"}}>Fatura {MESES_SHORT[mes]}</div><div style={{fontSize:13,fontWeight:800,color:"#3b82f6"}}>{fmt(totalFaturaItauMes)}</div></div></div></div>
<div style={CS.secLabel}>Faturas Pagas — Jan a Jun/26</div>
<div style={{display:"flex",flexDirection:"column",gap:6,marginTop:6,marginBottom:20}}>
{Object.entries(faturasItauHist).map(([mkF,f])=>(<div key={mkF} style={CS.row}><div style={{width:36,height:36,borderRadius:10,background:"#1e3a5f",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:800,color:"#3b82f6",flexShrink:0}}>{MESES_SHORT[parseInt(mkF.split("-")[1])-1]}</div><div style={{flex:1}}><div style={{fontSize:13,fontWeight:700,color:"#e2e8f0"}}>{f.label}</div><div style={{fontSize:10,color:"#475569"}}>Venc: {f.venc} · {f.pago?"Pago ✓":"Pendente"}</div></div><div style={{textAlign:"right",flexShrink:0}}><div style={{fontSize:14,fontWeight:900,color:"#22c55e"}}>{fmt(f.total)}</div><button onClick={()=>abrirEditFatHist(mkF)} style={{...CS.btnTiny,marginTop:4,color:"#3b82f6"}}>✏️ Editar</button></div></div>))}
</div>
{!temFaturaHist&&(<div>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}><div><div style={CS.secLabel}>Fatura {MESES_FULL[mes]}/{ano}</div><div style={{fontSize:11,color:"#64748b"}}>Vence 09/{String(mes+1).padStart(2,"0")}</div></div><div style={{textAlign:"right"}}><div style={{fontSize:9,color:"#64748b"}}>Total banco</div><div style={{fontSize:16,fontWeight:900,color:"#3b82f6"}}>{fmt(totalFaturaItauMes)}</div></div></div>
{parcelasAutoMes.length>0&&(<div style={{marginBottom:14}}><div style={{...CS.secLabel,color:"#6366f1"}}>📦 Parcelas em andamento</div><div style={{display:"flex",flexDirection:"column",gap:4,marginTop:6}}>{parcelasAutoMes.map((p,i)=>(<div key={i} style={{...CS.row,padding:"7px 10px",border:"1px solid #6366f122"}}><div style={{flex:1}}><div style={{fontSize:12,color:"#e2e8f0"}}>{p.desc}</div><div style={{fontSize:10,color:"#6366f1"}}>Parcela {p.parcelaAtual}/{p.totalParcelas}</div></div><div style={{fontSize:12,fontWeight:700,color:"#a5b4fc"}}>{fmt(p.valorMensal)}</div></div>))}<div style={{...CS.row,padding:"7px 10px",background:"#1e1b4b",border:"1px solid #6366f144"}}><div style={{flex:1,fontSize:12,fontWeight:700,color:"#a5b4fc"}}>Subtotal parcelas</div><div style={{fontSize:13,fontWeight:900,color:"#6366f1"}}>{fmt(parcelasAutoMes.reduce((s,p)=>s+p.valorMensal,0))}</div></div></div></div>)}
<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
<div><div style={{...CS.secLabel,color:"#f59e0b"}}>🧾 Lançamentos avulsos</div><div style={{fontSize:10,color:"#64748b"}}>{itensCartaoMes.length} itens · {fmt(totalItensCartaoMes)}</div></div>
<div style={{display:"flex",gap:6}}><button onClick={()=>setShowBuscaCartao(v=>!v)} style={{...CS.btnTiny,color:showBuscaCartao?"#f59e0b":"#94a3b8",background:showBuscaCartao?"#1a1500":"#1e293b",padding:"5px 9px"}}>🔍</button><button onClick={()=>setShowAddFatItem(true)} style={{...CS.btnGreen,background:"#1e3a5f",color:"#93c5fd",padding:"5px 10px",fontSize:11}}>+ Item</button></div>
</div>
{showBuscaCartao&&(<div style={{...CS.card,marginBottom:10,border:"1px solid #f59e0b33"}}><div style={{fontSize:11,fontWeight:700,color:"#f59e0b",marginBottom:8}}>🔍 Buscar lançamento</div><input placeholder="Ex: Uber, iFood..." value={buscaCartao} onChange={e=>setBuscaCartao(e.target.value)} style={CS.input}/><div style={{display:"flex",gap:5,marginTop:8}}>{[["mes","Este mês"],["3m","3 meses"],["ano","Ano"]].map(([v,l])=>(<button key={v} onClick={()=>setBuscaCartaoPeriodo(v)} style={{flex:1,padding:"5px 0",borderRadius:8,border:"none",cursor:"pointer",fontSize:10,fontWeight:700,background:buscaCartaoPeriodo===v?"#f59e0b":"#0f172a",color:buscaCartaoPeriodo===v?"#0f172a":"#64748b"}}>{l}</button>))}</div>{buscaCartao.trim().length>1&&(<div style={{marginTop:10}}>{(()=>{const todos=Object.entries(faturasItau);const hoje=new Date();const res=todos.flatMap(([mkB,itens])=>{const [yB,mB]=mkB.split("-").map(Number);if(buscaCartaoPeriodo==="mes"&&mkB!==mk)return[];if(buscaCartaoPeriodo==="3m"&&new Date(yB,mB-1,1)<new Date(hoje.getFullYear(),hoje.getMonth()-2,1))return[];if(buscaCartaoPeriodo==="ano"&&yB<hoje.getFullYear())return[];return itens.filter(i=>i.desc.toLowerCase().includes(buscaCartao.toLowerCase())).map(i=>({...i,mkB}));});const total=res.reduce((s,i)=>s+Number(i.valor),0);return(<><div style={{fontSize:10,color:"#64748b",marginBottom:6}}>{res.length} resultado(s) · <span style={{color:"#f59e0b",fontWeight:700}}>{fmt(total)}</span></div>{res.map((i,idx)=>(<div key={idx} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderTop:"1px solid #1e293b"}}><div><div style={{fontSize:11,color:"#e2e8f0"}}>{i.desc}</div><div style={{fontSize:9,color:"#475569"}}>{i.data} · {i.mkB}</div></div><div style={{fontSize:12,fontWeight:700,color:Number(i.valor)<0?"#22c55e":"#f59e0b"}}>{fmt(i.valor)}</div></div>))}</>);})()}</div>)}</div>)}
{showAddFatItem&&(<div style={{...CS.card,marginBottom:12,border:"1px solid #3b82f644"}}><div style={{fontSize:12,fontWeight:700,color:"#3b82f6",marginBottom:10}}>Novo Lançamento</div><input placeholder="Data DD/MM" value={newFatItem.data} onChange={e=>setNewFatItem(p=>({...p,data:maskData(e.target.value)}))} style={CS.input} maxLength={5} inputMode="numeric"/><input placeholder="Descrição" value={newFatItem.desc} onChange={e=>setNewFatItem(p=>({...p,desc:e.target.value}))} style={{...CS.input,marginTop:8}}/><input type="number" placeholder="Valor total (R$)" value={newFatItem.valor} onChange={e=>setNewFatItem(p=>({...p,valor:e.target.value}))} style={{...CS.input,marginTop:8}}/><button onClick={()=>setNewFatItemParc(v=>v>1?1:2)} style={{...CS.btnTiny,marginTop:8,width:"100%",padding:"7px",background:newFatItemParc>1?"#1e1b4b":"#0f172a",color:newFatItemParc>1?"#a5b4fc":"#64748b",border:"1px solid "+(newFatItemParc>1?"#6366f144":"#334155"),fontSize:11,fontWeight:700}}>{newFatItemParc>1?"📦 Parcelado":"💳 À vista — clique para parcelar"}</button>{newFatItemParc>1&&(<div style={{marginTop:8}}><div style={{fontSize:10,color:"#64748b",marginBottom:5}}>Número de parcelas:</div><div style={{display:"flex",gap:4,flexWrap:"wrap"}}>{[2,3,4,5,6,7,8,9,10,11,12].map(n=>(<button key={n} onClick={()=>setNewFatItemParc(n)} style={{padding:"5px 8px",borderRadius:6,border:"none",cursor:"pointer",fontSize:11,fontWeight:700,background:newFatItemParc===n?"#6366f1":"#0f172a",color:newFatItemParc===n?"#fff":"#64748b"}}>{n}x</button>))}</div>{newFatItem.valor&&newFatItemParc>1&&<div style={{marginTop:8,background:"#1e1b4b",borderRadius:8,padding:"7px 10px"}}><div style={{fontSize:11,color:"#a5b4fc"}}>{newFatItemParc}x de <span style={{fontWeight:800,color:"#6366f1"}}>{fmt(Number(newFatItem.valor)/newFatItemParc)}</span></div><div style={{fontSize:9,color:"#64748b",marginTop:2}}>lançado em {newFatItemParc} faturas</div></div>}</div>)}<div style={{display:"flex",gap:8,marginTop:10}}><button onClick={()=>{if(!newFatItem.desc||!newFatItem.valor)return;const nParc=newFatItemParc;const valorTotal=Number(newFatItem.valor);const [yMk,mMk]=mk.split("-").map(Number);if(nParc>1){setFaturasItau(prev=>{const novo={...prev};for(let i=0;i<nParc;i++){const mM=(mMk-1+i)%12;const yM=yMk+Math.floor((mMk-1+i)/12);const kk=mkKey(yM,mM);novo[kk]=[...(novo[kk]||[]),{id:Date.now()+i,data:newFatItem.data,desc:newFatItem.desc+" ("+(i+1)+"/"+nParc+")",valor:Math.round(valorTotal/nParc*100)/100,ehParcela:true}];}return novo;});}else{setFaturasItau(prev=>({...prev,[mk]:[...(prev[mk]||[]),{id:Date.now(),data:newFatItem.data,desc:newFatItem.desc,valor:valorTotal,ehParcela:false}]}));}setNewFatItem({data:"",desc:"",valor:""});setNewFatItemParc(1);setShowAddFatItem(false);}} style={{...CS.btnGreen,background:"#1e3a5f",color:"#93c5fd"}}>Salvar</button><button onClick={()=>setShowAddFatItem(false)} style={CS.btnGray}>Cancelar</button></div></div>)}
{(()=>{const avista=itensCartaoMes.filter(i=>!i.ehParcela);const parcelados=itensCartaoMes.filter(i=>i.ehParcela);const byData={};avista.forEach(i=>{const d=i.data||"Sem data";if(!byData[d])byData[d]=[];byData[d].push(i);});const dias=Object.keys(byData).sort((a,b)=>b.localeCompare(a));return(<div><div style={{...CS.secLabel,color:"#f59e0b",marginBottom:8}}>💳 À Vista · {fmt(avista.reduce((s,i)=>s+Number(i.valor),0))}</div>{dias.map(data=>(<div key={data} style={{marginBottom:8}}><div style={{background:"#1e293b",borderRadius:8,padding:"6px 12px",marginBottom:4,border:"1px solid #334155",display:"flex",justifyContent:"space-between"}}><span style={{fontSize:12,fontWeight:800,color:"#60a5fa"}}>📅 {data}</span><span style={{fontSize:11,color:"#64748b"}}>{fmt(byData[data].reduce((s,i)=>s+Number(i.valor),0))}</span></div>{byData[data].map(item=>(<div key={item.id} style={{...CS.row,padding:"7px 12px",marginBottom:3,marginLeft:8}}><div style={{flex:1,fontSize:12,color:"#e2e8f0",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.desc}</div><div style={{display:"flex",alignItems:"center",gap:6,flexShrink:0}}><div style={{fontSize:12,fontWeight:700,color:Number(item.valor)<0?"#22c55e":"#f59e0b"}}>{fmt(item.valor)}</div><button onClick={()=>abrirEditFatItem(mk,item)} style={{...CS.btnTiny,color:"#3b82f6",padding:"2px 5px"}}>✏️</button><button onClick={()=>deleteFatItem(mk,item.id)} style={{background:"none",border:"none",color:"#475569",cursor:"pointer",fontSize:14,padding:0}}>×</button></div></div>))}</div>))}{parcelados.length>0&&(<div style={{marginTop:10}}><div style={{...CS.secLabel,color:"#6366f1",marginBottom:8}}>📦 Parcelados · {fmt(parcelados.reduce((s,i)=>s+Number(i.valor),0))}</div>{parcelados.map(item=>(<div key={item.id} style={{...CS.row,padding:"7px 12px",marginBottom:3,border:"1px solid #6366f122"}}><div style={{flex:1}}><div style={{fontSize:12,color:"#e2e8f0"}}>{item.desc}</div><div style={{fontSize:10,color:"#6366f1"}}>{item.data}</div></div><div style={{display:"flex",alignItems:"center",gap:6}}><div style={{fontSize:12,fontWeight:700,color:"#a5b4fc"}}>{fmt(item.valor)}</div><button onClick={()=>abrirEditFatItem(mk,item)} style={{...CS.btnTiny,color:"#3b82f6",padding:"2px 5px"}}>✏️</button><button onClick={()=>deleteFatItem(mk,item.id)} style={{background:"none",border:"none",color:"#475569",cursor:"pointer",fontSize:14,padding:0}}>×</button></div></div>))}</div>)}{itensCartaoMes.length===0&&<div style={{...CS.card,color:"#64748b",fontSize:12}}>Sem lançamentos. Toque em + Item.</div>}</div>);})()}
<div style={{marginTop:20}}><div style={CS.secLabel}>Próximas faturas Itaú</div><div style={{display:"flex",flexDirection:"column",gap:5,marginTop:6}}>{Object.entries(PREVISAO_FATURA_MES).filter(([m])=>m>mk).slice(0,6).map(([m,val])=>{const [yy,mm]=m.split("-").map(Number);return(<div key={m} style={CS.row}><div style={{width:36,height:36,borderRadius:10,background:"#2d1e0f",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:800,color:"#f59e0b",flexShrink:0}}>{MESES_SHORT[mm-1]}{yy===2027?"/27":""}</div><div style={{flex:1}}><div style={{fontSize:12,fontWeight:600,color:"#94a3b8"}}>{MESES_FULL[mm-1]}/{yy}</div></div><div style={{fontSize:14,fontWeight:800,color:"#f59e0b"}}>{fmt(val)}</div></div>);})}</div></div>
</div>)}
<div style={{...CS.card,marginTop:16,border:"1px solid #ef444433"}}><div style={{fontSize:10,color:"#ef4444",fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",marginBottom:10}}>🔴 Cartão Santander ····2987 — Encerra set/26</div>{Object.entries(FATURAS_SANTANDER_CONF).map(([mkF,f])=>(<div key={mkF} style={{...CS.row,marginBottom:6,border:"1px solid "+(f.pago?"#22c55e22":"#ef444422")}}><div style={{flex:1}}><div style={{fontSize:13,fontWeight:700,color:f.pago?"#86efac":"#fca5a5"}}>{f.label}</div><div style={{fontSize:10,color:"#475569"}}>Vence: {f.venc}</div></div><div style={{textAlign:"right"}}><div style={{fontSize:15,fontWeight:900,color:f.pago?"#22c55e":"#ef4444"}}>{fmt(f.total)}</div><button onClick={()=>togglePagoStd(mkF)} style={{...CS.btnTiny,marginTop:4,color:f.pago?"#22c55e":"#ef4444",border:"1px solid "+(f.pago?"#22c55e44":"#ef444444")}}>{f.pago?"✓ Pago":"Marcar Pago"}</button></div></div>))}</div>
</div>)}
{tab==="projecao"&&(<div>
<div style={{fontSize:11,color:"#64748b",marginBottom:14}}>Projeção baseada nas pacientes fixas · feriados SJC incluídos</div>
{[["2026",dadosAnuais],["2027",dadosAnuais2027]].map(([y,dados])=>(<div key={y}>
<div style={{display:"flex",alignItems:"center",gap:10,margin:"4px 0 12px"}}><div style={{flex:1,height:1,background:"#1e293b"}}/><span style={{fontSize:11,color:"#22c55e",fontWeight:700,letterSpacing:2}}>{y}</span><div style={{flex:1,height:1,background:"#1e293b"}}/></div>
<div style={{...CS.card,marginBottom:14,border:"1px solid #22c55e33"}}><div style={{display:"flex",gap:12}}><div style={{flex:1,background:"#0f172a",borderRadius:8,padding:"8px"}}><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Receita proj.</div><div style={{fontSize:14,fontWeight:900,color:"#22c55e"}}>{fmt(dados.reduce((s,d)=>s+d.receita,0))}</div></div><div style={{flex:1,background:"#0f172a",borderRadius:8,padding:"8px"}}><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Despesa proj.</div><div style={{fontSize:14,fontWeight:900,color:"#ef4444"}}>{fmt(dados.reduce((s,d)=>s+d.despesa,0))}</div></div><div style={{flex:1,background:"#0f172a",borderRadius:8,padding:"8px"}}><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Saldo proj.</div><div style={{fontSize:14,fontWeight:900,color:dados.reduce((s,d)=>s+d.receita-d.despesa,0)>=0?"#22c55e":"#ef4444"}}>{fmt(dados.reduce((s,d)=>s+d.receita-d.despesa,0))}</div></div></div></div>
{dados.map((d,i)=>{const sal=d.receita-d.despesa;const anoN=Number(y);return(<div key={i} style={{...CS.card,marginBottom:8,border:d.liq?"1px solid #22c55e44":"1px solid #1e293b"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}><div><div style={{fontSize:14,fontWeight:900,color:d.liq?"#22c55e":"#e2e8f0"}}>{d.label}/{y}{d.liq?" ✅":""}{d.futuro?" · proj.":""}</div><div style={{fontSize:10,color:"#64748b",marginTop:1}}>{getDiasAtendimentoMes(anoN,i).length} dias úteis</div></div><div style={{textAlign:"right"}}><div style={{fontSize:10,color:"#64748b"}}>Receita est.</div><div style={{fontSize:15,fontWeight:900,color:"#22c55e"}}>{fmt(d.receita)}</div></div></div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginTop:8}}><div style={{background:"#0f172a",borderRadius:8,padding:"6px 8px"}}><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Despesas</div><div style={{fontSize:12,fontWeight:700,color:"#ef4444"}}>{fmt(d.despesa)}</div></div><div style={{background:"#0f172a",borderRadius:8,padding:"6px 8px"}}><div style={{fontSize:9,color:"#64748b",marginBottom:2}}>Saldo</div><div style={{fontSize:12,fontWeight:700,color:sal>=0?"#22c55e":"#ef4444"}}>{fmt(sal)}</div></div></div></div>);})}
</div>))}
</div>)}
</div>
</div>
);
}