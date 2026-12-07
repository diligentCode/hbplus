1. Setup instructions

Open the complete Expo project folder containing package.json and run npm install. Create a root .env file with EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY from your Supabase project. Use the publishable key only. For a new database, run the project's database.sql; an already configured database does not need resetting. Enable email/password login, keep email confirmation on, set the server password minimum to eight characters or more, and configure SMTP for real confirmation emails. Allow http://localhost:8081/auth-callback, hbplus://auth-callback, and your deployed site's /auth-callback in Supabase. Set Site URL to the web address you are using. For Google login, enable the provider in Supabase and put Supabase's /auth/v1/callback URL in the Google OAuth client's authorized redirects. Keep the Google client secret in Supabase. Create the first admin through Auth and have the project owner promote its profile role in SQL Editor; no admin password is hardcoded. Run npx expo start --clear --port 8081 and press w for web. Native Google login needs an installed development or standalone build.

2. Authentication flow

Registration sends the details to Supabase Auth. A database trigger creates the matching profile with the user role. Email/password users confirm their email before logging in. Google login returns through Supabase and exchanges a callback code for a session using PKCE. AuthContext loads and shares the session and profile; AuthGate sends the account to its user or admin dashboard. Database rules enforce access independently of the screen. The admin is read-only, members can delete only their own account, and logout ends the current session.

3. How domain restriction works

The forms check for @hbplus.fit addresses. The database also normalizes and checks the Auth email when an account is created or its email changes, so bypassing the form does not bypass that rule. Google uses the email from the selected Google identity. Email confirmation proves mailbox access separately. The trigger is not a check on every login and does not automatically block older outside-domain accounts.
