import { useEffect, useRef, useState } from 'react'
import { ROULETTE_LABELS, ROULETTE_SPIN_MS, ROULETTE_WHEEL, rouletteColor } from '../../lib/gameLogic'

const STEP = 360 / ROULETTE_WHEEL.length
const TURNS = 7
const FILL = { red: '#c8102e', black: '#15151c', zero: '#0f8a4b' } as const

function polar(r: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180
  return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`
}

/** Угол колеса — функция времени от startedAt, поэтому пульт и табло показывают одно и то же даже после перезагрузки. */
function wheelAngle(number: number, elapsed: number) {
  const target = TURNS * 360 - ROULETTE_WHEEL.indexOf(number) * STEP
  const t = Math.min(1, Math.max(0, elapsed / ROULETTE_SPIN_MS))
  return target * (1 - (1 - t) ** 4)
}

export function RouletteScreen({
  title,
  spin,
  revealed = false,
}: {
  title: string
  spin: { number: number; startedAt: number }
  revealed?: boolean
}) {
  const { number, startedAt } = spin
  const wheelRef = useRef<SVGGElement>(null)
  const [stopped, setStopped] = useState(revealed)

  useEffect(() => {
    let frame = 0
    const tick = () => {
      const elapsed = revealed ? ROULETTE_SPIN_MS : Date.now() - startedAt
      wheelRef.current?.setAttribute('transform', `rotate(${wheelAngle(number, elapsed)})`)
      const done = elapsed >= ROULETTE_SPIN_MS
      setStopped(done)
      if (!done) frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [number, startedAt, revealed])

  const result = ROULETTE_LABELS[rouletteColor(number)]

  return (
    <div className="flex flex-col items-center justify-center w-full h-full min-h-0 gap-4 px-12 py-6 text-center">
      <div className="eyebrow">🎰 {title}</div>
      <svg viewBox="-110 -118 220 228" className="flex-1 min-h-0 w-full max-h-[62vh] drop-shadow-2xl">
        <circle r="108" fill="#5a3418" stroke="#e8c15a" strokeWidth="2" />
        <g ref={wheelRef}>
          {ROULETTE_WHEEL.map((n, i) => (
            <g key={n} transform={`rotate(${i * STEP})`}>
              <path
                d={`M0 0 L${polar(100, -STEP / 2)} A100 100 0 0 1 ${polar(100, STEP / 2)} Z`}
                fill={FILL[rouletteColor(n)]}
                stroke="#e8c15a"
                strokeWidth="0.5"
              />
              <text y="-87" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">
                {n}
              </text>
            </g>
          ))}
          <circle r="58" fill="#5a3418" stroke="#e8c15a" strokeWidth="1.5" />
          {[0, 45, 90, 135].map((a) => (
            <line key={a} x1="-46" x2="46" transform={`rotate(${a})`} stroke="#e8c15a" strokeWidth="3" strokeLinecap="round" />
          ))}
          <circle r="14" fill="#e8c15a" />
        </g>
        <path d="M-7 -117 L7 -117 L0 -99 Z" fill="#fff" stroke="#15151c" strokeWidth="1" />
      </svg>
      <div className="stage-title text-4xl md:text-6xl min-h-[1.4em]">
        {stopped ? `${result.emoji} ${number} · ${result.title}` : 'Ставки сделаны…'}
      </div>
    </div>
  )
}
