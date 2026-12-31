export type MediaType = 'image' | 'audio' | 'video' | 'youtube' | 'embed' | 'tiktok' | 'instagram'

export type Media = {
  type: MediaType
  url: string
  /** только для type: 'youtube', секунды */
  youtubeStart?: number
  youtubeEnd?: number
}

export type Theme = {
  background?: string
  fontFamily?: string
  primaryColor?: string
  accentColor?: string
  /** Готовый стиль кнопок и панелей: winter — красные кнопки, бледно-голубые панели с зеленью. Пусто — тёмный */
  skin?: 'winter'
  /** Шрифт крупных заголовков (CSS font-family) */
  headingFont?: string
  /** Пара эмодзи вокруг приветствия и итогов */
  emojis?: [string, string]
  /** Затемнение фона под текстом: 0 — нет, 1 — максимум (по умолчанию) */
  overlay?: number
}

/** Одна из частей вопроса «три в одном»: картинка и/или текст и свой ответ */
export type QuestionItem = {
  image?: string
  text?: string
  answer: string
}

export type Question = {
  id: string
  /** Номинал (вес) вопроса, 1–5. Если не задан — порядковый номер в теме. */
  price?: number
  text: string
  media?: Media
  /** Варианты ответа: на табло идут под буквами А, Б, В, Г. Правильный — тот, что совпадает с answerText */
  options?: string[]
  /** «Три в одном»: части под номерами 1, 2, 3. Если заданы options — их сопоставляют с частями, answerText не нужен */
  items?: QuestionItem[]
  /** rows — части строками (цитаты, скриншоты сообщений), иначе карточками в ряд */
  itemsLayout?: 'rows'
  answerText?: string
  answerMedia?: Media
  /** Раунд 1 (music): кто из гостей загадал трек */
  author?: string
  background?: string
  sound?: string
  /** Только для casino: вместо вопроса крутится рулетка, команды ставят на красное / чёрное / зеро */
  roulette?: boolean
}

export type Category = {
  id: string
  title: string
  questions: Question[]
}

/**
 * music        — Раунд 1: угадать музыку друг друга, команды отвечают по очереди
 * trickOrTreat — Раунды 2.1 / 2.2: перед каждым вопросом команды выбирают «Сладость» или «Гадость»
 * santaOrGrinch — перед вопросом команды выбирают: «Дед Мороз» (безопасно) или «Гринч» (кража баллов у жертвы)
 * casino       — Финал: вопросы по темам по очереди, перед каждым команды ставят баллы
 */
export type RoundType = 'music' | 'trickOrTreat' | 'santaOrGrinch' | 'casino'

/** Множители номинала вопроса за исход в раунде «Сладость или гадость». Итог = множитель × номинал. */
export type TrickScoring = {
  sweetCorrect: number
  sweetWrong: number
  sweetEmpty: number
  trickCorrect: number
  trickWrong: number
  trickEmpty: number
}

export type RoundVariant = 'short' | 'long'

export type Round = {
  id: string
  title: string
  type: RoundType
  /** Если задано — раунд играется только в этой комнате. Пусто — во всех комнатах. */
  roomId?: string
  /** Короткая или длинная концовка: раунды другой версии пропускаются при переходе дальше. Пусто — в обеих */
  variant?: RoundVariant
  rulesText?: string
  background?: string
  /** Свой таймер раунда, сек (иначе defaultTimerSeconds квиза) */
  timerSeconds?: number
  /** Только для trickOrTreat */
  scoring?: TrickScoring
  categories: Category[]
}

/** Комната — отдельная игра со своим наполнением части раундов (например, свои треки в Раунде 1). */
export type Room = {
  id: string
  title: string
  subtitle?: string
  background?: string
}

export type QuizSounds = {
  open?: string
  reveal?: string
  timerEnd?: string
  /** Ссылка на плейлист Spotify: играет, пока выбирают вопрос */
  playlist?: string
}

export type Quiz = {
  id: string
  title: string
  theme: Theme
  defaultTimerSeconds: number
  sounds: QuizSounds
  rooms: Room[]
  rounds: Round[]
}

export type Team = {
  id: string
  name: string
  score: number
}

export type GameScreen =
  | 'intro'
  | 'rules'
  | 'board'
  /** trickOrTreat / santaOrGrinch: команды выбирают режим перед вопросом */
  | 'choose'
  | 'question'
  | 'answer'
  /** casino (финал): команды делают ставки перед каждым вопросом */
  | 'casino-bets'
  | 'end'

/** sweet — безопасный режим (Сладость / Дед Мороз), trick — рискованный (Гадость / Гринч) */
export type TrickChoice = 'sweet' | 'trick'
export type RouletteColor = 'red' | 'black' | 'zero'
export type AnswerResult = 'correct' | 'wrong' | 'empty'
