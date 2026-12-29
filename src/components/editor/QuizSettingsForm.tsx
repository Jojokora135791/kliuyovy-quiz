import type { Quiz, Room } from '../../types/quiz'
import { Field } from './Field'

type Props = {
  quiz: Quiz
  onChange: (patch: Partial<Quiz>) => void
  onThemeChange: (patch: Partial<Quiz['theme']>) => void
  onSoundsChange: (patch: Partial<Quiz['sounds']>) => void
  onAddRoom: () => void
  onRoomChange: (roomId: string, patch: Partial<Room>) => void
  onRemoveRoom: (roomId: string) => void
}

export function QuizSettingsForm({ quiz, onChange, onThemeChange, onSoundsChange, onAddRoom, onRoomChange, onRemoveRoom }: Props) {
  return (
    <div className="flex flex-col gap-4 max-w-xl">
      <h2 className="text-lg font-bold">Настройки квиза</h2>

      <Field label="Название квиза">
        <input className="input" value={quiz.title} onChange={(e) => onChange({ title: e.target.value })} />
      </Field>

      <Field label="Таймер по умолчанию (сек)">
        <input
          type="number"
          className="input w-28"
          value={quiz.defaultTimerSeconds}
          onChange={(e) => onChange({ defaultTimerSeconds: Number(e.target.value) || 0 })}
        />
      </Field>

      <h3 className="font-semibold mt-2">Комнаты</h3>
      <p className="text-xs opacity-60 -mt-2">
        Ведущий выбирает комнату при старте игры. Раунд, привязанный к комнате, играется только в ней; остальные — общие.
      </p>
      {quiz.rooms.map((room) => (
        <div key={room.id} className="flex flex-col gap-2 border border-white/10 rounded-lg p-3">
          <div className="flex gap-2">
            <input className="input" value={room.title} onChange={(e) => onRoomChange(room.id, { title: e.target.value })} />
            <button
              type="button"
              className="text-red-400 text-sm px-2"
              onClick={() => confirm(`Удалить комнату «${room.title}»?`) && onRemoveRoom(room.id)}
            >
              ✕
            </button>
          </div>
          <input
            className="input text-sm"
            placeholder="Подпись (необязательно)"
            value={room.subtitle ?? ''}
            onChange={(e) => onRoomChange(room.id, { subtitle: e.target.value || undefined })}
          />
          <input
            className="input text-sm"
            placeholder="Свой фон комнаты (необязательно)"
            value={room.background ?? ''}
            onChange={(e) => onRoomChange(room.id, { background: e.target.value || undefined })}
          />
        </div>
      ))}
      <button type="button" className="btn-secondary text-sm self-start" onClick={onAddRoom}>
        + комната
      </button>

      <h3 className="font-semibold mt-2">Оформление</h3>
      <Field label="Фон квиза (URL картинки или CSS-цвет/градиент)">
        <input
          className="input"
          placeholder="/media/bg.jpg или linear-gradient(...)"
          value={quiz.theme.background ?? ''}
          onChange={(e) => onThemeChange({ background: e.target.value || undefined })}
        />
      </Field>
      <Field label="Шрифт (CSS font-family)">
        <input
          className="input"
          value={quiz.theme.fontFamily ?? ''}
          onChange={(e) => onThemeChange({ fontFamily: e.target.value || undefined })}
        />
      </Field>
      <Field label="Стиль кнопок и панелей">
        <select
          className="input"
          value={quiz.theme.skin ?? ''}
          onChange={(e) => onThemeChange({ skin: e.target.value === 'winter' ? 'winter' : undefined })}
        >
          <option value="">Тёмный</option>
          <option value="winter">Зимний: красные кнопки, бледно-голубые панели</option>
        </select>
      </Field>
      <Field label="Шрифт заголовков (CSS font-family)">
        <input
          className="input"
          value={quiz.theme.headingFont ?? ''}
          onChange={(e) => onThemeChange({ headingFont: e.target.value || undefined })}
        />
      </Field>
      <Field label="Затемнение фона под текстом (0 — нет, 1 — максимум)">
        <input
          type="number"
          min={0}
          max={1}
          step={0.1}
          className="input w-28"
          value={quiz.theme.overlay ?? 1}
          onChange={(e) => onThemeChange({ overlay: Number(e.target.value) })}
        />
      </Field>
      <div className="flex gap-6">
        <Field label="Основной цвет">
          <input
            type="color"
            value={quiz.theme.primaryColor ?? '#ff8a3d'}
            onChange={(e) => onThemeChange({ primaryColor: e.target.value })}
          />
        </Field>
        <Field label="Акцентный цвет">
          <input
            type="color"
            value={quiz.theme.accentColor ?? '#a77bff'}
            onChange={(e) => onThemeChange({ accentColor: e.target.value })}
          />
        </Field>
      </div>

      <h3 className="font-semibold mt-2">Звуки (URL или /media/файл)</h3>
      <Field label="Открытие вопроса">
        <input
          className="input"
          value={quiz.sounds.open ?? ''}
          onChange={(e) => onSoundsChange({ open: e.target.value || undefined })}
        />
      </Field>
      <Field label="Показ ответа">
        <input
          className="input"
          value={quiz.sounds.reveal ?? ''}
          onChange={(e) => onSoundsChange({ reveal: e.target.value || undefined })}
        />
      </Field>
      <Field label="Конец таймера">
        <input
          className="input"
          value={quiz.sounds.timerEnd ?? ''}
          onChange={(e) => onSoundsChange({ timerEnd: e.target.value || undefined })}
        />
      </Field>
      <Field label="Плейлист Spotify на выбор вопроса (ссылка)">
        <input
          className="input"
          placeholder="https://open.spotify.com/playlist/…"
          value={quiz.sounds.playlist ?? ''}
          onChange={(e) => onSoundsChange({ playlist: e.target.value || undefined })}
        />
      </Field>
    </div>
  )
}
