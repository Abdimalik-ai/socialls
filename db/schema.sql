-- Ensure gen_random_uuid()
create extension if not exists pgcrypto;

-- Profiles table (one row per user)
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  auth_uid text unique, -- Supabase auth user id
  handle text unique,
  name text,
  avatar_url text,
  bio text,
  created_at timestamptz default now()
);

-- Posts table
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  content text,
  media_url text,
  created_at timestamptz default now()
);

create index if not exists posts_created_at_idx on posts (created_at desc);

-- Follows
create table if not exists follows (
  follower_id uuid references profiles(id) on delete cascade,
  followee_id uuid references profiles(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (follower_id, followee_id)
);

-- Reactions (likes)
create table if not exists reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  type text default 'like',
  created_at timestamptz default now()
);

-- Comments
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  content text,
  created_at timestamptz default now()
);

-- Notifications (basic)
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  type text,
  payload jsonb,
  read boolean default false,
  created_at timestamptz default now()
);
