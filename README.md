This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## SEO configuration

Set the public production URL in the deployment environment:

```env
NEXT_PUBLIC_SITE_URL=https://www.example.com
```

Vercel deployments use `VERCEL_PROJECT_PRODUCTION_URL` as a fallback when
`NEXT_PUBLIC_SITE_URL` is not set. Local development uses
`http://localhost:3000`.

## Getting Started

Configure Supabase Auth by adding the project URL and publishable key to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

Enable the Email provider in the Supabase project's Authentication settings to allow password sign-in and password recovery. Add your site's `/auth/callback` and `/auth/desktop-callback` URLs to the Supabase project's Authentication redirect URL allow list. Include any PKCE flow-id query parameter in the allowed pattern; configure the same paths for localhost when developing.

In a browser, the forgot-password page requests a recovery link with `redirectTo` set to the current site's `/auth/callback` URL. The callback forwards the recovery code to `/reset-password`, where the browser client exchanges it and verifies the recovery session. Browser PKCE recovery links must be opened in the same browser and device that requested the reset. The desktop app uses a separate callback as described below.

The toolkit is available at `/toolkit` to signed-in active employees. Administrators can manage employees and resident records; staff can view resident records. Access to data is enforced by the toolkit's Supabase row-level security policies and `manage-employees` Edge Function, which must already be deployed to the shared Supabase project. Verify those policies and active employee accounts before enabling production access.

On the MAR Scheduled tab, select a resident, month, and year, then use **Print MAR** to download a PDF for printing. It includes all of that resident's scheduled medications for the selected month, even when the medication search is active. The PDF is generated on the device and contains sensitive health information. Scheduled MAR entries are stored in that browser's local storage and are not shared across devices; the primary doctor field is not saved.

The toolkit's existing employee migration backfilled Auth users as active employees. Review the live employee list and permissions, especially if the shared project also contains non-staff accounts. This migration does not apply or deploy database changes.

Employees must request their own password-reset links from `/forgot-password`, using the browser or desktop app in which they will complete the reset. The create-account page remains blocked in production.

Employee invitations depend on the existing `manage-employees` Edge Function and Supabase invitation-email configuration. Verify the invitation and first-password setup flow before relying on it; it has not been configured or tested by this migration.

## Desktop app

The Electron Forge app uses Vite and TypeScript for its main and preload processes. It loads the hosted Next.js website and requires an internet connection; it does not bundle the website or run a Vite renderer. The app opens the login page without the website navigation bar. Start the website separately, then run `yarn desktop:dev` to open `http://localhost:3000/login`. To use another development origin, set `ELECTRON_DEV_URL` before starting Electron. Only HTTPS origins and local HTTP origins are accepted.

Desktop navigation is limited to toolkit and authentication pages. Website links outside those pages are blocked; email and telephone links can still open in their associated apps. Browser access to the website is unchanged.

The desktop window stays fixed to the viewport; longer forms, lists, and other content scroll within their panels.

To package the app on Windows, set the deployed HTTPS origin and build:

```powershell
$env:ELECTRON_APP_URL = "https://www.example.com"
yarn desktop:dist
```

The origin is embedded in the packaged app. `yarn desktop:package` creates an unpacked app, while `yarn desktop:dist` creates a Windows Squirrel installer, macOS DMG, or Linux ZIP in `out`. Build on each target platform; distribution may require platform-specific code signing and notarization. Electron Forge's Vite plugin is experimental.

For desktop password recovery, request the link in the app and open the email on the same device. The browser asks to open the installed app, which completes the PKCE exchange in its own session. The installed Windows app registers the `longcreekhaven:` protocol on startup. To test that handoff with an unpackaged Windows app, set `ELECTRON_REGISTER_PROTOCOL=1` before running `yarn desktop:dev`; this changes the current user's protocol association. On macOS and Linux, use a packaged app installed with its protocol association. Run `yarn test:desktop` for the callback and URL validation tests.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
