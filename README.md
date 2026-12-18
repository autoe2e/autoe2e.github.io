# autoe2e-website

Official AI-first product website for [`autoe2e`](https://github.com/open-onion/autoe2e) — an AI-first, type-safe E2E regression & replay starter exclusively for **WeChat Mini Programs**.

- Live GitHub Pages: [https://open-onion.github.io/autoe2e-website/](https://open-onion.github.io/autoe2e-website/)
- Hosted AI Indexes:
  - [https://open-onion.github.io/autoe2e-website/llms.txt](https://open-onion.github.io/autoe2e-website/llms.txt)
  - [https://open-onion.github.io/autoe2e-website/llms-full.txt](https://open-onion.github.io/autoe2e-website/llms-full.txt)
- Scaffold Repository: [https://github.com/open-onion/autoe2e](https://github.com/open-onion/autoe2e)

## Local Development

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
pnpm preview
```

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds `dist/` with Vite (`base: '/autoe2e-website/'`) and publishes directly to GitHub Pages.
