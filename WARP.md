# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

- Package manager: Bun (bun.lockb present). Use bun run for scripts.
- Framework: Vite + React + TypeScript + Tailwind CSS.
- Absolute imports: use @ alias for /src (configured in vite.config.ts and tsconfig.json).

Quick commands
- Install deps: bun install
- Start dev server: bun run dev
  - Dev server runs on http://localhost:5173 by default
  - Router base path is controlled by VITE_BASE_PATH (see Environment)
- Lint: bun run lint
- Build: bun run build (outputs dist/)
- Preview built app: bun run preview
- Tests: no test suite is configured in package.json

Environment
- Copy .env.sample to .env and adjust values.
- Client-side env vars must be prefixed with VITE_. Relevant keys used in code:
  - VITE_API_URL: Base URL for the backend API (consumed by axios client in hooks/useApi.ts)
  - VITE_BASE_PATH: Optional base pathname for the Router (BrowserRouter basename)
  - VITE_APP_VERSION: Present in .env.sample (informational; include if needed)
  - VITE_PROXY_URL: Optional, used by ImageWithProxy to proxy external image requests
  - VITE_ENV: Optional, influences Zustand devtools behavior in src/stores/auth.ts (set development to enable devtools outside production)

High-level architecture
- Entry and providers
  - src/main.tsx mounts <App />.
  - src/App.tsx wraps the app with AuthProvider and EnvironmentProvider, then BrowserRouter with basename from VITE_BASE_PATH.
- Routing
  - src/router/router.tsx defines Routes; it imports navItems from src/router/navItems.ts to generate protected pages.
  - ProtectedRoute (src/middleware/ProtectedRoute.tsx) gates private routes based on useAuth().
  - Page transition animations use framer-motion; unknown routes redirect to login.
- Layout and UI
  - AppLayout (src/layouts/app.tsx) composes Header and Sidebar (shadcn/ui + Radix), rendering <Outlet /> for pages.
  - Styling via Tailwind (tailwind.config.js, postcss.config.js) with CSS variables; globals in src/globals.css.
- State and auth
  - Auth state is managed with Zustand (src/stores/auth.ts) and persisted to localStorage; tokens are cleared on 401.
  - Legacy React contexts exist (src/context/*) and are provided by App; useAuth() bridges to the store and decodes JWTs.
- HTTP layer
  - Axios client is created in src/hooks/useApi.ts with baseURL from VITE_API_URL and request/response interceptors (adds Authorization, clears session on 401).
  - Domain-oriented API wrappers live under src/api (get.ts, post.ts, put.ts, patch.ts, del.ts) and delegate to a common apiCall in src/utils/api.ts.
- Feature surfaces
  - Pages under src/pages (dashboard, handles, contents, ai-jobs, ai-results, login-page) map to navItems.
  - Components organized by domain under src/components (ai-jobs, ai-results, contents, common, ui, etc.).
- Aliases and paths
  - vite.config.ts: alias '@' -> ./src and an animejs alias
  - tsconfig.json and tsconfig.app.json: paths configured for '@/*'

Containerized build (optional)
- Dockerfile builds with Bun and serves with Nginx.
  - Build: docker build -t orn-admin-web .
  - Run: docker run --rm -p 8080:80 orn-admin-web

Notes from README.md
- Use Bun for dependency management (bun i), start dev server with bun run dev, and build with bun run build.
- The app expects VITE_API_URL in .env. The router’s base path is controlled by VITE_BASE_PATH (README may reference an older variable name).
