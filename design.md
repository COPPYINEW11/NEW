# StudyFlow — "Focus Flow Study Planner" Design Document

Stitch MCP 서버를 통해 연동된 **"Focus Flow Study Planner"** (Focus Flow Aesthetic) 프로젝트의 디자인 명세서입니다. 본 문서는 어플리케이션의 핵심 컬러 시스템, 타이포그래피 명세, 셰이프 곡률 및 공간 배치를 정의합니다.

---

## 1. 브랜드 개요 및 Mood

- **브랜드 약자**: SF (StudyFlow)
- **타겟 유저**: 고도의 집중과 학업 관리가 필요한 학생, 수험생 및 평생 학습자
- **브랜드 퍼스널리티**: **Intelligent (지성적인), Supportive (지원하는), Serene (차분하고 고요한)**
- **시각적 비주얼 톤**: "차분한 생산성 (Calm Productivity)". 사회관계망(SNS)의 어수선함을 피하고, 학습 몰입을 극대화할 수 있는 다크 톤 중심의 구조화된 글래스모피즘(Glassmorphism) 인프라를 지향합니다.

---

## 2. 색상 시스템 (Color Palette)

"Focus Flow Aesthetic"은 눈의 피로도를 최소화하고 OLED 번인 현상 및 디스플레이 Smearing을 방지하는 **고품질 다크 모드 (DARK MODE)**를 기본 테마로 채택합니다.

### 2-1. 핵심 브랜드 악센트

| 역할 | 명칭 | HEX 값 | 설명 |
| :--- | :--- | :--- | :--- |
| **Primary (공부/활성)** | Indigo / Focus Blue | `#c3c0ff` / `#4f46e5` | 주 동작 상태, 활성 탭 인디케이터, 타이머 진행 상태 지표 |
| **Secondary (성공/휴식)** | Success Mint | `#4edea3` / `#00a572` | 뽀모도로 휴식 세션 상태, 완료된 과목, 긍정 지표 |
| **Tertiary (경고/시간)** | Alert Coral | `#ffb2b7` / `#bf0f3c` | 마감 기한 경고, 타이머 정지 상태, 긴급 마크업 |

---

### 2-2. 구조적 표면 레이어 (Tonal Surface & Background)

 surfaces는 pure black 대신 깊이 있는 네이비-슬레이트 톤을 적용하여 시각적 위계를 구조화합니다.

```
background / surface-dim : #031427  ← 최하단 메인 배경 레이어
surface-container-low    : #0b1c30  ← 보조/낮은 표면
surface-container        : #102034  ← 일반 카드 및 패널 베이스
surface-container-high   : #1b2b3f  ← 강조 카드 및 컨트롤러 레이어
surface-container-highest: #26364a  ← 팝업 및 레벨 뱃지 표면
surface-bright           : #2a3a4f  ← 최상단 호버/활성 표면
```

---

### 2-3. 타이포그래피 텍스트 및 경계선

```
on-surface         : #d3e4fe  ← 주 텍스트 (고대비, 제목, 주 내용)
on-surface-variant : #c7c4d8  ← 보조 텍스트 (설명문, 시간표 캡션)
outline            : #918fa1  ← 일반 경계선 및 디바이더 테두리
outline-variant    : #464555  ← 비활성 상태 및 약한 경계선
```

---

## 3. 타이포그래피 (Typography)

한국어(Hangul)와 영문의 조화로운 legibility를 제공하기 위해, **Plus Jakarta Sans**와 **Noto Sans KR**을 최적 결합하여 사용합니다.

- **Plus Jakarta Sans**: Latin 문자, 대형 숫자(타이머), 제목 및 캡션용
- **Noto Sans (Noto Sans KR)**: 국문 본문 텍스트의 읽기 흐름을 부드럽게 유지하기 위한 본문 및 설명용

### 3-1. 타이포그래피 스펙 시트

| 스타일 이름 | 폰트 패밀리 (FontFamily) | 크기 (Size) | 굵기 (Weight) | 자간/행간 (LetterSpacing / LineHeight) | 사용처 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **display-lg** | `Plus Jakarta Sans` | `40px` | `700 (Bold)` | `-0.02em` / `1.2` | 대형 타이머 숫자, 요일 표시기 |
| **headline-lg** | `Plus Jakarta Sans` | `32px` | `700 (Bold)` | `-0.01em` / `1.3` | 데스크톱 메인 대형 헤더 |
| **headline-lg-mobile** | `Plus Jakarta Sans` | `24px` | `700 (Bold)` | — / `1.3` | 모바일 메인 오늘 일자 헤더 |
| **title-md** | `Noto Sans` | `18px` | `600 (SemiBold)` | — / `1.5` | 시간표 과목명, 탭바 라벨 제목 |
| **body-lg** | `Noto Sans` | `16px` | `400 (Regular)` | — / `1.6` | 일반 본문 텍스트, 설명서 |
| **body-sm** | `Noto Sans` | `14px` | `400 (Regular)` | — / `1.6` | 캘린더 일일 일정 리스트, 메인 가이드라인 |
| **label-caps** | `Plus Jakarta Sans` | `12px` | `700 (Bold)` | `0.05em` / `1` | 뱃지, 탭 라벨 대문자 캡션, 칩 버튼 |

---

## 4. 형태 및 간격 스케일 (Shapes & Grid)

### 4-1. 모서리 곡률 (Rounding Scale)

곡선 위주의 친근하면서 유연한 셰이프를 채택하여, 차갑거나 경직된 학습 느낌을 탈피합니다.

- **sm (`0.25rem` / 4px)**: 인디케이터 라인, 초소형 상태 표시기
- **DEFAULT (`0.5rem` / 8px)**: 칩, 뱃지, 소형 아이콘 버튼
- **md (`0.75rem` / 12px)**: 시간표 과목별 상세 블록 카드, 세그먼트 버튼 내부
- **lg (`1.00rem` / 16px)**: 일반 학습 카드(GlassCard), 대시보드 리스트 컨테이너
- **xl (`1.50rem` / 24px)**: 모달 팝업 시트, AI 플로팅 판넬
- **full (`9999px`)**: 알림 뱃지, 원형 타이머 링, 세그먼트 알약 버튼

### 4-2. 8px 소프트 그리드 (Spacing Grid)

모든 컴포넌트 간 여백 및 가변 패딩은 **8px 스케일**을 기반으로 설계됩니다.

- **unit**: `4px`
- **stack-gap-sm**: `8px` (라벨과 인풋 필드, 텍스트간 소형 간격)
- **gutter**: `16px`
- **stack-gap-md**: `16px` (카드 내부 컴포넌트간 정렬 배치 여백)
- **container-margin**: `20px` (모바일 뷰포트 좌우 최소 세이프 영역 마진)
- **card-padding**: `24px` (학습 상세 카드 내부 인포메이션 패딩)
- **stack-gap-lg**: `32px` (시간표 메인 화면 내 대형 구역 구분 간격)
