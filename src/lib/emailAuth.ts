import { supabase } from './supabase';

type EmailLoginResponse = {
  tokenHash: string;
  verificationType: 'signup' | 'magiclink';
};

/**
 * Deliberately unverified sign-in: mints and immediately redeems a real
 * Supabase session for whatever email is typed, no proof of ownership
 * required. See plan/conversation for why — accepted for an internal
 * friends-only test, not appropriate for a real launch.
 */
export async function signInWithEmail(email: string): Promise<void> {
  const { data, error } = await supabase.functions.invoke<EmailLoginResponse>('email-login', {
    body: { email },
  });
  if (error || !data) throw error ?? new Error('No response from email-login');

  const { error: verifyError } = await supabase.auth.verifyOtp({
    token_hash: data.tokenHash,
    type: data.verificationType,
  });
  if (verifyError) throw verifyError;
}
