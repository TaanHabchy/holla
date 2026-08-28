-- Switch auth from phone-OTP to unverified email entry, and drop the
-- hashed-contact-matching pipeline in favor of plaintext phone numbers.
-- Deliberate tradeoff: no verification at all (see plan/conversation) --
-- acceptable for an internal friends-only test, not for a real launch.

alter table public.profiles
  drop constraint if exists profiles_phone_hash_key,
  drop column if exists phone_hash,
  add column if not exists email text,
  add column if not exists phone_number text;

alter table public.contact_hashes rename to contact_numbers;
alter table public.contact_numbers rename column contact_hash to contact_number;
alter index if exists contact_hashes_contact_hash_idx rename to contact_numbers_contact_number_idx;

-- profiles.phone_number is what candidates/reverse-matching now key off of.
create index if not exists profiles_phone_number_idx on public.profiles (phone_number);

-- Renaming a table/column carries its policies over automatically; rename
-- this one too just so its name still matches what it's attached to.
alter policy "contact_hashes_all_self" on public.contact_numbers
  rename to "contact_numbers_all_self";
