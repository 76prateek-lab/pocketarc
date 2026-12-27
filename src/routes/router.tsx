import { lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { routes } from '@/routes/routes'
import { AppLayout } from '@/layouts/AppLayout'
import { PlayLayout } from '@/layouts/PlayLayout'
import { LandingPage } from '@/pages/LandingPage/LandingPage'

// The front page loads alone. Everything else arrives when it is opened, and offline from the cache.
const GamePage = lazy(() => import('@/pages/GamePage/GamePage').then((page) => ({ default: page.GamePage })))
const PlayPage = lazy(() => import('@/pages/PlayPage/PlayPage').then((page) => ({ default: page.PlayPage })))
const SavesPage = lazy(() => import('@/pages/SavesPage/SavesPage').then((page) => ({ default: page.SavesPage })))
const SettingsPage = lazy(() => import('@/pages/SettingsPage/SettingsPage').then((page) => ({ default: page.SettingsPage })))
const ShelfPage = lazy(() => import('@/pages/ShelfPage/ShelfPage').then((page) => ({ default: page.ShelfPage })))
const AboutPage = lazy(() => import('@/pages/AboutPage/AboutPage').then((page) => ({ default: page.AboutPage })))
const DesignSystemPreview = lazy(() => import('@/pages/DesignSystemPreview/DesignSystemPreview').then((page) => ({ default: page.DesignSystemPreview })))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage/NotFoundPage').then((page) => ({ default: page.NotFoundPage })))
const CopyrightPage = lazy(() => import('@/pages/LegalPage/LegalPage').then((page) => ({ default: page.CopyrightPage })))
const PrivacyPage = lazy(() => import('@/pages/LegalPage/LegalPage').then((page) => ({ default: page.PrivacyPage })))
const TermsPage = lazy(() => import('@/pages/LegalPage/LegalPage').then((page) => ({ default: page.TermsPage })))

function LegacyGameRedirect({ destination }: { destination: 'game' | 'play' }) {
  const { gameId = '' } = useParams()
  return <Navigate replace to={destination === 'game' ? routes.game(gameId) : routes.play(gameId)} />
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={routes.landing} element={<LandingPage />} />
        <Route element={<AppLayout />}>
          <Route path={routes.shelf} element={<ShelfPage />} />
          <Route path={routes.gamePattern} element={<GamePage />} />
          <Route path={routes.saves} element={<SavesPage />} />
          <Route path={routes.settings} element={<SettingsPage />} />
          <Route path={routes.about} element={<AboutPage />} />
          <Route path={routes.copyright} element={<CopyrightPage />} />
          <Route path={routes.terms} element={<TermsPage />} />
          <Route path={routes.privacy} element={<PrivacyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route element={<PlayLayout />}>
          <Route path={routes.playPattern} element={<PlayPage />} />
        </Route>
        <Route path="/app/library" element={<Navigate replace to={routes.shelf} />} />
        <Route path="/library" element={<Navigate replace to={routes.shelf} />} />
        <Route path="/game/:gameId" element={<LegacyGameRedirect destination="game" />} />
        <Route path="/play/:gameId" element={<LegacyGameRedirect destination="play" />} />
        <Route path="/saves" element={<Navigate replace to={routes.saves} />} />
        <Route path="/app/storage" element={<Navigate replace to={routes.saves} />} />
        <Route path="/storage" element={<Navigate replace to={routes.saves} />} />
        <Route path="/settings" element={<Navigate replace to={routes.settings} />} />
        {import.meta.env.DEV && <Route path={routes.designSystem} element={<DesignSystemPreview />} />}
      </Routes>
    </BrowserRouter>
  )
}
