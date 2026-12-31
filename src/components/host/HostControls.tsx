import type { ReactNode } from 'react'
import type { AnswerResult, Quiz, RouletteColor } from '../../types/quiz'
import type { useGameController } from '../../lib/useGameController'
import {
  MUSIC_POINTS,
  ROULETTE_LABELS,
  computeCasinoDeltas,
  computeGrinchDeltas,
  computeRouletteDeltas,
  computeTrickDeltas,
  findQuestionLocation,
  formatDelta,
  getModeLabels,
  answerLabel,
  questionNominal,
} from '../../lib/gameLogic'

type Controller = ReturnType<typeof useGameController>

/** Контекстная панель ведущего: то, что нужно сделать на текущем экране, + подсказка с ответом. */
export function HostControls({ quiz, controller }: { quiz: Quiz; controller: Controller }) {
  const { game, round } = controller
  const location = game.currentQuestionId ? findQuestionLocation(quiz, game.currentQuestionId) : null
  const screen = game.currentScreen

  return (
    <div className="flex flex-col gap-3 pb-3">
      {location && !location.question.roulette && ['choose', 'question', 'answer'].includes(screen) && (
        <Panel title="Шпаргалка (видно только тебе)">
          <div className="text-sm opacity-70">
            {location.categoryTitle}
            {getModeLabels(round?.type) && ` · номинал ${questionNominal(location.question, location.index)}`}
          </div>
          <div className="text-lg font-bold whitespace-pre-line text-quiz-primary">{answerLabel(location.question) || '—'}</div>
          {location.question.author && (
            <div className="text-sm">
              Загадал(а): <b>{location.question.author}</b>
            </div>
          )}
        </Panel>
      )}

      {round?.type === 'music' && screen === 'question' && <MusicPanel controller={controller} />}
      {round?.type === 'music' && screen === 'answer' && Object.keys(game.lastDeltas).length > 0 && (
        <Panel title="Начислено за трек">
          {Object.entries(game.lastDeltas).map(([id, d]) => (
            <div key={id}>
              {game.teams.find((t) => t.id === id)?.name}: <b>{formatDelta(d)}</b>
            </div>
          ))}
        </Panel>
      )}

      {getModeLabels(round?.type) && ['choose', 'question'].includes(screen) && <ChoicePanel controller={controller} />}
      {round && round.type !== 'music' && screen === 'answer' && <ResultsPanel quiz={quiz} controller={controller} />}

      {round?.type === 'casino' && screen === 'casino-bets' && <BetsPanel controller={controller} roulette={location?.question.roulette} />}

      {screen === 'board' && <Hint>Кликни по клетке на доске, чтобы открыть вопрос.</Hint>}
      {screen === 'question' && game.spin && <Hint>Дождись, пока колесо остановится, потом «Показать результат».</Hint>}
      {screen === 'question' && round?.type !== 'music' && !game.spin && (
        <Hint>Запусти таймер. Когда время выйдет — «Показать ответ».</Hint>
      )}
    </div>
  )
}

function MusicPanel({ controller }: { controller: Controller }) {
  const { game, awardMusic, passTurn } = controller
  const active = game.activeTeamIndex !== null ? game.teams[game.activeTeamIndex] : null
  return (
    <Panel title="Раунд 1 — кто отвечает">
      {active ? (
        <>
          <div className="text-2xl font-black text-quiz-primary">{active.name}</div>
          <div className="text-xs opacity-60">
            Попытка {game.attempts} из {game.teams.length}
          </div>
          <div className="grid grid-cols-2 gap-2 mt-1">
            <button className="btn-secondary !bg-green-600/40 hover:!bg-green-600/70" onClick={() => awardMusic('author')}>
              Угадали автора +{MUSIC_POINTS.author}
            </button>
            <button className="btn-secondary !bg-green-600/40 hover:!bg-green-600/70" onClick={() => awardMusic('track')}>
              Угадали трек +{MUSIC_POINTS.track}
            </button>
          </div>
          <button className="btn-secondary !bg-red-600/30 hover:!bg-red-600/60" onClick={passTurn}>
            ✗ Мимо — ход следующей команде
          </button>
        </>
      ) : (
        <div className="opacity-70">Все команды попробовали. Покажи ответ.</div>
      )}
      {Object.entries(game.lastDeltas).map(([id, d]) => (
        <div key={id} className="text-sm">
          {game.teams.find((t) => t.id === id)?.name}: <b className="text-trick">{formatDelta(d)}</b>
        </div>
      ))}
    </Panel>
  )
}

