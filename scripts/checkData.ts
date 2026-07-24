/**
 * 곡 데이터와 추천 로직을 한 번에 점검하는 스크립트. (테스트 담당용)
 *
 *   npm run check
 *
 * 확인하는 것
 *   1. 곡 데이터에 빠지거나 잘못된 값이 없는지
 *   2. 같은 곡이 두 번 들어가 있지 않은지
 *   3. 기분 × 상황 120가지 조합에서 항상 5곡이 나오는지  (빈 화면 방지)
 *   4. 추천 결과에 같은 밴드가 몰리지 않는지
 *   5. 모든 기분/상황 태그에 곡이 하나 이상 붙어 있는지
 */

import { SONGS } from '../src/data/songs'
import { recommend } from '../src/services/recommend'
import {
  AGE_ERA,
  AGE_GROUPS,
  MOODS,
  SITUATIONS,
  type AgeGroup,
  type Mood,
  type Situation,
} from '../src/types/song'

let failed = 0

function check(label: string, ok: boolean, detail = '') {
  if (ok) {
    console.log(`  OK   ${label}`)
  } else {
    failed++
    console.log(`  FAIL ${label}${detail ? ` — ${detail}` : ''}`)
  }
}

console.log(`\n곡 ${SONGS.length}개를 점검합니다.\n`)

// 1. 필수 값 확인
console.log('[1] 곡 데이터 형식')
const badSongs = SONGS.filter(
  (s) =>
    !s.id ||
    !s.title ||
    !s.artist ||
    !s.reason ||
    s.moods.length === 0 ||
    s.situations.length === 0 ||
    s.energy < 1 ||
    s.energy > 5,
)
check('모든 곡에 필수 값이 있다', badSongs.length === 0, badSongs.map((s) => s.title).join(', '))

// 2. 중복 확인
console.log('\n[2] 중복')
const ids = new Set(SONGS.map((s) => s.id))
check('id가 겹치지 않는다', ids.size === SONGS.length)

const pairs = new Set(SONGS.map((s) => `${s.artist}|${s.title}`))
check('같은 곡이 두 번 들어있지 않다', pairs.size === SONGS.length)

// 3. 모든 조합에서 결과가 나오는지
console.log('\n[3] 기분 × 상황 × 연령대 조합')
const emptyCombos: string[] = []
const dupArtistCombos: string[] = []
const ages = [null, ...AGE_GROUPS] as readonly (AgeGroup | null)[]
let comboTotal = 0

for (const mood of MOODS as readonly Mood[]) {
  for (const situation of SITUATIONS as readonly Situation[]) {
    for (const age of ages) {
      for (const energy of [null, 1, 5] as const) {
        comboTotal++
        const result = recommend(
          SONGS,
          { mood, situation, age, energy },
          { limit: 5, seed: 1 },
        )

        const tag = `${mood}/${situation}/${age ?? '-'}/e${energy ?? '-'}`
        if (result.length < 5) {
          emptyCombos.push(`${tag} → ${result.length}곡`)
        }

        const artists = result.map((r) => r.song.artist)
        if (new Set(artists).size !== artists.length) {
          dupArtistCombos.push(tag)
        }
      }
    }
  }
}

check(
  `${comboTotal}가지 조합에서 모두 5곡이 나온다`,
  emptyCombos.length === 0,
  emptyCombos.slice(0, 5).join(' / '),
)
check(
  '추천 결과에 같은 밴드가 두 번 나오지 않는다',
  dupArtistCombos.length === 0,
  dupArtistCombos.slice(0, 5).join(' / '),
)

// 연령대를 고르면 그 시대 곡이 실제로 앞에 오는가
console.log('\n[3-1] 연령대별 시대 반영')
for (const age of AGE_GROUPS) {
  const era = AGE_ERA[age]
  let inEra = 0
  let total = 0
  for (const mood of MOODS as readonly Mood[]) {
    for (const situation of SITUATIONS as readonly Situation[]) {
      const result = recommend(SONGS, { mood, situation, age, energy: null }, { limit: 5 })
      for (const r of result) {
        total++
        if (r.song.year >= era.from && r.song.year <= era.to) inEra++
      }
    }
  }
  const pct = Math.round((inEra / total) * 100)
  check(`${age} → 추천 곡의 ${pct}%가 ${era.from}~${era.to}년 곡이다`, pct >= 50)
}

// 연령대별로 곡이 몇 개나 있는지
console.log('\n[3-2] 연령대별 곡 수')
for (const age of AGE_GROUPS) {
  const era = AGE_ERA[age]
  const n = SONGS.filter((s) => s.year >= era.from && s.year <= era.to).length
  check(`${age} 시대(${era.from}~${era.to}) 곡이 15곡 이상이다`, n >= 15, `${n}곡`)
}

// 4. 다시 추천했을 때 결과가 달라지는지
console.log('\n[4] 다시 추천')
let changedCount = 0
let comboCount = 0
for (const mood of MOODS as readonly Mood[]) {
  for (const situation of SITUATIONS as readonly Situation[]) {
    comboCount++
    const a = recommend(SONGS, { mood, situation, age: null, energy: null }, { seed: 1 })
    const b = recommend(SONGS, { mood, situation, age: null, energy: null }, { seed: 2 })
    if (a.map((r) => r.song.id).join() !== b.map((r) => r.song.id).join()) changedCount++
  }
}
console.log(`  ${comboCount}개 조합 중 ${changedCount}개에서 순서가 바뀝니다.`)
check('다시 추천하면 결과가 달라지는 조합이 있다', changedCount > 0)

// 5. 태그 커버리지
console.log('\n[5] 태그 커버리지')
const moodCount = new Map<string, number>()
const situationCount = new Map<string, number>()
for (const s of SONGS) {
  for (const m of s.moods) moodCount.set(m, (moodCount.get(m) ?? 0) + 1)
  for (const t of s.situations) situationCount.set(t, (situationCount.get(t) ?? 0) + 1)
}

const missingMoods = MOODS.filter((m) => !moodCount.get(m))
const missingSituations = SITUATIONS.filter((s) => !situationCount.get(s))
check('곡이 하나도 없는 기분이 없다', missingMoods.length === 0, missingMoods.join(', '))
check('곡이 하나도 없는 상황이 없다', missingSituations.length === 0, missingSituations.join(', '))

const minMood = Math.min(...MOODS.map((m) => moodCount.get(m) ?? 0))
const minSituation = Math.min(...SITUATIONS.map((s) => situationCount.get(s) ?? 0))
console.log(`  가장 적은 기분 태그 ${minMood}곡, 가장 적은 상황 태그 ${minSituation}곡`)

console.log(
  failed === 0 ? '\n전부 통과했습니다.\n' : `\n${failed}개 항목이 실패했습니다.\n`,
)

process.exit(failed === 0 ? 0 : 1)
