# autoe2e.github.io

Official AI-first product website for [`autoe2e`](https://github.com/open-onion/autoe2e) — an AI-first, type-safe E2E regression & replay starter exclusively for **WeChat Mini Programs**.

- Live Root Website: [https://autoe2e.github.io/](https://autoe2e.github.io/) (zero subdirectory)
- Hosted AI Indexes:
  - [https://autoe2e.github.io/llms.txt](https://autoe2e.github.io/llms.txt)
  - [https://autoe2e.github.io/llms-full.txt](https://autoe2e.github.io/llms-full.txt)
- Scaffold Repository: [https://github.com/open-onion/autoe2e](https://github.com/open-onion/autoe2e)

## Local Development

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
pnpm preview
```

## Deployment

Pushing to `main` in `autoe2e/autoe2e.github.io` triggers `.github/workflows/deploy.yml`, which builds `dist/` with Vite (`base: '/'`) and publishes directly to `https://autoe2e.github.io/`.
