# GitHub Explorer — 3-Day React Walkthrough

A learning project covering the React skills you'll realistically use in an internship. Each section names the pieces, explains **why** they were chosen, and notes **where else you'll see the same pattern** so you can recognize it in production codebases.

---

## How to use this doc

For each piece, three things:
- **Why it's here** — what problem it solves *in this project*
- **Why it was picked over alternatives** — so you understand the tradeoff
- **Watch for it in** — other places this pattern shows up, so the lesson generalizes

Open Claude Code with `/output-style learning` to make it tutor you instead of just writing code.

---

# Day 1 — Foundation and the Search Flow

## What you're building

A page where you type a GitHub username, see a debounced list of matching users, and click into a detail page. By end of day, the skeleton of the app exists and one feature works end-to-end.

## Setup

```bash
npm create vite@latest github-explorer -- --template react-ts
cd github-explorer
npm install
npm install react-router-dom @tanstack/react-query axios
npm install -D tailwindcss @tailwindcss/vite
```

## The pieces in play

### Vite
- **Why it's here**: build tool and dev server. Hot module reload, instant startup.
- **Why over alternatives**: Create React App is deprecated. Next.js is overkill for a client-only SPA. Vite is the default for new React projects in 2026.
- **Watch for it in**: nearly every new React/Vue/Svelte project. If you join a codebase that uses CRA, that's a sign of an older codebase that hasn't migrated.

### TypeScript
- **Why it's here**: catch bugs at compile time, get autocomplete on the GitHub API responses.
- **Why over alternatives**: plain JS in 2026 is rare in production. Your internship codebase will almost certainly be TS.
- **Watch for it in**: any production React codebase. The patterns to learn deeply: typing props, `useState<Type>()`, event handler types (`React.ChangeEvent<HTMLInputElement>`), and typing your API responses.

### Tailwind CSS
- **Why it's here**: utility classes, no naming overhead, fast iteration.
- **Why over alternatives**: CSS Modules are fine but slower to write. styled-components is legacy. shadcn/ui (which sits on Tailwind + Radix) is the modern stack.
- **Watch for it in**: most new React projects. If you see `className="flex items-center gap-2"` everywhere, that's Tailwind.

### React Router
- **Why it's here**: client-side routing — `/`, `/users/:username`, `/users/:username/repos/:repo`.
- **Why over alternatives**: de facto routing for non-Next React apps. If the project were Next.js you'd use file-based routing instead.
- **Watch for it in**: any React SPA. Mental model transfers to Next.js's app router and Remix.

### TanStack Query (formerly React Query)
- **Why it's here**: handles caching, loading states, error states, retries, and deduping for every API call.
- **Why over alternatives**: SWR is the closest competitor and similar in spirit. Manual `useState + useEffect + fetch` patterns are what TanStack Query was invented to replace — if you see a lot of that in a codebase, it's a refactor opportunity.
- **Watch for it in**: any modern React app that talks to an API. This is probably the single most important non-React library to learn.

### Axios
- **Why it's here**: HTTP client. Cleaner than `fetch` for JSON APIs, supports interceptors.
- **Why over alternatives**: native `fetch` works fine for simple cases. Pick the one your team uses; the API shape is similar.
- **Watch for it in**: most production codebases. Interceptors are where you'd inject auth headers globally.

### `useState`
- **Why it's here**: holding the search input value.
- **Watch for it in**: every interactive component ever. The first hook you internalize.

### Custom hook: `useDebounce`
- **Why it's here**: don't fire an API call on every keystroke. Wait until typing pauses for 300ms.
- **Why custom**: this exact pattern shows up in search bars, autosave, resize handlers, scroll handlers. Extracting it once saves you forever.
- **Watch for it in**: any search UI. The first custom hook most people write.

### Loading / Error / Empty states
- **Why it's here**: real apps don't show blank screens. A search has at least four UI states: idle, loading, results, no results.
- **Watch for it in**: every screen that fetches data. The "empty state" is the most forgotten — design for it explicitly.

## Build order

1. Scaffold Vite + TS, install dependencies, set up Tailwind per their docs.
2. Wire `BrowserRouter` in `main.tsx`, set up routes for `/` (search) and `/users/:username` (placeholder).
3. Wrap the app in `QueryClientProvider`.
4. Build a `SearchPage` component with a controlled input.
5. Write `useDebounce(value, 300)` as a custom hook in `src/hooks/`.
6. Write a `useUserSearch(query)` hook that calls `useQuery` against `https://api.github.com/search/users?q=...`. Type the response.
7. Render four states explicitly: empty input, loading skeleton, results grid, "no results" message.
8. Each result is a `<Link to={`/users/${user.login}`}>` — clicking takes you to the placeholder detail page.

**End of day check**: type a username, see results, click one, land on a (mostly empty) detail page. Commit.

---

# Day 2 — Detail Pages and Data Depth

