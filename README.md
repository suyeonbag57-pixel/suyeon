# 오늘의 밴드 🎸

지금 **기분**과 **상황**, **연령대**를 고르면 어울리는 **밴드 노래**를 추천해주는 웹 서비스입니다.
한국 밴드를 중심으로 1970년대부터 요즘 곡까지 담았습니다.

로그인 없이 바로 쓸 수 있고, 모바일과 PC 모두에서 동작합니다.

## 👉 https://suyeonbag57-pixel.github.io/suyeon/

`main` 브랜치에 병합될 때마다 GitHub Actions가 자동으로 빌드해서 배포합니다.
배포 전에 `npm run check`가 돌기 때문에, 곡 데이터나 추천 로직이 깨지면 배포가 멈춥니다.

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
| 고른 연령대의 시대에 나온 곡 | +30 |
| 그 시대에서 5년 이내로 벗어난 곡 | +12 |
| 에너지 차이 1칸당 | −8 |
| 이미 뽑힌 밴드의 다른 곡 | −200 |

- **비슷한 기분/상황**까지 점수를 주기 때문에 추천 결과가 0개가 되지 않습니다.
- 같은 밴드 곡이 결과에 두 번 나오지 않도록 크게 감점합니다.
- **다른 곡 추천받기**를 누르면 seed가 바뀌어 순서가 섞입니다.

### 연령대별 시대

연령대는 걸러내는 조건이 아니라 **가산점**입니다. 그 시대 곡이 앞으로 오되,
조건이 아주 잘 맞는 다른 시대 곡도 함께 나올 수 있습니다.

| 연령대 | 주로 추천하는 시대 |
| --- | --- |
| 🎒 10대 | 2019년 이후 |
| 🎓 20대 | 2013년 이후 |
| 💼 30대 | 2003 ~ 2016년 |
| 🚗 40대 | 1992 ~ 2006년 |
| 📻 50대 이상 | 1972 ~ 1993년 |

시대 구간은 `src/types/song.ts`의 `AGE_ERA`에서 바꿀 수 있습니다.

---

## 팀 작업 규칙

- `main` 브랜치에는 **직접 푸시하지 않습니다.** 작업 브랜치를 만들고 Pull Request로 합칩니다.
- 브랜치 이름: `feature/기능이름`, `fix/버그이름`
- 커밋 메시지: `feat:`, `fix:`, `style:`, `docs:` 로 시작하고 무엇을 했는지 적습니다.
- 같은 파일을 동시에 수정하지 않습니다. 작업 시작 전 팀 채팅방에 담당 파일을 알립니다.
- `src/App.tsx`는 프로젝트 리더가 관리합니다.

---

## 배포

현재 **GitHub Pages**로 배포되어 있습니다. `main`에 병합하면 자동으로 반영됩니다.

### Vercel도 붙이려면

수업 규정 스택에는 Vercel이 들어 있습니다. Vercel은 GitHub 계정으로 로그인해야 해서
아래 단계는 직접 하셔야 합니다.

1. https://vercel.com 에서 **Continue with GitHub**로 로그인
2. **Add New… → Project** → `suyeonbag57-pixel/suyeon` 저장소 **Import**
3. 설정은 그대로 두고 **Deploy**
   - Framework Preset: `Vite` (자동 인식됨)
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Supabase를 붙였다면 **Settings → Environment Variables**에 아래 두 개를 등록
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

`vite.config.ts`의 `base`는 `GITHUB_PAGES` 환경변수가 있을 때만 `/suyeon/`이 되므로,
Vercel에서는 자동으로 루트(`/`)로 빌드됩니다. 따로 손댈 것이 없습니다.

---

## 기술 스택

React · Vite · TypeScript · Supabase · Vercel · GitHub
