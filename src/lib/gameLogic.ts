import type {
  AnswerResult,
  GameScreen,
  Quiz,
  Round,
  RoundType,
  RoundVariant,
  RouletteColor,
  Question,
  Team,
  TrickChoice,
  TrickScoring,
} from '../types/quiz'

export const DEFAULT_TRICK_SCORING: TrickScoring = {
  sweetCorrect: 1,
  sweetWrong: 0,
  sweetEmpty: 0,
  trickCorrect: 3,
  trickWrong: -2,
  trickEmpty: -1,
}

/** Раунд 1: сколько баллов за угаданного автора и за угаданный трек */
export const MUSIC_POINTS = { author: 1, track: 1 } as const

export const VARIANT_LABELS: Record<RoundVariant, string> = { short: 'короткая версия', long: 'длинная версия' }

export const ROUND_TYPE_LABELS: Record<Round['type'], string> = {
  music: 'Угадай музыку друга',
  trickOrTreat: 'Сладость или гадость',
  santaOrGrinch: 'Дед Мороз или Гринч',
  casino: 'Финал · ставки',
}

type ModeLabel = { emoji: string; title: string }
/** Как называются безопасный и рискованный режимы в раундах с выбором перед вопросом. */
const MODE_LABELS = {
  trickOrTreat: { sweet: { emoji: '🍬', title: 'Сладость' }, trick: { emoji: '💀', title: 'Гадость' } },
  santaOrGrinch: { sweet: { emoji: '🎅', title: 'Дед Мороз' }, trick: { emoji: '😈', title: 'Гринч' } },
} satisfies Partial<Record<RoundType, Record<TrickChoice, ModeLabel>>>

/** Подписи режимов раунда или null, если перед вопросом ничего не выбирают. */
export function getModeLabels(type: RoundType | undefined): Record<TrickChoice, ModeLabel> | null {
  return type === 'trickOrTreat' || type === 'santaOrGrinch' ? MODE_LABELS[type] : null
}

/** Раунды, которые играются в выбранной комнате, в порядке квиза. */
export function getRoomRounds(quiz: Quiz, roomId: string | null | undefined): Round[] {
  return quiz.rounds.filter((r) => !r.roomId || r.roomId === roomId)
}

/** Экраны, где команды выбирают вопрос, режим или ставку: здесь играет фоновая музыка. */
export function isPickScreen(screen: GameScreen) {
  return screen === 'board' || screen === 'choose' || screen === 'casino-bets'
}

export function getFlatQuestions(round: Round): Question[] {
  return round.categories.flatMap((c) => c.questions)
}

export function isRoundComplete(round: Round, playedIds: string[]) {
  const questions = getFlatQuestions(round)
  return questions.length > 0 && questions.every((q) => playedIds.includes(q.id))
}

export function getNextRound(quiz: Quiz, roomId: string | null, roundId: string | null | undefined): Round | null {
  const rounds = getRoomRounds(quiz, roomId)
  const idx = roundId ? rounds.findIndex((r) => r.id === roundId) : -1
  const variant = rounds[idx]?.variant
  return rounds.slice(idx + 1).find((r) => !variant || !r.variant || r.variant === variant) ?? null
}

export type QuestionLocation = { round: Round; categoryTitle: string; index: number; question: Question }

/** Номинал вопроса: явный price или порядковый номер в теме. */
export function questionNominal(question: Question, index: number) {
  return question.price ?? index + 1
}

export function nominalLabel(n: number) {
  const mod10 = n % 10
  const mod100 = n % 100
  const word = mod10 === 1 && mod100 !== 11 ? 'балл' : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? 'балла' : 'баллов'
  return `${n} ${word}`
}

export function findQuestionLocation(quiz: Quiz, questionId: string): QuestionLocation | null {
  for (const round of quiz.rounds) {
    for (const category of round.categories) {
      const index = category.questions.findIndex((q) => q.id === questionId)
      if (index >= 0) return { round, categoryTitle: category.title, index, question: category.questions[index] }
    }
  }
  return null
}

export function trickMultiplier(scoring: TrickScoring, choice: TrickChoice, result: AnswerResult): number {
  const key = `${choice}${result[0].toUpperCase()}${result.slice(1)}` as keyof TrickScoring
  return scoring[key]
}

/** Баллы за исход: множитель режима × номинал вопроса. */
export function trickDelta(scoring: TrickScoring, choice: TrickChoice, result: AnswerResult, nominal: number): number {
  return trickMultiplier(scoring, choice, result) * nominal
}

