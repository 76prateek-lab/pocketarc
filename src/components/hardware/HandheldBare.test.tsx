import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Handheld } from './Handheld'

it('keeps the running game when the shell is taken away and put back', () => {
  const game = <iframe title="game"/>
  const view = render(<Handheld onAction={() => undefined}>{game}</Handheld>)
  const frame = screen.getByTitle('game')
  expect(screen.getByRole('button', { name: /^A/ })).toBeInTheDocument()
  view.rerender(<Handheld bare onAction={() => undefined}>{game}</Handheld>)
  expect(screen.getByTitle('game')).toBe(frame)
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
  view.rerender(<Handheld onAction={() => undefined}>{game}</Handheld>)
  expect(screen.getByTitle('game')).toBe(frame)
})
