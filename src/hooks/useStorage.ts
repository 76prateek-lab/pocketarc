import { useCallback, useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { getStorageEstimate, requestPersistentStorage, type StorageEstimate } from '@/services/storageEstimateService'
import { storageRepository } from '@/storage/storageRepository'

/** What PocketArc keeps on this device, and what the browser says about the room for it. */
export function useStorage() {
  const breakdown = useLiveQuery(() => storageRepository.breakdown().catch(() => null), [])
  const [estimate, setEstimate] = useState<StorageEstimate>()
  useEffect(() => {
    let current = true
    void getStorageEstimate().then((next) => { if (current) setEstimate(next) })
    return () => { current = false }
  }, [breakdown])
  const protect = useCallback(async () => {
    const granted = await requestPersistentStorage(true)
    setEstimate(await getStorageEstimate())
    return granted
  }, [])
  return { breakdown, estimate, protect }
}
