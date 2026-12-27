import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Copyright as CopyrightIcon, Download, FileText, Info, Menu, Moon, ShieldCheck, Sun } from 'lucide-react'
import { routes } from '@/routes/routes'
import { InstallAppButton } from '@/components/pwa/InstallAppButton'
import { Button, Dialog, IconButton, Sheet } from '@/components/ui'
import { useAppSettings } from '@/hooks/useSettings'
import { settingsService } from '@/services/settingsService'
import { installService } from '@/services/installService'
import { applyTheme, type ResolvedTheme } from '@/services/themeService'
import { BrandMark } from '@/components/brand/BrandMark'
import { isCurrentPlace, navItems } from './navigation'
import { PoweredBy } from './PoweredBy'
import styles from './AppLayout.module.css'

const projectItems = [
  { label: 'About', to: routes.about, icon: Info },
  { label: 'Copyright', to: routes.copyright, icon: CopyrightIcon },
  { label: 'Terms', to: routes.terms, icon: FileText },
  { label: 'Privacy', to: routes.privacy, icon: ShieldCheck },
]

export function AppHeader() {
  const { pathname } = useLocation()
  return <header className={styles.header}><div className={styles.headerInner}>
    <Link className={styles.brand} to={routes.shelf} aria-label="PocketArc home"><BrandMark size={30}/><span>PocketArc</span></Link>
    <nav className={styles.desktopNav} aria-label="Primary navigation">{navItems.map(({ icon: Icon, label, to }) => <Link key={to} to={to} aria-current={isCurrentPlace(pathname, to) ? 'page' : undefined}><Icon size={18} aria-hidden="true"/>{label}</Link>)}</nav>
    <div className={styles.headerEnd}><span className={styles.desktopOnly}><InstallAppButton/><ThemeToggle/></span><MobileMenu/></div>
  </div></header>
}

function MobileMenu() {
  const [open, setOpen] = useState(false)
  const [installGuideOpen, setInstallGuideOpen] = useState(false)
  const install = useSyncExternalStore(installService.subscribe, installService.getSnapshot)
  const { pathname } = useLocation()
  const close = () => setOpen(false)
  const requestInstall = async () => {
    if (install.canInstall) {
      close()
      await installService.prompt()
      return
    }
    close()
    setInstallGuideOpen(true)
  }
  const guide = getInstallGuide(install.platform)
  return <>
    <IconButton className={styles.menuButton} label="Open menu" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={20}/></IconButton>
    <Sheet open={open} title="Menu" headerActions={<ThemeToggle/>} onClose={close}>
      <nav className={styles.menu} aria-label="Mobile menu">
        {!install.installed && <button type="button" disabled={install.prompting} onClick={() => void requestInstall()}><Download size={20} aria-hidden="true"/>{install.prompting ? 'Opening installer…' : 'Install PocketArc'}</button>}
        {projectItems.map(({ icon: Icon, label, to }) => <Link key={to} to={to} aria-current={pathname === to ? 'page' : undefined} onClick={close}><Icon size={20} aria-hidden="true"/>{label}</Link>)}
      </nav>
      <PoweredBy/>
    </Sheet>
    <Dialog open={installGuideOpen} title="Add PocketArc to your Home Screen" description={guide.description} onClose={() => setInstallGuideOpen(false)} footer={<Button onClick={() => setInstallGuideOpen(false)}>Got it</Button>}>
      <ol className={styles.installSteps}>{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      <p className={styles.installNote}>It opens like any other app. Your games and saves stay in this browser.</p>
    </Dialog>
  </>
}

function getInstallGuide(platform: 'ios' | 'android' | 'other') {
  if (platform === 'ios') return {
    description: 'Safari requires you to add web apps manually.',
    steps: ['Open PocketArc in Safari.', 'Tap the Share button in the Safari toolbar.', 'Choose “Add to Home Screen.”', 'Tap “Add” to confirm.'],
  }
  if (platform === 'android') return {
    description: 'Your browser has not exposed its one-tap installer yet.',
    steps: ['Open the browser menu (⋮).', 'Choose “Install app” or “Add to Home screen.”', 'Confirm the installation.'],
  }
  return {
    description: 'Use your browser menu to install PocketArc when supported.',
    steps: ['Open the browser menu.', 'Choose “Install app” or “Add to Home screen.”', 'Confirm the installation.'],
  }
}

function ThemeToggle() {
  const settings = useAppSettings()
  const [resolved, setResolved] = useState<ResolvedTheme>(() => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
  useEffect(() => {
    const update = (event: Event) => setResolved((event as CustomEvent<ResolvedTheme>).detail)
    window.addEventListener('pocketgba-theme-change', update)
    return () => window.removeEventListener('pocketgba-theme-change', update)
  }, [])
  if (!settings) return null
  const next = resolved === 'dark' ? 'light' : 'dark'
  const changeTheme = async () => {
    try {
      await settingsService.saveAppSettings({ ...settings, appearance: { ...settings.appearance, theme: next } })
    } finally {
      applyTheme(next)
    }
  }
  return <IconButton label={`Use ${next} mode`} onClick={() => void changeTheme()}>{resolved === 'dark' ? <Sun size={20}/> : <Moon size={20}/>}</IconButton>
}
