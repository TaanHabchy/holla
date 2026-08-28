import { useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { useSessionStore } from '../state/sessionStore';
import type { Profile } from '../types/database';

async function fetchOrCreateProfile(session: Session): Promise<Profile | null> {
  const { data: existing, error: fetchError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .maybeSingle();
  if (fetchError) throw fetchError;
  if (existing) return existing as Profile;

  if (!session.user.email) return null;

  const { data: created, error: insertError } = await supabase
    .from('profiles')
    .insert({ id: session.user.id, email: session.user.email })
    .select('*')
    .single();
  if (insertError) throw insertError;
  return created as Profile;
}

/** Re-fetches the current user's profile row and updates the store — call
 * after an action that changes it server-side (e.g. onboarding completion). */
export async function refreshProfile(): Promise<void> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return;
  const profile = await fetchOrCreateProfile(session);
  useSessionStore.getState().setProfile(profile);
}

/** Bootstraps auth state once at the app root: tracks the Supabase session
 * and ensures/fetches the corresponding profile row on every change. */
export function useSessionBootstrap() {
  const setSession = useSessionStore((s) => s.setSession);
  const setProfile = useSessionStore((s) => s.setProfile);
  const setInitializing = useSessionStore((s) => s.setInitializing);

  useEffect(() => {
    let mounted = true;

    async function handleSession(session: Session | null) {
      setSession(session);
      if (!session) {
        setProfile(null);
        return;
      }
      const profile = await fetchOrCreateProfile(session);
      if (mounted) setProfile(profile);
    }

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      await handleSession(session);
      if (mounted) setInitializing(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      handleSession(session);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [setSession, setProfile, setInitializing]);
}
