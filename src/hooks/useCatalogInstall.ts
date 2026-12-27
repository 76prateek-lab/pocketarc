import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRomInstalled } from '@/hooks/useGames'
import { routes } from '@/routes/routes'
import { catalogService, type CatalogInstallStage } from '@/services/catalogService'
import { requestPersistentStorage } from '@/services/storageEstimateService'
import type { Game } from '@/types/game'

/** Catalog games are downloaded the first time they are played. */
export function useCatalogInstall(game?: Game | null) {
  const navigate = useNavigate()
  const installed = useRomInstalled(game?.romId)
  const [stage, setStage] = useState<CatalogInstallStage>()
  const [error, setError] = useState('')

  async function install() {
    if (!game?.catalogId) return
    setError(''); setStage('Downloading')
    try {
      await catalogService.install(game.catalogId, setStage)
      void requestPersistentStorage()
      navigate(routes.play(game.id))
    } catch (caught) {
      setStage(undefined)
      setError(caught instanceof Error ? caught.message : 'The game could not be downloaded.')
    }
  }

  return { needsInstall: game?.source === 'bundled' && installed === false, stage, error, install }
}
