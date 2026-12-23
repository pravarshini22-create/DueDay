import { supabase } from '../lib/supabase';

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add your environment variables to .env.');
  }
  return supabase;
}

/**
 * Map a Supabase database task row (snake_case) to the UI task object (camelCase).
 */
export function mapTaskFromDb(row) {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description || '',
    deadlineDate: row.deadline_date || '',
    deadlineTime: row.deadline_time || '',
    priority: row.priority || 'medium',
    status: row.status || 'pending',
    createdAt: row.created_at,
    completedAt: row.completed_at || null,
    updatedAt: row.updated_at || row.created_at,
  };
}

/* -------------------------------------------------------------------
   TASKS CRUD (always scoped to authenticated user's ID + RLS)
------------------------------------------------------------------- */

export async function fetchUserTasks(userId) {
  const client = requireClient();
  const { data, error } = await client
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map(mapTaskFromDb);
}

export async function createTask(userId, taskData) {
  const client = requireClient();
  const isCompleted = taskData.status === 'completed';

  const { data, error } = await client
    .from('tasks')
    .insert({
      user_id: userId,
      title: taskData.title.trim(),
      description: (taskData.description || '').trim(),
      deadline_date: taskData.deadlineDate || null,
      deadline_time: taskData.deadlineTime || null,
      priority: taskData.priority || 'medium',
      status: isCompleted ? 'completed' : 'pending',
      completed_at: isCompleted ? new Date().toISOString() : null,
    })
    .select()
    .single();

  if (error) throw error;
  return mapTaskFromDb(data);
}

export async function updateTask(userId, taskId, updates) {
  const client = requireClient();
  const payload = {};

  if ('title' in updates) payload.title = updates.title.trim();
  if ('description' in updates) payload.description = (updates.description || '').trim();
  if ('deadlineDate' in updates) payload.deadline_date = updates.deadlineDate || null;
  if ('deadlineTime' in updates) payload.deadline_time = updates.deadlineTime || null;
  if ('priority' in updates) payload.priority = updates.priority;
  if ('status' in updates) payload.status = updates.status;
  if ('completedAt' in updates) payload.completed_at = updates.completedAt;

  const { data, error } = await client
    .from('tasks')
    .update(payload)
    .eq('id', taskId)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;
  return mapTaskFromDb(data);
}

export async function deleteTask(userId, taskId) {
  const client = requireClient();
  const { error } = await client
    .from('tasks')
    .delete()
    .eq('id', taskId)
    .eq('user_id', userId);

  if (error) throw error;
}

export async function clearAllUserTasks(userId) {
  const client = requireClient();
  const { error } = await client.from('tasks').delete().eq('user_id', userId);
  if (error) throw error;
}
