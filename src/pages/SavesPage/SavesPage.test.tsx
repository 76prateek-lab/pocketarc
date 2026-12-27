import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, it, vi } from 'vitest'
import { importSaveFile } from '@/services/saveFileService'
import type { Game } from '@/types/game'
import { SavesPage } from './SavesPage'

const games = [{ id: 'old', title: 'Old Game', fileName: 'old.gba' }, { id: 'new', title: 'New Game', fileName: 'new.gba', lastPlayedAt: 5 }] as Game[]
vi.mock('@/hooks/useGames', () => ({ useGames: () => games }))
vi.mock('@/hooks/useCover', () => ({ useCoverUrl: () => undefined }))
vi.mock('@/hooks/useStorage', () => ({ useStorage: () => ({ breakdown: { romBytes: 1024, saveBytes: 0, saveStateBytes: 0, screenshotBytes: 0, coverBytes: 0, totalBytes: 1024 }, estimate: { supported: false }, protect: vi.fn() }) }))
vi.mock('@/hooks/useSaves', () => ({
  useNormalSave: (id: string) => id === 'new' ? { data: new ArrayBuffer(8), updatedAt: Date.now() } : undefined,
  useSaveStates: (id: string) => id === 'new' ? [{ id: 's', gameId: 'new', slot: '1', name: 'Slot 1', updatedAt: Date.now() }] : [],
  useScreenshotUrl: () => undefined,
}))
vi.mock('@/services/saveFileService', () => ({ importSaveFile: vi.fn().mockResolvedValue(undefined), exportSaveFile: vi.fn() }))
beforeEach(() => vi.clearAllMocks())

const show = () => render(<MemoryRouter><SavesPage/></MemoryRouter>)
const pick = (title: string) => { const input = screen.getByRole('region', { name: title }).querySelector('input[type="file"]')!; fireEvent.change(input, { target: { files: [new File(['x'], 'a.sav')] } }) }

it('lists storage first, then the last played game', () => {
  show()
  expect(screen.getByRole('heading', { name: 'On this device' })).toBeInTheDocument()
  expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual(['New Game', 'Old Game'])
  // There is no running game here, so a slot is shown but not loaded.
  expect(screen.getByRole('list', { name: 'Save slots for New Game' })).toHaveTextContent('Slot 1')
  expect(screen.queryByRole('button', { name: 'Load Slot 1' })).not.toBeInTheDocument()
})

it('asks before an import replaces a cartridge save', async () => {
  show()
  pick('Old Game')
  await waitFor(() => expect(importSaveFile).toHaveBeenCalledTimes(1))
  pick('New Game')
  expect(importSaveFile).toHaveBeenCalledTimes(1)
  fireEvent.click(await screen.findByRole('button', { name: 'Replace save' }))
  await waitFor(() => expect(importSaveFile).toHaveBeenCalledTimes(2))
})
