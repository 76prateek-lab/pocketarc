import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Cartridge, Handheld, TouchKey, TOUCH_KEY_SIZES } from './index'

beforeEach(() => {
  Object.assign(HTMLElement.prototype, { setPointerCapture: vi.fn(), releasePointerCapture: vi.fn(), hasPointerCapture: () => true })
})

describe('Handheld', () => {
  it('keeps its keys out of reach when it is only a picture', () => {
    render(<Handheld/>)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('No cartridgePick one to start')
  })

  it('offers all ten keys and shows held ones', () => {
    render(<Handheld onAction={vi.fn()} pressed={new Set(['A'])}/>)
    expect(screen.getAllByRole('button')).toHaveLength(10)
    expect(screen.getByRole('button', { name: 'A' })).toHaveAttribute('data-pressed', 'true')
    expect(screen.getByRole('button', { name: 'B' })).not.toHaveAttribute('data-pressed')
  })

  it('animates a cartridge only when it changes', () => {
    const { container, rerender } = render(<Handheld cartridge={{ id: 'one', title: 'One' }}/>)
    expect(container.querySelector('[class*="slotIn"]')).toBeNull()
    rerender(<Handheld cartridge={{ id: 'two', title: 'Two' }}/>)
    expect(container.querySelector('[class*="slotIn"]')).not.toBeNull()
  })

  it('keeps the same screen element when the cartridge or shell changes', () => {
    const game = <iframe title="Game"/>
    const { rerender } = render(<Handheld cartridge={{ id: 'one', title: 'One' }}>{game}</Handheld>); const frame = screen.getByTitle('Game')
    rerender(<Handheld cartridge={{ id: 'two', title: 'Two' }} shell="tide">{game}</Handheld>)
    expect(screen.getByTitle('Game')).toBe(frame)
  })
})

describe('keys', () => {
  it('reports pointer presses and releases', () => {
    const onAction = vi.fn(); render(<TouchKey id="a" onAction={onAction}/>); const key = screen.getByRole('button', { name: 'A' })
    fireEvent.pointerDown(key); fireEvent.pointerUp(key)
    expect(onAction.mock.calls.map(([action, pressed]) => [action, pressed])).toEqual([['A', true], ['A', false]])
  })

  it('holds with Enter once, without passing the key on to the game', () => {
    const onAction = vi.fn(); const outside = vi.fn(); window.addEventListener('keydown', outside)
    render(<TouchKey id="dpad" onAction={onAction}/>); const key = screen.getByRole('button', { name: 'Move up' })
    fireEvent.keyDown(key, { key: 'Enter' }); fireEvent.keyDown(key, { key: 'Enter', repeat: true }); fireEvent.keyUp(key, { key: 'Enter' })
    expect(onAction.mock.calls.map(([action, pressed]) => [action, pressed])).toEqual([['UP', true], ['UP', false]])
    expect(outside).not.toHaveBeenCalled()
    fireEvent.keyDown(key, { key: 'x' }); expect(outside).toHaveBeenCalledOnce()
    window.removeEventListener('keydown', outside)
  })

  it('releases a held key when focus leaves', () => {
    const onAction = vi.fn(); render(<TouchKey id="start" onAction={onAction}/>); const key = screen.getByRole('button', { name: 'Start' })
    fireEvent.keyDown(key, { key: ' ' }); fireEvent.blur(key); fireEvent.keyUp(key, { key: ' ' })
    expect(onAction.mock.calls.map(([, pressed]) => pressed)).toEqual([true, false])
  })

  it('does not take focus from the game when clicked', () => {
    render(<TouchKey id="b" onAction={vi.fn()}/>)
    expect(fireEvent.mouseDown(screen.getByRole('button', { name: 'B' }))).toBe(false)
  })

  it('keeps the sizes that saved layouts depend on', () => {
    expect(TOUCH_KEY_SIZES).toEqual({ dpad: [132, 132], a: [74, 74], b: [74, 74], l: [92, 48], r: [92, 48], start: [84, 46], select: [84, 46] })
  })
})

describe('Cartridge', () => {
  it('is a toggle when it can be selected', () => {
    const onSelect = vi.fn(); render(<Cartridge title="Night Ferry" inHandheld onSelect={onSelect}/>); const button = screen.getByRole('button', { name: 'Night Ferry', pressed: true })
    fireEvent.click(button); expect(onSelect).toHaveBeenCalledOnce()
  })

  it('links to a page and says when it is in use', () => {
    render(<MemoryRouter><Cartridge title="Night Ferry" inHandheld to="/app/game/1"/></MemoryRouter>)
    expect(screen.getByRole('link', { name: 'Night Ferry, in the handheld' })).toHaveAttribute('href', '/app/game/1')
  })

  it('prints the title when the cover fails', () => {
    const { container } = render(<Cartridge title="Night Ferry" src="/missing.png"/>)
    expect(screen.queryByText('Night Ferry')).not.toBeInTheDocument()
    fireEvent.error(container.querySelector('img')!)
    expect(screen.getByText('Night Ferry')).toBeInTheDocument()
  })
})
