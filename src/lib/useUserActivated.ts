import { useEffect, useState } from 'react'

const isActivated = () => navigator.userActivation?.hasBeenActive ?? false

/** Кликали ли по этой вкладке: до первого клика (и снова после перезагрузки) браузер не разрешает звук. */
export function useUserActivated() {
  const [activated, setActivated] = useState(isActivated)

  useEffect(() => {
    if (activated) return
    // click — действие и там, где userActivation не поддерживается; Escape и подобное браузер не засчитывает
    const onClick = () => setActivated(true)
    const onKey = () => setActivated(isActivated())
    window.addEventListener('click', onClick)
    window.addEventListener('keyup', onKey)
    return () => {
      window.removeEventListener('click', onClick)
      window.removeEventListener('keyup', onKey)
    }
  }, [activated])

  return activated
}