function ChoicePanel({ controller }: { controller: Controller }) {
  const { game, round, setChoice, setVictim } = controller
  const modes = getModeLabels(round?.type)
  if (!modes) return null
  const isGrinch = round?.type === 'santaOrGrinch'
  return (
    <Panel title={`${modes.sweet.title} или ${modes.trick.title.toLowerCase()}?`}>
      {game.teams.map((t) => {
        const choice = game.choices[t.id]
        return (
          <div key={t.id} className="flex flex-wrap items-center gap-2">
            <span className="flex-1 truncate font-semibold">{t.name}</span>
            <button
              className={`chip ${choice === 'sweet' ? 'border-sweet bg-sweet/25 text-sweet' : 'chip-off'}`}
              onClick={() => setChoice(t.id, 'sweet')}
            >
              {modes.sweet.emoji} {modes.sweet.title}
            </button>
            <button
              className={`chip ${choice === 'trick' ? 'border-trick bg-trick/20 text-trick' : 'chip-off'}`}
              onClick={() => setChoice(t.id, 'trick')}
            >
              {modes.trick.emoji} {modes.trick.title}
            </button>
            {isGrinch && choice === 'trick' && (
              <label className="w-full flex items-center gap-2 text-sm">
                <span className="opacity-70">крадёт у</span>
                <select
                  className="input !w-auto flex-1 !py-1"
                  value={game.victims[t.id] ?? ''}
                  onChange={(e) => setVictim(t.id, e.target.value)}
                >
                  {game.teams
                    .filter((v) => v.id !== t.id)
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.score})
                      </option>
                    ))}
                </select>
              </label>
            )}
          </div>
        )
      })}
      <div className="text-xs opacity-60">Не выбрали — считается «{modes.sweet.title}».</div>
    </Panel>
  )
}

const RESULTS: { value: AnswerResult; label: string; on: string }[] = [
  { value: 'correct', label: '✓', on: 'border-green-400 bg-green-500/30' },
  { value: 'wrong', label: '✗', on: 'border-red-400 bg-red-500/30' },
  { value: 'empty', label: 'пусто', on: 'border-white/50 bg-white/20' },
]

