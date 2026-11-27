// 로컬 검증: node test/run.js
const { PEOPLE, buildMapping, validate } = require('../lib/draw');
let bad = 0;
for (let s = 0; s < 100000; s++) {
  const v = validate(buildMapping('t' + s));
  if (!(v.noSelf && v.oneToOne && v.coversAll)) bad++;
}
const a = JSON.stringify(buildMapping('same')), b = JSON.stringify(buildMapping('same'));
console.log('100000 seeds 실패:', bad, '| 같은 seed 결정적:', a === b);

process.env.SEED = 'unit-seed'; process.env.PINS = '윤영:1,윤아:2,진호:3,송조:4,근성:5'; process.env.ADMIN_KEY = 'k';
const reveal = require('../api/reveal'), admin = require('../api/admin');
const call = (h, req) => new Promise((r) => { const res = { h: {}, setHeader() {}, status(c) { this.c = c; return this; }, json(o) { r([this.c, o]); } }; h(req, res); });
(async () => {
  const got = {};
  for (const [i, p] of PEOPLE.entries()) {
    const [c, o] = await call(reveal, { method: 'POST', body: { name: p, pin: String(i + 1) } });
    got[p] = o.target; if (c !== 200) throw new Error('reveal fail');
  }
  console.log('API 결과 검증:', validate(got));
  console.log('틀린 PIN:', (await call(reveal, { method: 'POST', body: { name: '윤영', pin: '9' } }))[0]);
  console.log('admin 키 틀림:', (await call(admin, { query: { key: 'x' } }))[0]);
  const [, ad] = await call(admin, { query: { key: 'k', n: '5000' } });
  console.log('admin:', ad.failures, ad.real, Object.keys(ad).includes('mapping') ? 'LEAK' : '매칭 비노출 OK');
  process.exit(bad ? 1 : 0);
})();
