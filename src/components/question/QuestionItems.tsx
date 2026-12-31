import type { Question } from '../../types/quiz'
import { withOptionLetter } from '../../lib/gameLogic'

/** Вопрос «три в одном»: пронумерованные картинки или цитаты. С revealed под каждой — её ответ. */
export function QuestionItems({ question, revealed = false }: { question: Question; revealed?: boolean }) {
  const items = question.items ?? []

  if (question.itemsLayout === 'rows') {
    return (
      <div className="flex flex-col gap-4 w-full max-w-6xl">
        {items.map((item, i) => (
          <div key={i} className="glass rounded-2xl px-6 py-4 flex items-center gap-6 text-left">
            <span className="text-quiz-primary font-black text-4xl">{i + 1}</span>
            <div className="flex-1 min-w-0">
              {item.image && <img src={item.image} alt="" className="h-[9vh] max-w-full object-contain object-left rounded-lg" />}
              {item.text && <p className="font-bold leading-snug text-[clamp(1.1rem,2.1vw,2.3rem)]">{item.text}</p>}
            </div>
            {revealed && (
              <span className="shrink-0 max-w-[40%] text-quiz-primary font-black text-[clamp(1.1rem,2.1vw,2.3rem)]">
                {withOptionLetter(question, item.answer)}
              </span>
            )}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-5 w-full max-w-[100rem]" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((item, i) => (
        <div key={i} className="glass rounded-2xl p-4 flex flex-col items-center gap-3">
          {item.image && <img src={item.image} alt="" className="h-[36vh] w-full object-contain rounded-lg" />}
          <div className="font-bold leading-tight text-[clamp(1rem,1.5vw,1.6rem)]">
            <span className="text-quiz-primary font-black">{i + 1}</span>
            {item.text && <>. {item.text}</>}
          </div>
          {revealed && (
            <div className="text-quiz-primary font-black leading-tight text-[clamp(1.2rem,2.1vw,2.4rem)]">
              {withOptionLetter(question, item.answer)}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
