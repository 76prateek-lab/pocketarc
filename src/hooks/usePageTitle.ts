import { useEffect } from 'react'

/** Names the browser tab, the history entry and what a screen reader says on arrival. */
export function usePageTitle(title: string | undefined) {
  useEffect(() => { document.title = title ? `${title} · PocketArc` : 'PocketArc' }, [title])
}
