import { api } from './api';
import { readContactPhoneNumbers } from './contacts';

/** Reads device contacts and uploads the (already E.164-normalized) phone
 * numbers to the backend's contact-sync endpoint for mutual matching. */
export async function syncContacts(): Promise<void> {
  const phoneNumbers = await readContactPhoneNumbers();
  await api.syncContacts(phoneNumbers);
}
