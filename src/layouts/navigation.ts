import { Library, Save, Settings } from 'lucide-react'
import { isShelfPath, routes } from '@/routes/routes'

/** The three places in the app, in the header and in the bar on phones. */
export const navItems = [
  { label: 'Shelf', to: routes.shelf, icon: Library },
  { label: 'Saves', to: routes.saves, icon: Save },
  { label: 'Settings', to: routes.settings, icon: Settings },
]
export const isCurrentPlace = (pathname: string, to: string) => to === routes.shelf ? isShelfPath(pathname) : pathname.startsWith(to)
