import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { PwaNotifications } from '@/components/pwa/PwaNotifications'
import { ThemeController } from '@/layouts/ThemeController'

export function PlayLayout() {
  return <><ThemeController/><Suspense fallback={<main aria-busy="true" aria-label="Loading"/>}><Outlet/></Suspense><PwaNotifications/></>
}
