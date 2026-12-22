import { useState } from 'react';
import {
  LogOutIcon,
  MailIcon,
  MonitorIcon,
  MoonIcon,
  SunIcon,
  TrashIcon,
  UserIcon,
} from '../components/Icons';

export function SettingsPage({
  userProfile,
  onUpdateProfileName,
  onSignOut,
  themePreference,
  onThemePreferenceChange,
  systemPrefersDark,
  settings,
  onSettingsChange,
  categories,
  taskCount,
  onRequestClearData,
}) {
  const [nameInput, setNameInput] = useState(userProfile?.fullName || '');
  const [savingName, setSavingName] = useState(false);
  const [nameError, setNameError] = useState('');

  const themeChoices = [
    {
      id: 'system',
      label: 'System',
      hint: `Currently ${systemPrefersDark ? 'dark' : 'light'}`,
      icon: MonitorIcon,
    },
    { id: 'light', label: 'Light', hint: 'Bright workspace', icon: SunIcon },
    { id: 'dark', label: 'Dark', hint: 'Deep navy mode', icon: MoonIcon },
  ];

  const handleSaveName = async (e) => {
    e.preventDefault();
    setNameError('');

    const trimmed = nameInput.trim();
    if (trimmed.length < 2) {
      setNameError('Please enter at least 2 characters for your name.');
      return;
    }

    setSavingName(true);
    try {
      await onUpdateProfileName(trimmed);
    } catch (err) {
      setNameError(err?.message || 'Unable to update your name right now.');
    } finally {
      setSavingName(false);
    }
  };

  const initials = (userProfile?.fullName || userProfile?.email || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const isNameChanged =
    nameInput.trim() !== (userProfile?.fullName || '').trim();

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Profile &amp; Settings</h1>
          <p className="page-subheading">
            Manage your account details, theme preferences, and task defaults.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        {/* User Profile Card */}
        <section className="card setting-group">
          <div className="profile-header-row">
            <span className="user-avatar lg">{initials}</span>
            <div style={{ minWidth: 0 }}>
              <h2 className="card-title">{userProfile?.fullName || 'Your Account'}</h2>
              <p className="card-subtitle" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MailIcon size={14} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {userProfile?.email}
                </span>
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveName} className="setting-group" noValidate>
            <div className="field">
              <label htmlFor="profile-name-input" className="field-label">
                Full Name
              </label>
              <div className="input-with-icon">
                <span className="input-leading-icon">
                  <UserIcon size={16} />
                </span>
                <input
                  id="profile-name-input"
                  type="text"
                  className="input"
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  placeholder="Enter your full name"
                  maxLength={60}
                  disabled={savingName}
                />
              </div>
              {nameError && (
                <span className="field-error" role="alert">
                  {nameError}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="profile-email-readonly" className="field-label">
                Registered Email
              </label>
              <input
                id="profile-email-readonly"
                type="email"
                className="input"
                value={userProfile?.email || ''}
                readOnly
                disabled
                style={{ opacity: 0.72, cursor: 'not-allowed' }}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'space-between' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingName || !isNameChanged}
              >
                {savingName ? 'Saving...' : 'Save Name'}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={onSignOut}
              >
                <LogOutIcon size={16} />
                Log Out
              </button>
            </div>
          </form>
        </section>

        {/* Appearance */}
        <section className="card setting-group">
          <div>
            <h2 className="card-title">Appearance</h2>
            <p className="card-subtitle">
              Choose how DueDay looks. Saved automatically for this browser.
            </p>
          </div>

          <div className="theme-options" role="radiogroup" aria-label="Color theme">
            {themeChoices.map((choice) => {
              const Icon = choice.icon;
              const isActive = themePreference === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={`theme-option ${isActive ? 'active' : ''}`}
                  onClick={() => onThemePreferenceChange(choice.id)}
                >
                  <Icon size={20} />
                  <span>{choice.label}</span>
                  <span style={{ fontSize: '0.73rem', fontWeight: 500, opacity: 0.78 }}>
                    {choice.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Task Preferences */}
        <section className="card setting-group">
          <div>
            <h2 className="card-title">Task Defaults &amp; Formatting</h2>
            <p className="card-subtitle">
              Synced to your account across every login session.
            </p>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="settings-default-priority" className="field-label">
                Default Priority
              </label>
              <select
                id="settings-default-priority"
                className="select"
                value={settings.defaultPriority}
                onChange={(e) =>
                  onSettingsChange({ defaultPriority: e.target.value })
                }
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="settings-default-category" className="field-label">
                Default Category
              </label>
              <select
                id="settings-default-category"
                className="select"
                value={settings.defaultCategoryId}
                onChange={(e) =>
                  onSettingsChange({ defaultCategoryId: e.target.value })
                }
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="settings-time-format" className="field-label">
                Time Format
              </label>
              <select
                id="settings-time-format"
                className="select"
                value={settings.timeFormat}
                onChange={(e) =>
                  onSettingsChange({ timeFormat: e.target.value })
                }
              >
                <option value="12h">12-hour (e.g., 5:30 PM)</option>
                <option value="24h">24-hour (e.g., 17:30)</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="settings-week-start" className="field-label">
                Calendar Week Starts On
              </label>
              <select
                id="settings-week-start"
                className="select"
                value={settings.weekStartsOn}
                onChange={(e) =>
                  onSettingsChange({ weekStartsOn: e.target.value })
                }
              >
                <option value="sunday">Sunday</option>
                <option value="monday">Monday</option>
              </select>
            </div>
          </div>

          <div className="toggle-row">
            <div>
              <div className="toggle-label">Confirm before deleting tasks</div>
              <div className="toggle-desc">
                Ask for confirmation before permanently removing a task.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              className="switch"
              aria-checked={Boolean(settings.confirmDelete)}
              aria-label="Confirm before deleting tasks"
              onClick={() =>
                onSettingsChange({ confirmDelete: !settings.confirmDelete })
              }
            >
              <span className="switch-thumb" />
            </button>
          </div>
        </section>

        {/* Data Management / Danger Zone */}
        <section className="card setting-group danger-zone">
          <div>
            <h2 className="card-title">Data Management</h2>
            <p className="card-subtitle">
              Your tasks are stored privately in Supabase and protected by Row Level Security.
              You currently have <strong>{taskCount}</strong>{' '}
              {taskCount === 1 ? 'task' : 'tasks'} and{' '}
              <strong>{categories.length}</strong>{' '}
              {categories.length === 1 ? 'category' : 'categories'}.
            </p>
          </div>

          <div className="danger-actions">
            <button
              type="button"
              className="btn btn-danger-outline"
              onClick={onRequestClearData}
              disabled={taskCount === 0}
            >
              <TrashIcon size={16} />
              Clear All Task Data
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
