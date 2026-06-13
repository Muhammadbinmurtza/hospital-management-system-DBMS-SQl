# Hospital Management System (HMS) — Scaffold

This repository is an initial scaffold for the HMS project described in the PRD. It now includes a Supabase-aware data layer, a tested local fallback, and an initial PostgreSQL migration.

Quick start (developer machine):

1. Install deps:

```bash
npm install
```

2. Run tests:

```bash
npm test
```

What's included:
- `src/lib/auth` — authentication helpers and JWT utilities (unit-tested)
- `src/lib/supabase/mock.ts` — a small in-memory mock to simulate Supabase users for local testing
- `src/lib/supabase/runtime.ts` — env-aware Supabase client initialization
- `supabase/migrations/001_init.sql` — baseline schema, triggers, view, and RLS policies
- `tests/` — Vitest unit tests

## Supabase Setup

1. Put your secrets in `.env.local`:

```bash
cp .env.example .env.local
```

2. Apply the migration in Supabase using the SQL editor or the Supabase CLI.

3. Run the project locally:

```bash
npm test
```

When `NODE_ENV` is not `test`, the repository uses Supabase automatically if `SUPABASE_URL` and either `SUPABASE_ANON_KEY` or `SUPABASE_SERVICE_ROLE_KEY` are present.
