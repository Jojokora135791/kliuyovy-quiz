import { useUserActivated } from '../../lib/useUserActivated'

/** Ссылка на YouTube Shorts → id ролика, для остальных ссылок null */
export function extractShortsId(url: string): string | null {
  return url.match(/youtube\.com\/shorts\/([\w-]{6,})/)?.[1] ?? null
}

/**
 * Вертикальный YouTube Shorts: крутится по кругу. В отличие от обычного YouTube виден на табло и в вопросе.
 * Звук браузер разрешает только после клика по вкладке: без клика ролик пойдёт молча, а после клика перезапустится со звуком.
 */
export function ShortsPlayer({ videoId, muted }: { videoId: string; muted: boolean }) {
  const activated = useUserActivated()
  const silent = muted || !activated
  const params = new URLSearchParams({
    autoplay: '1',
    mute: silent ? '1' : '0',
    loop: '1',
    playlist: videoId, // без playlist одиночный ролик не зацикливается
    playsinline: '1',
    rel: '0',
  })
  return (
    <iframe
      key={videoId}
      title="YouTube Shorts"
      src={`https://www.youtube.com/embed/${videoId}?${params}`}
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      style={{ border: 0, aspectRatio: '9 / 16' }}
      className="h-[62vh] shrink min-h-0 rounded-xl mx-auto shadow-2xl bg-black"
    />
  )
}
