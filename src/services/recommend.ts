import { AGE_ERA } from '../types/song'
import type {
  Energy,
  Mood,
  Preference,
  Recommendation,
  Situation,
  Song,
} from '../types/song'

/**
 * 추천 점수 계산.
 *
 * 규칙은 단순하다.
 *   - 고른 기분이 곡의 태그에 있으면 크게 가산
 *   - 없더라도 "비슷한 기분"이면 조금 가산  (결과가 0개가 되는 걸 막는다)
 *   - 상황도 같은 방식
 *   - 에너지를 골랐으면 차이만큼 감점
 *   - "다시 추천"을 누르면 seed가 바뀌어 순서가 섞인다
 */

const RELATED_MOODS: Record<Mood, Mood[]> = {
  신남: ['벅참', '설렘'],
  우울: ['외로움', '그리움', '불안'],
  설렘: ['벅참', '신남'],
  분노: ['신남', '불안'],
  차분: ['나른함', '그리움'],
  그리움: ['우울', '외로움', '차분'],
  불안: ['우울', '분노'],
  벅참: ['신남', '설렘'],
  외로움: ['우울', '그리움'],
  나른함: ['차분', '그리움'],
}

const RELATED_SITUATIONS: Record<Situation, Situation[]> = {
  출근길: ['기분전환', '드라이브'],
  새벽감성: ['잠들기전', '비오는날'],
  운동: ['기분전환', '친구와놀때'],
  '공부·집중': ['시험기간', '잠들기전'],
  드라이브: ['여행', '출근길'],
  이별: ['비오는날', '새벽감성'],
  비오는날: ['새벽감성', '이별'],
  여행: ['드라이브', '친구와놀때'],
  시험기간: ['공부·집중'],
  친구와놀때: ['여행', '기분전환'],
  잠들기전: ['새벽감성', '공부·집중'],
  기분전환: ['친구와놀때', '운동'],
}

const SCORE = {
  moodExact: 50,
  moodRelated: 20,
  situationExact: 35,
  situationRelated: 14,
  /** 에너지 1칸 차이당 감점 */
  energyPenalty: 8,
  /** 고른 연령대의 시대에 들어가는 곡 */
  eraExact: 30,
  /** 시대 범위에서 5년 이내로 벗어난 곡 */
  eraNear: 12,
  /**
   * 같은 밴드가 또 나올 때 감점.
   * 다른 점수를 다 합쳐도 못 넘을 만큼 크게 줘서, 고를 밴드가 남아 있는 한
   * 한 밴드의 곡이 결과에 두 번 나오지 않게 한다.
   */
  duplicateArtistPenalty: 200,
} as const

/** 시대 범위에서 몇 년 벗어났는지. 범위 안이면 0 */
function yearsOutsideEra(year: number, from: number, to: number): number {
  if (year >= from && year <= to) return 0
  return year < from ? from - year : year - to
}

/** 곡 id와 seed로 만드는 작은 흔들림. 같은 seed면 항상 같은 값이라 결과가 재현된다. */
function jitter(id: string, seed: number): number {
  let h = seed
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) % 100000
  }
  return (h % 1000) / 1000 // 0 ~ 0.999
}

interface Scored {
  song: Song
  score: number
  matchedMood: boolean
  matchedSituation: boolean
  matchedEra: boolean
}

function scoreSong(song: Song, pref: Preference, seed: number): Scored {
  let score = 0

  const matchedMood = song.moods.includes(pref.mood)
  if (matchedMood) {
    score += SCORE.moodExact
  } else if (RELATED_MOODS[pref.mood].some((m) => song.moods.includes(m))) {
    score += SCORE.moodRelated
  }

  const matchedSituation = song.situations.includes(pref.situation)
  if (matchedSituation) {
    score += SCORE.situationExact
  } else if (
    RELATED_SITUATIONS[pref.situation].some((s) => song.situations.includes(s))
  ) {
    score += SCORE.situationRelated
  }

  if (pref.energy !== null) {
    score -= Math.abs(song.energy - pref.energy) * SCORE.energyPenalty
  }

  let matchedEra = false
  if (pref.age !== null && song.year > 0) {
    const era = AGE_ERA[pref.age]
    const off = yearsOutsideEra(song.year, era.from, era.to)
    if (off === 0) {
      score += SCORE.eraExact
      matchedEra = true
    } else if (off <= 5) {
      score += SCORE.eraNear
    }
  }

  // 순위가 매번 똑같이 굳지 않도록 아주 작은 흔들림을 더한다
  score += jitter(song.id, seed) * 6

  return { song, score, matchedMood, matchedSituation, matchedEra }
}

