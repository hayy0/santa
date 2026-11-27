# 🎄 크리스마스 마니또 (Vercel)

## 배포
1. 이 폴더를 GitHub에 올리고 vercel.com → Add New Project → 해당 repo Import
   (또는 폴더에서 `npx vercel` / `npx vercel --prod`)
2. Project Settings → Environment Variables 추가 (추가 후 Redeploy)
   - `SEED`      : 아무 문자열 (필수). 이 값으로 매칭이 결정됨. 바꾸면 결과가 새로 섞임. 윤영 님도 모르게 다른 사람이 정해주면 더 공정.
   - `ADMIN_KEY` : 점검 모드 비밀번호 (선택)
   - `PINS`      : `윤영:1234,윤아:5678,진호:1111,송조:2222,근성:3333` (선택, 남의 이름으로 뽑기 방지)
3. 배포 URL을 가족에게 공유

## 테스트
- 로컬 로직 검증: `npm test`
- 점검 모드: `https://배포주소/admin.html` (ADMIN_KEY 입력) — 시뮬레이션/규칙 검증, 실제 결과는 비노출
- 화면 테스트: `https://배포주소/?demo=1` — 가짜 결과로 UI만 확인
- 가족에게 보내기 전에 SEED를 한 번 더 바꾸면(Redeploy) 테스트 중 본 결과가 무효가 됨

## 참가자 변경
`lib/draw.js`의 PEOPLE 배열
