// Date & deadline utility helpers (local timezone safe)

/**
 * Converts a Date object into a local YYYY-MM-DD string.
 */
export function toDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a Date shifted by `days` from today (midnight local time).
 */
export function getRelativeDateKey(daysOffset) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + daysOffset);
  return toDateKey(d);
}

/**
 * Parses a YYYY-MM-DD string into a local Date object at midnight (or with optional HH:MM time).
 */
export function parseLocalDate(dateStr, timeStr = '') {
  if (!dateStr) return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;

  if (timeStr && /^\d{2}:\d{2}$/.test(timeStr)) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return new Date(year, month - 1, day, hours, minutes, 0, 0);
  }
  return new Date(year, month - 1, day, 23, 59, 59, 999);
}

/**
 * Returns true if the task is pending and its deadline has already passed.
 */
export function isTaskOverdue(task, now = new Date()) {
  if (!task || task.status === 'completed' || !task.deadlineDate) return false;
  const deadline = parseLocalDate(task.deadlineDate, task.deadlineTime);
  if (!deadline) return false;
  return deadline.getTime() < now.getTime();
}

/**
 * Returns true if the task deadline falls on today's local date.
 */
export function isDueToday(task) {
  if (!task || !task.deadlineDate) return false;
  return task.deadlineDate === toDateKey(new Date());
}

/**
 * Returns the day difference from today (0 = today, 1 = tomorrow, -1 = yesterday).
 */
export function getDayDifference(dateStr) {
  if (!dateStr) return null;
  const target = parseLocalDate(dateStr);
  if (!target) return null;
  target.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((target.getTime() - today.getTime()) / msPerDay);
}

/**
 * Formats a YYYY-MM-DD string cleanly (e.g., "Dec 22, 2026" or "Today").
 */
export function formatDate(dateStr, options = { includeYear: true, friendly: false }) {
  if (!dateStr) return 'No date';
  const date = parseLocalDate(dateStr);
  if (!date) return dateStr;

  if (options.friendly) {
    const diff = getDayDifference(dateStr);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    if (diff === -1) return 'Yesterday';
  }

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(options.includeYear ? { year: 'numeric' } : {}),
  });
}

/**
 * Formats a full ISO timestamp (e.g., completedAt or createdAt).
 */
export function formatDateTime(isoStr, timeFormat = '12h') {
  if (!isoStr) return '—';
  const date = new Date(isoStr);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: timeFormat === '12h',
  });
}

/**
 * Formats an HH:MM string respecting 12h or 24h preference.
 */
export function formatTime(timeStr, timeFormat = '12h') {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':').map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return timeStr;
  if (timeFormat === '24h') {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 || 12;
  return `${h12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

/**
 * Formats today's full readable heading date (e.g., "Tuesday, December 22, 2026").
 */
export function formatTodayHeading() {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Returns a human-friendly urgency label & style variant for a task's deadline.
 */
export function getDeadlineBadgeInfo(task, timeFormat = '12h') {
  if (!task.deadlineDate) {
    return { label: 'No deadline', variant: 'default' };
  }

  const timeLabel = task.deadlineTime ? ` · ${formatTime(task.deadlineTime, timeFormat)}` : '';

  if (task.status === 'completed') {
    return {
      label: `${formatDate(task.deadlineDate, { includeYear: true })}${timeLabel}`,
      variant: 'default',
    };
  }

  const overdue = isTaskOverdue(task);
  const diff = getDayDifference(task.deadlineDate);

  if (overdue) {
    if (diff < 0) {
      const days = Math.abs(diff);
      return {
        label: `Overdue · ${days === 1 ? 'Yesterday' : `${days}d ago`}`,
        variant: 'overdue',
      };
    }
    return {
      label: `Overdue · Today${timeLabel}`,
      variant: 'overdue',
    };
  }

  if (diff === 0) {
    return { label: `Today${timeLabel}`, variant: 'today' };
  }
  if (diff === 1) {
    return { label: `Tomorrow${timeLabel}`, variant: 'soon' };
  }
  if (diff !== null && diff <= 3) {
    return { label: `In ${diff} days${timeLabel}`, variant: 'soon' };
  }

  return {
    label: `${formatDate(task.deadlineDate, { includeYear: false })}${timeLabel}`,
    variant: 'default',
  };
}

/**
 * Builds a 42-cell (6 week) calendar grid for a given year & month (0-indexed).
 */
export function buildCalendarDays(year, month, weekStartsOn = 'sunday') {
  const firstOfMonth = new Date(year, month, 1);
  const startDayOfWeek = firstOfMonth.getDay(); // 0 = Sun, 1 = Mon ...
  const offset =
    weekStartsOn === 'monday' ? (startDayOfWeek + 6) % 7 : startDayOfWeek;

  const startDate = new Date(year, month, 1 - offset);
  const todayKey = toDateKey(new Date());
  const days = [];

  for (let i = 0; i < 42; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const key = toDateKey(d);
    days.push({
      dateKey: key,
      dayNumber: d.getDate(),
      isCurrentMonth: d.getMonth() === month,
      isToday: key === todayKey,
    });
  }

  return days;
}

/**
 * Sorts tasks by deadline date/time (tasks without deadlines go last).
 */
export function sortByDeadlineAsc(a, b) {
  if (!a.deadlineDate && !b.deadlineDate) return 0;
  if (!a.deadlineDate) return 1;
  if (!b.deadlineDate) return -1;
  const da = parseLocalDate(a.deadlineDate, a.deadlineTime)?.getTime() ?? Infinity;
  const db = parseLocalDate(b.deadlineDate, b.deadlineTime)?.getTime() ?? Infinity;
  return da - db;
}

export function sortByDeadlineDesc(a, b) {
  if (!a.deadlineDate && !b.deadlineDate) return 0;
  if (!a.deadlineDate) return 1;
  if (!b.deadlineDate) return -1;
  const da = parseLocalDate(a.deadlineDate, a.deadlineTime)?.getTime() ?? -Infinity;
  const db = parseLocalDate(b.deadlineDate, b.deadlineTime)?.getTime() ?? -Infinity;
  return db - da;
}

export const PRIORITY_ORDER = {
  high: 0,
  medium: 1,
  low: 2,
};
