const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('js/core/prices.js','utf8');
const parse=source.match(/function parseKamas\(value\)\{[\s\S]*?\n\}/)?.[0];
assert.ok(parse,'parseur kamas présent');
const context=vm.createContext({});
vm.runInContext(parse+';this.parseKamas=parseKamas',context);
const parseKamas=value=>context.parseKamas(value);

test('prix copiés avec espaces de milliers',()=>{
 assert.equal(parseKamas('1 145 000'),1145000);
 assert.equal(parseKamas('1\u00a0145\u00a0000'),1145000);
 assert.equal(parseKamas('1\u202f145\u202f000'),1145000);
});

test('suffixes k et m restent compatibles avec les décimales',()=>{
 assert.equal(parseKamas('1.5k'),1500);
 assert.equal(parseKamas('2,5k'),2500);
 assert.equal(parseKamas('10k'),10000);
 assert.equal(parseKamas('10m'),10000000);
 assert.equal(parseKamas('1 145k'),1145000);
});

test('groupements incomplets ou ambigus refusés',()=>{
 for(const value of ['12 34','1234 567','1 14 000','1,2,3','1 145 000 000 000m'])assert.equal(parseKamas(value),null,value);
});
