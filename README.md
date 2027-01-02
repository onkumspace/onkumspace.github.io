# 온꿈 스페이스 3종 세트 (2026-12-21)

온꿈 스페이스의 자체 공식 웹 3종.
브랜드 완전 분리 — 타 브랜드명·기술 용어 표기 0건. (이 문서와 `tools/` 는 배포에 포함하지 않아도 됩니다.)

## 구성

| 페이지 | 파일 | 주소(배포 시) | 내용 |
|---|---|---|---|
| 공식 미니 홈페이지 | `index.html` | `/` | 히어로 · 강마을 인용구 · 세계관(루나·크로미·강마을) · **내 강마을 아바타 고르기(`#avatar`)** · 대표 영상 6 · 공식 채널 5 · 링크 허브/전자명함 연결 |
| 링크 허브 | `hub/index.html` | `/hub/` | 5채널 큰 버튼(YouTube·Instagram·TikTok·Facebook·Threads) · 대표 영상 3 · 더 알아보기 |
| 전자명함 | `card/index.html` | `/card/` | 럭셔리 카드 비주얼 · 연락처 저장(`onkum-space.vcf`) · QR 코드(다이얼로그) · 공식 핸들 5(이동+복사) |
| 미니 홈 별칭 | `home/index.html` | `/home/` | 루트(`/`)로 자동 이동 |
| 온꿈 매거진 | `magazine/index.html` | `/magazine/` | 공식 저널 ISSUE 01 — 💼 비즈니스(Business & Portal) · ✨ 스토리(Story & World) 두 파트, 카테고리 필터 |
| 매거진 · 비즈니스 1호 | `magazine/business-01/index.html` | `/magazine/business-01/` | 「전자명함 한 장이 문이 된다」 — 명함 → 캐릭터 → 강마을 포탈 → 현실 무대, 글로벌 B2B 에이전시 & 협업 허브 (Article·FAQPage·HowTo JSON-LD) |
| 매거진 · 스토리 1호 | `magazine/story-01/index.html` | `/magazine/story-01/` | 「치과의사 크로미와 강마을의 10년, 그리고 귀환」 가시놉시스 1호 — 핵심 전개 비공개 · 저작권 고지 · 판권 문의 |
| 모델·캐릭터 쇼케이스 | `models/index.html` | `/models/` | 「글로벌 모델·캐릭터 프로필 쇼케이스」 — 오리지널 IP 루나·크로미 프로필 카드 + 신예 모델 슬롯(SLOT A·B·C, OPENING SOON) + 스카우트·캐스팅 CTA(에볼브 톡·이메일), 카테고리 필터(전체·오리지널 IP·실사·AI 신예 모델), CollectionPage·ItemList·BreadcrumbList JSON-LD |

- 공용 자산: `assets/onkum.css`(디자인 시스템·3단계 톤) · `assets/onkum.js`(톤·언어 전환, 복사·공유, QR 다이얼로그, 스크롤 리빌) · `assets/avatar.css` · `assets/avatar.js`(강마을 아바타 고르기 — 캐릭터 3종·배경 빛깔 5색·localStorage 유지·Canvas 1024×1024 PNG 저장) · `assets/magazine.css` · `assets/magazine.js`(매거진 전용 — 15개국어 공통 UI · 한/영 본문 전환 `.tx-ko`/`.tx-en` · 카테고리 필터) · `assets/models.css` · `assets/models.js`(모델 쇼케이스 전용 — 같은 15개국어 UI · 한/영 전환 · 필터 all/original/rookie)
- 이미지: `assets/img/` (엠블럼·루나·크로미·강마을·대표 영상 9:16 썸네일·OG 1200×630·QR·별 배경)
- `card/onkum-space.vcf` — 연락처(이름·공식 채널 5) 저장용 vCard 3.0
- `robots.txt` · `sitemap.xml` · `llms.txt` · `.nojekyll`
- `site.config` — 현재 기준 주소 `https://onkumspace.github.io`

## 디자인

