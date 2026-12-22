import { AlertIcon, LogoIcon, ShieldCheckIcon } from './Icons';

export function SupabaseConfigBanner() {
  return (
    <div className="setup-shell">
      <div className="setup-card">
        <div className="setup-header">
          <span className="brand-mark">
            <LogoIcon size={22} />
          </span>
          <div>
            <h1 className="setup-title">Connect Supabase to Enable DueDay</h1>
            <p className="setup-subtitle">
              Real authentication and private per-user task storage require your Supabase project keys.
            </p>
          </div>
        </div>

        <div className="auth-alert info" role="status">
          <AlertIcon size={18} />
          <span>
            DueDay does <strong>not</strong> use fake authentication or insecure{' '}
            <code>localStorage</code> passwords. Complete the steps below to run securely.
          </span>
        </div>

        <ol className="setup-steps">
          <li>
            <strong>Create a Supabase project</strong> at{' '}
            <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">
              supabase.com/dashboard
            </a>
            .
          </li>
          <li>
            <strong>Run the database schema</strong> located at{' '}
            <code>supabase/schema.sql</code> in your project&apos;s{' '}
            <strong>SQL Editor</strong>. This creates <code>profiles</code>,{' '}
            <code>categories</code>, and <code>tasks</code> with strict Row Level Security (RLS).
          </li>
          <li>
            <strong>Configure environment variables</strong>: copy{' '}
            <code>.env.example</code> to <code>.env</code> in the project root and paste your
            Project URL and <strong>anon public</strong> key (never use the{' '}
            <code>service_role</code> key).
            <pre className="setup-code">
{`VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key`}
            </pre>
          </li>
          <li>
            <strong>Add Redirect URL</strong> in Supabase →{' '}
            <em>Authentication → URL Configuration</em> so password resets redirect back to{' '}
            <code>{window.location.origin}/?type=recovery</code>.
          </li>
          <li>
            <strong>Restart the dev server</strong> (<code>npm run dev</code>) and refresh this page.
          </li>
        </ol>

        <div className="setup-footer">
          <ShieldCheckIcon size={16} />
          <span>All task records stay isolated per authenticated user via Row Level Security.</span>
        </div>
      </div>
    </div>
  );
}
