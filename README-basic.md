# HB+ — Simple replacements for Chapters 5 and 6

Use these complete files with the ORIGINAL project you uploaded: routes in app/, with context/, lib/ and services/ at the project root. Your package.json, installed dependencies, images and screen designs stay in place.

## Scope

- Email/password registration, login and logout.
- Google login, which was part of Chapter 6.
- Saved sessions and user/admin routing.
- Profiles and the three service records in Supabase PostgreSQL.
- Users read their own profile and the services; admins read profiles and services.
- A normal user can delete only their own account, after confirmation.
- Admin add/edit/delete buttons display your exact requested message and perform no database changes.

The implementation uses ordinary useState, useEffect and try/catch. There is no password recovery flow, new animation system, default-admin setup script or new folder architecture in this set of changes.

## Apply in this order

Each named file is complete. Replace its entire contents. Preserve the filename extension shown; do not leave a second index.js/index.jsx or register.js/register.jsx for the same route.

| Step | File | Action |
| --- | --- | --- |
| 1 | database.sql | Run the whole file in Supabase SQL Editor. |
| 2 | lib/supabase.js | Replace: creates the Supabase client. |
| 2 | services/authService.js | Replace: registration/login/logout/Google/profile operations. |
| 2 | services/userService.js | Replace the empty file: reads users/services and calls self-deletion. |
| 2 | context/AuthContext.js | Replace: current account state and one reusable route guard. |
| 3 | app/_layout.js | Replace: wraps the router in AuthProvider. |
| 3 | app/index.js | Replace: your login UI connected to real authentication. |
| 3 | app/register.js | Replace: your registration UI with a name field and real signup. |
| 3 | app/auth-callback.js | Replace the empty file: finishes Google/email confirmation links. |
| 3 | app/user.jsx | Replace: real profile/services, logout, own-account deletion. |
| 3 | app/admin.js | Replace: real read-only data and placeholder alerts for mutations. |
| 3 | app.json | Replace: existing scheme plus corrected image references and web output. |

Remove the empty app/db-test.js, app/forgot-password.js and app/reset-password.js from the active route folder. No replacement is needed for those empty routes.

Your existing .env remains local. The included .env.example is just a template:

    EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_PUBLIC_KEY

Use a publishable key in the app. No service-role/secret key is needed by this implementation.

## Step 1 — Understand the database

Run database.sql in your project's SQL Editor. It targets the profiles schema from our lessons and creates the services table if it does not exist. It deliberately replaces the earlier policies on profiles and services. If you added unrelated custom policies or a different services schema, review that difference first.

### The two tables

- **profiles:** one row per Auth account; stores the name, email, role and avatar.
- **services:** the original three service cards, now read from the database.

Supabase Auth stores and checks passwords. The profiles table does not store passwords.

### The three small database functions

| Function | Purpose |
| --- | --- |
| handle_new_user | Creates the profile with role user; synchronizes email changes. |
| is_admin | Checks the caller's stored role so the read policy can allow admin reads. |
| delete_own_account | Deletes the authenticated caller's account, never an ID chosen by the app. |

The profiles foreign key uses ON DELETE CASCADE. When the Auth account is deleted, its profile is deleted too. Shared service rows remain.

Direct inserts, updates and deletes on the application tables are denied to clients, including admins. Account creation goes through Supabase Auth and its trigger. Account deletion goes through the narrowly scoped database function.

The delete function has no parameters. The database obtains identity with auth.uid(). Passing someone else's ID from a modified frontend cannot select another deletion target.

The existing @hbplus.fit form rule is preserved. The Auth trigger also rejects new/changed email addresses outside that domain. Existing accounts are preserved by the migration; it does not disable older external-domain accounts. Keep email confirmation enabled to verify mailbox ownership.

## Step 2 — Understand the authentication files

1. lib/supabase.js connects to your project using the two public environment values.
2. authService.js contains straightforward Supabase calls. Each function throws an error or returns its result.
3. AuthContext.js listens for sign-in/sign-out, loads the person's profile, and shares it with the screens.
4. AuthGate, in that same context file, displays loading/errors or the appropriate screen.
5. userService.js contains only three operations: getUsers, getServices and deleteOwnAccount.

