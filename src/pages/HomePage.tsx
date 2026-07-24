import { ChipGroup } from '../components/ChipGroup'
import { EnergyPicker } from '../components/EnergyPicker'
import {
  MOODS,
  MOOD_EMOJI,
  SITUATIONS,
  SITUATION_EMOJI,
  type Energy,
  type Mood,
  type Situation,
} from '../types/song'

interface HomePageProps {
  mood: Mood | null
  situation: Situation | null
  energy: Energy | null
  onMoodChange: (mood: Mood) => void
  onSituationChange: (situation: Situation) => void
  onEnergyChange: (energy: Energy | null) => void
  onSubmit: () => void
}

export function HomePage({
  mood,
  situation,
  energy,
  onMoodChange,
  onSituationChange,
  onEnergyChange,
  onSubmit,
}: HomePageProps) {
  const ready = mood !== null && situation !== null

  return (
    <div className="page">
      <section className="intro">
        <h2 className="intro__title">
          지금 기분이 어때요?
        </h2>
        <p className="intro__desc">
          기분과 상황을 고르면 어울리는 밴드 노래를 찾아드려요.
        </p>
      </section>

      <ChipGroup
        label="지금 기분"
        options={MOODS}
        emoji={MOOD_EMOJI}
        selected={mood}
        onSelect={onMoodChange}
      />

      <ChipGroup
        label="지금 상황"
        options={SITUATIONS}
        emoji={SITUATION_EMOJI}
        selected={situation}
        onSelect={onSituationChange}
      />

      <EnergyPicker selected={energy} onSelect={onEnergyChange} />

      <div className="submit-bar">
        <button
          type="button"
          className="button button--primary"
          disabled={!ready}
          onClick={onSubmit}
        >
          {ready ? '노래 추천받기' : '기분과 상황을 골라주세요'}
        </button>
      </div>
    </div>
  )
}
