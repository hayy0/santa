const crypto = require('crypto');

// 참가자 (이름 수정 가능)
const PEOPLE = ['윤영', '윤아', '진호', '송조', '근성'];

function rngFromSeed(seed) {
  const h = crypto.createHash('sha256').update(String(seed)).digest();
  let a = h.readUInt32BE(0);
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 자기 자신이 없는 1:1 매칭(완전순열)을 seed로부터 결정적으로 생성
function buildMapping(seed, people = PEOPLE) {
  const rng = rngFromSeed(seed);
  for (let tries = 0; tries < 10000; tries++) {
    const t = people.slice();
    for (let i = t.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [t[i], t[j]] = [t[j], t[i]];
    }
    if (t.every((x, i) => x !== people[i])) {
      return Object.fromEntries(people.map((p, i) => [p, t[i]]));
    }
  }
  throw new Error('mapping failed');
}

function validate(map, people = PEOPLE) {
  const givers = Object.keys(map), targets = Object.values(map);
  return {
    noSelf: givers.every((g) => map[g] !== g),
    oneToOne: new Set(targets).size === people.length,
    coversAll: people.every((p) => givers.includes(p) && targets.includes(p)),
  };
}

module.exports = { PEOPLE, rngFromSeed, buildMapping, validate };
