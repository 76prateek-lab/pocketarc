import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SaveSlot } from './SaveSlot'
import type { SaveStateRecord } from '@/storage/schema'

vi.mock('@/hooks/useSaves', () => ({ useScreenshotUrl: () => undefined }))

const state = { id: 's1', gameId: 'g1', slot: '1', name: 'Slot 1', createdAt: 1, updatedAt: Date.now() } as SaveStateRecord
function setup(props: Partial<Parameters<typeof SaveSlot>[0]> = {}) {
  const calls = { onLoad: vi.fn(), onSave: vi.fn(), onRename: vi.fn().mockResolvedValue(true), onDelete: vi.fn().mockResolvedValue(true) }
  render(<ul><SaveSlot label="Slot 1" {...calls} {...props}/></ul>)
  return calls
}
const choose = (item: string) => { fireEvent.click(screen.getByRole('button', { name: 'Actions for Slot 1' })); fireEvent.click(screen.getByRole('menuitem', { name: item })) }

describe('SaveSlot', () => {
  it('is its own save button when empty', () => {
    const { onSave } = setup()
    fireEvent.click(screen.getByRole('button', { name: /Empty. Save here/ }))
    expect(onSave).toHaveBeenCalledOnce()
  })
  it('offers no save button for the auto save', () => {
    setup({ onSave: undefined, emptyNote: 'Made when you leave the game' })
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('Made when you leave the game')).toBeInTheDocument()
  })
  it('loads a filled slot with one press', () => {
    const { onLoad } = setup({ state })
    fireEvent.click(screen.getByRole('button', { name: 'Load Slot 1' }))
    expect(onLoad).toHaveBeenCalledWith(state)
  })
  it('asks before replacing or deleting', () => {
    const { onDelete, onSave } = setup({ state })
    choose('Replace with this moment')
    expect(onSave).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Replace save' }))
    expect(onSave).toHaveBeenCalledOnce()
    choose('Delete save')
    expect(onDelete).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Delete save' }))
    expect(onDelete).toHaveBeenCalledWith(state)
  })
})
