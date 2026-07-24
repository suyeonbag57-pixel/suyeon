import { COUNTRY_LABEL, ENERGY_LABEL, type Recommendation } from '../types/song'

interface SongCardProps {
  recommendation: Recommendation
  rank: number
}

/** 곡을 직접 재생할 수는 없으므로 유튜브 검색으로 연결한다 */
function youtubeSearchUrl(title: string, artist: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${artist} ${title}`,
  )}`
}

export function SongCard({ recommendation, rank }: SongCardProps) {
  const { song, explanation, matchedMood, matchedSituation, matchedEra } =
    recommendation

  return (
    <article className="song-card">
      <div className="song-card__rank" aria-label={`${rank}번째 추천`}>
        {rank}
      </div>

      <div className="song-card__body">
        <h3 className="song-card__title">{song.title}</h3>
        <p className="song-card__artist">{song.artist}</p>

        <p className="song-card__meta">
          {song.year > 0 && (
            <span className={matchedEra ? 'song-card__year--hit' : undefined}>
              {song.year}
            </span>
          )}
          <span>{COUNTRY_LABEL[song.country]}</span>
          {song.genre && <span>{song.genre}</span>}
          <span title={ENERGY_LABEL[song.energy]}>
            {'●'.repeat(song.energy)}
            <span className="song-card__energy-dim">{'○'.repeat(5 - song.energy)}</span>
          </span>
        </p>

        {song.reason && <p className="song-card__reason">{song.reason}</p>}

        <p className="song-card__why">
          <span className="song-card__why-icon" aria-hidden="true">
            ✓
          </span>
          {explanation}
        </p>

        <div className="song-card__tags">
          {song.moods.map((mood) => (
            <span
              key={mood}
              className={`tag${matchedMood ? ' tag--hit' : ''}`}
            >
              {mood}
            </span>
          ))}
          {song.situations.map((situation) => (
            <span
              key={situation}
              className={`tag tag--situation${matchedSituation ? ' tag--hit' : ''}`}
            >
              {situation}
            </span>
          ))}
        </div>

        <a
          className="song-card__link"
          href={youtubeSearchUrl(song.title, song.artist)}
          target="_blank"
          rel="noreferrer noopener"
        >
          유튜브에서 찾아 듣기 ↗
        </a>
      </div>
    </article>
  )
}
