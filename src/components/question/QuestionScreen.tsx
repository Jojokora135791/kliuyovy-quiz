import { useEffect } from 'react'
import type { Round } from '../../types/quiz'
import { nominalLabel, optionLetter, questionNominal, type QuestionLocation } from '../../lib/gameLogic'
import { MediaRenderer } from './MediaRenderer'
import { QuestionItems } from './QuestionItems'
import { extractShortsId } from './ShortsPlayer'
import { SecretMediaPlaceholder } from './SecretMediaPlaceholder'
import { playSound } from '../../lib/sound'
import { useCountdown } from '../../lib/useCountdown'

type Props = {
  round: Round
  location: QuestionLocation
  openSoundUrl?: string
  timerEndSoundUrl?: string
  playSounds: boolean
  timerRunning: boolean
  timerEndsAt: number | null
  onTimerEnd?: () => void
  /** Табло: не показывать Spotify/YouTube-плеер (там видно название/исполнителя) — звук уже играет у ведущего. */
  hideSpoilerMedia?: boolean
}

export function questionEyebrow(round: Round, location: QuestionLocation) {
  if (round.type === 'music') return `Трек ${location.index + 1}`
  if (round.type === 'casino') return `🎰 ${location.categoryTitle}`
  return `${location.categoryTitle} · ${nominalLabel(questionNominal(location.question, location.index))}`
}

export function QuestionScreen({
  round,
  location,
  openSoundUrl,
  timerEndSoundUrl,
  playSounds,
  timerRunning,
  timerEndsAt,
  onTimerEnd,
  hideSpoilerMedia = false,
}: Props) {
  const { question } = location
  const remaining = useCountdown(timerRunning, timerEndsAt, () => {
    if (playSounds) playSound(timerEndSoundUrl)
    onTimerEnd?.()
  })

  useEffect(() => {
    if (playSounds) playSound(question.sound ?? openSoundUrl)
    // звук открытия/собственный звук вопроса проигрывается один раз при показе
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id])

  return (
    <div className={`relative flex flex-col items-center justify-center w-full h-full ${question.items ? 'gap-5' : 'gap-8'} px-12 text-center`}>
      <div className="eyebrow">{questionEyebrow(round, location)}</div>
      {remaining !== null && (
        <div
          className={`absolute top-6 right-8 glass rounded-full w-24 h-24 flex items-center justify-center text-5xl font-black ${
            remaining <= 5 ? 'text-red-400 animate-pulse border-red-400/60' : 'text-quiz-primary'
          }`}
        >
          {remaining}
        </div>
      )}
      {question.text && (
        <p
          className={`font-bold max-w-6xl leading-snug whitespace-pre-line ${
            question.text.length > 450 || (question.options && question.text.length > 220)
              ? 'text-[clamp(1.1rem,1.9vw,2.2rem)]'
              : question.text.length > 220
              ? 'text-[clamp(1.25rem,2.4vw,2.6rem)]'
              : question.text.length > 110
                ? 'text-[clamp(1.5rem,3vw,3.2rem)]'
                : 'text-[clamp(1.875rem,3.6vw,3.75rem)]'
          }`}
        >
          {question.text}
        </p>
      )}
      {question.items && <QuestionItems question={question} />}
      {question.options && question.options.length > 0 && (
        <div className={`grid gap-4 w-full ${question.options.length === 3 ? 'grid-cols-3 max-w-7xl' : 'grid-cols-2 max-w-5xl'}`}>
          {question.options.map((option, i) => (
            <div key={i} className="glass rounded-2xl px-6 py-4 flex items-center gap-4 text-left text-xl md:text-3xl font-bold">
              <span className="text-quiz-primary font-black">{optionLetter(i)}</span>
              <span>{option}</span>
            </div>
          ))}
        </div>
      )}
      {question.media &&
        (hideSpoilerMedia && ((question.media.type === 'youtube' && !extractShortsId(question.media.url)) || question.media.type === 'embed') ? (
          <SecretMediaPlaceholder />
        ) : (
          <MediaRenderer media={question.media} muted={!playSounds} />
        ))}
    </div>
  )
}
