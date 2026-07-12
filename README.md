# socialls — Social MVP (Next.js + Supabase)

This repository contains a starter social media MVP built with Next.js, TypeScript, Tailwind CSS, and Supabase (Auth, Postgres, Storage, Realtime).

Quick setup:

1. Create a Supabase project: https://supabase.com
2. Create a public storage bucket named `public` (or update NEXT_PUBLIC_STORAGE_BUCKET in .env.local)
3. Run the SQL in `db/schema.sql` in Supabase SQL editor (or run the combined SQL in README if you prefer)
4. Copy `.env.local.example` to `.env.local` and fill values:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - NEXT_PUBLIC_STORAGE_BUCKET (optional)
5. Install and run locally:
   - npm install
   - npm run dev
6. Open http://localhost:3000 and sign in (email magic link or OAuth if configured)

What’s included:
- Sign in (email & OAuth via Supabase)
- Feed with posts (reverse-chronological)
- Post composer with image upload
- Profile pages and follow/unfollow schema
- DB schema for profiles, posts, follows, comments, reactions, notifications

Security note: Do NOT commit secret keys (service_role) to this repo. Use `.env.local` which is in .gitignore.
