# 논산시 「지역 사랑 의사」 인재 양성 통합 포털 PWA (POC)

> **프로젝트 코드명:** NONSAN MEDICAL TALENT (NMT)  
> **라이브 데모 URL:** https://nonsan-med.nexis.it.kr  
> **기준 문서:** `docs/NONSAN_MEDICAL_TALENT_PWA_개발계획서_v1.0.md`  
> **핵심 메시지:** “논산에서 시작된 꿈, 다시 논산의 건강한 미래로.”

본 프로젝트는 「논산시 ‘지역 사랑 의사’ 인재 양성 프로젝트 정책제안서」의 디지털 구현 가능성을 시연하기 위한 **반응형 PWA POC(개념검증)**입니다. 모든 신청·선발·학업·예산·면허·복무 데이터는 **가상 시연 데이터**이며 실제 행정 효력이나 공식 자격 인정을 보증하지 않습니다.

---

## 주요 특징

- **4장 시네마틱 로테이션 인트로:** 직접 생성한 고품질 의료·에듀테크·지역진료 배경 이미지 4종(`public/images/`)과 부드러운 크로스페이드, Ken Burns 모션, 장면 선택·재생/일시정지 컨트롤(`prefers-reduced-motion` 준수)을 제공합니다.
- **시민 포털 & 관리자 포털 분리:**
  - 시민 포털: 홈, 사업소개(7대 정책 전제 검증), 자격 사전체크, 모의 온라인 신청(4단계·접수번호 발급), 나의 지원현황 조회, 인재 성장여정 타임라인, 우선 5개 면 인터랙티브 지도, 진로·진학 배움터(보편 교육복지), 공지·FAQ
  - 관리자 포털: 운영 대시보드(Recharts 시각화), 지원자·선발 심사(최종선정 시 장학생 자동 생성) 및 **모집·기수 관리 탭**, 장학생·면허·복무 관리(학업 위험경보 조치·3단계 자격검증 가드레일), 사업비 시뮬레이터(**3/5/13명 나란히 비교표 · 42억 vs 72억 구분 · 브리핑 요약 복사 · 인쇄/PDF**), 지역·성과 분석 및 정책 검증, 공지·권한(RBAC)·감사로그
- **전역 9단계 시연 가이드 & 인쇄 스타일:** 시민·관리자 전 화면에서 이어지는 `시연 가이드 (X/9)` 드로어와 보고서 출력용 `@media print` 스타일(`.no-print`)을 탑재했습니다.
- **데이터 출처 구분 배지 일관화:** `제안서상 목표` / `가상 시연 데이터` / `공식 검증 필요` / `공식 확인 완료`
- **성능 최적화 & PWA 오프라인 구조:** 라우트별 `React.lazy()` 지연 로딩, 벤더 청크 분리(`manualChunks`), 웹앱 매니페스트, 설치 프롬프트, 공개 셸 캐시, 오프라인 안내 화면(`public/offline.html`). 보안 원칙상 `/api/` 및 민감 정보는 서비스워커 캐시에서 제외됩니다.
- **확장 가능한 아키텍처:** `src/repositories/interfaces.ts` 인터페이스를 중심으로 Mock Adapter(`useNmtStore`)가 분리되어 있어 향후 FastAPI + PostgreSQL/PostGIS API Adapter로 교체할 수 있습니다.

---

## 기술 스택

- **Frontend:** React 18 + TypeScript + Vite 6
- **Styling:** Tailwind CSS v4 + Pretendard Variable + Lucide Icons
- **Routing / State:** React Router v6 + Zustand (`localStorage` persistence for POC demo only)
- **Forms / Validation:** React Hook Form + Zod
- **Motion / Charts:** Framer Motion + Recharts
- **PWA:** `vite-plugin-pwa` (Workbox)
- **Deployment:** Cloudflare Workers Static Assets (`wrangler.jsonc`, custom domain `nonsan-med.nexis.it.kr`)
- **Testing:** Vitest + Testing Library

---

## 실행 및 배포 명령

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 단위 테스트 실행
npm run test

# 타입체크 + 프로덕션 빌드 (+ PWA 서비스워커 생성)
npm run build

# 빌드 결과 미리보기
npm run preview

# Cloudflare Workers 정적 자산 배포
npm run deploy
```

---

## 발표·설명회 9단계 시연 가이드

상단 안내 바(시민·관리자 공통)의 **「시연 가이드 (X/9)」** 버튼을 열면 체크리스트와 함께 각 화면으로 바로 이동할 수 있습니다.

1. **사업 소개 및 광석면 조회 (`/regions`)** — 우선 배정 5개 면 도식도에서 광석면 선택
2. **자격 사전체크 체험 (`/eligibility`)** — 관내 중3 · 9년 이상 거주·재학 조건 확인
3. **모의 지원서 제출 (`/apply`)** — 가명 신청서 제출 후 `NMT-2026-XXXX` 접수번호 발급
4. **관리자 대시보드 확인 (`/admin`)** — 총 모의 신청 건수 +1 반영 확인
5. **심사 전환 및 최종선정 (`/admin/applications`)** — 심사위원 권한 제한, 모집·기수 관리 탭, 논산시 담당자 최종선정 → 장학생 자동 생성 확인
6. **장학생 성장 타임라인 확인 (`/admin/scholars`)** — 6단계 및 13상태 세부 진행 확인
7. **학업 위험알림 조치 기록 (`/admin/scholars`)** — 화학 보완/출결 주의 경보에 대응 메모 입력 및 해결 처리
8. **예산 시나리오 비교 (`/admin/budget`)** — N=3/5/13 비교표 및 **첫 6개년 현금 집행(42억)** vs **6개 기수 전체 지원 약정(72억)** 비교, 브리핑 요약 복사·인쇄
9. **면허 검증·지역복무 KPI 반영 (`/admin/analytics`)** — 3단계 검증 미완료 시 면허 단계 전환 차단 가드레일 확인 후 완료 처리

---

## 보안·개인정보·정책 검증 고지

- 실제 학생 개인정보(성명, 주민등록번호, 연락처, 주소, 소득, 건강)를 입력하거나 수집하지 않습니다.
- 해외 의과대학(나망간 임펄스 의과대학) 국내 인정 여부, 미성년자 조기 유학, 의무복무/환수 조례, 재원 분담, 우선 5개 면 의료기관 현황, 2027 지역의사제 연계는 모두 **공식 검증 필요** 상태로 관리됩니다.
- 상단 바의 **「초기화」** 버튼으로 언제든지 시연 데이터를 초기 기준 상태(지원자 12명·가상 장학생 5명·시연 기수 3개)로 되돌릴 수 있습니다.