For example: Login button → loginUser(email, password) → Supabase verifies password → AuthContext receives the session → it loads the profile → AuthGate chooses /user or /admin.

The small callback promise in authService.js solves one mobile issue: the browser result and callback screen can receive the same one-use code. They share one exchange instead of submitting the code twice.

The active flag in data-fetching effects prevents a late response from updating a screen after it unmounts or belongs to a different account.

## Step 3 — Connect and test the screens

Copy the whole screen files in the table above. Their length mainly comes from your existing UI and StyleSheet objects, which are included in full so no code merging is needed.

Start Expo from your original project root:

    npx expo start --clear --port 8081

Press w to open the web app. Your uploaded package.json already contains all dependencies used by this version; no dependency upgrades are required for these changes.

### Supabase settings

In Authentication → URL Configuration, set the local Site URL to:

    http://localhost:8081

Add these allowed redirects:

    http://localhost:8081/auth-callback
    hbplus://auth-callback

Add your own HTTPS website's /auth-callback URL when you deploy it. Keep email confirmation enabled and set the password minimum to at least eight characters, matching the signup form.

For Google login, enable the Google provider in Supabase. Configure the Google Web OAuth client with the redirect URI Supabase shows, normally:

    https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback

Google redirects to Supabase; Supabase then redirects to your app. Keep the Google client secret in Supabase.

Open confirmation links in the same browser profile or installed app where signup started. PKCE needs the verifier stored there. Test Google on web first. Native Google login needs an installed app/development build that owns the hbplus scheme; Expo Go is not this native callback target.

### Make your account an admin for testing

Create and confirm your own account first. Then run this owner setup query in SQL Editor, using its email:

    UPDATE public.profiles
    SET role = 'admin'
    WHERE email = 'your-account@hbplus.fit';

Sign out and sign in again so the app reads the new role. The app's administrator dashboard itself cannot run this operation.

### Admin placeholder buttons

Every existing user-delete and service-add/edit/delete button displays exactly:

> These features became too complex to implement in this short so i Fing skipped them , u have problem? Implement urself!!!

The controls call a local alert function. They do not call a database mutation.

### Own-account deletion

In the user dashboard, open the profile menu and choose Delete my account. Confirm the inline question. The app calls the self-delete function, then signs out. If deletion succeeds but sign-out fails, it reports that accurately and offers Retry sign out.

Test deletion with a disposable user account you intentionally created for that test. Administrators cannot delete accounts through this app, including their own admin account.

## Check these outcomes

1. Signup creates an Auth account and one user-role profile.
2. Email confirmation/login opens the user dashboard.
3. The services display the three database records.
4. Refreshing the browser restores the session.
5. A normal user opening /admin is redirected to /user.
6. An admin can read real users/services; mutation buttons show only the requested alert.
7. A normal user can delete their own test account; its Auth row/profile disappear, other accounts remain, and its credentials no longer sign in.
8. Google login works once the provider is configured.

## Validation performed

Passed: Expo lint; TypeScript checkJs of the application code; web, Android and iOS JavaScript/asset exports; isolated PostgreSQL access-rule tests on fresh and existing chapter schemas; mocked session/callback/account-deletion-call tests.

The database tests checked normal-user and admin reads, denied writes for both roles, metadata role-escalation attempts, anonymous access, self-deletion scope, rejected admin deletion, reruns, and denied data reads after an account has been deleted even when old JWT claims still exist.

No live Supabase changes, real account deletions, browser interaction tests or native device tests were performed. Exporting Android/iOS bundles does not replace device testing. The verification tools/configuration were kept outside this replacement set.

Supabase notes that an issued JWT can remain valid until expiry after deletion. These tables require a surviving profile, so the old identity loses access to them. If you later add Supabase Storage uploads, deleting owned Storage objects may be needed before deleting an Auth account; that is outside the current two-table app.

## References

- Supabase database functions: https://supabase.com/docs/guides/database/functions
- Supabase user profiles and deletion: https://supabase.com/docs/guides/auth/managing-user-data
- Supabase row-level security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase PKCE: https://supabase.com/docs/guides/auth/sessions/pkce-flow
- Expo SDK 58 WebBrowser: https://docs.expo.dev/versions/v58.0.0/sdk/webbrowser/
