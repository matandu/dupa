import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { User } from '@supabase/supabase-js';

export function useSupabase<T>(
  table: string,
  initialValue: T,
  userId?: string
) {
  const [data, setData] = useState<T>(initialValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load data from Supabase
  const loadData = async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data: result, error } = await supabase
        .from(table)
        .select('*')
        .eq('user_id', userId);

      if (error) throw error;

      setData(result as T);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error(`Error loading ${table}:`, err);
    } finally {
      setLoading(false);
    }
  };

  // Save data to Supabase
  const saveData = async (newData: any) => {
    if (!userId) return;

    try {
      const { error } = await supabase
        .from(table)
        .upsert({ ...newData, user_id: userId });

      if (error) throw error;

      await loadData(); // Reload data after save
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
      console.error(`Error saving to ${table}:`, err);
    }
  };

  // Delete data from Supabase
  const deleteData = async (id: string) => {
    if (!userId) return;

    try {
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) throw error;

      await loadData(); // Reload data after delete
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
      console.error(`Error deleting from ${table}:`, err);
    }
  };

  useEffect(() => {
    loadData();
  }, [table, userId]);

  // Set up real-time subscription
  useEffect(() => {
    if (!userId) return;

    const subscription = supabase
      .channel(`${table}_changes`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: table,
          filter: `user_id=eq.${userId}`
        },
        () => {
          loadData(); // Reload data when changes occur
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [table, userId]);

  return {
    data,
    loading,
    error,
    saveData,
    deleteData,
    reload: loadData
  };
}

// Auth hook
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { data, error };
  };

  const signUp = async (email: string, password: string, username: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username
        }
      }
    });
    return { data, error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  return {
    user,
    loading,
    signIn,
    signUp,
    signOut
  };
}