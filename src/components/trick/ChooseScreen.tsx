import type { Round } from '../../types/quiz'
import type { GameState } from '../../stores/gameStore'
import { getModeLabels, nominalLabel, questionNominal, type QuestionLocation } from '../../lib/gameLogic'
import { GrinchScoringTable, TrickScoringTable } from '../rules/RulesScreen'

/** Перед каждым вопросом раунда 2.x: команды выбирают безопасный или рискованный режим. */
export function ChooseScreen({ round, location, game }: { round: Round; location: QuestionLocation; game: GameState }) {
  const nominal = questionNominal(location.question, location.index)
  const isGrinch = round.type === 'santaOrGrinch'
  const modes = getModeLabels(round.type)
  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-8 px-12 text-center">
      <div className="eyebrow">
        {location.categoryTitle} · номинал {nominalLabel(nominal)}
      </div>
      <h2 className="stage-title text-6xl md:text-8xl">{isGrinch ? 'Дед Мороз или Гринч?' : 'Сладость или гадость?'}</h2>
      {isGrinch ? <GrinchScoringTable nominal={nominal} /> : <TrickScoringTable round={round} nominal={nominal} compact />}
      <div className="flex flex-wrap justify-center gap-3">
        {game.teams.map((t) => {
          const choice = game.choices[t.id]
          return (
            <div
              key={t.id}
              className={`glass rounded-2xl px-5 py-3 text-xl font-bold ${choice ? 'border-quiz-primary/60' : 'opacity-60'}`}
            >
              {t.name}{' '}
              {choice ? (
                <span className={choice === 'trick' ? 'text-trick' : 'text-sweet'}>
                  {modes?.[choice].emoji}
                  {isGrinch && choice === 'trick' && ` → ${game.teams.find((v) => v.id === game.victims[t.id])?.name ?? '?'}`}
                </span>
              ) : (
                <span className="opacity-60">…думает</span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
