# UpFler Website

> **This repo has moved.** UpFler now lives in one repo: [LazyyVenom/Upfler](https://github.com/LazyyVenom/Upfler), in the [`website`](https://github.com/LazyyVenom/Upfler/tree/main/website) folder. Please open issues and pull requests there.

The web app for [UpFler](https://upfler.com), a social habit tracker. It includes the public landing and blog pages, public profiles and posts, and the signed-in app: habits, tasks, the focus timer, learnings, the social feed, pets and progress analytics.

For the big picture (what UpFler is, how the repos fit together, and a quickstart for the whole stack) see the project index: [LazyyVenom/Upfler](https://github.com/LazyyVenom/Upfler).

## Tech stack

- React 19 and TypeScript 5.9
- Vite 7, with small local plugins for SEO prerendering, the service worker, icon splitting and route preloading
- Tailwind CSS v4 with semantic `--ui-*` design tokens
- zustand for client state
- React Router v7
- Motion and react-icons
- Valibot for validation
- Recharts for charts
- posthog-js for product analytics (optional)
- Vitest with happy-dom for tests, ESLint with typescript-eslint for lint

## Prerequisites

- Node.js 20.19+ or 22.12+ (required by Vite 7) and npm
- A running UpFler API. Run the [backend](https://github.com/LazyyVenom/Upfler_Backend) locally, see its README.

## Local setup

1. Clone the repo and install dependencies:

   ```sh
   git clone https://github.com/LazyyVenom/Upfler_ReactWeb.git
   cd Upfler_ReactWeb
   npm ci
   ```

2. Create your env file:

   ```sh
   cp .env.example .env
   ```

   | Variable | Required | What it does |
   |---|---|---|
   | `VITE_API_BASE_URL` | yes | Base URL of the API. Use `http://127.0.0.1:8000` for a local backend. The app refuses to start without it. |
   | `VITE_POSTHOG_KEY` | no | PostHog project key. Set it to an empty value (`VITE_POSTHOG_KEY=`) to turn analytics off during local work. |
   | `VITE_POSTHOG_HOST` | no | PostHog host. Defaults to `https://us.i.posthog.com`. |
   | `VITE_APP_ENV` | no | Environment tag sent with analytics: `production`, `test` or `development`. When unset, builds served from `upfler.com` report `production` and everything else, including localhost, reports `development`. Test site builds set `VITE_APP_ENV=test`. |
   | `VITE_AUTH_REDIRECT_BASE_URL` | no | Base URL used for the Google sign-in redirect. Defaults to `VITE_API_BASE_URL`. |
   | `VITE_SW_KILL` | no | Set to `1` to turn off the service worker and the local data cache. |

3. Start the dev server:

   ```sh
   npm run dev
   ```

   Open `http://localhost:5173`. The backend's default `CORS_ORIGINS` already allows this origin.

Public pages (landing, blog, public profiles and posts) work against a local API without any extra setup. The website signs in with Google only, so to use the signed-in app locally the backend needs your own Google OAuth client:

- Create an OAuth client of type "Web application" in the Google Cloud console and add `http://localhost:8000/auth/google/callback` as an authorized redirect URI.
- In the backend's `.env`, set `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_REDIRECT_URL=http://localhost:8000/auth/google/callback`, `WEB_GOOGLE_REDIRECT=http://localhost:5173/google-callback` and `DEBUG=true`, then restart the API.

If you only need seeded data to look at, the mobile app also supports password sign-in with the backend's demo user.

## Build

```sh
npm run build     # type check and production build into dist/
npm run preview   # serve the production build locally
```

## Tests and lint

```sh
npm test            # Vitest, runs src/**/*.test.{ts,tsx}
npm run lint        # ESLint
npm run typecheck   # tsc -b
```

## Project structure

```text
src/
  app/          app shell, router, providers and boot preloading
  core/         API client with token refresh, cache, config, route guards, session, service worker registration
  features/     feature domains: habits, tasks, timer, learnings, social, pets, gamification, goals, profile, ...
  layout/       layout wrappers (DashboardLayout, ProfileLayout, MarketingLayout, PublicPageLayout)
  pages/        route entry points
  shared/       reusable UI components, hooks, stores, theme tokens, types and utils
  sw/           service worker source
  lib/          analytics
  index.css     Tailwind v4 @theme and CSS custom properties
seo/            SEO content and build-time prerendering
plugins/        local Vite plugins
public/         static assets, manifest, robots.txt, sitemap.xml
```

Imports use the `@/` alias for `src/`, for example `import { Button } from "@/shared/components"`.

## Contributing and security

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. It also covers the design rules for the UI.
- Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md). Please don't open public issues for them.

## License

UpFler Website is licensed under the [GNU Affero General Public License v3.0](LICENSE) (`AGPL-3.0-only`).
