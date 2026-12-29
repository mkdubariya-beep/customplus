<!--
PURPOSE: Explain Docker and host development setup, the public theme, and the member and staff workflows.
INPUTS/OUTPUTS: A fresh checkout runs through Docker or a host Next.js server with PostgreSQL.
DEPENDS ON: Compose, Prisma, Better Auth, SMTP and the TypeScript permission map.
USED BY: Developers and agents working on customplus.
NOTES: Commands that write host files use the caller's UID. This README documents the strict JSON files.
-->
# customplus

A firm finder, editorial blog, personal account and staff workspace in one Next.js App Router app.

## Start in Docker

Run these commands from the project directory. Only Docker with Compose is required.

```sh
docker run --rm --user "$(id -u):$(id -g)" -v "$PWD:/app" -w /app node:24-bookworm-slim node scripts/init-env.mjs
docker compose up -d --build --wait
```

Open [the firm finder](http://localhost:3100) or [create an account](http://localhost:3100/signup). The initialization command creates a private `.env` and is safe to repeat. With Node installed locally, `node scripts/init-env.mjs` does the same thing.

The homepage, firm profiles, comparisons, and offers share the dated catalog at `src/app/(public)/prop-firms/programs.ts`. Photos, logos, and their attribution records live under `public/`. The standalone image copies these assets alongside the compiled application and fonts.

## Blog and preview guides

The Editorial tab in `/admin` creates drafts and publishes them at `/blog/[slug]`. Published articles appear at `/blog`. Existing posts get a stable slug through the content migration.

To add the bundled guides to a disposable review database, run the seed from the separate preview checkout with its own Compose project and environment file.

```sh
docker compose -p customplus-hub-preview --env-file .env run --rm --no-deps -e CUSTOMPLUS_PREVIEW_SEED=1 migrate node scripts/seed-preview.mjs
```

Re-running the operation preserves any existing article with the same slug.

Compose starts PostgreSQL 18.7 on a private network, applies the checked-in Prisma migration, and starts the standalone Next.js server on loopback. The database uses the named volume `customplus_data`. Set `APP_PORT` in `.env` to choose a different local port. Compose derives the auth origin from it. Set `BETTER_AUTH_URL` to the browser-visible origin if you configure a different hostname.

## Verify an email address

Register with a name, email and password. Open the message in the [local Mailpit inbox](http://localhost:8026) and follow the verification link. The link is valid for one hour and signs the verified user in. The [verification page](http://localhost:3100/verify-email) can send a fresh link. Previously registered users with unverified addresses complete the same step. Their existing role and posts stay associated with their account.

The default Compose setup captures verification messages locally. `MAILPIT_PORT` changes the inbox port. To deliver to real addresses, set `SMTP_URL` and `MAIL_FROM` in the private `.env`. Use the SMTP settings and verified sender supplied by your provider, then run `docker compose up -d app`. For example, `smtps://USER:PASSWORD@smtp.example.com:465` uses implicit TLS. Percent-encode special characters in the username and password. Use your public HTTPS origin for `BETTER_AUTH_URL` when deploying. [Nodemailer SMTP configuration](https://nodemailer.com/smtp)

## Enable Google sign-in

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), configure the consent screen and create an OAuth client of type **Web application**. If the app is in testing mode, add the Google accounts you want to use as test users.
2. Register `http://localhost:3100/api/auth/callback/google` as an authorized redirect URI. For a different port or deployment, use that exact `BETTER_AUTH_URL` origin followed by `/api/auth/callback/google`.
3. In the private `.env`, set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Run `docker compose up -d app`. Both values are read by the server at runtime. **Continue with Google** appears on sign-in and registration once both are set.

A first-time Google user starts as `MEMBER`. Better Auth accepts Google's verification for Gmail and Google Workspace addresses. For other addresses, the app emails its own verification link to confirm current mailbox ownership. [Google's email ownership guidance](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token)

To add Google to an existing account, sign in with the existing method. Open **Settings** in **My account** and click **Connect Google**. Select the Google account with the same email. The connection status appears in the account overview and Settings, and both sign-in methods use the original user ID and role. [Better Auth Google provider](https://better-auth.com/docs/authentication/google)

## Manage the local stack

```sh
docker compose ps -a
docker compose logs app migrate
docker compose down
```

`docker compose down` stops the stack and preserves the database. Run `docker compose up -d --wait` to start it again.

## Account setup and authorization

1. Better Auth handles verified password and Google sign-in, provider links, session cookies and sign-out at `/api/auth/[...all]`. PostgreSQL stores both sign-in methods in the existing Account model.
2. A required `User.role` column holds exactly one stable role key. Both Better Auth and PostgreSQL default new accounts to `MEMBER`. Better Auth declares the role server-owned with `input: false`.
3. Verified accounts can open [My account](http://localhost:3100/account). Sign-in sends staff to [Admin](http://localhost:3100/admin) and other roles to My account. The admin routes and Server Actions admit only the `ADMIN`, `EDITOR` and `MANAGER` role keys.
4. Each protected request resolves the database session and user. `can(role, permission)` checks the TypeScript permission map using the role from the user record. React deduplicates user reads within a render, and session cookie caching is disabled.
5. Admin pages check permissions before reading data. Each Server Action checks the current role and its permission before writing. A role assignment takes effect on the next protected request, including a submission from an already-open tab.

| Starting role | Open own account | Enter admin | Save own drafts | Review and publish any draft | Manage roles and assignments |
| --- | --- | --- | --- | --- | --- |
| Member | Yes | | | | |
| Editor | Yes | Yes | Yes | | |
| Manager | Yes | Yes | Yes | Yes | |
| Administrator | Yes | Yes | Yes | Yes | Yes |

The firm finder at `/` and published articles at `/blog` are public. The admin overview shows totals and recent drafts for the signed-in role. Open **Editorial** to save and review drafts. An editor can edit their own pending drafts. A manager can publish the version they reviewed. If a draft changes during review, the manager must reload it before publishing.

### Make the first administrator

Verify your own account, open `/account`, and copy the **Account ID** under **Profile**. Replace `ACCOUNT_ID` below with that exact value. The operator command updates an existing account.

```sh
docker compose run --rm --no-deps migrate npm run admin -- ACCOUNT_ID
```

Open `/admin`. Use **People** to search accounts by name or email and assign one role per user. **Roles** creates catalog entries, displays their deployed permissions, edits display names, and deletes unused roles. `MEMBER` and `ADMIN` are reserved for registration and bootstrapping. The last administrator must appoint another before stepping down.

### Change a role's permissions

A role key is permanent. Custom role keys are assignable from the role catalog and use the personal account area. Admin entry is limited to the three staff keys listed above. Edit `grants` in `src/lib/permissions.ts` and rebuild the app to change what a staff role can do inside `/admin`. Permission checks use the key on the user record, so editing a role's display name preserves assignments and grants.

## Project skeleton

```text
src/
  app/
    (public)/
      page.tsx                    firm finder at /
      prop-firms/                 directory, catalog and firm profiles
      compare/  offers/           comparison and challenge offers
      blog/  about/               published articles and site information
    (auth)/                       shared layout for /login, /signup and /verify-email
      login/  signup/  verify-email/
    api/auth/[...all]/route.ts     Better Auth endpoint
    (members)/
      account/
        page.tsx                  verified account overview
        profile/                 personal profile
        saved-firms/             private firm list
        settings/                Google connection and password settings
    (backend)/
      admin/
        layout.tsx                 staff sidebar
        page.tsx                   admin overview
        editorial/                drafts and publication
        roles/                    role catalog and mutations
        users/                    account role assignments
  components/
    ui/core/                     reusable themed controls
    ui/layout/                   shared site frames and navigation
    auth-controls.tsx            Better Auth form controls
    action-form.tsx              shared Server Action form
  lib/
    auth.ts  db.ts                server auth and Prisma connection
    verification-mail.ts          SMTP delivery of verification links
    access.ts  permissions.ts     request guards and deployed grants
prisma/
  schema.prisma                   auth, roles, posts and saved firms
  migrations/                    schema history and starter role rows
public/                          theme assets and attributions
scripts/                         local secrets, operator promotion and preview guides
Dockerfile                       tools, development, build and runtime stages
compose.yaml  compose.dev.yaml    local stack and hot-reload override
```

## Development

### Run Next.js on the host

Use Node 24 and pnpm. When you use the optional Docker-backed development database below, put these settings in your private `.env.local`. Replace `dev-database-password` in both places with the same random hexadecimal value, and use a different random value of at least 32 characters for `BETTER_AUTH_SECRET`.

```dotenv
POSTGRES_PASSWORD=dev-database-password
DATABASE_URL=postgresql://customplus:dev-database-password@127.0.0.1:5433/customplus
BETTER_AUTH_SECRET=replace-with-a-separate-random-secret
BETTER_AUTH_URL=http://127.0.0.1:3000
SMTP_URL=smtp://127.0.0.1:1026
MAILPIT_PORT=8027
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

Start PostgreSQL and Mailpit in the separate development project, apply the migrations, and run Next.js.

```sh
docker compose -p customplus-host-dev --env-file .env.local -f compose.yaml -f compose.host.yaml up -d --wait db mailpit
docker compose -p customplus-host-dev --env-file .env.local -f compose.yaml -f compose.host.yaml run --rm --no-deps --build migrate
pnpm install
pnpm run dev
```

Open [the host development app](http://127.0.0.1:3000) and [its email inbox](http://127.0.0.1:8027). Use the same hostname as `BETTER_AUTH_URL` for sign-in. The development command generates Prisma Client before starting Next.js. After a schema change, restart it or run `pnpm run generate`.

### Run Next.js in Docker

Start the development image with a bind-mounted source directory for hot reload. This uses the same local database and port as the default configuration.

```sh
docker compose -f compose.yaml -f compose.dev.yaml up -d --build --wait
```

For a schema change, edit `prisma/schema.prisma`, then generate the migration against your development database with the first command below. Review the SQL and add its required header before running the second command, which applies the migration and rebuilds the generated client. Rebuild after dependency changes as well.

```sh
docker compose -f compose.yaml -f compose.dev.yaml run --rm --user "$(id -u):$(id -g)" migrate ./node_modules/.bin/prisma migrate dev --config prisma7.config.ts --create-only --name your_change
docker compose -f compose.yaml -f compose.dev.yaml up -d --build --wait
```

The checked-in npm lockfile supports reproducible Docker installs. The standalone runtime serves the release build.

## Documentation used

- Next.js 16.4.6 App Router serves both interfaces. Each mutation has a server-side authorization check. [Next.js authentication guide](https://nextjs.org/docs/app/guides/authentication)
- Better Auth 1.7.28 uses its standard Next.js handler and database-backed sessions. [Next.js integration](https://better-auth.com/docs/integrations/next) and [session management](https://better-auth.com/docs/concepts/session-management)
- Email ownership, token expiry and verified sessions follow Better Auth's verification flow. [Email verification](https://better-auth.com/docs/concepts/email)
- Prisma 7.10.1 uses the PostgreSQL driver adapter. Better Auth's Prisma adapter currently supports the Prisma 7 client API. [Better Auth Prisma adapter](https://better-auth.com/docs/adapters/prisma) and [Prisma 7 PostgreSQL quickstart](https://www.prisma.io/docs/v7/prisma-orm/quickstart/postgresql)

## JSON file headers

| File | PURPOSE | INPUTS/OUTPUTS | DEPENDS ON | USED BY | NOTES |
| --- | --- | --- | --- | --- | --- |
| `package.json` | Define app dependencies and development, build and database commands. | Package versions and scripts → installation and runtime commands. | Node 24, a package manager, and Prisma CLI. | Docker builds and local developers. | The dev command generates Prisma Client before starting Next.js. |
| `package-lock.json` | Reproduce the dependency graph. | Manifest and npm registry metadata → resolved versions and integrity hashes. | package.json and npm. | npm ci in Docker. | Regenerate with npm when dependencies change. |
| `tsconfig.json` | Configure Next.js type checking. | App source and generated types → compiler diagnostics. | Next.js, TypeScript and Prisma generation. | next build and editors. | The @/ alias resolves to src/. |
