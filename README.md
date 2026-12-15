# 만들고 설명하는 사람 — 노희선 Portfolio

AI로 직접 만들고, 무대에서 직접 설명하는 사람. 발표자를 소개하는 **공연 프로그램 북** 형태의 포트폴리오입니다.
외부 라이브러리 없이 **순수 HTML · CSS · JavaScript**로 만들었고, 글꼴만 Google Fonts를 씁니다.

- **배포 주소:** https://linkcontent7-huisun.github.io/portfolio/
- **기획서:** `docs/포트폴리오-기획/기획서_포트폴리오-v3.md` (허브 저장소)
- **외부 API:** GitHub REST API (`/users/linkcontent7-huisun/repos`)

## 디자인 컨셉

- 무대 프로그램 북 컨셉: 연사 소개 · 도구 · 작품 · 섭외 문의 순서의 세로 구성
- 짙은 파랑(무대 조명) 팔레트, 다크 모드 지원
- **스크롤 장면 전환**: 내려가면 장면이 부드럽게 들어오고 나갑니다 (CSS `animation-timeline: view()`, JS 없음, 지원하지 않는 브라우저와 "움직임 줄이기" 설정에서는 꺼짐)
- 프로필 사진은 타원형 프레임

## 주요 기능

| 기능 | 설명 |
|---|---|
| 반응형 | 모바일 우선. 768px(태블릿), 1024px(데스크톱) 기준 배치 변경 |
| 햄버거 메뉴 | 모바일에서 열기·닫기 (`classList.toggle('active')`) |
| 부드러운 스크롤 | 메뉴 클릭 시 해당 섹션으로 이동 |
| 맨 위로 버튼 | 스크롤 **300px 이상**에서 표시 |
| 네비 배경 변경 | 스크롤 **60px 이상**에서 배경 변경 |
| 진행 바 | 스크롤 위치에 따라 상단 바가 채워짐 |
| 다크 모드 | 전환 후 로컬스토리지에 저장, 새로고침 후에도 유지 |
| 스크롤 애니메이션 | Intersection Observer, 임계값 **0.2** |
| 폼 검사 | 이름·이메일·메시지 필수, 이메일 형식, 에러는 입력칸 아래에 표시 |
| 연락 방식 | 버튼을 누르면 **메일 앱이 열림** (서버로 전송하지 않음) |
| GitHub 목록 | 로딩 / 성공 / 에러(403 포함) / 빈 상태 + 다시 시도 |

## 프로젝트 게시물 템플릿

각 프로젝트는 **문제 · 내 역할 · 결과 · 기술 · 링크**를 적습니다. 아직 모르는 칸은 "확인 필요"로 둡니다.

## 파일 구조

```
portfolio/
├── index.html                  메인 페이지 (시맨틱 구조)
├── css/style.css               팔레트·다크 모드·반응형
├── js/main.js                  인터랙션, 폼 검사, GitHub API 연동
├── images/profile.jpg               프로필 사진 (4:5로 잘라 사용)
└── README.md
```

## 확인 필요 / 남은 일

- [x] 프로필 사진 교체 (`images/profile.jpg`)
- [ ] 팀 프로젝트 A2-2, A2-3의 "내 역할"과 프로젝트 결과 칸 채우기
- [ ] 결과 칸(성지순례·관광 분석 등) 실제 수치·성과로 채우기
- [ ] 색 대비 4.5:1 실제 계산
- [x] GitHub Pages 배포 및 배포 주소 기입 (2026-12-12)
- [x] 데스크톱·모바일·다크 모드 스크린샷 추가 (아래 「스크린샷」)
- [x] 배포된 사이트에서 라이트·다크·모바일·폼 검사(빈 칸, 잘못된 이메일) 확인 (2026-12-14)

## 실행 방법

VS Code에서 `index.html`을 열고 **Live Server**로 실행합니다.

## 스크린샷

전체 페이지를 위에서 아래까지 한 장으로 찍었습니다. (촬영: 헤드리스 크롬. 촬영용 사본에서만 스크롤 애니메이션을 끄고 "나타난 뒤 상태"로 고정했습니다. 실제 사이트 코드는 그대로입니다. 모바일은 390px 폭 프레임입니다.)

| 데스크톱 (1280px) | 모바일 (390px) | 다크 모드 |
|---|---|---|
| ![데스크톱 전체 화면](images/screenshots/desktop.png) | ![모바일 전체 화면](images/screenshots/mobile.png) | ![다크 모드 전체 화면](images/screenshots/dark.png) |

## 과제 명세 대조 (웹 기초 미션 "나를 소개하는 웹페이지")

| 명세 항목 | 상태 | 근거 |
|---|---|---|
| Hero, About, Skills, Projects, Contact, Footer 포함 | ✅ | `index.html` 섹션 6개 |
| 반응형 (768px / 1024px, 모바일 퍼스트) | ✅ | `css/style.css` 미디어 쿼리 (390px 프레임에서 확인) |
| 햄버거 메뉴 `classList.toggle('active')` | ✅ | 390px 프레임에서 열기·닫기 확인 |
| 부드러운 스크롤, 맨 위로 버튼(300px), 네비 배경(60px) | ✅ | 브라우저 확인 |
| 다크 모드 + 로컬스토리지 유지 | ✅ | 새로고침 후 유지 확인 |
| Intersection Observer 임계값 0.2 | ✅ | `js/main.js` |
| 폼 검사 (필수·이메일), 입력칸 근처 오류, `aria-describedby` 연결 | ✅ | 빈 칸·잘못된 이메일 확인 |
| `event.preventDefault()`, submit 처리 | ✅ | `js/main.js` |
| GitHub API `fetch` + `async/await` + `try/catch` | ✅ | 실제 호출 확인 |
| 로딩 / 성공 / 에러(403 포함, 재시도) / 빈 상태 | ✅ | 403·빈 응답 시뮬레이션, 재시도 확인 |
| `map` / `filter` / `forEach`, 구조분해, 템플릿 리터럴 | ✅ | `renderRepos`, `renderStats` |
| Grid `auto-fit` + `minmax` (Projects 카드) | ✅ | `.feed` |
| Flexbox 네비게이션 (로고 왼쪽, 메뉴 오른쪽) | ✅ | `.navbar` |
| 시맨틱 태그 (`header` `nav` `main` `section` `article` `footer`) | ✅ | `index.html` |
| 모든 이미지 `alt`, 폼 `label` for-id 연결 | ✅ | 프로필 사진 `alt` (사진은 준비 중) |
| `var` 금지, `onclick` 금지, 인라인 `style` 금지 | ✅ | 검색 0건 (`progress`로 막대 구현) |
| 외부 라이브러리 없음 (Google Fonts만 사용) | ✅ | 명세 허용 범위 |
| GitHub Pages 배포 | ✅ | https://linkcontent7-huisun.github.io/portfolio/ |
| README: 설명, 기술, 배포 URL, 스크린샷 | ✅ | 아래 「스크린샷」 3장 |
| VS Code + Live Server 환경 | ⏳ | 사용자 환경에서 확인 필요 |
| 보너스: 언어별 필터, 타이핑 효과, 실제 전송, 시스템 다크 모드 | — | 선택 과제, 아직 안 함 |

**알려진 한계**
- GitHub API는 한 번에 저장소 100개까지만 가져옵니다. 현재 저장소는 그보다 적어서 문제없습니다.
- 인증 없이 호출하므로 시간당 60회 제한이 있습니다. 제한에 걸리면 403 안내가 나옵니다.
