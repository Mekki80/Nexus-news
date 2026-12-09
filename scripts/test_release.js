const assert=require('node:assert/strict'),fs=require('node:fs');
const h=fs.readFileSync('site/index.html','utf8'),sw=fs.readFileSync('site/sw.js','utf8'),app=fs.readFileSync('site/app.js','utf8');
for(const file of ['app.js','ukraine.js','launches.js','ai.js','interests.js','space.js','style.css']){assert.ok(h.includes(file+'?v=110'));assert.ok(sw.includes(file+'?v=110'))}
assert.ok(h.includes('data-view="ukraine"'));assert.ok(app.includes("if(view==='ukraine')"));assert.ok(app.includes('UkraineCenter.render(c,data,available(),card,collapseEvents)'));
console.log('Versioned assets and Ukraine navigation checks passed');
assert.ok(h.includes('data-view="ai"'));assert.ok(app.includes('AICenter.render(c,data,available(),card,collapseEvents)'));

assert.ok(app.includes('Interests.renderEditor'));assert.ok(h.includes('value="personal"'));

assert.ok(h.includes('data-view="space"'));assert.ok(app.includes('SpaceCenter.render(c,data,available(),card,collapseEvents'));
