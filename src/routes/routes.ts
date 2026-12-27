export const routes = {
  landing: '/',
  shelf: '/app',
  gamePattern: '/app/game/:gameId',
  game: (gameId: string) => `/app/game/${gameId}`,
  playPattern: '/app/play/:gameId',
  play: (gameId: string) => `/app/play/${gameId}`,
  saves: '/app/saves',
  settings: '/app/settings',
  about: '/about',
  copyright: '/copyright',
  terms: '/terms',
  privacy: '/privacy',
  designSystem: '/__design-system',
} as const

/** Where a game's own saves are on the Saves page. */
export const savesAnchor = (gameId: string) => `saves-${gameId}`
export const gameSaves = (gameId: string) => `${routes.saves}#${encodeURIComponent(savesAnchor(gameId))}`

/** A game's own page belongs to the shelf. */
export function isShelfPath(pathname: string) {
  return pathname === routes.shelf || pathname.startsWith('/app/game/')
}
