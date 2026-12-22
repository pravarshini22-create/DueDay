import { MenuIcon, MoonIcon, PlusIcon, SearchIcon, SunIcon } from './Icons';

const PAGE_META = {
  dashboard: { title: 'Dashboard', subtitle: 'Your daily overview and priorities' },
  tasks: { title: 'All Tasks', subtitle: 'Search, filter, organize, and track every task' },
  upcoming: { title: 'Upcoming Tasks', subtitle: 'Stay ahead of approaching deadlines' },
  completed: { title: 'Completed Tasks', subtitle: 'Review finished work and reopen anytime' },
  calendar: { title: 'Calendar', subtitle: 'Visual schedule of all your task deadlines' },
  categories: { title: 'Categories', subtitle: 'Organize tasks into meaningful groups' },
  settings: {
    title: 'Profile & Settings',
    subtitle: 'Manage your account, appearance, and preferences',
  },
};

export function TopBar({
  activePage,
  onOpenMobileMenu,
  globalSearch,
  onGlobalSearchChange,
  onQuickAdd,
  effectiveTheme,
  onToggleTheme,
}) {
  const meta = PAGE_META[activePage] || PAGE_META.dashboard;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <MenuIcon size={20} />
        </button>

        <div className="topbar-title-group">
          <div className="topbar-page-title">{meta.title}</div>
          <div className="topbar-page-subtitle">{meta.subtitle}</div>
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-search">
          <span className="topbar-search-icon">
            <SearchIcon size={16} />
          </span>
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => onGlobalSearchChange(e.target.value)}
            placeholder="Search tasks..."
            aria-label="Search all tasks"
          />
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={
            effectiveTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
          }
          title={
            effectiveTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
          }
        >
          {effectiveTheme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
        </button>

        <button type="button" className="btn btn-primary" onClick={onQuickAdd}>
          <PlusIcon size={18} />
          <span className="topbar-quick-add-label">New Task</span>
        </button>
      </div>
    </header>
  );
}
