# 오늘의 밴드 🎸

지금 **기분**과 **상황**을 고르면 어울리는 **밴드 노래**를 추천해주는 웹 서비스입니다.

로그인 없이 바로 쓸 수 있고, 모바일과 PC 모두에서 동작합니다.

---

## 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:5173` 으로 접속합니다.

빌드와 미리보기는 다음과 같습니다.

```bash
npm run build
npm run preview
```

---

## 환경변수 설정

Supabase를 연결하려면 `.env.example`을 복사해 `.env.local`을 만들고 값을 채웁니다.

```bash
cp .env.example .env.local
```

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

**`.env.local`은 절대 GitHub에 올리지 않습니다.** `.gitignore`에 이미 포함되어 있습니다.
실제 키는 팀 채팅방에 올리지 말고 팀 리더에게 개별적으로 받습니다.

값이 비어 있으면 앱은 `src/data/songs.ts`의 내장 곡 데이터로 동작하므로,
키가 없어도 개발과 시연에는 문제가 없습니다.

---

## 폴더 구조

```
src/
  components/      화면 조각
    Header.tsx         상단 바
    ChipGroup.tsx      기분/상황 선택 알약 버튼
    EnergyPicker.tsx   곡 세기 선택
    SongCard.tsx       추천 결과 카드 한 장
    StateMessage.tsx   로딩 / 결과 없음 / 오류 표시

  pages/           화면
    HomePage.tsx       기분·상황 고르는 화면
    ResultPage.tsx     추천 결과 화면

  services/        데이터와 로직
    supabase.ts        Supabase 연결
    songService.ts     곡 목록 불러오기 (Supabase → 실패 시 내장 데이터)
    recommend.ts       추천 점수 계산

  data/
    songs.ts           내장 곡 데이터

  types/
    song.ts            곡·기분·상황 타입 정의
```

---

## 추천이 되는 방식

`src/services/recommend.ts`에서 곡마다 점수를 매기고 높은 순으로 고릅니다.

| 조건 | 점수 |
| --- | --- |
| 고른 기분이 곡 태그에 있음 | +50 |
| 비슷한 기분이 있음 | +20 |
| 고른 상황이 곡 태그에 있음 | +35 |
| 비슷한 상황이 있음 | +14 |
| 에너지 차이 1칸당 | −8 |
| 이미 뽑힌 밴드의 다른 곡 | −30 |

- **비슷한 기분/상황**까지 점수를 주기 때문에 추천 결과가 0개가 되지 않습니다.
- 같은 밴드가 결과를 독식하지 않도록 두 번째 곡부터 감점합니다.
- **다른 곡 추천받기**를 누르면 seed가 바뀌어 순서가 섞입니다.

---

## 팀 작업 규칙

- `main` 브랜치에는 **직접 푸시하지 않습니다.** 작업 브랜치를 만들고 Pull Request로 합칩니다.
- 브랜치 이름: `feature/기능이름`, `fix/버그이름`
- 커밋 메시지: `feat:`, `fix:`, `style:`, `docs:` 로 시작하고 무엇을 했는지 적습니다.
- 같은 파일을 동시에 수정하지 않습니다. 작업 시작 전 팀 채팅방에 담당 파일을 알립니다.
- `src/App.tsx`는 프로젝트 리더가 관리합니다.

---

## 기술 스택

React · Vite · TypeScript · Supabase · Vercel · GitHub
