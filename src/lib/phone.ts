import { parsePhoneNumberFromString } from 'libphonenumber-js';

/**
 * Normalizes a phone number to E.164 (e.g. "+15551234567").
 * Returns null for numbers that can't be parsed — callers should skip these
 * rather than storing an inconsistently formatted value, since any
 * normalization drift between two users' devices silently breaks matching.
 */
export function normalizeToE164(rawNumber: string, defaultCountry?: string): string | null {
  const parsed = parsePhoneNumberFromString(rawNumber, defaultCountry as never);
  // isPossible (length/format only) rather than isValid (checked against real
  // assigned ranges) — isValid rejects legitimate-but-reserved test ranges
  // like 555-01XX, which Supabase's test-OTP feature treats as opaque IDs.
  if (!parsed || !parsed.isPossible()) return null;
  return parsed.number;
}
