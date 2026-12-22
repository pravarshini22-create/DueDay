// Safe localStorage persistence helpers

export const STORAGE_KEYS = {
  TASKS: 'dueday_tasks_v1',
  CATEGORIES: 'dueday_categories_v1',
  SETTINGS: 'dueday_settings_v1',
  THEME: 'dueday_color_scheme',
};

export function loadFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
