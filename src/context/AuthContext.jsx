import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const AuthContext = createContext(null);

const DEFAULT_PREFERENCES = {
  defaultPriority: 'medium',
  defaultCategoryId: '',
  timeFormat: '12h',
  weekStartsOn: 'sunday',
  confirmDelete: true,
};

function mapProfile(row, user) {
  const fallbackName =
    user?.user_metadata?.full_name?.trim() ||
    (user?.email ? user.email.split('@')[0] : 'User');

  return {
    id: user.id,
    email: row?.email || user.email || '',
    fullName: (row?.full_name || '').trim() || fallbackName,
    preferences: {
      defaultPriority: row?.default_priority || DEFAULT_PREFERENCES.defaultPriority,
      defaultCategoryId: row?.default_category_id || '',
      timeFormat: row?.time_format || DEFAULT_PREFERENCES.timeFormat,
      weekStartsOn: row?.week_starts_on || DEFAULT_PREFERENCES.weekStartsOn,
      confirmDelete:
        typeof row?.confirm_delete === 'boolean'
          ? row.confirm_delete
          : DEFAULT_PREFERENCES.confirmDelete,
    },
  };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(() => {
    if (typeof window === 'undefined') return false;
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const searchParams = new URLSearchParams(window.location.search);
    return (
      hashParams.get('type') === 'recovery' ||
      searchParams.get('type') === 'recovery'
    );
  });

  const loadProfile = useCallback(async (authUser) => {
    if (!supabase || !authUser) {
      setProfile(null);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      if (error) {
        // Fallback to auth metadata if profiles table isn't created yet
        setProfile(mapProfile(null, authUser));
        return;
      }

      if (!data) {
        // Create profile row for this user if trigger hasn't created one
        const initialName =
          authUser.user_metadata?.full_name?.trim() ||
          authUser.email?.split('@')[0] ||
          'User';

        const { data: created } = await supabase
          .from('profiles')
          .upsert({
            id: authUser.id,
            email: authUser.email || '',
            full_name: initialName,
          })
          .select()
          .maybeSingle();

        setProfile(mapProfile(created, authUser));
      } else {
        setProfile(mapProfile(data, authUser));
      }
    } catch {
      setProfile(mapProfile(null, authUser));
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!isMounted) return;
        const currentSession = data?.session ?? null;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        if (currentSession?.user) {
          await loadProfile(currentSession.user);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, nextSession) => {
        if (!isMounted) return;

        if (event === 'PASSWORD_RECOVERY') {
          setIsPasswordRecovery(true);
        }

        setSession(nextSession);
        setUser(nextSession?.user ?? null);

        if (nextSession?.user) {
          await loadProfile(nextSession.user);
        } else {
          setProfile(null);
          setIsPasswordRecovery(false);
        }
      }
    );

    return () => {
      isMounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [loadProfile]);

  const signUp = async ({ fullName, email, password }) => {
    if (!supabase) throw new Error('Supabase is not configured.');

    const trimmedName = fullName.trim();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: trimmedName },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) throw error;

    // If email confirmation is disabled, user is immediately signed in
    if (data?.user && data?.session) {
      await loadProfile(data.user);
    }

    return data;
  };

  const signIn = async ({ email, password }) => {
    if (!supabase) throw new Error('Supabase is not configured.');

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) throw error;
    return data;
  };

  const sendPasswordResetEmail = async (email) => {
    if (!supabase) throw new Error('Supabase is not configured.');

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/?type=recovery`,
    });

    if (error) throw error;
  };

  const updatePassword = async (newPassword) => {
    if (!supabase) throw new Error('Supabase is not configured.');

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;
    setIsPasswordRecovery(false);

    // Clean recovery query/hash parameters from the URL
    if (window.location.hash || window.location.search.includes('type=recovery')) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  };

  const updateProfileName = async (newName) => {
    if (!supabase || !user) throw new Error('You must be signed in.');
    const trimmed = newName.trim();
    if (!trimmed) throw new Error('Name cannot be empty.');

    const { error: authError } = await supabase.auth.updateUser({
      data: { full_name: trimmed },
    });
    if (authError) throw authError;

    const { data, error: dbError } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        email: user.email || '',
        full_name: trimmed,
      })
      .select()
      .single();

    if (dbError) throw dbError;
    setProfile(mapProfile(data, user));
  };

  const updatePreferences = async (nextPrefs) => {
    if (!supabase || !user) return;

    // Optimistic UI update
    setProfile((prev) =>
      prev
        ? { ...prev, preferences: { ...prev.preferences, ...nextPrefs } }
        : prev
    );

    const payload = {
      id: user.id,
      email: user.email || '',
      full_name: profile?.fullName || user.user_metadata?.full_name || '',
    };

    if ('defaultPriority' in nextPrefs) payload.default_priority = nextPrefs.defaultPriority;
    if ('defaultCategoryId' in nextPrefs)
      payload.default_category_id = nextPrefs.defaultCategoryId || null;
    if ('timeFormat' in nextPrefs) payload.time_format = nextPrefs.timeFormat;
    if ('weekStartsOn' in nextPrefs) payload.week_starts_on = nextPrefs.weekStartsOn;
    if ('confirmDelete' in nextPrefs) payload.confirm_delete = nextPrefs.confirmDelete;

    const { error } = await supabase.from('profiles').upsert(payload);
    if (error) {
      await loadProfile(user);
      throw error;
    }
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setSession(null);
    setUser(null);
    setProfile(null);
    setIsPasswordRecovery(false);
  };

  return (
    <AuthContext.Provider
      value={{
        isConfigured: isSupabaseConfigured,
        session,
        user,
        profile,
        loading,
        isPasswordRecovery,
        clearPasswordRecovery: () => {
          setIsPasswordRecovery(false);
          if (window.location.hash || window.location.search.includes('type=recovery')) {
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        },
        signUp,
        signIn,
        sendPasswordResetEmail,
        updatePassword,
        updateProfileName,
        updatePreferences,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}
