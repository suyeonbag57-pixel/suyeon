/**
 * 곡 데이터와 추천에 쓰이는 타입 정의.
 * 데이터 담당과 기능 담당이 함께 보는 파일이므로, 여기 값을 바꾸면 팀에 먼저 공유한다.
 */

export const MOODS = [
  '신남',
  '우울',
  '설렘',
  '분노',
  '차분',
  '그리움',
  '불안',
  '벅참',
  '외로움',
  '나른함',
] as const

export type Mood = (typeof MOODS)[number]

export const SITUATIONS = [
  '출근길',
  '새벽감성',
  '운동',
  '공부·집중',
  '드라이브',
  '이별',
  '비오는날',
  '여행',
  '시험기간',
  '친구와놀때',
  '잠들기전',
  '기분전환',
] as const

export type Situation = (typeof SITUATIONS)[number]

export type Country = 'KR' | 'JP' | 'US' | 'UK' | 'OTHER'

/** 1 = 아주 잔잔, 5 = 아주 격렬 */
export type Energy = 1 | 2 | 3 | 4 | 5

export interface Song {
  id: string
  title: string
  artist: string
  year: number
  country: Country
  genre: string
  moods: Mood[]
  situations: Situation[]
  energy: Energy
  /** 이 곡이 왜 그 기분/상황에 어울리는지 한 문장 */
  reason: string
}

/** 사용자가 화면에서 고른 조건 */
export interface Preference {
  mood: Mood
  situation: Situation
  /** 선호 에너지. null이면 상관없음 */
  energy: Energy | null
}

/** 추천 결과 한 건 */
export interface Recommendation {
  song: Song
  score: number
  matchedMood: boolean
  matchedSituation: boolean
  /** 점수 근거를 사람이 읽을 수 있게 풀어 쓴 문장 */
  explanation: string
}

export const COUNTRY_LABEL: Record<Country, string> = {
  KR: '한국',
  JP: '일본',
  US: '미국',
  UK: '영국',
  OTHER: '해외',
}

export const ENERGY_LABEL: Record<Energy, string> = {
  1: '아주 잔잔',
  2: '잔잔',
  3: '보통',
  4: '신남',
  5: '아주 격렬',
}

export const MOOD_EMOJI: Record<Mood, string> = {
  신남: '🔥',
  우울: '🌧️',
  설렘: '💗',
  분노: '⚡',
  차분: '🌿',
  그리움: '🌙',
  불안: '🌊',
  벅참: '✨',
  외로움: '🕯️',
  나른함: '☁️',
}

export const SITUATION_EMOJI: Record<Situation, string> = {
  출근길: '🚇',
  새벽감성: '🌌',
  운동: '🏃',
  '공부·집중': '📚',
  드라이브: '🚗',
  이별: '💔',
  비오는날: '☔',
  여행: '✈️',
  시험기간: '✏️',
  친구와놀때: '🎉',
  잠들기전: '🛏️',
  기분전환: '🍀',
}
