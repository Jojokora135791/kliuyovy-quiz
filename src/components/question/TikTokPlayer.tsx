import { useEffect, useRef } from 'react'

const ORIGIN = 'https://www.tiktok.com'

/**
 * Официальный плеер TikTok. Он всегда стартует без звука, поэтому на табло звук включается командой.
 * Браузер разрешает звук только после клика по вкладке: без клика видео пойдёт молча, а не встанет.
 */
export function TikTokPlayer({ videoId, muted }: { videoId: string; muted: boolean }) {
  const ref = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      const player = ref.current?.contentWindow
      if (!player || e.source !== player || e.origin !== ORIGIN) return
      const data = e.data as { type?: string; value?: unknown } | null
      // 1 — видео пошло; раньше этого момента команда звука может потеряться
      if (data?.type !== 'onStateChange' || data.value !== 1) return
      if (!muted && navigator.userActivation?.hasBeenActive) {
        player.postMessage({ type: 'unMute', 'x-tiktok-player': true }, ORIGIN)
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [videoId, muted])

  return (
    <iframe
      ref={ref}
      key={videoId}
      title="TikTok"
      src={`${ORIGIN}/player/v1/${videoId}?autoplay=1&loop=1&rel=0&description=0&music_info=0&muted=1`}
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
      allowFullScreen
      style={{ border: 0, aspectRatio: '9 / 16' }}
      className="h-[62vh] shrink min-h-0 rounded-xl mx-auto shadow-2xl bg-black"
    />
  )
}