function buildExplanation(s: Scored, pref: Preference): string {
  // "요즘 나온 곡", "70~90년대 초 곡" 처럼 연령대에 맞춘 시대 표현을 앞에 붙인다
  const era =
    s.matchedEra && pref.age !== null ? `${AGE_ERA[pref.age].label}이고, ` : ''

  if (s.matchedMood && s.matchedSituation) {
    return `${era}'${pref.mood}'과 '${pref.situation}' 둘 다 딱 맞는 곡이에요.`
  }
  if (s.matchedMood) {
    return `${era}'${pref.mood}'한 기분에 어울리는 곡이에요.`
  }
  if (s.matchedSituation) {
    return `${era}'${pref.situation}'에 자주 어울리는 곡이에요.`
  }
  if (s.matchedEra && pref.age !== null) {
    return `${AGE_ERA[pref.age].label} 중에 결이 비슷해서 골랐어요.`
  }
  return `고른 기분과 비슷한 결의 곡이라 골랐어요.`
}

export interface RecommendOptions {
  /** 몇 곡을 돌려줄지 */
  limit?: number
  /** "다시 추천"을 누를 때마다 바꿔 넣는 값 */
  seed?: number
}

/**
 * 조건에 맞는 곡을 점수 순으로 돌려준다.
 * 조건에 딱 맞는 곡이 부족해도 최소 limit개를 채워서 빈 화면이 나오지 않게 한다.
 */
export function recommend(
  songs: Song[],
  pref: Preference,
  options: RecommendOptions = {},
): Recommendation[] {
  const limit = options.limit ?? 5
  const seed = options.seed ?? 1

  if (songs.length === 0) return []

  const scored = songs
    .map((song) => scoreSong(song, pref, seed))
    .sort((a, b) => b.score - a.score)

  // 같은 밴드가 결과를 독식하지 않도록, 이미 뽑힌 밴드는 감점하고 다시 고른다
  const picked: Scored[] = []
  const usedArtists = new Map<string, number>()
  const pool = [...scored]

  while (picked.length < Math.min(limit, songs.length) && pool.length > 0) {
    let bestIndex = 0
    let bestScore = -Infinity

    for (let i = 0; i < pool.length; i++) {
      const used = usedArtists.get(pool[i].song.artist) ?? 0
      const adjusted = pool[i].score - used * SCORE.duplicateArtistPenalty
      if (adjusted > bestScore) {
        bestScore = adjusted
        bestIndex = i
      }
    }

    const [chosen] = pool.splice(bestIndex, 1)
    usedArtists.set(chosen.song.artist, (usedArtists.get(chosen.song.artist) ?? 0) + 1)
    picked.push(chosen)
  }

  return picked.map((s) => ({
    song: s.song,
    score: Math.round(s.score),
    matchedMood: s.matchedMood,
    matchedSituation: s.matchedSituation,
    matchedEra: s.matchedEra,
    explanation: buildExplanation(s, pref),
  }))
}

/** 결과 화면 상단에 쓸 한 줄 요약 */
export function summarize(pref: Preference, count: number): string {
  const parts: string[] = [pref.mood, pref.situation]
  if (pref.age !== null) parts.push(pref.age)
  if (pref.energy !== null) parts.push(`에너지 ${'●'.repeat(pref.energy)}`)
  return `${parts.join(' · ')} — ${count}곡을 골랐어요`
}

export type { Energy }
