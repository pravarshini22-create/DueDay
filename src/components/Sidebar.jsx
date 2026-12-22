import {
  CalendarIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  CloseIcon,
  FolderIcon,
  HomeIcon,
  ListChecksIcon,
  LogoIcon,
  LogOutIcon,
  SettingsIcon,
} from './Icons';

function getInitials(name, email) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function Sidebar({
  activePage,
  onNavigate,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  stats,
  userProfile,
  onSignOut,
}) {
  const primaryItems = [
    { id: 'dashboard', label: 'Dashboard', icon: HomeIcon },
    { id: 'tasks', label: 'All Tasks', icon: ListChecksIcon, badge: stats.pending },
    {
      id: 'upcoming',
      label: 'Upcoming',
      icon: ClockIcon,
      badge: stats.overdue > 0 ? stats.overdue : stats.upcoming,
      badgeDanger: stats.overdue > 0,
    },
    { id: 'completed', label: 'Completed', icon: CheckCircleIcon, badge: stats.completed },
    { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
  ];

  const workspaceItems = [
    { id: 'categories', label: 'Categories', icon: FolderIcon, badge: stats.categories },
    { id: 'settings', label: 'Profile & Settings', icon: SettingsIcon },
  ];

  const handleSelect = (pageId) => {
    onNavigate(pageId);
    onCloseMobile();
  };

  const initials = getInitials(userProfile?.fullName, userProfile?.email);

  return (
    <>
      <div
        className={`sidebar-backdrop ${isMobileOpen ? 'mobile-open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-header">
          <button
            type="button"
            className="brand"
            onClick={() => handleSelect('dashboard')}
            title="Go to DueDay Dashboard"
          >
            <span className="brand-mark">
              <LogoIcon size={20} />
            </span>
            {!isCollapsed && (
              <span className="brand-text">
                <span className="brand-name">DueDay</span>
                <span className="brand-tagline">Plan. Focus. Finish.</span>
              </span>
            )}
          </button>

          {!isCollapsed && (
            <button
              type="button"
              className="sidebar-collapse-btn"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <ChevronLeftIcon size={16} />
            </button>
          )}

          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div>
            <div className="nav-section-label">Workspace</div>
            <ul className="nav-list">
              {primaryItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`nav-item ${isActive ? 'active' : ''}`}
                      onClick={() => handleSelect(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      title={isCollapsed ? item.label : undefined}
                    >
                      <span className="nav-item-icon">
                        <Icon size={19} />
                      </span>
                      {!isCollapsed && (
                        <>
                          <span className="nav-item-label">{item.label}</span>
                          {typeof item.badge === 'number' && item.badge > 0 && (
                            <span
                              className={`nav-badge ${item.badgeDanger ? 'danger' : ''}`}
                              title={item.badgeDanger ? `${item.badge} overdue` : undefined}
                            >
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <div className="nav-section-label">Account</div>
            <ul className="nav-list">
              {workspaceItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`nav-item ${isActive ? 'active' : ''}`}
                      onClick={() => handleSelect(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      title={isCollapsed ? item.label : undefined}
                    >
                      <span className="nav-item-icon">
                        <Icon size={19} />
                      </span>
                      {!isCollapsed && (
                        <>
                          <span className="nav-item-label">{item.label}</span>
                          {typeof item.badge === 'number' && item.badge > 0 && (
                            <span className="nav-badge">{item.badge}</span>
                          )}
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="sidebar-footer">
          {isCollapsed ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                className="nav-item"
                onClick={() => handleSelect('settings')}
                title={userProfile?.fullName || 'Profile'}
                aria-label="Open profile and settings"
              >
                <span className="user-avatar sm">{initials}</span>
              </button>
              <button
                type="button"
                className="nav-item"
                onClick={onSignOut}
                title="Log out"
                aria-label="Log out"
              >
                <span className="nav-item-icon">
                  <LogOutIcon size={18} />
                </span>
              </button>
              <button
                type="button"
                className="nav-item"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <span className="nav-item-icon">
                  <ChevronRightIcon size={18} />
                </span>
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div className="sidebar-summary">
                <div className="sidebar-summary-top">
                  <span>Completion</span>
                  <strong>{stats.completionRate}%</strong>
                </div>
                <div
                  className="sidebar-progress-track"
                  role="progressbar"
                  aria-valuenow={stats.completionRate}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Overall task completion"
                >
                  <div
                    className="sidebar-progress-fill"
                    style={{ width: `${stats.completionRate}%` }}
                  />
                </div>
                <div className="sidebar-summary-top">
                  <span>
                    {stats.completed} of {stats.total} done
                  </span>
                  {stats.overdue > 0 && (
                    <span style={{ color: '#FCA5A5', fontWeight: 600 }}>
                      {stats.overdue} overdue
                    </span>
                  )}
                </div>
              </div>

              {userProfile && (
                <div className="sidebar-user-card">
                  <button
                    type="button"
                    className="sidebar-user-info"
                    onClick={() => handleSelect('settings')}
                    title="View profile and settings"
                  >
                    <span className="user-avatar">{initials}</span>
                    <span className="sidebar-user-text">
                      <span className="sidebar-user-name">{userProfile.fullName}</span>
                      <span className="sidebar-user-email">{userProfile.email}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="sidebar-logout-btn"
                    onClick={onSignOut}
                    aria-label="Log out"
                    title="Log out"
                  >
                    <LogOutIcon size={16} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