## What you're building

The user detail page (profile + paginated repos) and the repo detail page (README, languages, commits, contributors, charts). This is where the project starts to feel real.

## The pieces in play

### Dynamic routes with `useParams`
- **Why it's here**: `/users/:username` reads the URL to know who to fetch.
- **Watch for it in**: every detail page in every CRUD app. `/posts/:id`, `/orders/:orderId`, `/dashboard/:tenantSlug`. Universal pattern.

### `useInfiniteQuery` (TanStack Query)
- **Why it's here**: a popular user might have 200 repos. GitHub paginates them 30 at a time. We want a "Load more" button.
- **Why over manual pagination**: TanStack Query handles page state, caching pages, knowing when to fetch the next one. Manual would mean tracking `currentPage`, concatenating results, deduplicating — error-prone.
- **Watch for it in**: feeds (Twitter, Instagram), search results, comment threads, message lists. The pattern is identical everywhere.

### Parallel queries
- **Why it's here**: the repo detail page needs README, language breakdown, last 30 commits, top contributors — four independent endpoints. Fire them in parallel instead of sequentially.
- **Why over chaining**: sequential fetches waste time. The user sees a fully loaded page in `max(t1, t2, t3, t4)` instead of `t1+t2+t3+t4`.
- **Watch for it in**: dashboards (revenue + users + signups + churn cards), profile pages, anything with cards from multiple sources. Use `useQueries` or just call multiple `useQuery` hooks side by side.

### `react-markdown`
- **Why it's here**: GitHub READMEs come back as markdown strings.
- **Why over rolling your own**: you don't want to hand-parse markdown. Ever.
- **Watch for it in**: any app that renders user-generated rich text — comments, docs, blog posts. Security note: this library escapes HTML by default, which is what you want.

### Recharts
- **Why it's here**: render a donut chart of languages and a bar chart of commit activity.
- **Why over alternatives**: declarative, React-native, easy to drop in. Chart.js works too but is imperative. D3 is for when Recharts can't do what you need.
- **Watch for it in**: dashboards, analytics screens, admin tools.

### `React.lazy` + `<Suspense>`
- **Why it's here**: the repo detail page pulls in Recharts (~100kb) and react-markdown (~50kb). No reason to ship that on the search page.
- **Why over importing eagerly**: smaller initial bundle, faster first paint. Important when the app has routes most users won't visit.
- **Watch for it in**: any large app with route-level code splitting. Admin panels, dashboards, settings pages. The pattern: `const RepoDetail = lazy(() => import('./pages/RepoDetail'))` and wrap in `<Suspense fallback={...}>`.

### Error boundaries
- **Why it's here**: if the README has a weird character or the chart gets bad data, the whole page shouldn't white-screen. Wrap the detail route in an error boundary and show "Something went wrong, try again."
- **Why over try/catch**: try/catch doesn't catch render errors in React. You need a class component (or a library wrapper) with `componentDidCatch`. The `react-error-boundary` package gives you a clean hooks-friendly API.
- **Watch for it in**: production apps wrap top-level routes, third-party widgets, and anything that renders user content. Required for serious apps.

### Rate limit handling
- **Why it's here**: GitHub allows 60 unauthenticated requests/hour. With navigation and parallel queries you'll hit it.
- **The two-part fix**: (1) Add a personal access token via `.env` (`VITE_GITHUB_TOKEN`) and an Axios interceptor that adds the auth header — gets you to 5000/hr. (2) Detect 429 / 403 responses and show a useful error.
- **Watch for it in**: every third-party API integration. Stripe, Twilio, OpenAI all rate-limit. Internal APIs sometimes too. The "show a meaningful message on 429" pattern is universal.

## Build order

1. User detail route: header card (avatar, bio, follower count) + repos list.
2. Wire `useInfiniteQuery` for repos. Render a "Load more" button that calls `fetchNextPage`.
3. Repo detail route: parallel queries for README, languages, commits, contributors.
4. Render README with `react-markdown`.
5. Donut chart of language bytes with Recharts.
6. Bar chart of commits per day (last 30) with Recharts.
7. Wrap the repo detail route in `<Suspense>` and import it with `React.lazy`.
8. Wrap it in an `<ErrorBoundary>` with a fallback.
9. Add a `.env` with `VITE_GITHUB_TOKEN`, create an Axios instance with an interceptor, swap your queries to use it.

**End of day check**: search → click user → see repos → click repo → see README + charts + contributors. Hit a bad URL and see the error boundary fire instead of a white page. Commit.

---

# Day 3 — Watchlist, Polish, Ship

## What you're building

A "save to watchlist" feature that persists across refreshes, plus the testing/accessibility/deployment work that turns this from a tutorial into a portfolio piece.

## The pieces in play

