// Privileged mutual-matching logic. Runs with the service-role key because
// computing mutuality requires reading OTHER users' contact_numbers rows,
// which RLS deliberately never allows a normal client connection to do.
// See /Users/sharbelhabchy/.claude/plans/i-want-to-create-zazzy-candy.md
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const MAX_NUMBERS = 2500;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verify the caller's JWT using the anon client (RLS-scoped, never used for writes below).
    const callerClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: userError,
    } = await callerClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid session' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const callerId = user.id;

    const body = await req.json().catch(() => null);
    const phoneNumbers: unknown = body?.phoneNumbers;
    if (!Array.isArray(phoneNumbers) || phoneNumbers.some((p) => typeof p !== 'string')) {
      return new Response(JSON.stringify({ error: 'phoneNumbers must be a string array' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const contactNumbers = (phoneNumbers as string[]).slice(0, MAX_NUMBERS);

    // Service-role client: bypasses RLS, never shipped to any client.
    const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1. Replace the caller's contact number set for this sync.
    const { error: deleteError } = await db.from('contact_numbers').delete().eq('user_id', callerId);
    if (deleteError) throw deleteError;

    if (contactNumbers.length > 0) {
      const rows = contactNumbers.map((contact_number) => ({ user_id: callerId, contact_number }));
      const { error: insertError } = await db.from('contact_numbers').insert(rows);
      if (insertError) throw insertError;
    }

    // 2. The caller's own phone_number, needed for the reverse mutuality check.
    const { data: callerProfile, error: callerProfileError } = await db
      .from('profiles')
      .select('phone_number')
      .eq('id', callerId)
      .single();
    if (callerProfileError) throw callerProfileError;
    const callerPhoneNumber = callerProfile.phone_number as string | null;
    if (!callerPhoneNumber) {
      return new Response(JSON.stringify({ error: 'Set your phone number before syncing contacts' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 3. Candidates: registered users whose phone_number is in the caller's contacts.
    const { data: candidates, error: candidatesError } = await db
      .from('profiles')
      .select('id')
      .in('phone_number', contactNumbers.length > 0 ? contactNumbers : ['__none__']);
    if (candidatesError) throw candidatesError;
    const candidateIds = (candidates ?? [])
      .map((c) => c.id as string)
      .filter((id) => id !== callerId);

    // 4. Reverse check: which candidates have the caller's phone_number in *their* contacts.
    let mutualIds = new Set<string>();
    if (candidateIds.length > 0) {
      const { data: reverseRows, error: reverseError } = await db
        .from('contact_numbers')
        .select('user_id')
        .eq('contact_number', callerPhoneNumber)
        .in('user_id', candidateIds);
      if (reverseError) throw reverseError;
      mutualIds = new Set((reverseRows ?? []).map((r) => r.user_id as string));
    }

    // 5. Upsert matches. One-directional rows are stored too (is_mutual: false)
    // so that whenever the OTHER party next syncs, their own reverse-check
    // finds the caller's number already present and flips is_mutual to true
    // without the caller needing to resync. Pruning a match when a contact is
    // removed is deliberately deferred to the Hardening milestone.
    for (const otherId of candidateIds) {
      const [userIdA, userIdB] = callerId < otherId ? [callerId, otherId] : [otherId, callerId];
      const { error: upsertError } = await db.from('matches').upsert(
        {
          user_id_a: userIdA,
          user_id_b: userIdB,
          is_mutual: mutualIds.has(otherId),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id_a,user_id_b' }
      );
      if (upsertError) throw upsertError;
    }

    // 6. Mark onboarding complete, then return the caller's current mutual friends
    // so the client can render immediately without a second round trip.
    const { error: onboardingError } = await db
      .from('profiles')
      .update({ onboarding_complete: true })
      .eq('id', callerId);
    if (onboardingError) throw onboardingError;

    const { data: mutualMatches, error: mutualMatchesError } = await db
      .from('matches')
      .select('user_id_a, user_id_b')
      .eq('is_mutual', true)
      .or(`user_id_a.eq.${callerId},user_id_b.eq.${callerId}`);
    if (mutualMatchesError) throw mutualMatchesError;

    const friendIds = (mutualMatches ?? []).map((m) =>
      m.user_id_a === callerId ? m.user_id_b : m.user_id_a
    );

    let friends: unknown[] = [];
    if (friendIds.length > 0) {
      const { data: friendProfiles, error: friendProfilesError } = await db
        .from('profiles')
        .select('id, display_name, photo_url, phone_number')
        .in('id', friendIds);
      if (friendProfilesError) throw friendProfilesError;
      friends = friendProfiles ?? [];
    }

    return new Response(JSON.stringify({ friends }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
