const crypto = require('crypto');
const { PEOPLE, buildMapping } = require('../lib/draw');

// PINS="윤영:1234,윤아:5678,..." (선택) — 설정하면 본인 PIN을 입력해야 결과 확인 가능
function parsePins() {
  const out = {};
  (process.env.PINS || '').split(',').forEach((s) => {
    const i = s.indexOf(':');
    if (i > 0) out[s.slice(0, i).trim()] = s.slice(i + 1).trim();
  });
  return out;
}
const same = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const seed = process.env.SEED;
  if (!seed) return res.status(500).json({ error: '서버에 SEED 환경변수가 없어요.' });
  const pins = parsePins();
  const pinRequired = Object.keys(pins).length > 0;

  if (req.method === 'GET') return res.status(200).json({ people: PEOPLE, pinRequired });

  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const { name, pin } = body;
  if (!PEOPLE.includes(name)) return res.status(400).json({ error: '없는 이름이에요.' });
  if (pinRequired && !(pins[name] && same(pin || '', pins[name]))) {
    return res.status(401).json({ error: 'PIN이 맞지 않아요.' });
  }
  const map = buildMapping(seed);
  return res.status(200).json({ target: map[name] }); // 본인 결과만 반환
};
