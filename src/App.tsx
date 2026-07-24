import { useEffect, useMemo, useState } from 'react'
import { Header } from './components/Header'
import { StateMessage } from './components/StateMessage'
import { HomePage } from './pages/HomePage'
import { ResultPage } from './pages/ResultPage'
import { recommend } from './services/recommend'
import { loadSongs, type SongSource } from './services/songService'
import type { AgeGroup, Energy, Mood, Situation, Song } from './types/song'
import './App.css'

type Step = 'home' | 'result'
type LoadState = 'loading' | 'ready' | 'error'

export default function App() {
  const [songs, setSongs] = useState<Song[]>([])
  const [source, setSource] = useState<SongSource>('local')
  const [notice, setNotice] = useState<string | null>(null)
  const [loadState, setLoadState] = useState<LoadState>('loading')

  const [step, setStep] = useState<Step>('home')
  const [mood, setMood] = useState<Mood | null>(null)
  const [situation, setSituation] = useState<Situation | null>(null)
  const [age, setAge] = useState<AgeGroup | null>(null)
  const [energy, setEnergy] = useState<Energy | null>(null)
  const [seed, setSeed] = useState(1)

  useEffect(() => {
    let cancelled = false

    loadSongs()
      .then((result) => {
        if (cancelled) return
        setSongs(result.songs)
        setSource(result.source)
        setNotice(result.notice)
        setLoadState(result.songs.length > 0 ? 'ready' : 'error')
      })
      .catch(() => {
        if (!cancelled) setLoadState('error')
      })

    return () => {
      cancelled = true
    }
  }, [])

  const preference = useMemo(
    () => (mood && situation ? { mood, situation, age, energy } : null),
    [mood, situation, age, energy],
  )

  const recommendations = useMemo(
    () => (preference ? recommend(songs, preference, { limit: 5, seed }) : []),
    [songs, preference, seed],
  )

  function handleSubmit() {
    setSeed(1)
    setStep('result')
    window.scrollTo({ top: 0 })
  }

  function handleReroll() {
    setSeed((prev) => prev + 1)
    window.scrollTo({ top: 0 })
  }

  function handleBack() {
    setStep('home')
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="app">
      <Header onBack={step === 'result' ? handleBack : undefined} />

      <main className="app__main">
        {loadState === 'loading' && (
          <div className="page">
            <StateMessage icon="🎧" title="곡 목록을 불러오는 중이에요" />
          </div>
        )}

        {loadState === 'error' && (
          <div className="page">
            <StateMessage
              icon="⚠️"
              title="곡 목록을 불러오지 못했어요"
              description="잠시 후 새로고침해 주세요."
              actionLabel="새로고침"
              onAction={() => window.location.reload()}
            />
          </div>
        )}

        {loadState === 'ready' && step === 'home' && (
          <HomePage
            mood={mood}
            situation={situation}
            age={age}
            energy={energy}
            onMoodChange={setMood}
            onSituationChange={setSituation}
            onAgeChange={setAge}
            onEnergyChange={setEnergy}
            onSubmit={handleSubmit}
          />
        )}

        {loadState === 'ready' && step === 'result' && preference && (
          <ResultPage
            preference={preference}
            recommendations={recommendations}
            notice={notice}
            onReroll={handleReroll}
            onBack={handleBack}
          />
        )}
      </main>

      <footer className="app__footer">
        <span>{songs.length}곡 중에서 골라요</span>
        <span className="app__footer-dot" aria-hidden="true">
          ·
        </span>
        <span>{source === 'supabase' ? 'Supabase 연결됨' : '내장 데이터'}</span>
      </footer>
    </div>
  )
}
