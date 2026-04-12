# Deployment

## Frontend env vars for Vercel

Set these in your Vercel project:

- `VITE_API_URL`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID`
- `VITE_FINNHUB_API_KEY`

`VITE_API_URL` must be the fully qualified URL of your deployed Express backend, for example `https://finwise-api.example.com`.

## Backend env vars

Set these where the Express server is deployed:

- `PORT`
- `GEMINI_API_KEY`
- `GEMINI_MODEL`
- `CORS_ALLOWED_ORIGINS`

`CORS_ALLOWED_ORIGINS` should be a comma-separated list of allowed frontend origins, for example `https://your-app.vercel.app,https://yourdomain.com`.

## Firebase manual setup

1. In Firebase Authentication, enable the `Google` provider.
2. In Firebase Authentication -> Settings -> Authorized domains, add your Vercel domain and any custom production domain.
3. In Firebase project settings, verify the web app config matches the values used in your frontend env vars.

## Supabase manual setup

1. Confirm the `transactions` and `user_profiles` tables exist in the project referenced by `VITE_SUPABASE_URL`.
2. Confirm Row Level Security and policies allow the access pattern your app uses. This app currently writes and reads using `owner_key` from the client, so restrictive policies can block inserts/selects in production.
3. If receipt images or future uploads are stored in Supabase Storage, create the bucket and policies before enabling that flow. This repo currently sends receipt images to the backend for Gemini scanning and does not upload them to Supabase Storage.

## Backend deployment notes

- Deploy the `backend` folder as a separate Node/Express service.
- The frontend expects `/chat`, `/scan-receipt`, `/personalization-rewards`, `/insights`, and `/healthz` to be available on the backend base URL.
