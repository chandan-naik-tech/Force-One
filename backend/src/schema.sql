create table if not exists admins(
  id serial primary key,
  email text unique not null,
  password_hash text not null
);

create table if not exists settings(
  key text primary key,
  value jsonb not null default '{}'::jsonb
);

create table if not exists meta(
  key text primary key,
  value text
);

create table if not exists media(
  id text primary key default gen_random_uuid()::text,
  kind text not null check (kind in ('image','video')),
  source text not null default 'upload' check (source in ('upload','youtube')),
  category text not null default 'OTHERS',
  title text not null default '',
  description text not null default '',
  url text not null,
  thumb_url text,
  key text,
  thumb_key text,
  featured boolean not null default false,
  sort_order int not null default 0,
  width int,
  height int,
  seq bigserial,
  created_at timestamptz not null default now()
);
alter table media add column if not exists seq bigserial;
create index if not exists media_kind_idx on media(kind, category);

create table if not exists media_blobs(
  key text primary key,
  content_type text not null,
  data bytea not null,
  created_at timestamptz not null default now()
);

create table if not exists items(
  id text primary key default gen_random_uuid()::text,
  type text not null check (type in ('journey','memory','feature','service','variant')),
  data jsonb not null default '{}'::jsonb,
  seq bigserial,
  created_at timestamptz not null default now()
);
alter table items add column if not exists seq bigserial;
create index if not exists items_type_idx on items(type);
