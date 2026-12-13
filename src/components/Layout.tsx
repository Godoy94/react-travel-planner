import { NavLink, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from './LanguageSwitcher'
import { useOnlineStatus } from '../hooks/useOnlineStatus'

export function Layout() {
  const { t } = useTranslation()
  const online = useOnlineStatus()

  return (
    <>
      <a className="skip-link" href="#conteudo">
        {t('app.skip')}
      </a>
      <header className="topbar">
        <div className="container topbar__inner">
          <NavLink to="/" className="brand" aria-label={t('app.name')}>
            <span className="brand__logo" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="28" height="28">
                <circle cx="16" cy="16" r="15" fill="currentColor" opacity="0.15" />
                <path d="M9 22c3-9 11-3 14-12" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeDasharray="3 3" />
                <circle cx="9" cy="22" r="2.5" fill="currentColor" />
                <path d="M23 6a4 4 0 0 1 4 4c0 3-4 7-4 7s-4-4-4-7a4 4 0 0 1 4-4z" fill="#f97316" />
              </svg>
            </span>
            <span className="brand__text">
              <strong>{t('app.name')}</strong>
              <small>{t('app.tagline')}</small>
            </span>
          </NavLink>
          <nav aria-label={t('nav.main')} className="nav">
            <NavLink to="/" end className="nav__link">
              {t('nav.trips')}
            </NavLink>
            <NavLink to="/viagens/nova" className="nav__link">
              {t('nav.newTrip')}
            </NavLink>
            <NavLink to="/cambio" className="nav__link">
              {t('nav.converter')}
            </NavLink>
          </nav>
          <LanguageSwitcher />
        </div>
      </header>
      {!online && (
        <p className="offline-banner" role="status">
          {t('pwa.offline')}
        </p>
      )}
      <main id="conteudo" className="container main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container">{t('app.footer')}</div>
      </footer>
    </>
  )
}
