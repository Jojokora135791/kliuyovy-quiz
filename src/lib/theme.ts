import type { CSSProperties } from 'react'
import type { Theme } from '../types/quiz'

export function applyQuizTheme(theme: Theme) {
  document.documentElement.dataset.skin = theme.skin ?? 'dark'
  const root = document.documentElement.style
  root.setProperty('--quiz-primary-color', theme.primaryColor ?? '#ff8a3d')
  root.setProperty('--quiz-accent-color', theme.accentColor ?? '#a77bff')
  root.setProperty('--quiz-heading-font', theme.headingFont ?? "'Rubik Wet Paint', 'Rubik', system-ui, sans-serif")
  root.setProperty('--quiz-font-family', theme.fontFamily ?? "'Rubik', system-ui, sans-serif")
}

/** Полупрозрачный цвет подложки темы — для затемнения фоновых картинок. */
export function shade(percent: number) {
  return `color-mix(in srgb, var(--quiz-bg-color) ${percent}%, transparent)`
}

function isImageUrl(value: string) {
  return /^(https?:)?\/\//.test(value) || value.startsWith('/media/') || /\.(jpe?g|png|webp|gif|avif)$/i.test(value)
}

/** Фон уровня квиз → комната → раунд → вопрос, нижний уровень переопределяет верхний. */
export function resolveBackground(sources: Array<string | undefined>): string | undefined {
  for (let i = sources.length - 1; i >= 0; i--) {
    if (sources[i]) return sources[i]
  }
  return undefined
}

export function backgroundStyle(value?: string): CSSProperties {
  if (!value) return {}
  if (isImageUrl(value)) {
    return { backgroundImage: `url(${value})`, backgroundSize: 'cover', backgroundPosition: 'center' }
  }
  return { background: value }
}
