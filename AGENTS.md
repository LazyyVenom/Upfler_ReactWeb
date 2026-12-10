# AGENTS.md — Upfler Frontend (`Website/`)

Guidelines and conventions for AI agents working in this repository.

---

## 1. Stack & Tooling

- **Core:** React 19, TypeScript 5.9, Vite 7
- **Styling:** Tailwind CSS v4, custom `--ui-*` design tokens
- **State:** Zustand 5 (client & UI state)
- **Routing:** React Router v7
- **Motion & Icons:** Motion (`motion/react`), `react-icons`
- **Networking:** fetch-based API client with JWT refresh (`@/core/api/client`)
- **Validation:** Valibot

### Essential Commands

```bash
npm run dev        # Start Vite dev server
npm run build      # Typecheck & build for production
npm run typecheck  # Run tsc -b
npm run lint       # Run ESLint
```

---

## 2. Directory Structure & Imports

Use the path alias `@/` mapped to `src/`:

```text
src/
├── app/          # App shell, Router, Providers
├── core/         # API client, auth interceptors, shared core utilities
├── features/     # Feature domains (habits, tasks, gamification, pets, social...)
├── layout/       # Layout wrappers (DashboardLayout, ProfileLayout, MarketingLayout)
├── pages/        # Route page entry points
├── shared/       # Reusable UI primitives, shared stores, theme tokens
└── index.css     # Tailwind v4 @theme & CSS custom property definitions
```

- Keep feature logic self-contained inside `features/<feature-name>/`.
- Common UI elements belong in `shared/components/` (e.g. `Button`, `Modal`, `Input`, `Badge`, `Tabs`).

---

## 3. Theme & Styling Rules (Strict)

Upfler uses a strict semantic design token system mapped via Tailwind v4 `@theme`. The overarching aesthetic is **minimal, flat, and noise-free**.

> [!IMPORTANT]
> - **Never use raw Tailwind colors:** Always use semantic `--color-ui-*` tokens (e.g. `bg-ui-surface`, `text-ui-text-muted`, `border-ui-border`) so themes and accents work seamlessly.
> - **No Gradients Anywhere:** Never use gradients (no `bg-gradient-*`, linear/radial CSS gradients, or gradient text). Backgrounds and fills must remain clean and solid.
> - **No Vibrant / Flashy Colors:** Never use neon, loud, or highly saturated colors. Keep all colors restrained, subdued, and muted.
> - **No Emojis Anywhere:** Never use emojis in UI, text, labels, or code (no 🚀, 🔥, ✨, etc.). Always use crisp vector icons from `react-icons` or SVGs.
> - **Minimal & Essential (No Clutter):** Never display extra or redundant information. Maintain a simple, clean, and minimal layout focused purely on what is strictly necessary.
> - **Zero Redundant Copy:** Never add obvious status labels, explanatory placeholder text, motivational paragraphs, or footnote descriptions. The UI must communicate through structure and state alone.
> - **Logically Consistent States:** Status indicators must reflect active state. Completed or resolved items must never show warning, overdue, or alert styling.
> - **Uniform List Layouts:** List items must maintain consistent, single-row heights with strictly aligned checkbox, title, and action baselines. Avoid stacking metadata into uneven multi-line heights.
> - **Persistent Subtle Actions:** Avoid hiding action buttons completely behind hover if it leaves wide empty gaps. Keep persistent actions subtly visible in a muted tone.
> - **Neutral Icons Over Colored Badges:** Prefer simple, neutral vector icons for secondary metadata over colorful badge pills with text labels.
> - **No Outer Focus Rings:** Never apply focus highlights or borders to outer card containers wrapping an input. Keep outer containers static and style only the active input.

### Semantic Color Tokens

| Token Category | Tailwind Classes | Purpose |
|---|---|---|
| **Backgrounds** | `bg-ui-base`, `bg-ui-surface`, `bg-ui-surface-raised`, `bg-ui-surface-overlay`, `bg-ui-surface-inset` | App background, cards, panels, popovers |
| **Interactive** | `bg-ui-hover`, `bg-ui-active`, `bg-ui-bold` | Hover/active states, strong CTAs |
| **Text** | `text-ui-text`, `text-ui-text-secondary`, `text-ui-text-muted`, `text-ui-text-faded`, `text-ui-text-inverse` | Hierarchy: main -> secondary -> muted -> placeholder |
| **Borders** | `border-ui-border`, `border-ui-border-subtle`, `border-ui-border-bold` | Card borders, dividers, focus outlines |
| **User Accent** | `bg-ui-accent`, `text-ui-accent`, `text-ui-accent-contrast`, `hover:bg-ui-accent-hover`, `bg-ui-accent-muted` | Dynamic user-chosen theme accent |
| **Feedback** | `ui-success`, `ui-warning`, `ui-danger`, `ui-info` | Alerts, status badges, validation |

### Dark Mode & Accents

- **Theme Mode:** Handled via `.dark` class on `<html>` and managed via `useThemeStore`.
- **Dynamic Accents:** Controlled by `useAccentStore` / `shared/theme/accents.ts` (Indigo, Violet, Cyan, Emerald, Amber, Rose, etc.). Set on CSS variables at runtime (`--ui-accent`, `--ui-accent-contrast`).
- **Scrollbars:** Hidden application-wide by default in `index.css`.
- **Micro-interactions:** Buttons and cards should feel tactile (`active:scale-[0.98]`, rounded corners `rounded-xl` / `rounded-2xl`, smooth transitions).

---

## 4. Code & Architecture Best Practices

1. **Library-Grade Reusability:** Treat `@/shared/components/` like an internal component library. UI primitives (`Button`, `Modal`, `Input`, `Badge`, `Tabs`, `Dropdown`) must be modular, highly generic, and reusable with clean prop contracts. Never duplicate ad-hoc primitives inside `features/`.
2. **Zustand Selectors:** Always use atomic selectors to avoid unnecessary re-renders:
   ```tsx
   // Correct
   const user = useUserDataStore((s) => s.user);
   // Avoid
   const { user } = useUserDataStore();
   ```
3. **Type Safety:** Enable strict type checking. Use `import type { ... }` for type-only imports (`verbatimModuleSyntax` is enabled).
4. **Resilience:** Handle loading, empty, and error states gracefully in feature views.

