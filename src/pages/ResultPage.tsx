import { SongCard } from '../components/SongCard'
import { StateMessage } from '../components/StateMessage'
import { summarize } from '../services/recommend'
import {
  AGE_EMOJI,
  MOOD_EMOJI,
  SITUATION_EMOJI,
  type Preference,
  type Recommendation,
} from '../types/song'

interface ResultPageProps {
  preference: Preference
  recommendations: Recommendation[]
  /** Supabase 대신 내장 데이터를 썼을 때 등의 안내 문구 */
  notice: string | null
  onReroll: () => void
  onBack: () => void
}

export function ResultPage({
  preference,
  recommendations,
  notice,
  onReroll,
  onBack,
}: ResultPageProps) {
  if (recommendations.length === 0) {
    return (
      <div className="page">
        <StateMessage
          icon="🔍"
          title="어울리는 곡을 찾지 못했어요"
          description="조건을 조금 바꿔서 다시 골라볼까요?"
          actionLabel="조건 바꾸기"
          onAction={onBack}
        />
      </div>
    )
  }

  return (
    <div className="page">
      <section className="result-head">
        <div className="result-head__chips">
          <span className="chip chip--static">
            <span aria-hidden="true">{MOOD_EMOJI[preference.mood]}</span>
            {preference.mood}
          </span>
          <span className="chip chip--static">
            <span aria-hidden="true">{SITUATION_EMOJI[preference.situation]}</span>
            {preference.situation}
          </span>
          {preference.age !== null && (
            <span className="chip chip--static">
              <span aria-hidden="true">{AGE_EMOJI[preference.age]}</span>
              {preference.age}
            </span>
          )}
        </div>
        <p className="result-head__summary">
          {summarize(preference, recommendations.length)}
        </p>
      </section>

      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}

      <div className="result-list">
        {recommendations.map((recommendation, index) => (
          <SongCard
            key={recommendation.song.id}
            recommendation={recommendation}
            rank={index + 1}
          />
        ))}
      </div>

      <div className="submit-bar submit-bar--row">
        <button type="button" className="button button--ghost" onClick={onBack}>
          조건 바꾸기
        </button>
        <button type="button" className="button button--primary" onClick={onReroll}>
          다른 곡 추천받기
        </button>
      </div>
    </div>
  )
}
