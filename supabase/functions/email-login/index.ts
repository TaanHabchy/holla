// Deliberately unverified sign-in: given any email, mint a real Supabase Auth
// session for it with no proof of ownership required. Accepted tradeoff for
// an internal friends-only test — see conversation/plan for the rationale.
// Existing RLS policies are untouched by this and still fully apply once a
// session exists; this only decides how cheaply a session gets issued.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => null);
    const email = body?.email;
    if (typeof email !== 'string' || !email.includes('@')) {
      return new Response(JSON.stringify({ error: 'Valid email required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // generateLink creates the user (pre-confirmed) if they don't exist yet,
    // and otherwise mints a fresh token for the existing account — so typing
    // the same email again always logs back into the same identity.
    const { data, error } = await admin.auth.admin.generateLink({
      type: 'magiclink',
      email,
    });
    if (error) throw error;

    const tokenHash = data.properties?.hashed_token;
    // Brand-new emails come back as verification_type "signup"; existing
    // ones as "magiclink" -- the client must verify using whichever this is,
    // not a hardcoded type, or verification fails with "otp_expired".
    const verificationType = data.properties?.verification_type;
    if (!tokenHash || !verificationType) throw new Error('No token returned from generateLink');

    return new Response(JSON.stringify({ tokenHash, verificationType }), {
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
