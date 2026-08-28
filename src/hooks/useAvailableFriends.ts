import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useSessionStore } from '../state/sessionStore';
import type { Profile } from '../types/database';

export type Friend = Profile & {
  isAvailable: boolean;
};

/** Fetches the caller's mutual friends + their live availability, and
 * re-fetches whenever a friend's status changes (Realtime, RLS-scoped). */
export function useAvailableFriends() {
  const userId = useSessionStore((s) => s.session?.user.id);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);

    const { data: matches } = await supabase
      .from('matches')
      .select('user_id_a, user_id_b')
      .eq('is_mutual', true)
      .or(`user_id_a.eq.${userId},user_id_b.eq.${userId}`);

    const friendIds = (matches ?? []).map((m) =>
      m.user_id_a === userId ? m.user_id_b : m.user_id_a
    );

    if (friendIds.length === 0) {
      setFriends([]);
      setLoading(false);
      return;
    }

    const [{ data: profiles }, { data: availability }] = await Promise.all([
      supabase.from('profiles').select('*').in('id', friendIds),
      supabase.from('available_friends').select('user_id').in('user_id', friendIds),
    ]);

    const availableIds = new Set((availability ?? []).map((a) => a.user_id));
    const merged = (profiles ?? [])
      .map((p) => ({ ...(p as Profile), isAvailable: availableIds.has((p as Profile).id) }))
      .sort((a, b) => Number(b.isAvailable) - Number(a.isAvailable));

    setFriends(merged);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel('availability_status_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'availability_status' }, () =>
        refresh()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, refresh]);

  return { friends, loading, refresh };
}
