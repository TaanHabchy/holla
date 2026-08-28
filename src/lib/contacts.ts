import * as Contacts from 'expo-contacts';
import { normalizeToE164 } from './phone';

export async function getContactsPermissionStatus(): Promise<boolean> {
  const { status } = await Contacts.getPermissionsAsync();
  return status === 'granted';
}

export async function requestContactsPermission(): Promise<boolean> {
  const { status } = await Contacts.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Reads device contacts and normalizes each phone number to E.164. Numbers
 * that fail to parse are skipped — an inconsistently formatted number would
 * silently break matching against the same contact on another device.
 */
export async function readContactPhoneNumbers(): Promise<string[]> {
  const { data } = await Contacts.getContactsAsync({
    fields: [Contacts.Fields.PhoneNumbers],
  });

  const numbers = new Set<string>();
  for (const contact of data) {
    if (!contact.phoneNumbers) continue;
    for (const phoneNumber of contact.phoneNumbers) {
      if (!phoneNumber.number) continue;
      const e164 = normalizeToE164(phoneNumber.number);
      if (e164) numbers.add(e164);
    }
  }
  return Array.from(numbers);
}
