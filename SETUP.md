# Setup

External services this app needs. ~10 minutes total.

## 1. Supabase (database)

1. Go to https://supabase.com → "New project"
2. Pick a region close to you. Save the database password somewhere safe.
3. Wait ~1 minute for provisioning.
4. **Project Settings → Database → Connection string → URI** → copy the **Transaction pooler** string (port 6543).
5. Replace `[YOUR-PASSWORD]` in the string with the password from step 2.
6. Paste into `.env.local` as `DATABASE_URL=...`

## 2. Google Cloud (OAuth + Calendar API)

1. Go to https://console.cloud.google.com → create or select a project.
2. **APIs & Services → Library** → search "Google Calendar API" → Enable.
3. **APIs & Services → OAuth consent screen** → External → fill in app name, support email, dev email. Add the scope `https://www.googleapis.com/auth/calendar.readonly`. Add yourself as a test user.
4. **APIs & Services → Credentials → Create Credentials → OAuth client ID**
   - Application type: Web application
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
   - (Add your prod URL too when you deploy.)
5. Copy the **Client ID** and **Client secret** into `.env.local`.

## 3. NextAuth secret

```bash
openssl rand -base64 32
```

Paste into `.env.local` as `AUTH_SECRET=...`

## 4. Run migrations

```bash
npm run db:push
```

This creates all tables in your Supabase database. Check the Supabase Table Editor — you should see `user`, `account`, `session`, `week`, `habit`, `habit_completion`.

## 5. Start the app

```bash
npm run dev
```

Open http://localhost:3000, click "Sign in with Google", grant calendar access, and you're in.

## Deploy to Vercel

1. Push to GitHub.
2. Import in Vercel.
3. Add all env vars from `.env.local` to Vercel project settings (set `AUTH_URL` to your prod domain).
4. Add the prod redirect URI to your Google OAuth client.
