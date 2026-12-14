-- הריצו פעם אחת ב-Supabase: SQL Editor -> New query
create table if not exists places (
  id bigint generated always as identity primary key,
  source text not null,            -- osm / manual
  source_id text not null,
  name text not null,
  lat double precision not null,
  lon double precision not null,
  type text,                       -- water / view / green
  tags text[] not null default '{}',
  region text,
  description text,
  tip text,
  drive_min int,                   -- הערכה ממודיעין עילית
  difficulty int default 1,
  duration text,
  image_url text,
  image_credit text,
  source_url text,
  score int not null default 0,
  status text not null default 'pending'
    check (status in ('pending','published','rejected','archived')),
  created_at timestamptz not null default now(),
  unique (source, source_id)
);
alter table places enable row level security;

-- כל אחד רואה רק מקומות שאושרו
create policy "public read" on places for select using (status = 'published');

-- רק אתם מנהלים. החליפו את המייל!
create policy "admin all" on places for all to authenticated
  using ((auth.jwt() ->> 'email') = 'PUT_YOUR_EMAIL_HERE')
  with check ((auth.jwt() ->> 'email') = 'PUT_YOUR_EMAIL_HERE');
