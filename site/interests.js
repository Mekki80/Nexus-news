'use strict';
const Interests=(()=>{
 const defaults=[
 {id:'starship',name:'Starship',terms:['starship','super heavy','starbase'],weight:5,category:'space',enabled:true},
 {id:'microduck',name:'Microduck / Pollen Robotics',terms:['microduck','micro duck','xgoduck','pollen robotics'],weight:5,category:'ai',enabled:true},
 {id:'openai',name:'OpenAI / ChatGPT',terms:['openai','chatgpt','codex','gpt-6','gpt-5'],weight:4,category:'ai',enabled:true},
 {id:'europe-launches',name:'Euroopan rakettilaukaisut',terms:['andøya','andoya','saxavord','esrange','santa maria','isar aerospace','rocket factory augsburg','european launch','euroopan rakettilaukaisu','eurooppalainen kantoraketti'],weight:5,category:'space',enabled:true,region:'europe'}
 ];
 const norm=s=>String(s??'').normalize('NFKC').toLocaleLowerCase('fi').trim();
 function clean(rows){
  if(!Array.isArray(rows))return structuredClone(defaults);
  const seen=new Set(),out=[];
  for(const x of rows.slice(0,40)){
   if(!x||typeof x!=='object'||typeof x.id!=='string'||seen.has(x.id))continue;
   let name=String(x.name??'').trim().slice(0,80),terms=Array.isArray(x.terms)?[...new Set(x.terms.map(norm).filter(Boolean).map(s=>s.slice(0,100)))].slice(0,20):[];
   if(!name||!terms.length)continue;
   seen.add(x.id);out.push({id:x.id,name,terms,weight:Math.max(1,Math.min(5,Math.round(Number(x.weight)||3))),category:['space','ukraine','ai'].includes(x.category)?x.category:'all',enabled:x.enabled!==false,...(x.region==='europe'?{region:'europe'}:{})})
  }
  return out
 }
 let rows;try{const raw=localStorage.getItem('nexus-interests');rows=raw===null?structuredClone(defaults):clean(JSON.parse(raw))}catch{rows=structuredClone(defaults)}
 function save(){try{localStorage.setItem('nexus-interests',JSON.stringify(rows))}catch{}}
 function matches(x,p,launch=false){
  if(!p.enabled)return false;
  const cat=launch?'space':x.category;
  if(p.category!=='all'&&cat!==p.category)return false;
  if(launch&&p.region==='europe'&&x.europe)return true;
  const members=launch?[x]:[x,...(x.related||[])];
  const hay=norm(members.map(y=>launch?[y.name,y.provider,y.rocket,y.location,y.pad,y.mission].join(' '):[y.title,y.fi_title,y.summary,y.fi_summary,y.source].join(' ')).join(' '));
  return p.terms.some(term=>{
   const t=norm(term);if(!t)return false;
   if(/^[\p{L}\p{N}]+$/u.test(t)&&t.length<=4){return hay.split(/[^\p{L}\p{N}]+/u).includes(t)}
   return hay.includes(t)
  })
 }
 function hits(x,launch=false,profiles=rows){return profiles.filter(p=>matches(x,p,launch))}
 function boost(x,launch=false,profiles=rows){return hits(x,launch,profiles).reduce((max,p)=>Math.max(max,p.weight),0)}
 function rank(x,weights={},now=Date.now(),profiles=rows){
  const age=Math.max(0,(now-(Date.parse(x.published)||0))/3600000);
  const recency=Math.max(0,40-age*0.7);
  const base=(x.score??50)*(weights[x.category]??100)/100;
  return base+recency+boost(x,false,profiles)*35
 }
 const e=(tag,t,cl)=>{const n=document.createElement(tag);if(t!=null)n.textContent=t;if(cl)n.className=cl;return n};
 function renderEditor(root,changed){
  const p=e('section',null,'panel interest-panel');
  p.append(e('div','NEXUS / OMA SEURANTA','report-kicker'),e('h3','Kiinnostusprofiili'),e('p','Seuranta tunnistaa hakusanoja uutisista ja laukaisuista. Paino 1–5 vaikuttaa Sinulle-järjestykseen. Asetukset säilyvät tässä laitteessa, eivätkä ne kuluta Gemini-kiintiötä.','muted'));
  let list=e('div',null,'interest-editor');
  function redraw(){
   list.replaceChildren();
   for(const x of rows){
    let item=e('div',null,'interest-row'),head=e('div',null,'interest-head'),toggle=e('input');toggle.type='checkbox';toggle.checked=x.enabled;toggle.setAttribute('aria-label','Seuraa '+x.name);toggle.onchange=()=>{x.enabled=toggle.checked;save();changed()};
    let name=e('input');name.type='text';name.value=x.name;name.maxLength=80;name.setAttribute('aria-label','Aiheen nimi');name.onchange=()=>{x.name=name.value.trim()||x.name;name.value=x.name;save();changed()};
    let del=e('button','Poista');del.type='button';del.onclick=()=>{rows=rows.filter(y=>y.id!==x.id);save();redraw();changed()};
    head.append(toggle,name,del);item.append(head);
    let terms=e('input');terms.type='text';terms.value=x.terms.join(', ');terms.setAttribute('aria-label','Hakusanat: '+x.name);terms.placeholder='Hakusanat pilkulla erotettuina';terms.onchange=()=>{let parsed=[...new Set(terms.value.split(',').map(norm).filter(Boolean))].slice(0,20);if(parsed.length)x.terms=parsed;terms.value=x.terms.join(', ');save();changed()};
    let options=e('div',null,'interest-options'),category=e('select');category.setAttribute('aria-label','Aihealue: '+x.name);
    for(const [k,v] of [['all','Kaikki aiheet'],['space','Avaruus'],['ukraine','Ukraina'],['ai','Tekoäly']]){let o=e('option',v);o.value=k;category.append(o)}category.value=x.category;category.onchange=()=>{x.category=category.value;save();changed()};
    let weight=e('select');weight.setAttribute('aria-label','Painoarvo: '+x.name);for(let n=1;n<=5;n++){let o=e('option','Paino '+n);o.value=String(n);weight.append(o)}weight.value=String(x.weight);weight.onchange=()=>{x.weight=Number(weight.value);save();changed()};
    options.append(category,weight);item.append(e('label','Hakusanat'),terms,options);list.append(item)
   }
  }
  redraw();p.append(list);
  let form=e('form',null,'interest-add'),name=e('input'),terms=e('input'),submit=e('button','Lisää seurattava aihe');
  name.placeholder='Aiheen nimi';name.required=true;name.maxLength=80;name.setAttribute('aria-label','Uuden aiheen nimi');
  terms.placeholder='Hakusanat pilkulla erotettuina';terms.required=true;terms.setAttribute('aria-label','Uuden aiheen hakusanat');submit.type='submit';form.append(name,terms,submit);
  form.onsubmit=ev=>{ev.preventDefault();if(rows.length>=40){alert('Enintään 40 seurattavaa aihetta.');return}const n=name.value.trim(),t=[...new Set(terms.value.split(',').map(norm).filter(Boolean))].slice(0,20);if(!n||!t.length)return;rows.push({id:globalThis.crypto?.randomUUID?.()||'custom-'+Date.now(),name:n,terms:t,weight:3,category:'all',enabled:true});save();form.reset();redraw();changed()};
  p.append(form);root.append(p)
 }
 return {defaults,clean,hits,boost,rank,renderEditor,get:()=>rows}
})();
if(typeof module!=='undefined')module.exports=Interests;
