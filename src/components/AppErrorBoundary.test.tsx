import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { AppErrorBoundary } from './AppErrorBoundary'

it('offers a way back instead of a blank page', () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
  function Broken(): never { throw new Error('secret detail') }
  render(<AppErrorBoundary><Broken/></AppErrorBoundary>)
  expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
  expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument()
  expect(screen.queryByText(/secret detail/)).not.toBeInTheDocument()
  log.mockRestore()
})
