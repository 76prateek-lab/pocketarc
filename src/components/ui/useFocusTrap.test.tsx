import { useRef } from 'react'
import { fireEvent, render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { useFocusTrap } from './useFocusTrap'

function Trap({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, true, onClose)
  return <div ref={ref}><button>Inside</button></div>
}

it('gives Escape to the newest trap only', () => {
  const tray = vi.fn(); const dialog = vi.fn()
  const view = render(<><Trap key="tray" onClose={tray}/><Trap key="dialog" onClose={dialog}/></>)
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(dialog).toHaveBeenCalledOnce(); expect(tray).not.toHaveBeenCalled()
  view.rerender(<><Trap key="tray" onClose={tray}/></>)
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(tray).toHaveBeenCalledOnce()
})
