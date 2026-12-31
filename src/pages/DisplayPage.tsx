import { useEffect } from 'react'
import { useQuizStore } from '../stores/quizStore'
import { useLoadedQuiz } from '../lib/useLoadedQuiz'
import { useGameStore } from '../stores/gameStore'
import { GameStageView } from '../components/GameStageView'
import { Scoreboard } from '../components/scoreboard/Scoreboard'
import { shade } from '../lib/theme'
import { toggleFullscreen } from '../lib/fullscreen'
import { useUserActivated } from '../lib/useUserActivated'

/**
 * Табло — только для чтения: ни одно действие здесь не должно писать в gameStore.
 * Иначе локальный стейт этой вкладки может по каналу перезаписать более свежее
 * состояние у ведущего устаревшими данными (единственный источник правды — /host).
 */
export function DisplayPage() {
  const activated = useUserActivated()
  return (
    <>
      <DisplayStage />
      {!activated && <SoundGate />}
    </>
  )
}

/** Без клика по вкладке браузер не даст звук роликам — просим кликнуть один раз до игры. */
function SoundGate() {
  return (
    <button
      type="button"
      className="fixed inset-0 z-50 flex items-center justify-center font-quiz bg-black/60 cursor-pointer"
    >
      <span className="glass rounded-3xl px-12 py-8 flex flex-col gap-2 text-center">
        <span className="text-5xl font-black text-quiz-primary">🔊 Включить звук</span>
        <span className="text-xl opacity-80">Кликни в любом месте — ролики пойдут сразу со звуком</span>
      </span>
    </button>
  )
}

function DisplayStage() {
  const { quiz, loading, error } = useLoadedQuiz()
  const game = useGameStore()
  const quizList = useQuizStore((s) => s.quizList)
  const selectQuiz = useQuizStore((s) => s.selectQuiz)

  // Ведущий запустил другой квиз — табло подгружает его само, без перезагрузки вкладки
  const startedFile = quiz && game.quizId !== quiz.id ? quizList.find((q) => q.id === game.quizId)?.file : undefined
  useEffect(() => {
    if (startedFile) selectQuiz(startedFile)
  }, [startedFile, selectQuiz])

  if (loading) return <CenteredMessage text="Загрузка квиза…" />
  if (error) return <CenteredMessage text={`Ошибка: ${error}`} />
  if (!quiz) return <CenteredMessage text="Квиз не найден. Проверь /public/quizzes/index.json" />
  if (!game.quizId || game.quizId !== quiz.id) {
    return <CenteredMessage text="Ждём, пока ведущий запустит игру на странице /host…" background={quiz.theme.background} />
  }

  const showScoreboard = game.currentScreen !== 'intro' && game.currentScreen !== 'end'
  const activeTeamId =
    game.currentScreen === 'question' && game.activeTeamIndex !== null ? game.teams[game.activeTeamIndex]?.id : null

  return (
    <div className="h-screen w-screen flex font-quiz" onDoubleClick={toggleFullscreen}>
      <GameStageView
        quiz={quiz}
        game={game}
        playSounds
        hideSpoilerMedia
        footer={showScoreboard && <Scoreboard teams={game.teams} activeTeamId={activeTeamId} />}
      />
    </div>
  )
}

function CenteredMessage({ text, background }: { text: string; background?: string }) {
  return (
    <div
      className="h-screen w-screen flex items-center justify-center text-2xl text-center px-12 font-quiz bg-cover bg-center"
      style={{ backgroundImage: `linear-gradient(${shade(75)}, ${shade(90)}), url(${background?.startsWith('/') ? background : '/media/bg-forest.jpg'})` }}
    >
      <div className="glass rounded-3xl px-10 py-6">{text}</div>
    </div>
  )
}
