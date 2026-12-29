-- Adds "one booking per email address" to a database that already exists.
-- Run it once in the Supabase SQL editor. New databases don't need it, because
-- schema.sql already includes it.
--
-- If an address already has two bookings, this stops with an error and changes
-- nothing. Delete one of the two bookings and run it again.

begin;

create unique index bookings_email_key on public.bookings (lower(email));

create or replace function public.book_unit(p_floor int, p_name text, p_email text, p_message text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  broken_rule text;
begin
  -- If two people book at the same moment, the second waits here until the
  -- first has finished, and then finds the unit is no longer available.
  update public.units set status = 'reserved'
  where floor = p_floor and status = 'available';

  if not found then
    return 'taken';
  end if;

  insert into public.bookings (floor, name, email, message)
  values (p_floor, p_name, p_email, p_message);

  return 'booked';
exception
  -- A unique rule said no. This also undoes the "reserved" above.
  when unique_violation then
    get stacked diagnostics broken_rule = constraint_name;
    if broken_rule = 'bookings_email_key' then
      return 'email_used';
    end if;
    return 'taken';
end;
$$;

commit;
