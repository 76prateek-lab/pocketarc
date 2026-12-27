import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useGames } from '@/hooks/useGames'
import { useAppSettings } from '@/hooks/useSettings'
import { routes } from '@/routes/routes'
import { claimLaunch } from '@/services/launchSession'

export function LaunchLastGame() {
  const games = useGames(); const settings = useAppSettings(); const location = useLocation(); const navigate = useNavigate()
  useEffect(() => {
    if (location.pathname !== routes.shelf) { claimLaunch(); return }
    if (!games || !settings || !claimLaunch() || !settings.general.launchLastGame) return
    const latest = games.filter((game) => game.lastPlayedAt).sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0))[0]
    if (latest) navigate(routes.play(latest.id), { replace: true })
  }, [games, location.pathname, navigate, settings])
  return null
}
