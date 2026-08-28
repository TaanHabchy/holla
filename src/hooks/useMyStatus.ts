import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useSessionStore } from '../state/sessionStore';

const AVAILABLE_DURATION_MS = 60 * 60 * 1000; // 1 hour

export function useMyStatus() {
  const userId = useSessionStore((s) => s.session?.user.id);
  const [isAvailable, setIsAvailable] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userId) return;
    supabase
      .from('availability_status')
      .select('is_available, expires_at')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data }) => {
        const stillValid =
          data?.is_available && data.expires_at && new Date(data.expires_at) > new Date();
        setIsAvailable(Boolean(stillValid));
      });
  }, [userId]);

  const setAvailable = useCallback(
    async (available: boolean) => {
      if (!userId) return;
      setLoading(true);
      const expiresAt = available ? new Date(Date.now() + AVAILABLE_DURATION_MS).toISOString() : null;
      const { error } = await supabase.from('availability_status').upsert({
        user_id: userId,
        is_available: available,
        expires_at: expiresAt,
        updated_at: new Date().toISOString(),
      });
      setLoading(false);
      if (!error) setIsAvailable(available);
    },
    [userId]
  );

  return { isAvailable, setAvailable, loading };
}
