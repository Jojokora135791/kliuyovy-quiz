import type { Question, QuestionItem, RoundType } from '../../types/quiz'
import { getModeLabels } from '../../lib/gameLogic'
import { Field } from './Field'
import { MediaField } from './MediaField'

type Props = {
  question: Question
  roundType: RoundType
  onChange: (patch: Partial<Question>) => void
}

export function QuestionForm({ question, roundType, onChange }: Props) {
  const isMusic = roundType === 'music'

  return (
    <div className="flex flex-col gap-4 max-w-xl">
      <h2 className="text-lg font-bold">{isMusic ? 'Трек' : 'Вопрос'}</h2>

      {getModeLabels(roundType) && (
        <Field label="Номинал (вес вопроса, 1–5)">
          <input
            type="number"
            min={1}
            className="input w-28"
            value={question.price ?? ''}
            onChange={(e) => onChange({ price: e.target.value ? Number(e.target.value) : undefined })}
          />
        </Field>
      )}

      {roundType === 'casino' && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={question.roulette ?? false}
            onChange={(e) => onChange({ roulette: e.target.checked || undefined })}
          />
          Рулетка вместо вопроса: красное, чёрное или зеро (текст и ответ не показываются)
        </label>
      )}

      <Field label={isMusic ? 'Подпись на экране (необязательно)' : 'Текст вопроса'}>
        <textarea className="input min-h-[5rem]" value={question.text} onChange={(e) => onChange({ text: e.target.value })} />
      </Field>

      <MediaField
        label={isMusic ? 'Трек (аудио / YouTube)' : 'Медиа вопроса'}
        media={question.media}
        onChange={(media) => onChange({ media })}
      />

      {isMusic && (
        <Field label="Кто загадал (имя друга)">
          <input
            className="input"
            value={question.author ?? ''}
            onChange={(e) => onChange({ author: e.target.value || undefined })}
          />
        </Field>
      )}

      {!isMusic && (
        <Field label="Варианты ответа, по одному в строке (необязательно). Правильный повтори в тексте ответа">
          <textarea
            className="input min-h-[4rem]"
            value={question.options?.join('\n') ?? ''}
            onChange={(e) => onChange({ options: e.target.value ? e.target.value.split('\n') : undefined })}
          />
        </Field>
      )}

      {question.items?.map((item, i) => {
        const patchItem = (patch: Partial<QuestionItem>) =>
          onChange({ items: question.items?.map((it, idx) => (idx === i ? { ...it, ...patch } : it)) })
        return (
          <div key={i} className="flex flex-col gap-2 border border-white/10 rounded-lg p-3">
            <span className="text-sm font-semibold opacity-70">Часть {i + 1}</span>
            <input className="input" placeholder="Картинка: /media/файл" value={item.image ?? ''} onChange={(e) => patchItem({ image: e.target.value || undefined })} />
            <input className="input" placeholder="Текст" value={item.text ?? ''} onChange={(e) => patchItem({ text: e.target.value || undefined })} />
            <input className="input" placeholder="Ответ (повтори вариант, если есть варианты)" value={item.answer} onChange={(e) => patchItem({ answer: e.target.value })} />
          </div>
        )
      })}

      <Field label={isMusic ? 'Исполнитель — название' : 'Текст ответа'}>
        <textarea
          className="input min-h-[4rem]"
          value={question.answerText ?? ''}
          onChange={(e) => onChange({ answerText: e.target.value || undefined })}
        />
      </Field>

      <MediaField label="Медиа ответа" media={question.answerMedia} onChange={(answerMedia) => onChange({ answerMedia })} />

      <Field label="Свой фон вопроса (необязательно)">
        <input
          className="input"
          value={question.background ?? ''}
          onChange={(e) => onChange({ background: e.target.value || undefined })}
        />
      </Field>

      <Field label="Свой звук вопроса (необязательно, URL или /media/файл)">
        <input className="input" value={question.sound ?? ''} onChange={(e) => onChange({ sound: e.target.value || undefined })} />
      </Field>
    </div>
  )
}