export function computeTrickDeltas(
  round: Round,
  nominal: number,
  teams: Team[],
  choices: Record<string, TrickChoice>,
  results: Record<string, AnswerResult>,
): Record<string, number> {
  const scoring = round.scoring ?? DEFAULT_TRICK_SCORING
  return Object.fromEntries(
    teams.map((t) => [t.id, trickDelta(scoring, choices[t.id] ?? 'sweet', results[t.id] ?? 'empty', nominal)]),
  )
}

/** Жертва по умолчанию — соперник с самым большим счётом. */
export function defaultVictim(teams: Team[], teamId: string): string | null {
  return teams.filter((t) => t.id !== teamId).sort((a, b) => b.score - a.score)[0]?.id ?? null
}

/**
 * Дед Мороз: верно +номинал, иначе 0.
 * Гринч: верно +номинал и ещё номинал украден у жертвы; неверно или пусто — номинал уходит жертве.
 */
export function computeGrinchDeltas(
  nominal: number,
  teams: Team[],
  choices: Record<string, TrickChoice>,
  victims: Record<string, string>,
  results: Record<string, AnswerResult>,
): Record<string, number> {
  const deltas: Record<string, number> = Object.fromEntries(teams.map((t) => [t.id, 0]))
  for (const { id } of teams) {
    const correct = results[id] === 'correct'
    if (correct) deltas[id] += nominal
    const victim = victims[id]
    if (choices[id] !== 'trick' || !(victim in deltas)) continue
    const stolen = correct ? nominal : -nominal
    deltas[id] += stolen
    deltas[victim] -= stolen
  }
  return deltas
}

// --- Рулетка в финале ---
export const ROULETTE_ZERO_PAYOUT = 10
export const ROULETTE_SPIN_MS = 8000
/** Порядок чисел на европейском колесе, по часовой стрелке */
export const ROULETTE_WHEEL = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7,
  28, 12, 35, 3, 26,
]
export const ROULETTE_LABELS: Record<RouletteColor, { emoji: string; title: string; payout: number }> = {
  red: { emoji: '🔴', title: 'Красное', payout: 1 },
  black: { emoji: '⚫', title: 'Чёрное', payout: 1 },
  zero: { emoji: '🟢', title: 'Зеро', payout: ROULETTE_ZERO_PAYOUT },
}

/** На колесе после зеро цвета строго чередуются, начиная с красного 32. */
export function rouletteColor(n: number): RouletteColor {
  const i = ROULETTE_WHEEL.indexOf(n)
  return i === 0 ? 'zero' : i % 2 === 1 ? 'red' : 'black'
}

/** Ставка без выбранного цвета не играет. */
export function computeRouletteDeltas(
  teams: Team[],
  bets: Record<string, number>,
  picks: Record<string, RouletteColor>,
  result: number,
): Record<string, number> {
  const color = rouletteColor(result)
  return Object.fromEntries(
    teams.map((t) => {
      const pick = picks[t.id]
      const bet = pick ? (bets[t.id] ?? 0) : 0
      return [t.id, bet === 0 ? 0 : pick === color ? bet * ROULETTE_LABELS[color].payout : -bet]
    }),
  )
}

export function computeCasinoDeltas(
  teams: Team[],
  bets: Record<string, number>,
  results: Record<string, AnswerResult>,
): Record<string, number> {
  return Object.fromEntries(
    teams.map((t) => {
      const bet = bets[t.id] ?? 0
      return [t.id, results[t.id] === 'correct' ? bet : -bet]
    }),
  )
}


export function formatDelta(n: number) {
  return n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0'
}

/** Множитель для таблицы правил: «×3», «−×2», «0». */
export function formatMultiplier(m: number) {
  if (m === 0) return '0'
  return `${m < 0 ? '−' : '+'}${Math.abs(m) === 1 ? '' : `${Math.abs(m)} × `}номинал`
}

export function optionLetter(index: number) {
  return 'АБВГДЕ'[index] ?? String(index + 1)
}

/** Ответ с буквой варианта, если у вопроса есть варианты: «Б. Копатыч» */
export function withOptionLetter(question: Question, answer: string) {
  const i = question.options?.indexOf(answer) ?? -1
  return i >= 0 ? `${optionLetter(i)}. ${answer}` : answer
}

/** Весь ответ одной строкой; у вопроса «три в одном» — по строке на часть. */
export function answerLabel(question: Question) {
  if (question.items) return question.items.map((it, i) => `${i + 1} — ${withOptionLetter(question, it.answer)}`).join('\n')
  return withOptionLetter(question, question.answerText ?? '')
}
