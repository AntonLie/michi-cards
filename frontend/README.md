# michicards frontend

Vue 3 + TypeScript SPA, scaffolded with [create-vue](https://github.com/vuejs/create-vue) (Vite, Vue Router,
Pinia, Vitest, ESLint + Prettier).

## Layout

- `src/lib/api.ts` — thin fetch wrapper around the backend API (`VITE_API_BASE_URL`).
- `src/stores/cards.ts` — Pinia store for the example `cards` resource.
- `src/views/HomeView.vue` — list/add/delete UI backed by the store.

## Getting started

```sh
cp .env.example .env
npm install
npm run dev
```

Requires the [backend](../backend) running (default `http://localhost:8080`) for the API calls to resolve.

## Scripts

```sh
npm run dev        # start Vite dev server
npm run build       # type-check + production build
npm run test:unit   # run Vitest
npm run lint        # oxlint + eslint --fix
npm run format      # prettier --write
```
