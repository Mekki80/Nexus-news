'use strict';
// A countdown is a display of the latest published schedule, never a launch telemetry feed.
const LaunchCenter=(()=>{
 const statusNames={1:'Aika vahvistettu',2:'Alustava arvio',3:'Onnistunut',4:'Epäonnistunut',5:'Lähtölaskenta keskeytetty',6:'Lennossa',7:'Osittainen epäonnistuminen',8:'Odottaa vahvistusta',9:'Hyötykuorma vapautettu'};
 const terminal=new Set([3,4,6,7,9]);
 const zone='Europe/Helsinki';
 function precision(x){let s=String(x.precision||'').toLowerCase();if(s.includes('second'))return 'second';if(s.includes('minute'))return 'minute';if(s.includes('hour'))return 'hour';if(s.includes('day')||s.includes('date'))return 'day';if(s.includes('month'))return 'month';if(s.includes('quarter'))return 'quarter';if(s.includes('year'))return 'year';if(s.includes('week'))return 'week';return 'unknown'}
 function dateLabel(value,p='minute'){
  let d=new Date(value||'');if(!Number.isFinite(d.getTime()))return 'Ei tiedossa';
  if(p==='unknown')return 'Ajankohta tarkentuu';
  if(p==='year')return d.toLocaleDateString('fi-FI',{year:'numeric',timeZone:'UTC'});
  if(p==='quarter')return 'Q'+(Math.floor(d.getUTCMonth()/3)+1)+' / '+d.getUTCFullYear();
  if(p==='month')return d.toLocaleDateString('fi-FI',{month:'long',year:'numeric',timeZone:'UTC'});
  if(p==='week')return 'Viikko, alkaen noin '+d.toLocaleDateString('fi-FI',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'});
  if(p==='day')return d.toLocaleDateString('fi-FI',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'});
  let opts={day:'numeric',month:'numeric',year:'numeric',hour:'2-digit',timeZone:zone};if(p!=='hour')opts.minute='2-digit';if(p==='second')opts.second='2-digit';
  return d.toLocaleString('fi-FI',opts);
 }
 function timing(x,now=Date.now(),stale=false){
  if(terminal.has(x.status))return {label:'LAUKAISUN TILA',value:statusNames[x.status],kind:'neutral'};
  if(x.status===5)return {label:'HOLD',value:'Keskeytetty',kind:'warn'};
  let p=precision(x),t=Date.parse(x.net),start=Date.parse(x.window_start),end=Date.parse(x.window_end);
  if(!Number.isFinite(t)||p==='unknown')return {label:'AIKATAULU',value:'Aika avoin',kind:'warn'};
  // A precise window is not necessarily an exact T-0. Coarse placeholder windows are not displayed as precise.
  const fine=['second','minute','hour'].includes(p),window= fine&&Number.isFinite(start)&&Number.isFinite(end)&&end>start;
  if(window&&now>=start&&now<end&&now>=t)return {label:'LAUKAISUIKKUNA',value:'Ikkuna avoinna',kind:'warn'};
  if(now>=t){if(!fine){let d=new Date(t),until=new Date(t);if(p==='day')until.setUTCDate(d.getUTCDate()+1);else if(p==='week')until.setUTCDate(d.getUTCDate()+7);else if(p==='month')until=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1));else if(p==='quarter')until=new Date(Date.UTC(d.getUTCFullYear(),Math.floor(d.getUTCMonth()/3)*3+3,1));else if(p==='year')until=new Date(Date.UTC(d.getUTCFullYear()+1,0,1));if(now<until.getTime())return {label:'ARVIOITU JAKSO',value:'Ajankohta käynnissä',kind:'warn'}}
   return {label:'AIKA OHITETTU',value:'Odottaa tilannepäivitystä',kind:'warn'};}
  let s=Math.max(0,Math.ceil((t-now)/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),sec=s%60;
  let confirmed=x.status===1&&!stale&&['second','minute'].includes(p);
  let value;
  if(p==='month'||p==='quarter'||p==='year'||p==='week'){let days=Math.ceil(s/86400);value=days>=60?'noin '+Math.round(days/30)+' kk':'noin '+Math.ceil(days/7)+' vk'}
  else if(p==='day')value='noin '+Math.ceil(s/86400)+' vrk';
  else if(p==='hour')value='noin '+(d?d+' vrk ':'')+Math.ceil((s%86400)/3600)+' h';
  else if(confirmed&&p==='second')value=(d?d+' vrk ':'')+[h,m,sec].map(n=>String(n).padStart(2,'0')).join(':');
  else value=(confirmed?'':'≈ ')+(d?d+' vrk ':'')+String(h).padStart(2,'0')+' h '+String(m).padStart(2,'0')+' min';
  return {label:confirmed?'T− / VAHVISTETTU AIKA':'T− / ARVIO',value,kind:confirmed?'go':'warn'}
 }
 let data={upcoming:[],previous:[],errors:[]},region='world',mode='upcoming',loaded=false,offline=false,inflight=null;
 try{const c=JSON.parse(localStorage.getItem('nexus-launch-cache'));if(c)data=c}catch{}
 function stale(){return offline||!data.updated||Date.now()-Date.parse(data.updated)>75*60000||Boolean(data.errors?.some(x=>x.startsWith('world:')))}
 async function refresh(){if(inflight)return inflight;inflight=(async()=>{try{let r=await fetch('data/launches.json',{cache:'no-store'});if(!r.ok)throw Error(r.status);let next=await r.json();if(!Array.isArray(next.upcoming))throw Error('invalid');data=next;offline=false;try{localStorage.setItem('nexus-launch-cache',JSON.stringify(data))}catch{}}catch{offline=true}finally{loaded=true;inflight=null}})();return inflight}
 const e=(tag,t,cl)=>{const n=document.createElement(tag);if(t!=null)n.textContent=t;if(cl)n.className=cl;return n};
 function b(t,fn,active){const n=e('button',t,active?'active':'');n.onclick=fn;return n}
 function a(t,url){try{let u=new URL(url);if(u.protocol!=='https:')return null;let n=e('a',t);n.href=u.href;n.target='_blank';n.rel='noopener noreferrer';return n}catch{return null}}
 function tick(){document.querySelectorAll('[data-launch-clock]').forEach(n=>{let x=[...data.upcoming,...data.previous].find(v=>v.id===n.dataset.launchClock);if(!x)return;let t=timing(x,Date.now(),stale());n.className='launch-clock '+t.kind;n.querySelector('small').textContent=t.label;n.querySelector('strong').textContent=t.value})}
 function card(x){let node=e('article',null,'launch-card');let top=e('div',null,'launch-top');top.append(e('span',statusNames[x.status]||x.status_name||'Tila avoin','launch-status'),e('span',x.europe?'EUROOPPA':'MAAILMA','launch-region'));node.append(top);if(typeof Interests!=='undefined'){let hits=Interests.hits(x,true);if(hits.length){let tags=e('div',null,'interest-tags');for(const hit of hits)tags.append(e('span',hit.name,'interest-tag'));node.append(tags)}}node.append(e('h3',x.name),e('p',[x.provider,x.rocket].filter(Boolean).join(' · '),'muted'),e('p',[x.location,x.pad].filter(Boolean).join(' / '),'launch-location'));let clock=e('div',null,'launch-clock');clock.dataset.launchClock=x.id;clock.append(e('small'),e('strong'));node.append(clock);
 let p=precision(x);node.append(e('p','Tavoite: '+dateLabel(x.net,p)+(p==='day'||p==='week'||p==='month'||p==='quarter'||p==='year'?' (arvioitu kalenterijakso)':' · Suomen aika'),'launch-time'));
 let start=Date.parse(x.window_start),end=Date.parse(x.window_end);if(['second','minute','hour'].includes(p)&&Number.isFinite(start)&&Number.isFinite(end)&&end>start)node.append(e('p','Laukaisuikkuna: '+dateLabel(x.window_start,p)+' – '+dateLabel(x.window_end,p),'muted'));
 if(x.change){let change=e('div',null,'launch-change');change.append(e('strong','Aikataulu muuttunut'),e('p','Edellinen: '+dateLabel(x.change.previous_net,precision({precision:x.change.previous_precision}))),e('p','Muutos havaittu '+dateLabel(x.change.detected),'muted'));node.append(change)}
 if(x.mission){let details=e('details');details.append(e('summary','Lennon kuvaus (EN)'),e('p',x.mission));node.append(details)}
 let links=e('div',null,'launch-links');for(let v of x.videos||[]){let l=a(v.title||'Lähetys / video ↗',v.url);if(l)links.append(l)}let source=a('Laukaisutiedot ↗',x.url);if(source)links.append(source);node.append(links);return node}
 function render(root){root.replaceChildren();let top=e('section',null,'panel launch-summary');top.append(e('h3','Laukaisukeskus'),e('p','Laukaisujen tavoiteajat, ikkunat ja tilat. Laskurit käyttävät viimeisintä julkaistua aikataulua, eivät virallista lähtölaskentatelemetriaa.','muted'));
 let note=e('p',data.updated?'Lähde päivitetty '+dateLabel(data.updated)+' · Suomen aika':'Laukaisutietoja ei vielä ladattu.','muted');top.append(note);
 if(stale()&&data.updated)top.append(e('p','Tieto voi olla vanhentunutta. Ajat eivät ole reaaliaikaisia.','warning'));
 if(data.errors?.length)top.append(e('p','Osa lähdehauista epäonnistui; viimeksi saatavilla olleet tiedot säilytettiin.','warning'));
 const tabs=e('div',null,'launch-tabs');for(let [k,label] of [['upcoming','Tulevat'],['previous','Viimeisimmät']])tabs.append(b(label,()=>{mode=k;render(root)},mode===k));const regions=e('div',null,'launch-tabs');for(let [k,label] of [['world','Koko maailma'],['europe','Eurooppa'],['following','Seuratut']])regions.append(b(label,()=>{region=k;render(root)},region===k));top.append(tabs,regions);root.append(top);
 let rows=(data[mode]||[]).filter(x=>region==='world'||(region==='europe'?x.europe:typeof Interests!=='undefined'&&Interests.boost(x,true)>0));let count=e('div',rows.length+' laukaisua','section-head');root.append(count);if(!rows.length)root.append(e('div',loaded?'Ei laukaisuja tässä aineistossa.':'Ladataan laukaisutietoja…','empty'));rows.forEach(x=>root.append(card(x)));let credit=a('Tietolähde: The Space Devs / Launch Library 2 ↗','https://ll.thespacedevs.com/docs');if(credit)root.append(credit);tick()
 }
 return {refresh,render,tick,timing,dateLabel,precision};
})();
if(typeof module!=='undefined')module.exports=LaunchCenter;
