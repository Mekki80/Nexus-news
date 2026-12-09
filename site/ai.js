'use strict';
const AICenter=(()=>{
 const sections={overview:'Tilannekuva',models:'Mallijulkaisut',agents:'Tekoälyagentit',robots:'Robotiikka',apps:'Sovellukset',research:'Tutkimus',open:'Avoimet mallit'};
 const patterns={
 models:/\b(?:gpt(?:-\d+)?|gemini|claude|llama|mistral|qwen|deepseek|grok|llm|foundation model|language model|model release|model weights|multimodal|reasoning model)\b|kielimall|tekoälymall|mallijulkai/i,
 agents:/\bagents?\b|agentic|autonomous workflow|computer use|browser use|tool calling|model context protocol|\bmcp\b|coding assistant|codex|copilot|agentt|autonominen/i,
 robots:/robot|humanoid|embodied ai|physical ai|manipulation|bipedal|quadruped|robotiik|humanoid|pollen robotics|microduck/i,
 apps:/\bapp(?:s|lication|lications)?\b|chatgpt|copilot|assistant|voice mode|image generation|video generation|suno|productivity|feature|integration|sovellu|ominaisu|puhetila|kuvagener/i,
 research:/research|benchmark|study|paper|arxiv|preprint|evaluation|training method|tutkim|vertailutest|esijulkais/i,
 open:/open[- ](?:source|weight|weights)|model weights|apache 2|hugging face|ollama|llama\.cpp|avoin malli|avoimet painot|avoimen lähdekoodin/i
 };
 function matches(x,k){if(x.category!=='ai')return false;if(k==='overview')return true;if(k==='research'&&x.kind==='research')return true;if(k==='robots'&&x.topic_hint==='robots')return true;return patterns[k]?.test([x.title,x.fi_title,x.summary,x.fi_summary].join(' '))||false}
 let tab='overview',filter='all',sort='latest',query='',limit=20;
 const e=(tag,t,cl)=>{const n=document.createElement(tag);if(t!=null)n.textContent=t;if(cl)n.className=cl;return n};
 function link(t,url){const n=e('a',t);try{const u=new URL(url);if(['https:','http:'].includes(u.protocol))n.href=u.href}catch{}n.target='_blank';n.rel='noopener noreferrer';return n}
 function rowTime(t){let d=new Date(t);return Number.isFinite(d.getTime())?d.toLocaleString('fi-FI',{timeZone:'Europe/Helsinki',dateStyle:'short',timeStyle:'short'}):'Aika ei tiedossa'}
 function analysis(root,data){let p=e('section',null,'panel intelligence-report');p.append(e('div','NEXUS / AI INTELLIGENCE','report-kicker'),e('h3','Viimeisin tekoälyanalyysi'));let report=data.digest,rows=report?.sections?.ai||[];
 if(!rows.length){p.append(e('p','Tekoälyanalyysi ei ole vielä saatavilla. Uutiskeskuksen muu sisältö toimii ilman Geminiä.','muted'));root.append(p);return}
 p.append(e('p','Laadittu '+rowTime(report.generated)+' · Valikoiduista RSS-otsikoista ja kuvauksista, ei itsenäinen varmennus.','muted'));if(Date.now()-Date.parse(report.generated)>86400000)p.append(e('p','Katsaus on yli vuorokauden vanha.','warning'));
 const names={havainto:'Havainto',merkitys:'Käytännön merkitys',muutos:'Muutos',epävarmuus:'Epävarmuus',propaganda:'Väitteet'};
 for(const row of rows){let r=e('div',null,'report-item ai');r.append(e('div',names[row.type]||'Havainto','report-type'),e('p',row.text));let d=e('details');d.append(e('summary','Lähteet ('+row.sources.length+')'));for(const id of row.sources){let s=report.sources?.[id];if(s){let item=e('div',null,'source-item');item.append(e('div',s.source+' · '+rowTime(s.published),'muted'),link(s.title,s.url));d.append(item)}}r.append(d);p.append(r)}root.append(p)}
 function render(root,data,items,makeCard,collapse){
  root.replaceChildren();let top=e('section',null,'panel ai-hub'),news=items.filter(x=>x.category==='ai');
  top.append(e('div','AI / TECHNOLOGY INTELLIGENCE','report-kicker'),e('h3','Tekoälyn tilannekeskus'),e('p','Mallijulkaisut, agentit, fyysiset robotit, sovellukset ja tutkimus.','muted'));
  let nav=e('div',null,'ai-tabs');for(const [k,name] of Object.entries(sections)){let b=e('button',null,k===tab?'active':'');b.append(e('span',name),e('small',String(collapse(news.filter(x=>matches(x,k))).length)));b.setAttribute('aria-pressed',String(k===tab));b.onclick=()=>{tab=k;limit=20;render(root,data,items,makeCard,collapse)};nav.append(b)}top.append(nav);root.append(top);
  if(tab==='overview')analysis(root,data);
  if(tab==='research'){let p=e('section',null,'panel');p.append(e('h3','Tutkimus ja esijulkaisut'),e('p','arXiv-julkaisuja ei välttämättä ole vertaisarvioitu. Tulokset ja vertailutestit voivat muuttua riippumattomissa kokeissa.','warning'));root.append(p)}
  if(tab==='open'){let p=e('section',null,'panel');p.append(e('h3','Avoimet mallit'),e('p','Avoimet mallipainot eivät aina tarkoita avointa lähdekoodia tai vapaata kaupallista käyttöoikeutta. Tarkista kunkin mallin lisenssi.','muted'));root.append(p)}
  let filters=e('div',null,'ai-filters'),input=e('input');input.type='search';input.placeholder='Hae tästä aiheesta…';input.value=query;input.setAttribute('aria-label','Hae tekoälyuutisista');
  let select=e('select');select.setAttribute('aria-label','Lähdetyyppi');for(const [k,n] of [['all','Kaikki lähteet'],['official','Yritykset / viralliset'],['media','Mediat'],['research','Esijulkaisut']]){let o=e('option',n);o.value=k;select.append(o)}select.value=filter;
  let ordering=e('select');ordering.setAttribute('aria-label','Järjestä uutiset');for(const [k,n] of [['latest','Uusimmat'],['important','Merkittävimmät']]){let o=e('option',n);o.value=k;ordering.append(o)}ordering.value=sort;filters.append(input,select,ordering);root.append(filters);
  let body=e('div',null,'ai-results');root.append(body);
  function show(){body.replaceChildren();let matched=news.filter(x=>matches(x,tab)&&(filter==='all'||(x.kind||'media')===filter)&&[x.title,x.fi_title,x.summary,x.fi_summary,x.source].join(' ').toLocaleLowerCase('fi').includes(query.toLocaleLowerCase('fi')));
   matched.sort((a,b)=>(sort==='important'?(b.score??50)-(a.score??50):0)||((Date.parse(b.published)||0)-(Date.parse(a.published)||0)));let rows=collapse(matched);
   let head=e('div',null,'section-head');head.append(e('strong',sections[tab]+' – uutiset'),e('span',rows.length+' korttia'));body.append(head,e('p','Aihejako perustuu otsikoihin ja kuvauksiin. Julkaisu voi näkyä useassa aiheessa. Yritysten ilmoitukset eivät ole riippumatonta suorituskykytestausta.','muted'));
   if(!rows.length)body.append(e('div','Ei sopivia uutisia nykyisessä aineistossa.','empty'));
   let list=e('div',null,'ai-feed');for(const [i,x] of rows.slice(0,limit).entries()){let card=makeCard(x,i===0);if(x.kind==='research')card.append(e('p','Esijulkaisu – vertaisarviointia ei ole varmistettu.','warning'));else if(x.kind==='official')card.append(e('p','Julkaisijan oma ilmoitus.','muted'));list.append(card)}body.append(list);
   if(rows.length>limit){let b=e('button','Näytä lisää ('+(rows.length-limit)+')','digest-more ai');b.onclick=()=>{limit+=20;show()};body.append(b)}
  }
  input.oninput=()=>{query=input.value;limit=20;show()};select.onchange=()=>{filter=select.value;limit=20;show()};ordering.onchange=()=>{sort=ordering.value;limit=20;show()};show()
 }
 return {render,matches}
})();
if(typeof module!=='undefined')module.exports=AICenter;
