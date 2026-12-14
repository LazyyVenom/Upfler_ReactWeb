# Contributing to Upfler Website

Thanks for helping out. This repo is the web app. For how it fits with the API and the mobile apps, and where to open issues, see the [project index](https://github.com/LazyyVenom/Upfler).

## Set up

Follow the [local setup in the README](README.md#local-setup): run the backend, `npm ci`, copy `.env.example` to `.env`, set `VITE_API_BASE_URL`, then `npm run dev`.

## Branches

- Branch off `master` and keep one change per branch.
- Use a short prefix that says what the branch is: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/`, for example `feat/habit-reminders` or `fix/focus-fullscreen-polish`.

## Commits

- Short, plain, imperative subject lines, for example `Add habit reminders` or `Fix focus timer pause state`.
- Keep each commit focused. Don't mix formatting-only changes with behavior changes.
- Never commit `.env` files, keys or tokens.

## Directory structure and imports

```text
src/
  app/          app shell, router, providers
  core/         API client, auth interceptors, shared core utilities
  features/     feature domains (habits, tasks, gamification, pets, social, ...)
  layout/       layout wrappers (DashboardLayout, ProfileLayout, MarketingLayout)
  pages/        route entry points
  shared/       reusable UI primitives, shared stores, theme tokens
  index.css     Tailwind v4 @theme and CSS custom property definitions
```

- Import through the `@/` alias, which maps to `src/`.
- Keep feature logic inside `features/<feature-name>/`.
- Common UI elements belong in `shared/components/` (`Button`, `Modal`, `Input`, `Badge`, `Tabs`, `Dropdown`, ...). Treat it like an internal component library: generic, reusable components with clean props. Don't create one-off copies of these inside `features/`.

## Design rules

Upfler's look is minimal, flat and quiet. Pull requests that change the UI should follow these rules.

- **Use the design tokens, never raw Tailwind colors.** Use the semantic `ui-*` classes (`bg-ui-surface`, `text-ui-text-muted`, `border-ui-border`, ...) so themes and accent colors keep working.
- **No gradients.** No `bg-gradient-*`, no linear or radial CSS gradients, no gradient text. Backgrounds and fills stay solid.
- **No loud colors.** No neon or highly saturated colors. Keep colors restrained and muted.
- **No emojis.** Not in the UI, labels, copy or code. Use icons from `react-icons` or SVGs.
- **Keep it minimal.** Show only what is needed. No redundant information, obvious status labels, explanatory placeholder text, motivational paragraphs or footnotes. Let structure and state do the talking.
- **Consistent states.** Status indicators reflect the real state. Completed or resolved items never show warning, overdue or alert styling.
- **Uniform list layouts.** List items keep a consistent single-row height, with the checkbox, title and actions aligned on the same baseline. Don't stack metadata into uneven multi-line rows.
- **Subtle, persistent actions.** Don't hide action buttons behind hover if that leaves wide empty gaps. Keep them visible in a muted tone.
- **Neutral icons over colored badges** for secondary metadata.
- **No outer focus rings.** Don't put focus highlights or borders on the card that wraps an input. Style only the input itself.
- **Tactile feel.** Buttons and cards use `active:scale-[0.98]`, rounded corners (`rounded-xl`, `rounded-2xl`) and smooth transitions.

### Color tokens

| Category | Classes | Use |
|---|---|---|
| Backgrounds | `bg-ui-base`, `bg-ui-surface`, `bg-ui-surface-raised`, `bg-ui-surface-overlay`, `bg-ui-surface-inset` | app background, cards, panels, popovers |
| Interactive | `bg-ui-hover`, `bg-ui-active`, `bg-ui-bold` | hover and active states, strong calls to action |
| Text | `text-ui-text`, `text-ui-text-secondary`, `text-ui-text-muted`, `text-ui-text-faded`, `text-ui-text-inverse` | main, secondary, muted, placeholder |
| Borders | `border-ui-border`, `border-ui-border-subtle`, `border-ui-border-bold` | card borders, dividers, focus outlines |
| Accent | `bg-ui-accent`, `text-ui-accent`, `text-ui-accent-contrast`, `hover:bg-ui-accent-hover`, `bg-ui-accent-muted` | the accent color the user picks |
| Feedback | `ui-success`, `ui-warning`, `ui-danger`, `ui-info` | alerts, status, validation |

### Dark mode and accents

- Dark mode uses the `.dark` class on `<html>`, managed by `useThemeStore`.
- Accent colors come from `useAccentStore` and `shared/theme/accents.ts`, and are applied at runtime through CSS variables (`--ui-accent`, `--ui-accent-contrast`).
- Scrollbars are hidden app-wide in `index.css`.

## Code style

- TypeScript is strict. Use `import type { ... }` for type-only imports (`verbatimModuleSyntax` is on).
- Use atomic zustand selectors so components only re-render when they need to:

  ```tsx
  const user = useUserDataStore((s) => s.user);
  ```

  rather than `const { user } = useUserDataStore();`.
- Handle loading, empty and error states in feature views.
- Prefer clear names over comments. Don't leave commented-out code.
- Add or update tests (`*.test.ts` or `*.test.tsx` next to the code) for behavior changes.

## Before you open a pull request

Run the tests and lint, and make sure they all pass:

```sh
npm test
npm run lint
npm run typecheck
npm run build
```

## Pull requests

- Open the PR against `master`.
- Give it a short title and a description of what changed and why. Link the issue if there is one.
- For UI changes, add before and after screenshots, in light and dark mode if the change affects both.
- Keep PRs small. Large changes are easier to review when split up.

## Reporting bugs and security issues

- Bugs and feature ideas: open an issue in this repo, or in the [index repo](https://github.com/LazyyVenom/Upfler/issues) if you're not sure which repo it belongs to.
- Security issues: don't open an issue. Follow [SECURITY.md](SECURITY.md).

By contributing, you agree that your contributions are licensed under the [AGPL-3.0](LICENSE).