function ResultsPanel({ quiz, controller }: { quiz: Quiz; controller: Controller }) {
  const { game, round, setResult, score, unscore, spinAgain } = controller
  if (!round) return null
  const isCasino = round.type === 'casino'
  const modes = getModeLabels(round.type)
  const spin = game.spin
  const loc = game.currentQuestionId ? findQuestionLocation(quiz, game.currentQuestionId) : null
  const nominal = loc ? questionNominal(loc.question, loc.index) : 1
  const preview = spin
    ? computeRouletteDeltas(game.teams, game.bets, game.picks, spin.number)
    : round.type === 'santaOrGrinch'
    ? computeGrinchDeltas(nominal, game.teams, game.choices, game.victims, game.results)
    : isCasino
    ? computeCasinoDeltas(game.teams, game.bets, game.results)
    : computeTrickDeltas(round, nominal, game.teams, game.choices, game.results)
  const deltas = game.scored ? game.lastDeltas : preview

  return (
    <Panel title={spin ? 'Рулетка — баллы считаются сами' : isCasino ? 'Кто ответил верно?' : `Кто ответил верно? Номинал ${nominal}`}>
      {game.teams.map((t) => {
        const result = game.results[t.id]
        const choice = game.choices[t.id] ?? 'sweet'
        return (
          <div key={t.id} className="flex items-center gap-2">
            <span className="flex-1 truncate font-semibold">
              {t.name}{' '}
              <span className="text-xs opacity-70">
                {isCasino ? `ставка ${game.bets[t.id] ?? 0}` : modes?.[choice].emoji}
                {spin && ` ${game.picks[t.id] ? ROULETTE_LABELS[game.picks[t.id]].emoji : '· без цвета'}`}
              </span>
            </span>
            {!spin && RESULTS.filter((r) => !isCasino || r.value !== 'empty').map((r) => (
              <button
                key={r.value}
                disabled={game.scored}
                className={`chip ${result === r.value ? r.on : 'chip-off'}`}
                onClick={() => setResult(t.id, r.value)}
              >
                {r.label}
              </button>
            ))}
            <span
              className={`w-10 text-right font-black tabular-nums ${
                deltas[t.id] > 0 ? 'text-trick' : deltas[t.id] < 0 ? 'text-red-400' : 'opacity-50'
              }`}
            >
              {formatDelta(deltas[t.id] ?? 0)}
            </span>
          </div>
        )
      })}
      <div className="text-xs opacity-60">
        {spin ? 'Ставка без выбранного цвета не играет.' : isCasino ? 'Не отмечено «✓» — ставка вычитается.' : 'Не отмечено — считается «нет ответа».'}
      </div>
      {game.scored ? (
        <button className="btn-secondary" onClick={unscore}>
          ↶ Отменить начисление
        </button>
      ) : (
        <button className="btn-primary" onClick={score}>
          Засчитать баллы
        </button>
      )}
      {spin && (
        <>
          <button className="btn-secondary" onClick={spinAgain}>
            🎰 {game.scored ? 'Крутануть ещё раз — новые ставки' : 'Перекрутить с теми же ставками'}
          </button>
          <div className="text-xs opacity-60">
            {game.scored ? 'Начисленные баллы останутся.' : 'Этот результат не засчитается.'}
          </div>
        </>
      )}
    </Panel>
  )
}

const ROULETTE_COLORS: RouletteColor[] = ['red', 'black', 'zero']

function BetsPanel({ controller, roulette }: { controller: Controller; roulette?: boolean }) {
  const { game, setBet, setPick } = controller
  return (
    <Panel title="Ставки на этот вопрос (на табло суммы скрыты)">
      {game.teams.map((t) => (
        <div key={t.id} className="flex flex-col gap-1">
        <label className="flex items-center gap-2">
          <span className="flex-1 truncate font-semibold">{t.name}</span>
          <span className="text-xs opacity-60">счёт {t.score}</span>
          <input
            type="number"
            min={0}
            className="input !w-24"
            value={game.bets[t.id] ?? ''}
            onChange={(e) => setBet(t.id, Number(e.target.value))}
          />
        </label>
          {roulette && (
            <div className="flex gap-1">
              {ROULETTE_COLORS.map((c) => (
                <button
                  key={c}
                  className={`chip flex-1 ${game.picks[t.id] === c ? 'chip-on border-quiz-primary bg-quiz-primary/25' : 'chip-off'}`}
                  onClick={() => setPick(t.id, c)}
                >
                  {ROULETTE_LABELS[c].emoji} {ROULETTE_LABELS[c].title}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </Panel>
  )
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="glass rounded-2xl p-4 flex flex-col gap-2">
      <div className="text-xs uppercase tracking-widest opacity-60 font-bold">{title}</div>
      {children}
    </div>
  )
}

function Hint({ children }: { children: ReactNode }) {
  return <div className="text-sm opacity-60 px-1">{children}</div>
}
