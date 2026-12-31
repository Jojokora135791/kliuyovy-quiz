/** Высота шапки Instagram над видео внутри встроенного поста, px */
const HEADER = 54

/**
 * Официальный встроенный пост Instagram. Видна только часть с видео (4:5): шапка, лайки и подпись обрезаны.
 * Автозапуска у Instagram нет — по видео нужно кликнуть на табло.
 */
export function InstagramPlayer({ postId }: { postId: string }) {
  return (
    <div className="relative h-[54vh] shrink-0 overflow-hidden rounded-xl mx-auto shadow-2xl bg-black" style={{ aspectRatio: '4 / 5' }}>
      <iframe
        key={postId}
        title="Instagram"
        src={`https://www.instagram.com/p/${postId}/embed/`}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        scrolling="no"
        className="absolute left-0 w-full"
        style={{ border: 0, top: -HEADER, height: `calc(100% + ${HEADER + 300}px)` }}
      />
    </div>
  )
}
