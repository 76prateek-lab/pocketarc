import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fixtureGames } from '@/test/fixtures/games'
import { sortGames } from '@/components/library/sortGames'
import { romImportService } from '@/services/romImportService'
import { ShelfPage } from './ShelfPage'

function renderShelf(games = fixtureGames) { return render(<MemoryRouter><ShelfPage games={games}/></MemoryRouter>) }
const shelf = () => within(screen.getByRole('list', { name: 'Games on your shelf' }))
const search = (value: string) => fireEvent.change(screen.getByRole('textbox', { name: 'Search games' }), { target: { value } })

describe('ShelfPage', () => {
  afterEach(() => vi.restoreAllMocks())

  it('puts the last played game in the handheld with one way to play', () => {
    renderShelf()
    const panel = within(screen.getByRole('region', { name: 'Aurora Circuit' }))
    expect(panel.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', '/app/play/aurora-circuit')
    expect(shelf().getByRole('link', { name: 'Aurora Circuit' })).toHaveAccessibleDescription(/In the handheld/)
  })
  it('offers to start a game that has not been played', () => {
    renderShelf([fixtureGames[7]])
    expect(screen.getByRole('link', { name: 'Start playing' })).toHaveAttribute('href', '/app/play/winter-post')
  })
  it('filters by title and by file name', () => {
    renderShelf(); search('Aurora')
    expect(shelf().getByRole('heading', { name: 'Aurora Circuit' })).toBeInTheDocument()
    expect(shelf().queryByRole('heading', { name: 'Verdant Quest' })).not.toBeInTheDocument()
    search('verdant-quest.gba')
    expect(shelf().getByRole('heading', { name: 'Verdant Quest' })).toBeInTheDocument()
  })
  it('says when nothing matches and clears the search', () => {
    renderShelf(); search('zzz')
    expect(screen.getByRole('heading', { name: 'No game matches “zzz”' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(shelf().getAllByRole('heading')).toHaveLength(fixtureGames.length)
  })
  it('changes sort order and view', () => {
    renderShelf()
    fireEvent.change(screen.getByRole('combobox', { name: 'Sort games' }), { target: { value: 'a-z' } })
    const titles = shelf().getAllByRole('heading').map((heading) => heading.textContent)
    expect(titles[0]).toBe('Aurora Circuit'); expect(titles.at(-1)).toBe('Winter Post')
    fireEvent.click(screen.getByRole('button', { name: 'List view' }))
    expect(screen.getByRole('button', { name: 'List view' })).toHaveAttribute('aria-pressed', 'true')
    expect(shelf().getAllByRole('heading')).toHaveLength(fixtureGames.length)
  })
  it('invites the first game when the shelf is empty', () => {
    renderShelf([])
    expect(screen.getByRole('heading', { name: 'Your shelf is empty' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add a game' })).toBeInTheDocument()
    expect(screen.getByText(/never uploaded/)).toBeInTheDocument()
  })
  it('adds dropped files, and ignores things dragged from the page', async () => {
    const importFiles = vi.spyOn(romImportService, 'importFiles').mockImplementation((files, report) => { for (const file of files) report?.({ fileName: file.name, stage: 'Failed', message: 'Already on your shelf' }); return Promise.resolve([]) })
    renderShelf(); const page = screen.getByRole('main')
    fireEvent.dragOver(page, { dataTransfer: { types: ['text/uri-list'], files: [] } })
    expect(screen.queryByText(/Drop .gba files/)).not.toBeInTheDocument()
    fireEvent.dragOver(page, { dataTransfer: { types: ['Files'], files: [] } })
    expect(screen.getByText(/Drop .gba files/)).toBeInTheDocument()
    fireEvent.drop(page, { dataTransfer: { types: ['Files'], files: [new File(['rom'], 'night.gba')] } })
    await waitFor(() => expect(screen.getByText('night.gba')).toBeInTheDocument())
    expect(importFiles).toHaveBeenCalledOnce()
    expect(screen.queryByText(/Drop .gba files/)).not.toBeInTheDocument()
  })
  it('sorts by total playtime without mutating fixtures', () => {
    const first = fixtureGames[0]
    expect(sortGames(fixtureGames, 'most-played')[0].title).toBe('Moonfall Tactics'); expect(fixtureGames[0]).toBe(first)
  })
  it('uses deterministic title ordering when sort values tie', () => {
    const tied = [{ ...fixtureGames[0], id: 'z', title: 'Zulu', totalPlayTimeMs: 100 }, { ...fixtureGames[1], id: 'a', title: 'Alpha', totalPlayTimeMs: 100 }]
    expect(sortGames(tied, 'most-played').map((game) => game.title)).toEqual(['Alpha', 'Zulu'])
  })
  it('handles hundreds of games and narrows by file name', async () => {
    renderShelf(Array.from({ length: 400 }, (_, index) => ({ ...fixtureGames[index % fixtureGames.length], id: `game-${index}`, title: `Game ${index}`, fileName: `catalog-${index}.gba` })))
    search('catalog-399.gba')
    expect(await shelf().findByRole('heading', { name: 'Game 399' })).toBeInTheDocument()
    expect(shelf().getAllByRole('heading')).toHaveLength(1)
  })
})
