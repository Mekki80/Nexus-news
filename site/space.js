'use strict';
const SpaceCenter=(()=>{
 const sections={overview:'Tilannekuva',rockets:'Kantoraketit',starship:'Starship',human:'Miehitetyt lennot',moonmars:'Kuu ja Mars',satellites:'Satelliitit',technology:'Avaruusteknologia',science:'Tutkimus',europe:'Eurooppa',industry:'Avaruusteollisuus'};
 const patterns={
 rockets:/rocket|launch vehicle|booster|upper stage|fairing|reusab|kantoraket|laukaisualust|rakett|ariane|vega-c|electron|neutron|vulcan|new glenn|falcon 9|falcon heavy|spectrum/i,
 starship:/starship|super heavy|starbase/i,
 human:/astronaut|crewed|human spaceflight|space station|\biss\b|tiangong|crew dragon|starliner|orion|artemis|gateway|astronaut|miehitet|avaruusasem|avaruuskävel/i,
 moonmars:/\bmoon\b|lunar|\bmars\b|artemis|perseverance|curiosity|chandrayaan|chang['’ -]?e|lunar lander|kuuhun|kuun|kuuta|kuulento|kuulaske|marsin|marsia/i,
 satellites:/satellit|constellation|starlink|kuiper|oneweb|earth observation|remote sensing|orbital debris|space debris|avaruusromu|kaukokartoit|paikannus|galileo|copernicus/i,
 technology:/propulsion|engine|thruster|ion drive|nuclear propulsion|spacecraft|heat shield|thermal protection|in[- ]orbit servicing|docking|robotic arm|space habitat|solar sail|life support|3d print|additive manufacturing|rakettimoottor|lämpökil|avaruusalus|telakoin|työntövoim|aurinkopurje|elossapito/i,
 science:/telescope|observator|astronom|astrophys|exoplanet|black hole|cosmolog|planetary science|scientific mission|james webb|\bjwst\b|euclid|hubble|teleskoop|kaukoput|eksoplanee|tähtitie|must[aä] auko|avaruustutkim/i,
 europe:/\besa\b|european space|european launch|arianespace|ariane|vega-c|isar aerospace|rocket factory augsburg|andøya|andoya|saxavord|esrange|santa maria|eumetsat|copernicus|galileo|euroopan avaruus|eurooppalai|avaruusjärjestö|european spaceflight/i,
 industry:/contract|funding|investment|acquisition|merger|commercial|space economy|space industry|manufactur|startup|venture|sopimus|rahoit|investoin|yritys|teollis|kaupalli/i
 };
 function matches(x,k){if(x.category!=='space')return false;if(k==='overview')return true;if(k==='europe'&&x.topic_hint==='europe')return true;if(k==='science'&&x.kind==='research')return true;return patterns[k]?.test([x.title,x.fi_title,x.summary,x.fi_summary,x.source].join(' '))||false}
 let tab='overview',filter='all',sort='latest',query='',limit=20;
 const e=(tag,t,cl)=>{const n=document.createElement(tag);if(t!=null)n.textContent=t;if(cl)n.className=cl;return n};
 function link(t,url){const n=e('a',t);try{const u=new URL(url);if(['https:','http:'].includes(u.protocol))n.href=u.href}catch{}n.target='_blank';n.rel='noopener noreferrer';return n}
 function rowTime(t){let d=new Date(t);return Number.isFinite(d.getTime())?d.toLocaleString('fi-FI',{timeZone:'Europe/Helsinki',dateStyle:'short',timeStyle:'short'}):'Aika ei tiedossa'}
 function analysis(root,data){let p=e('section',null,'panel intelligence-report');p.append(e('div','NEXUS / SPACE INTELLIGENCE','report-kicker'),e('h3','Viimeisin tekoälyanalyysi'));let report=data.digest,rows=report?.sections?.space||[];
 if(!rows.length){p.append(e('p','Tekoälyanalyysi ei ole vielä saatavilla. Uutiskeskuksen muu sisältö toimii ilman Geminiä.','muted'));root.append(p);return}
 p.append(e('p','Laadittu '+rowTime(report.generated)+' · Valikoiduista RSS-otsikoista ja kuvauksista, ei itsenäinen varmennus.','muted'));if(Date.now()-Date.parse(report.generated)>86400000)p.append(e('p','Katsaus on yli vuorokauden vanha.','warning'));
 const names={havainto:'Havainto',merkitys:'Käytännön merkitys',muutos:'Muutos',epävarmuus:'Epävarmuus',propaganda:'Väitteet'};
 for(const row of rows){let r=e('div',null,'report-item space');r.append(e('div',names[row.type]||'Havainto','report-type'),e('p',row.text));let d=e('details');d.append(e('summary','Lähteet ('+row.sources.length+')'));for(const id of row.sources){let s=report.sources?.[id];if(s){let item=e('div',null,'source-item');item.append(e('div',s.source+' · '+rowTime(s.published),'muted'),link(s.title,s.url));d.append(item)}}r.append(d);p.append(r)}root.append(p)}
 function render(root,data,items,makeCard,collapse,openLaunches){
  root.replaceChildren();let top=e('section',null,'panel space-hub'),news=items.filter(x=>x.category==='space');
  top.append(e('div','SPACE / TECHNOLOGY INTELLIGENCE','report-kicker'),e('h3','Avaruusteknologian tilannekeskus'),e('p','Kantoraketit, avaruuslennot, satelliitit, tekniikka ja tutkimus.','muted'));
  let nav=e('div',null,'ai-tabs');for(const [k,name] of Object.entries(sections)){let b=e('button',null,k===tab?'active':'');b.append(e('span',name),e('small',String(collapse(news.filter(x=>matches(x,k))).length)));b.setAttribute('aria-pressed',String(k===tab));b.onclick=()=>{tab=k;limit=20;render(root,data,items,makeCard,collapse,openLaunches)};nav.append(b)}top.append(nav);let launch=e('button','Avaa laukaisukalenteri ja lähtölaskurit','digest-more space');launch.onclick=()=>openLaunches?.();top.append(launch);root.append(top);
  if(tab==='overview')analysis(root,data);
  if(tab==='europe'){let p=e('section',null,'panel');p.append(e('h3','Euroopan avaruustoiminta'),e('p','Eurooppalaiset hankkeet, ESA, kantoraketit ja avaruusteollisuus. Euroopan maaperän laukaisut ilman Kourouta löytyvät laukaisukalenterin Eurooppa-suodattimesta.','muted'));root.append(p)}
  let filters=e('div',null,'ai-filters'),input=e('input');input.type='search';input.placeholder='Hae tästä aiheesta…';input.value=query;input.setAttribute('aria-label','Hae avaruusuutisista');
  let select=e('select');select.setAttribute('aria-label','Lähdetyyppi');for(const [k,n] of [['all','Kaikki lähteet'],['official','Yritykset / viralliset'],['media','Mediat'],['research','Esijulkaisut']]){let o=e('option',n);o.value=k;select.append(o)}select.value=filter;
  let ordering=e('select');ordering.setAttribute('aria-label','Järjestä uutiset');for(const [k,n] of [['latest','Uusimmat'],['important','Merkittävimmät'],['personal','Sinulle'],['following','Seuratut aiheet']]){let o=e('option',n);o.value=k;ordering.append(o)}ordering.value=sort;filters.append(input,select,ordering);root.append(filters);
  let body=e('div',null,'ai-results');root.append(body);
  function show(){body.replaceChildren();let matched=news.filter(x=>matches(x,tab)&&(filter==='all'||(x.kind||'media')===filter)&&[x.title,x.fi_title,x.summary,x.fi_summary,x.source].join(' ').toLocaleLowerCase('fi').includes(query.toLocaleLowerCase('fi')));
   matched.sort((a,b)=>(sort==='important'?(b.score??50)-(a.score??50):0)||((Date.parse(b.published)||0)-(Date.parse(a.published)||0)));let rows=collapse(matched);if(typeof Interests!=='undefined'&&['personal','following'].includes(sort)){if(sort==='following')rows=rows.filter(x=>Interests.boost(x)>0);rows.sort((a,b)=>Interests.rank(b)-Interests.rank(a))}
   let head=e('div',null,'section-head');head.append(e('strong',sections[tab]+' – uutiset'),e('span',rows.length+' korttia'));body.append(head,e('p','Aihejako perustuu otsikoihin ja kuvauksiin. Julkaisu voi näkyä useassa aiheessa. Yritysten ilmoitukset eivät ole riippumatonta suorituskykytestausta.','muted'));
   if(!rows.length)body.append(e('div','Ei sopivia uutisia nykyisessä aineistossa.','empty'));
   let list=e('div',null,'ai-feed');for(const [i,x] of rows.slice(0,limit).entries()){let card=makeCard(x,i===0);if(x.kind==='research')card.append(e('p','Esijulkaisu – vertaisarviointia ei ole varmistettu.','warning'));else if(x.kind==='official')card.append(e('p','Julkaisijan oma ilmoitus.','muted'));list.append(card)}body.append(list);
   if(rows.length>limit){let b=e('button','Näytä lisää ('+(rows.length-limit)+')','digest-more space');b.onclick=()=>{limit+=20;show()};body.append(b)}
  }
  input.oninput=()=>{query=input.value;limit=20;show()};select.onchange=()=>{filter=select.value;limit=20;show()};ordering.onchange=()=>{sort=ordering.value;limit=20;show()};show()
 }
 return {render,matches}
})();
if(typeof module!=='undefined')module.exports=SpaceCenter;
