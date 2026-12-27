import { act, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { pwaService } from '@/services/pwaService'
import { PwaNotifications } from './PwaNotifications'

const fake = vi.hoisted(() => ({ state: { state: 'running' }, listeners: new Set<() => void>() }))
vi.mock('@/emulator/EmulatorManager', () => ({ emulatorManager: { subscribe: (listener: () => void) => { fake.listeners.add(listener); return () => fake.listeners.delete(listener) }, getSnapshot: () => fake.state } }))
const snapshot = { offlineReady: true, updateAvailable: true, updating: false }
vi.mock('@/services/pwaService', () => ({ pwaService: { subscribe: () => () => undefined, getSnapshot: () => snapshot, requestUpdate: vi.fn(), dismissUpdate: vi.fn(), dismissOfflineReady: vi.fn() } }))

it('waits for the game to close before showing news', () => {
  vi.useFakeTimers()
  render(<PwaNotifications/>)
  expect(screen.queryByText('Update ready')).not.toBeInTheDocument()
  act(() => { fake.state = { state: 'idle' }; fake.listeners.forEach((listener) => listener()) })
  expect(screen.getByRole('button', { name: 'Update now' })).toBeInTheDocument()
  expect(screen.getByText('Ready offline')).toBeInTheDocument()
  vi.advanceTimersByTime(8_000)
  expect(pwaService.dismissOfflineReady).toHaveBeenCalledOnce()
  expect(pwaService.dismissUpdate).not.toHaveBeenCalled()
  vi.useRealTimers()
})
