import { CheckCircleIcon, LogoIcon, ShieldCheckIcon } from './Icons';

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-shell">
      <aside className="auth-brand-panel" aria-label="About DueDay">
        <div className="auth-brand-logo">
          <span className="brand-mark auth-logo-mark">
            <LogoIcon size={22} />
          </span>
          <span className="brand-text">
            <span className="brand-name">DueDay</span>
            <span className="brand-tagline">Plan. Focus. Finish.</span>
          </span>
        </div>

        <div className="auth-hero-copy">
          <h1>Own every deadline with calm, focused clarity.</h1>
          <p>
            Your personal task manager with private cloud storage, smart deadline
            tracking, calendar planning, and automatic overdue alerts.
          </p>

          <ul className="auth-feature-list">
            <li>
              <ShieldCheckIcon size={18} />
              <span>Private accounts protected by Supabase Auth &amp; RLS</span>
            </li>
            <li>
              <CheckCircleIcon size={18} />
              <span>Your tasks sync securely across every session</span>
            </li>
            <li>
              <CheckCircleIcon size={18} />
              <span>Dashboard, calendar, categories, and smart filters</span>
            </li>
          </ul>
        </div>

        <div className="auth-brand-footer">
          © {new Date().getFullYear()} DueDay · Secure Personal Workspace
        </div>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <span className="brand-mark">
              <LogoIcon size={20} />
            </span>
            <span className="auth-mobile-brand-name">DueDay</span>
          </div>

          <header className="auth-card-header">
            <h2 className="auth-title">{title}</h2>
            {subtitle && <p className="auth-subtitle">{subtitle}</p>}
          </header>

          {children}

          {footer && <div className="auth-footer">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
