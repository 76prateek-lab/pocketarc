import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/styles/tokens.css', 'utf8')
const [lightBlock, darkBlock] = css.split(":root[data-theme='dark']")
const light = readColors(lightBlock)
const themes = { light, dark: { ...light, ...readColors(darkBlock) } }

const text = ['ink', 'ink-2', 'ink-3', 'ember-text', 'ok', 'warn', 'danger']
const paper = ['ground', 'surface', 'recess']
const pairs: [string, string, number][] = [
  ...text.flatMap((color) => paper.map((ground): [string, string, number] => [color, ground, 4.5])),
  ...paper.map((ground): [string, string, number] => ['focus', ground, 3]),
  ['line-strong', 'ground', 3], ['line-strong', 'surface', 3],
  ['on-ember', 'ember', 4.5], ['on-ember', 'ember-hover', 4.5],
  ['shell-ink', 'shell', 4.5], ['shell-ink-2', 'shell', 4.5], ['shell-ink', 'shell-tide', 4.5], ['key', 'shell-bone', 4.5],
  ['shell-ink', 'key', 4.5], ['phosphor', 'glass', 4.5], ['phosphor-dim', 'glass', 4.5], ['focus-shell', 'shell', 3],
]

describe.each(Object.entries(themes))('%s theme contrast', (_theme, colors) => {
  it.each(pairs)('%s on %s is at least %s:1', (color, ground, minimum) => {
    expect(contrast(colors[color], colors[ground])).toBeGreaterThanOrEqual(minimum)
  })
})

function readColors(block: string) {
  return Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map(([, name, value]) => [name, value]))
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255).map((value) => value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(first: string, second: string) {
  const [high, low] = [luminance(first), luminance(second)].sort((a, b) => b - a)
  return (high + 0.05) / (low + 0.05)
}
