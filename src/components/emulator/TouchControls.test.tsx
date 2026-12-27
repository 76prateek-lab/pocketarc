import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import type { InputManager } from '@/input/InputManager'
import { presetTouchLayouts } from '@/input/touchLayout'
import { TouchControls } from './TouchControls'

it('sends every touch key to the input manager with its pointer', () => {
  Object.assign(HTMLElement.prototype, { setPointerCapture: vi.fn(), releasePointerCapture: vi.fn(), hasPointerCapture: () => true })
  window.matchMedia ??= vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })
  const touch = vi.fn()
  const settings = { haptics: false, showTouchControls: true, touchLayouts: presetTouchLayouts('default'), touchOpacity: 1, touchSize: 1 }
  render(<TouchControls manager={{ snapshot: () => ({ settings }), touch } as unknown as InputManager}/>)
  for (const [name, action] of Object.entries({ 'Move up': 'UP', 'Move down': 'DOWN', 'Move left': 'LEFT', 'Move right': 'RIGHT', A: 'A', B: 'B', L: 'L', R: 'R', Start: 'START', Select: 'SELECT' })) {
    touch.mockClear(); const key = screen.getByRole('button', { name })
    fireEvent.pointerDown(key); fireEvent.pointerUp(key)
    expect(touch.mock.calls.map(([sent, pressed]) => [sent, pressed])).toEqual([[action, true], [action, false]])
  }
})
