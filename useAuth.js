'use client';
import { useEffect, useState, useCallback } from 'react';
import { supabase } from './supabase';
export function useAuth() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async (u) => {
    setUser(u);
    if (u) {
      const { data } = await supabase.from('profiles').select('*').eq('id', u.id).maybeSingle();
      setProfile(data);
    } else setProfile(null);
    setLoading(false);
  }, []);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => load(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => load(s?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, [load]);
  return { user, profile, loading, reload: () => load(user) };
}
