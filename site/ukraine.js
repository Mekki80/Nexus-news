'use strict';
const UkraineCenter=(()=>{
 const sections={
 overview:'Tilannekuva',front:'Sotatilanne',economy:'Talous',politics:'Kannanotot',putin:'Putin',security:'Turvallisuus',state:'Valtiollinen media'
 };
 const patterns={
 front:/frontline|front line|offensive|counteroffensive|battlefield|territor|military|attack|strike|shelling|rintama|hyökkä|taistelu|miehity|iskut|sotila/i,
 economy:/econom|inflation|interest rate|budget|deficit|oil|gas revenue|sanction|rouble|ruble|gdp|bankrupt|trade|talou|inflaatio|korko|budjet|alijäämä|öljy|pakot|rupla|bkt|kauppa/i,
 politics:/nato|european union|europe|finland|united states|u\.s\.|washington|trump|summit|diploma|peace talks|suom|euroop|yhdysval|rauhanneuvot|ulkominister/i,
 putin:/putin|kremlin|kreml/i,
 security:/provoc|hybrid|sabotage|airspace|border|espionage|cyberattack|nato|baltic|finland|drone incursion|provok|sabota|ilmatila|raja|vakoil|kyber|itämeri|suom/i
 };
 function matches(x,k){if(k==='state')return x.kind==='state';if(x.kind==='state')return false;if(k==='overview')return true;return patterns[k]?.test([x.title,x.fi_title,x.summary,x.fi_summary].join(' '))||false}
 let tab='overview',economy={series:{},errors:[]},offline=false;try{economy=JSON.parse(localStorage.getItem('nexus-economy'))||economy}catch{}
 const e=(tag,t,cl)=>{let n=document.createElement(tag);if(t!=null)n.textContent=t;if(cl)n.className=cl;return n};
 function link(t,url){const n=e('a',t);n.href=url;n.target='_blank';n.rel='noopener noreferrer';return n}
 async function refresh(){try{const r=await fetch('data/economy.json',{cache:'no-store'});if(!r.ok)throw Error(r.status);economy=await r.json();offline=false;try{localStorage.setItem('nexus-economy',JSON.stringify(economy))}catch{}}catch{offline=true}}
 function mapPanel(){let p=e('section',null,'panel uk-map');p.append(e('div','JULKISET TILANNEKARTAT','report-kicker'),e('h3','Rintamatilanne kartalla'),e('p','Kartat avautuvat alkuperäisiin palveluihin. Päivitysajat ja aluehallinnan arviot voivat poiketa toisistaan. NEXUS ei muodosta omia rintamalinjoja.','muted'));
 const sources=[['ISW – interaktiivinen kartta','https://www.arcgis.com/home/item.html?id=7360c66e2b1b4b9e994fbd1edf5ae417'],['DeepStateMap – Ukrainan tilannekartta','https://deepstatemap.live/'],['ISW – sotatilanneanalyysit','https://understandingwar.org/analysis/russia-ukraine/']];
 for(const [name,url] of sources){let l=link(name+' ↗',url);l.className='uk-map-link';p.append(l)}return p}
 function chart(series,label,code){
  let p=e('section',null,'panel uk-econ');p.append(e('h3',label));let rows=(series?.values||[]).filter(x=>Number.isFinite(x.value)&&Number.isInteger(x.year)).slice(-8);
  if(!rows.length){p.append(e('p','Tietoja ei ole vielä saatavilla.','muted'));return p}
  const last=rows.at(-1),prev=rows.at(-2),fmt=x=>x.toLocaleString('fi-FI',{maximumFractionDigits:2});p.append(e('div',fmt(last.value)+' %','econ-value'),e('p','Viimeisin tilastovuosi: '+last.year+(prev?' · '+prev.year+': '+fmt(prev.value)+' %':''),'muted'));
  let bars=e('div',null,'econ-bars'),max=Math.max(1,...rows.map(x=>Math.abs(x.value)));
  for(const row of rows){let line=e('div',null,'econ-row'),track=e('div',null,'econ-track'),fill=e('div',null,'econ-fill'+(row.value<0?' negative':''));fill.style.width=(Math.abs(row.value)/max*100)+'%';track.append(fill);line.append(e('span',String(row.year)),track,e('strong',fmt(row.value)+' %'));bars.append(line)}
  p.append(bars,e('p','Lähdetieto haettu '+(series.updated?new Date(series.updated).toLocaleDateString('fi-FI'):'–'),'muted'),link('Maailmanpankin tilastosarja ↗','https://data.worldbank.org/indicator/'+code+'?locations=RU'));return p
 }
 function economics(root){let p=e('section',null,'panel');p.append(e('h3','Venäjän talous – vuosittaiset tilastot'),e('p','Historiallisia vuositietoja, ei reaaliaikainen talousmittari tai ennuste. Tilastoja voidaan tarkistaa jälkikäteen. Negatiiviset arvot on merkitty erikseen.','muted'));if(offline||economy.errors?.length)p.append(e('p','Osa tilastohauista epäonnistui; näytetään viimeksi saatavilla olleet tiedot.','warning'));root.append(p,chart(economy.series?.gdp,'Reaalinen BKT:n kasvu','NY.GDP.MKTP.KD.ZG'),chart(economy.series?.inflation,'Kuluttajahintojen inflaatio','FP.CPI.TOTL.ZG'),chart(economy.series?.unemployment,'Työttömyys (ILO:n mallinnettu arvio)','SL.UEM.TOTL.ZS'))}
 function analysis(root,data){let p=e('section',null,'panel intelligence-report');p.append(e('div','NEXUS / UKRAINA','report-kicker'),e('h3','Tekoälyn viimeisin tilannekuva'));let report=data.digest,rows=report?.sections?.ukraine||[];
 if(!rows.length){p.append(e('p','Tekoälyanalyysi ei ole vielä saatavilla. Alla olevat uutislähteet toimivat ilman tekoälyä.','muted'));root.append(p);return}
 p.append(e('p','Laadittu '+new Date(report.generated).toLocaleString('fi-FI',{timeZone:'Europe/Helsinki'})+' · RSS-aineistoon perustuva arvio, ei riippumaton varmennus.','muted'));if(Date.now()-Date.parse(report.generated)>86400000)p.append(e('p','Analyysi on yli vuorokauden vanha.','warning'));
 const names={havainto:'Havainto',merkitys:'Merkitys',muutos:'Muutos',epävarmuus:'Epävarmuus',propaganda:'Väitteet ja propaganda'};
 for(const row of rows){let r=e('div',null,'report-item ukraine');r.append(e('div',names[row.type]||'Havainto','report-type'),e('p',row.text));let d=e('details');d.append(e('summary','Lähteet ('+row.sources.length+')'));for(const id of row.sources){const s=report.sources?.[id];if(s){const item=e('div',null,'source-item');item.append(e('div',s.source+(s.kind==='state'?' · valtiollinen lähde':''),'muted'),link(s.title,s.url));d.append(item)}}r.append(d);p.append(r)}root.append(p)}
 function render(root,data,items,makeCard,collapse){root.replaceChildren();let top=e('section',null,'panel uk-hub');top.append(e('div','UKRAINA / TURVALLISUUS','report-kicker'),e('h3','Ukrainan tilannekeskus'),e('p','Sotatilanne, talous, kansainväliset kannanotot ja väitteiden seuranta.','muted'));
 let nav=e('div',null,'uk-tabs');for(const [k,name] of Object.entries(sections)){let b=e('button',name,k===tab?'active':'');b.setAttribute('aria-pressed',String(k===tab));b.onclick=()=>{tab=k;render(root,data,items,makeCard,collapse)};nav.append(b)}top.append(nav);root.append(top);
 const news=items.filter(x=>x.category==='ukraine');
 if(tab==='overview'){analysis(root,data);root.append(mapPanel())}
 if(tab==='front')root.append(mapPanel());
 if(tab==='economy')economics(root);
 if(tab==='state'){let p=e('section',null,'panel');p.append(e('h3','Venäjän valtiollinen media'),e('p','Näitä julkaisuja käsitellään lähteen väitteinä, ei vahvistettuina tapahtumina. Valtiollinen lähde ei yksin osoita väitteen totuutta tai valheellisuutta.','warning'),e('p','Sovellus ei automaattisesti arvioi propagandan prosenttiosuutta tai sotilaallista toteuttamiskelpoisuutta ilman riittävää näyttöä.','muted'));root.append(p)}
 const matched=news.filter(x=>matches(x,tab)),rows=collapse(matched);
 let heading=e('div',null,'section-head');heading.append(e('strong',tab==='overview'?'Uusimmat riippumattoman ja muun ei-valtiollisen median uutiset':sections[tab]+' – uutiset'),e('span',rows.length+' korttia'));root.append(heading);
 root.append(e('p','Aihejako perustuu uutisotsikoihin ja kuvauksiin; osumia voi puuttua tai olla väärässä aiheessa.','muted'));
 if(!rows.length)root.append(e('div','Ei aiheeseen sopivia uutisia nykyisessä aineistossa.','empty'));
 let list=e('div',null,'uk-feed');rows.slice(0,20).forEach((x,i)=>list.append(makeCard(x,i===0)));root.append(list);
 if(rows.length>20){let more=e('button','Näytä loput '+(rows.length-20)+' uutiskorttia','digest-more');more.onclick=()=>{rows.slice(20).forEach(x=>list.append(makeCard(x)));more.remove()};root.append(more)}
 }
 return {refresh,render,matches}
})();
if(typeof module!=='undefined')module.exports=UkraineCenter;