- **컨셉**: Midnight Aurora — 깊은 남색 밤하늘 · 오로라 청록 · 별빛 골드 · 따뜻한 아이보리
- **4색 원형 구슬 톤**: `light`(아이보리) / `deep`(미드나잇 네이비, 기본) / `dark`(옵시디언) / `pink`(연한 핑크) — 상단 4색 구슬로 전환, `localStorage` 유지
- **15개국어**: ko·en·ja·zh·es·fr·hi·de·ar·pt·it·th·id·vi·nl — 상단 언어 선택(`#langSel`)과 `?lang=` 으로 즉시 전환, RTL(ar) 지원
- **PWA**: `manifest.webmanifest` + `sw.js` + 상단 `[📱 앱으로 깔기]` — 폰 바탕화면에 온꿈 스페이스 앱으로 설치
- **에볼브 톡 1:1 상담**: `https://shortsevolve.com/_wip_v2/live/?client=onkkum&lang=…` — 15개국어 실시간 통번역 · AI 응대 · 사장님 직접 답장(떠 있는 💬 버튼 · 타일)
- **타이포**: Cormorant Garamond + Noto Serif KR/JP(디스플레이) · Manrope + Noto Sans KR/JP(본문)
- **모션**: 스크롤 리빌·엠블럼 숨쉬기·별 반짝임·카드 포일 스윕, `prefers-reduced-motion` 존중
- **모바일 1순위**(390px): 채널 카드 세로 리스트·필름 가로 스냅 스크롤·44px 이상 터치 영역 / 1440px: 5열 채널 그리드·6열 필름 스트립·가로형 명함
- **2026-12-28 (2) UI 품질 개편** — 5페이지 공통: 상단 헤더 2줄 유리 알약 정렬(로고·언어·4색 구슬 / 메뉴 알약 바) · 컬러풀 그라데이션 정사각형 채널 아이콘(크리스탈 완전체 링크허브 기준) · 유리 패널 안의 유리 줄 카드 · 핸들·이메일 한 줄 고정(줄바꿈 0) · 하단 여백 112px로 떠 있는 💬 상담 버튼이 맨 아래 내용을 가리지 않음 · 스크롤이 멈췄을 때 💬 버튼이 `.btn`/`[복사]` 위에 걸리면 잠시 투명해지는 가림 방지(`onkum-app.js`)

## 검증

`scripts/qa_onkum_hub_1221.py` (Playwright, 로컬 정적 서버):

```
LD_LIBRARY_PATH=/workspace/.local/syslib python3 scripts/qa_onkum_hub_1221.py
```

- 3페이지 × 390/1440 × 3톤 × 3언어: 콘솔 오류 0 · 페이지 오류 0 · 자산 실패 0 · 가로 넘침 0px · 깨진 이미지 0
- 5채널 링크 전 페이지 탑재(외부 링크 `target=_blank rel=noopener`) 확인
- 전자명함: `.vcf` 200 · 다운로드 속성 · QR 다이얼로그 열기/닫기 · 복사 토스트 · QR 디코드(`https://onkumspace.github.io/hub/`)
- 결과: `audit/onkum-hub-1221/qa.json`, 스크린샷: `screenshots/onkum-hub-1221/` (18장 + QR 다이얼로그 1장)

## 강마을 아바타 고르기 (`#avatar`, 2027-01-02)

홈페이지 세계관 섹션 바로 아래 — 「내 강마을 아바타 고르기」.

- **선택 가능(실제 이미지 보유 3종)**: 루나 `luna-portrait.webp` · 크로미 `kromi-portrait.webp` · 강마을 `gangmaeul.webp`
- **곧 합류(이미지 미공개 — 선택 불가, 1줄 티저만)**: 크로커 · 가매기 · 수수 · 카멜라
- **배경 빛깔 5색**: 별빛 골드 `gold` · 오로라 민트 `mint` · 노을 핑크 `rose` · 밤하늘 블루 `sky` · 달빛 바이올렛 `violet` (CSS 레트 = `assets/avatar.css` / 캔버스 팔레트 = `assets/avatar.js` `BGS`, 같은 값 유지)
- **유지**: 선택은 `localStorage` `onkum-avatar-char` · `onkum-avatar-bg`
- **저장**: `✨ 아바타 이미지 저장` → Canvas 1024×1024 PNG 즉시 합성 → `gangmaeul-avatar-<char>-<bg>.png` 다운로드 (외부 API 0)
- **15개국어**: `assets/onkum-i18n-15.js` `ONKUM_PAGE_15.home[lang].av.*` (18키 — 강마을 대사 `av.quote.gangmaeul` 은 기존 `quote.text` 재사용)
- **확장(다음 아바타 6~7종)**: `assets/img/` 에 새 초상 이미지를 올리고 ① `index.html` 의 `.av-chip` 버튼 1개 ② `assets/avatar.js` 의 `CHARS` 1줄(`nameKey`·`roleKey`·`quoteKey` 는 i18n 키, 정사각 크롭이 필요하면 `crop`) ③ i18n 문구만 추가하면 배경 5색·PNG 저장·저장 유지가 그대로 붙는다.
- 검증: `scripts/qa_onkum_avatar_0102.py` (로컬) / `--live` (라이브 MD5·저장) → `audit/onkum-avatar-0102/qa.json`, `screenshots/onkum-avatar-0102/`

## 배포

1순위 GitHub Pages `https://onkumspace.github.io/` (무료):
- 방법 A: 연결된 GitHub 계정에서 무료 조직 `onkumspace` 생성 → 공개 저장소 `onkumspace.github.io` 에 이 폴더 전체 업로드 → Settings → Pages → main / root. 커밋 작성자는 `Onkkum Space <onkumspace@users.noreply.github.com>` 로 지정(계정명 노출 0).
- 방법 B: 새 GitHub 계정 `onkumspace` 개설(이메일 인증 필요) → 같은 이름의 공개 저장소 `onkumspace.github.io`.

다른 주소로 배포할 경우:

```
python3 work/onkum-hub/tools/set-site-url.py https://onkumspace.pages.dev
```

→ canonical·OG·JSON-LD·vCard·sitemap·llms.txt·QR 이 한 번에 교체됩니다.
