const { PEOPLE, buildMapping, validate } = require('../lib/draw');

// 개발자 점검용. 실제 매칭 결과는 절대 반환하지 않음(통과/실패 여부만).
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const adminKey = process.env.ADMIN_KEY;
  if (!adminKey) return res.status(503).json({ error: 'ADMIN_KEY 환경변수를 설정하면 점검 모드가 켜져요.' });
  if (req.query.key !== adminKey) return res.status(401).json({ error: '키가 달라요.' });

  const n = Math.min(parseInt(req.query.n, 10) || 20000, 200000);
  const seed = process.env.SEED;
  const real = seed ? validate(buildMapping(seed)) : null;

  // 랜덤 seed n개로 시뮬레이션해서 로직 검증
  let fails = 0, mutual = 0;
  const idx = Object.fromEntries(PEOPLE.map((p, i) => [p, i]));
  const matrix = PEOPLE.map(() => PEOPLE.map(() => 0));
  for (let s = 0; s < n; s++) {
    const m = buildMapping('sim-' + s + '-' + Math.random());
    const v = validate(m);
    if (!(v.noSelf && v.oneToOne && v.coversAll)) fails++;
    if (PEOPLE.some((p) => m[m[p]] === p)) mutual++;
    PEOPLE.forEach((p) => matrix[idx[p]][idx[m[p]]]++);
  }
  const pinsCount = (process.env.PINS || '').split(',').filter((s) => s.includes(':')).length;
  res.status(200).json({
    people: PEOPLE, runs: n, failures: fails,
    mutualRate: mutual / n,
    matrix, // matrix[뽑는사람][뽑힌사람] = 횟수 (대각선은 0이어야 함, 나머지는 고르게 분포)
    real, seedSet: !!seed, pinsConfigured: pinsCount,
  });
};
