import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './context/AuthContext';
import {
  clearAllUserTasks,
  createCategory,
  createTask,
  deleteCategory,
  deleteTask,
  fetchUserCategories,
  fetchUserTasks,
  updateCategory,
  updateTask,
} from './services/taskService';
import { isTaskOverdue } from './utils/dateUtils';
import { generateId, STORAGE_KEYS } from './utils/storage';

import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { TaskModal } from './components/TaskModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ToastContainer } from './components/ToastContainer';
import { SupabaseConfigBanner } from './components/SupabaseConfigBanner';
import { AlertIcon, LogoIcon } from './components/Icons';

import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';

import { DashboardPage } from './pages/DashboardPage';
import { AllTasksPage } from './pages/AllTasksPage';
import { UpcomingTasksPage } from './pages/UpcomingTasksPage';
import { CompletedTasksPage } from './pages/CompletedTasksPage';
import { CalendarPage } from './pages/CalendarPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { SettingsPage } from './pages/SettingsPage';

function readInitialTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage read errors
  }
  return 'system';
}

const DEFAULT_PREFERENCES = {
  defaultPriority: 'medium',
  defaultCategoryId: '',
  timeFormat: '12h',
  weekStartsOn: 'sunday',
  confirmDelete: true,
};

export default function App() {
  const {
    isConfigured,
    user,
    profile,
    loading: authLoading,
    isPasswordRecovery,
    updateProfileName,
    updatePreferences,
    signOut,
  } = useAuth();

  // Auth screen navigation (only shown when unauthenticated)
  const [authView, setAuthView] = useState('login'); // 'login' | 'signup' | 'forgot'

  // Authenticated user's database state (starts empty — never hardcoded demo tasks!)
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');

  // Navigation & layout state
  const [activePage, setActivePage] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Filters shared with All Tasks and TopBar search
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    priority: 'all',
    categoryId: 'all',
    sortBy: 'deadline-asc',
  });

  // Theme state synced with <meta name="color-scheme">
  const [themePreference, setThemePreference] = useState(readInitialTheme);
  const [systemPrefersDark, setSystemPrefersDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  // Modals & confirmation state
  const [taskModal, setTaskModal] = useState({
    isOpen: false,
    mode: 'create',
    initialTask: null,
    prefillDate: '',
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Delete',
    onConfirm: null,
  });

  // Toast notifications
  const [toasts, setToasts] = useState([]);
  const toastTimersRef = useRef({});

  // Apply theme override to <meta name="color-scheme"> and localStorage
  useEffect(() => {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.content = themePreference === 'system' ? 'light dark' : themePreference;
    }
    try {
      if (themePreference === 'system') {
        window.localStorage.removeItem(STORAGE_KEYS.THEME);
      } else {
        window.localStorage.setItem(STORAGE_KEYS.THEME, themePreference);
      }
    } catch {
      // Ignore storage write errors
    }
  }, [themePreference]);

  // Track OS color scheme changes and cross-tab theme updates
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMedia = (e) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handleMedia);

    const handleStorage = (e) => {
      if (e.key === STORAGE_KEYS.THEME) {
        setThemePreference(
          e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'system'
        );
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      mq.removeEventListener('change', handleMedia);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Cleanup toast timers on unmount
  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  // Toast helper
  const dismissToast = useCallback((id) => {
    if (toastTimersRef.current[id]) {
      clearTimeout(toastTimersRef.current[id]);
      delete toastTimersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      toastTimersRef.current[id] = setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  // Load ONLY the authenticated user's tasks & categories from Supabase
  const loadWorkspaceData = useCallback(async (userId) => {
    setDataLoading(true);
    setDataError('');
    try {
      const [userTasks, userCategories] = await Promise.all([
        fetchUserTasks(userId),
        fetchUserCategories(userId),
      ]);
      setTasks(userTasks);
      setCategories(userCategories);
    } catch (err) {
      setDataError(
        err?.message ||
          'Failed to load your tasks. Confirm supabase/schema.sql has been executed in your Supabase project.'
      );
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;

    const load = async () => {
      setDataLoading(true);
      setDataError('');
      try {
        const [userTasks, userCategories] = await Promise.all([
          fetchUserTasks(user.id),
          fetchUserCategories(user.id),
        ]);
        if (!cancelled) {
          setTasks(userTasks);
          setCategories(userCategories);
        }
      } catch (err) {
        if (!cancelled) {
          setDataError(
            err?.message ||
              'Failed to load your tasks. Confirm supabase/schema.sql has been executed in your Supabase project.'
          );
        }
      } finally {
        if (!cancelled) setDataLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const settings = useMemo(
    () => ({
      ...DEFAULT_PREFERENCES,
      ...(profile?.preferences || {}),
    }),
    [profile?.preferences]
  );

  const effectiveTheme =
    themePreference === 'system'
      ? systemPrefersDark
        ? 'dark'
        : 'light'
      : themePreference;

  const handleQuickToggleTheme = () => {
    const target = effectiveTheme === 'dark' ? 'light' : 'dark';
    const systemTheme = systemPrefersDark ? 'dark' : 'light';
    setThemePreference(target === systemTheme ? 'system' : target);
  };

  // Lookup map for categories
  const categoriesMap = useMemo(() => {
    const map = {};
    for (const cat of categories) {
      map[cat.id] = cat;
    }
    return map;
  }, [categories]);

  // Automatic dashboard statistics
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const pending = total - completed;
    const overdue = tasks.filter((t) => isTaskOverdue(t)).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      completed,
      pending,
      overdue,
      upcoming: pending,
      completionRate,
      categories: categories.length,
    };
  }, [tasks, categories]);

  // Navigation handler
  const handleNavigate = (pageId, nextFilters) => {
    setActivePage(pageId);
    if (nextFilters) {
      setFilters((prev) => ({
        ...prev,
        ...nextFilters,
      }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGlobalSearchChange = (value) => {
    setFilters((prev) => ({ ...prev, search: value }));
    if (value.trim() && activePage !== 'tasks') {
      setActivePage('tasks');
    }
  };

  // Task Modal controls
  const openNewTaskModal = (prefillDate = '') => {
    setTaskModal({
      isOpen: true,
      mode: 'create',
      initialTask: null,
      prefillDate: typeof prefillDate === 'string' ? prefillDate : '',
    });
  };

  const openEditTaskModal = (task) => {
    setTaskModal({
      isOpen: true,
      mode: 'edit',
      initialTask: task,
      prefillDate: '',
    });
  };

  const closeTaskModal = () => {
    setTaskModal((prev) => ({ ...prev, isOpen: false }));
  };

  // Supabase-backed Task CRUD (strictly scoped to user.id)
  const handleSaveTask = async (taskData) => {
    if (!user?.id) return;

    try {
      if (taskModal.mode === 'edit' && taskData.id) {
        const existing = tasks.find((t) => t.id === taskData.id);
        const becameCompleted =
          existing && existing.status !== 'completed' && taskData.status === 'completed';
        const reopened =
          existing && existing.status === 'completed' && taskData.status === 'pending';

        const updated = await updateTask(user.id, taskData.id, {
          title: taskData.title,
          description: taskData.description,
          categoryId: taskData.categoryId,
          deadlineDate: taskData.deadlineDate,
          deadlineTime: taskData.deadlineTime,
          priority: taskData.priority,
          status: taskData.status,
          completedAt: becameCompleted
            ? new Date().toISOString()
            : reopened
              ? null
              : existing?.completedAt ?? null,
        });

        setTasks((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        closeTaskModal();
        showToast('Task updated successfully.');
      } else {
        const created = await createTask(user.id, taskData);
        setTasks((prev) => [created, ...prev]);
        closeTaskModal();
        showToast('Task added to DueDay.');
      }
    } catch (err) {
      showToast(err?.message || 'Could not save task. Please try again.', 'error');
    }
  };

  const handleToggleTaskStatus = async (taskId) => {
    if (!user?.id) return;
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    const nextStatus = target.status === 'completed' ? 'pending' : 'completed';
    const nextCompletedAt =
      nextStatus === 'completed' ? new Date().toISOString() : null;

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, status: nextStatus, completedAt: nextCompletedAt }
          : t
      )
    );

    try {
      await updateTask(user.id, taskId, {
        status: nextStatus,
        completedAt: nextCompletedAt,
      });
      showToast(
        nextStatus === 'completed'
          ? 'Task marked as completed!'
          : 'Task reopened and moved to Pending.',
        nextStatus === 'completed' ? 'success' : 'info'
      );
    } catch (err) {
      // Revert on failure
      setTasks((prev) => prev.map((t) => (t.id === taskId ? target : t)));
      showToast(err?.message || 'Failed to update task status.', 'error');
    }
  };

  const performDeleteTask = async (taskId) => {
    if (!user?.id) return;
    try {
      await deleteTask(user.id, taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      showToast('Task deleted.');
    } catch (err) {
      showToast(err?.message || 'Failed to delete task.', 'error');
    }
  };

  const handleDeleteTask = (task) => {
    if (!settings.confirmDelete) {
      performDeleteTask(task.id);
      return;
    }

    setConfirmState({
      isOpen: true,
      title: 'Delete this task?',
      message: `"${task.title}" will be permanently removed from your account.`,
      confirmLabel: 'Delete Task',
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, isOpen: false, onConfirm: null }));
        await performDeleteTask(task.id);
      },
    });
  };

  // Supabase-backed Category CRUD
  const handleAddCategory = async ({ name, color }) => {
    if (!user?.id) return;
    try {
      const created = await createCategory(user.id, { name, color });
      setCategories((prev) => [...prev, created]);
      showToast(`Category "${created.name}" created.`);
    } catch (err) {
      showToast(err?.message || 'Failed to create category.', 'error');
    }
  };

  const handleUpdateCategory = async (id, { name, color }) => {
    if (!user?.id) return;
    try {
      const updated = await updateCategory(user.id, id, { name, color });
      setCategories((prev) =>
        prev.map((cat) => (cat.id === id ? updated : cat))
      );
      showToast(`Category "${updated.name}" updated.`);
    } catch (err) {
      showToast(err?.message || 'Failed to update category.', 'error');
    }
  };

  const handleDeleteCategory = (cat) => {
    const affectedCount = tasks.filter((t) => t.categoryId === cat.id).length;
    setConfirmState({
      isOpen: true,
      title: `Delete "${cat.name}"?`,
      message:
        affectedCount > 0
          ? `This category has ${affectedCount} ${affectedCount === 1 ? 'task' : 'tasks'}. Those tasks will become Uncategorized.`
          : 'This category has no assigned tasks and will be permanently removed.',
      confirmLabel: 'Delete Category',
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, isOpen: false, onConfirm: null }));
        if (!user?.id) return;
        try {
          await deleteCategory(user.id, cat.id);
          setCategories((prev) => prev.filter((c) => c.id !== cat.id));
          setTasks((prev) =>
            prev.map((t) =>
              t.categoryId === cat.id ? { ...t, categoryId: '' } : t
            )
          );
          showToast(`Category "${cat.name}" deleted.`);
        } catch (err) {
          showToast(err?.message || 'Failed to delete category.', 'error');
        }
      },
    });
  };

  const handleViewCategoryTasks = (categoryId) => {
    handleNavigate('tasks', {
      search: '',
      status: 'all',
      priority: 'all',
      categoryId,
    });
  };

  const handleRequestClearData = () => {
    setConfirmState({
      isOpen: true,
      title: 'Clear all task data?',
      message:
        'This will permanently delete every task in your account from Supabase. Your categories and profile will be kept.',
      confirmLabel: 'Clear All Tasks',
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, isOpen: false, onConfirm: null }));
        if (!user?.id) return;
        try {
          await clearAllUserTasks(user.id);
          setTasks([]);
          showToast('All task data has been cleared.', 'info');
        } catch (err) {
          showToast(err?.message || 'Failed to clear tasks.', 'error');
        }
      },
    });
  };

  const handleUpdateProfileName = async (newName) => {
    await updateProfileName(newName);
    showToast('Your display name has been updated.');
  };

  const handlePreferencesChange = async (partial) => {
    try {
      await updatePreferences(partial);
    } catch (err) {
      showToast(err?.message || 'Failed to save preference.', 'error');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setTasks([]);
      setCategories([]);
      setDataError('');
      setActivePage('dashboard');
      setAuthView('login');
      showToast('You have been logged out safely.', 'info');
    } catch (err) {
      showToast(err?.message || 'Could not log out. Please try again.', 'error');
    }
  };

  const closeConfirm = () => {
    setConfirmState((prev) => ({ ...prev, isOpen: false, onConfirm: null }));
  };

  // ------------------------------------------------------------------
  // 1. Missing Supabase environment variables — honest setup screen
  // ------------------------------------------------------------------
  if (!isConfigured) {
    return (
      <>
        <SupabaseConfigBanner />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // ------------------------------------------------------------------
  // 2. Checking existing session on initial load
  // ------------------------------------------------------------------
  if (authLoading) {
    return (
      <div className="loading-screen" role="status" aria-live="polite">
        <span className="brand-mark" style={{ width: '48px', height: '48px' }}>
          <LogoIcon size={24} />
        </span>
        <div className="loading-spinner" aria-hidden="true" />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Loading your DueDay workspace...
        </p>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 3. Password recovery flow (user clicked email reset link)
  // ------------------------------------------------------------------
  if (isPasswordRecovery && user) {
    return (
      <>
        <ResetPasswordPage
          onComplete={() => showToast('Password updated successfully!')}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // ------------------------------------------------------------------
  // 4. Protected routes — require authentication for dashboard pages
  // ------------------------------------------------------------------
  if (!user) {
    return (
      <>
        {authView === 'signup' && (
          <SignupPage onSwitchToLogin={() => setAuthView('login')} />
        )}
        {authView === 'forgot' && (
          <ForgotPasswordPage onSwitchToLogin={() => setAuthView('login')} />
        )}
        {authView === 'login' && (
          <LoginPage
            onSwitchToSignup={() => setAuthView('signup')}
            onSwitchToForgot={() => setAuthView('forgot')}
          />
        )}
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // ------------------------------------------------------------------
  // 5. Authenticated personalized DueDay dashboard
  // ------------------------------------------------------------------
  const userDisplayName =
    profile?.fullName ||
    user.user_metadata?.full_name ||
    user.email?.split('@')[0] ||
    'User';

  return (
    <div
      className={`app-shell ${isSidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}
    >
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        stats={stats}
        userProfile={profile || { id: user.id, fullName: userDisplayName, email: user.email }}
        onSignOut={handleSignOut}
      />

      <div className="main-wrapper">
        <TopBar
          activePage={activePage}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          globalSearch={filters.search}
          onGlobalSearchChange={handleGlobalSearchChange}
          onQuickAdd={() => openNewTaskModal()}
          effectiveTheme={effectiveTheme}
          onToggleTheme={handleQuickToggleTheme}
        />

        <main className="page-content">
          {dataError && (
            <div className="auth-alert error" role="alert">
              <AlertIcon size={18} />
              <span style={{ flex: 1 }}>{dataError}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => loadWorkspaceData(user.id)}
              >
                Retry
              </button>
            </div>
          )}

          {dataLoading ? (
            <section className="card loading-inline" role="status">
              <div className="loading-spinner" aria-hidden="true" />
              <p>Loading your personal tasks...</p>
            </section>
          ) : (
            <>
              {activePage === 'dashboard' && (
                <DashboardPage
                  tasks={tasks}
                  categoriesMap={categoriesMap}
                  stats={stats}
                  settings={settings}
                  userName={userDisplayName}
                  onNavigate={handleNavigate}
                  onOpenNewTask={openNewTaskModal}
                  onToggleStatus={handleToggleTaskStatus}
                  onEditTask={openEditTaskModal}
                  onDeleteTask={handleDeleteTask}
                />
              )}

              {activePage === 'tasks' && (
                <AllTasksPage
                  tasks={tasks}
                  categories={categories}
                  categoriesMap={categoriesMap}
                  filters={filters}
                  onFiltersChange={setFilters}
                  settings={settings}
                  onOpenNewTask={openNewTaskModal}
                  onToggleStatus={handleToggleTaskStatus}
                  onEditTask={openEditTaskModal}
                  onDeleteTask={handleDeleteTask}
                />
              )}

              {activePage === 'upcoming' && (
                <UpcomingTasksPage
                  tasks={tasks}
                  categoriesMap={categoriesMap}
                  settings={settings}
                  onOpenNewTask={openNewTaskModal}
                  onToggleStatus={handleToggleTaskStatus}
                  onEditTask={openEditTaskModal}
                  onDeleteTask={handleDeleteTask}
                />
              )}

              {activePage === 'completed' && (
                <CompletedTasksPage
                  tasks={tasks}
                  categoriesMap={categoriesMap}
                  settings={settings}
                  onToggleStatus={handleToggleTaskStatus}
                  onEditTask={openEditTaskModal}
                  onDeleteTask={handleDeleteTask}
                  onNavigate={handleNavigate}
                />
              )}

              {activePage === 'calendar' && (
                <CalendarPage
                  tasks={tasks}
                  categoriesMap={categoriesMap}
                  settings={settings}
                  onOpenNewTask={openNewTaskModal}
                  onToggleStatus={handleToggleTaskStatus}
                  onEditTask={openEditTaskModal}
                  onDeleteTask={handleDeleteTask}
                />
              )}

              {activePage === 'categories' && (
                <CategoriesPage
                  categories={categories}
                  tasks={tasks}
                  onAddCategory={handleAddCategory}
                  onUpdateCategory={handleUpdateCategory}
                  onDeleteCategory={handleDeleteCategory}
                  onViewCategoryTasks={handleViewCategoryTasks}
                />
              )}

              {activePage === 'settings' && (
                <SettingsPage
                  key={profile?.fullName || 'profile'}
                  userProfile={
                    profile || { id: user.id, fullName: userDisplayName, email: user.email }
                  }
                  onUpdateProfileName={handleUpdateProfileName}
                  onSignOut={handleSignOut}
                  themePreference={themePreference}
                  onThemePreferenceChange={setThemePreference}
                  systemPrefersDark={systemPrefersDark}
                  settings={settings}
                  onSettingsChange={handlePreferencesChange}
                  categories={categories}
                  taskCount={tasks.length}
                  onRequestClearData={handleRequestClearData}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals & Notifications */}
      <TaskModal
        isOpen={taskModal.isOpen}
        mode={taskModal.mode}
        initialTask={taskModal.initialTask}
        prefillDate={taskModal.prefillDate}
        categories={categories}
        defaultPriority={settings.defaultPriority}
        defaultCategoryId={settings.defaultCategoryId}
        onSave={handleSaveTask}
        onClose={closeTaskModal}
      />

      <ConfirmDialog
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        onConfirm={() => confirmState.onConfirm?.()}
        onCancel={closeConfirm}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
