const assert=require('node:assert/strict');const U=require('../site/ukraine.js');
assert.equal(U.matches({kind:'state',title:'Russia inflation'},'economy'),false);
assert.equal(U.matches({kind:'state',title:'Russia inflation'},'state'),true);
assert.equal(U.matches({kind:'media',title:'Russia inflation rises'},'economy'),true);
assert.equal(U.matches({kind:'official',title:'Finland and NATO statement'},'politics'),true);
assert.equal(U.matches({kind:'media',title:'Putin meets ministers'},'putin'),true);
console.log('Ukraine filters passed');
