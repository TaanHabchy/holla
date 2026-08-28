import { supabase } from './supabase';
import { readContactPhoneNumbers } from './contacts';

/** Reads device contacts and uploads the (already E.164-normalized) phone
 * numbers to the sync-contacts Edge Function for mutual matching. */
export async function syncContacts(): Promise<void> {
  const phoneNumbers = await readContactPhoneNumbers();

  const { error } = await supabase.functions.invoke('sync-contacts', {
    body: { phoneNumbers },
  });
  if (error) throw error;
}
