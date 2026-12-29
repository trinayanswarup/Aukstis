-- Aukštis database. Run this once in the Supabase SQL editor, then run seed.sql.

-- 1. TABLES -----------------------------------------------------------------

create table public.units (
  floor       int  primary key check (floor between 1 and 12),
  bedrooms    int  not null check (bedrooms > 0),
  bathrooms   int  not null check (bathrooms > 0),
  area_m2     int  not null check (area_m2 > 0),
  terrace_m2  int  not null check (terrace_m2 >= 0),
  price_eur   int  not null check (price_eur > 0),
  status      text not null default 'available' check (status in ('available', 'reserved')),
  description text not null
);

create table public.bookings (
  id         bigint generated always as identity primary key,
  -- "unique" is the rule that stops two bookings for the same apartment.
  floor      int  not null unique references public.units (floor),
  name       text not null check (length(trim(name)) between 1 and 100),
  email      text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 200),
  message    text not null default '' check (length(message) <= 2000),
  created_at timestamptz not null default now()
);

-- One booking per email address. "lower" makes Ona@... and ona@... the same.
create unique index bookings_email_key on public.bookings (lower(email));

-- 2. WHO MAY DO WHAT ----------------------------------------------------------
-- "anon" is the role Supabase gives to website visitors.
-- We take every permission away first, then give back only what is needed.

alter table public.units enable row level security;
alter table public.bookings enable row level security;

revoke all on public.units, public.bookings from anon, authenticated;

-- Visitors may read units. They get nothing at all on bookings.
grant select on public.units to anon;
create policy "Visitors can read units" on public.units for select to anon using (true);

-- 3. BOOKING ------------------------------------------------------------------
-- The only way a visitor can book. It returns 'booked', 'taken' or
-- 'email_used', and never any details of another booking.
--
-- "security definer" lets the function write to tables the visitor can't touch.

create function public.book_unit(p_floor int, p_name text, p_email text, p_message text)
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

revoke execute on function public.book_unit from public, anon, authenticated;
grant execute on function public.book_unit to anon;

-- 4. CANCELLING ---------------------------------------------------------------
-- When you delete a booking in the dashboard, its unit becomes available again.

create function public.free_unit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.units set status = 'available' where floor = old.floor;
  return old;
end;
$$;

revoke execute on function public.free_unit from public, anon, authenticated;

create trigger free_unit_after_delete
after delete on public.bookings
for each row execute function public.free_unit();
