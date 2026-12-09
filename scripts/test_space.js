const assert=require('node:assert/strict');const S=require('../site/space.js');
const row=(title,extra={})=>({category:'space',title,...extra});
for(const [title,tab] of [['Falcon 9 booster reused','rockets'],['Starship test flight','starship'],['Astronauts reach space station','human'],['Lunar lander approaches Moon','moonmars'],['New communications satellite','satellites'],['Ion propulsion system','technology'],['James Webb observes exoplanet','science'],['Isar Aerospace launch','europe'],['Commercial space investment','industry']])assert.ok(S.matches(row(title),tab),tab);
assert.ok(S.matches(row('New development',{topic_hint:'europe'}),'europe'));
assert.ok(S.matches(row('Instrument calibration',{kind:'research'}),'science'));
assert.equal(S.matches({category:'ai',title:'Starship'},'starship'),false);
console.log('Space center filters passed');