### `useContext` + `useReducer`
- **Why it's here**: the watchlist is needed on multiple pages (the watchlist route, the "add to watchlist" button on user/repo pages). Without context you'd be prop-drilling through layers of components.
- **Why `useReducer` over `useState`**: the actions are richer than "set value." `ADD_USER`, `REMOVE_USER`, `ADD_REPO`, `REMOVE_REPO`, `CLEAR_ALL` — each with its own logic. A reducer keeps that organized.
- **Watch for it in**: theme (light/dark), auth (current user), shopping cart, feature flags, locale. The Redux mental model is literally `useContext + useReducer` scaled up. Don't put fast-changing values in context — every consumer re-renders on every change.

### `localStorage` via a custom `useLocalStorage` hook
- **Why it's here**: the watchlist should survive a page refresh. No backend, so the browser is the database.
- **Why a custom hook**: wrapping `localStorage` lets you sync state to it automatically and handle JSON parsing/stringifying. Write it once, use it for any persisted state.
- **Watch for it in**: theme preference, draft saves, "don't show this banner again" flags, recently-viewed lists. Anything client-only. **Never put secrets, tokens, or PII in `localStorage`** — it's accessible to any script on the page.

### Accessibility pass
- **Why it's here**: keyboard navigation, screen reader labels, focus management. Real users include people who can't use a mouse.
- **The minimum**:
  - Every input has a `<label>` (or `aria-label`)
  - Focus visible on every interactive element (`focus:ring-2` in Tailwind)
  - `Esc` clears search; `Enter` submits
  - Headings in order (`h1` → `h2` → `h3`, no skipping)
  - Color contrast meets WCAG AA
- **Watch for it in**: every project. Government, healthcare, and finance projects have legal accessibility requirements. Modal dialogs are the #1 accessibility minefield — they need focus traps and `Esc` to close.

### Vitest + React Testing Library
- **Why it's here**: test `useDebounce` in isolation, test that the search results component renders an empty state when there are no results.
- **Why over Jest**: Vitest is built for Vite projects, runs faster, near-identical API. React Testing Library is the standard for React component tests regardless of runner — it tests behavior, not implementation.
- **The mantra**: test what the user sees, not internal state. `screen.getByText("No results")` not `expect(component.state.results).toEqual([])`.
- **Watch for it in**: any production codebase. The Testing Library approach is industry standard. If you see Enzyme in a codebase, it's older.

### Deployment to Vercel
- **Why it's here**: free, no config, deploys on `git push`.
- **Why over alternatives**: Netlify and Cloudflare Pages work identically well. AWS Amplify and S3+CloudFront are common in bigger orgs. The workflow is the same: connect repo, set env vars, push to deploy.
- **Watch for it in**: any frontend project. Knowing how to ship is half the job.

## Build order

1. Create a `WatchlistContext` with a reducer covering all action types.
2. Wrap the app in `WatchlistProvider`.
3. Build a `useLocalStorage<T>(key, initial)` hook. Use it inside the provider to persist state.
4. Add "Add to watchlist" / "Remove from watchlist" buttons on user and repo detail pages.
5. Build a `/watchlist` route showing saved users and repos in two sections.
6. Accessibility pass: tab through the whole app keyboard-only, fix what's broken.
7. Install Vitest + RTL, write one test for `useDebounce` (fake timers) and one for the empty-state of search results.
8. Write a README with screenshots, what you learned, deployed link.
9. Push to GitHub, connect to Vercel, set `VITE_GITHUB_TOKEN` in the dashboard, deploy.

**End of day check**: deployed URL works, watchlist persists across refresh, tests pass, you can tab through the app without a mouse. Commit.

---

# Patterns you should be able to recognize after this

After finishing, in any React codebase you should be able to spot:

- **Data-fetching layer**: is it TanStack Query, SWR, or hand-rolled? Where are the cache keys?
- **Routing**: React Router, Next.js app router, or TanStack Router? Where are the dynamic params?
- **State**: useState (local), useContext (shared), useReducer (complex), or Zustand/Redux (global)?
- **Forms**: react-hook-form, Formik, or controlled-state DIY?
- **Styling**: Tailwind, CSS Modules, styled-components, or a component library?
- **Testing**: Vitest/Jest + RTL? What's actually covered?
- **Code splitting**: are routes lazy-loaded? Should they be?
- **Error handling**: are there error boundaries? Where?
- **Accessibility**: tab through it. What breaks?

When you join the Cargill codebase, run through this checklist mentally in the first week. The answers tell you the team's maturity and where you can contribute.

---

# What to do next (after this project)

- Build the same app with **Next.js** to feel the difference (file-based routing, server components, server actions).
- Add **authentication** to it (Auth.js / Clerk / Supabase Auth) — that's the one big React skill this project doesn't cover.
- Pick up **Zustand** for global state on your next project to feel the alternative to Context.
- Read the React docs' "You Might Not Need an Effect" page twice. It's the most common bad pattern in junior code.
