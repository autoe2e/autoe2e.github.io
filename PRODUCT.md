# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Vite + TypeScript + modern vanilla CSS static site deployed via GitHub Actions to root GitHub Pages (`https://autoe2e.github.io/`). Zero unnecessary runtime bloat, zero subdirectory, instant load, and direct root serving of `/llms.txt` and `/llms-full.txt`.

## Users

WeChat Mini Program developers, QA engineers, and AI coding assistants (Claude Code, Codex, Cursor, Antigravity) who need deterministic, business-isolated regression and repeatable scenario replay on WeChat DevTools simulators and physical phones without polluting mini-program bundles.

## Product Purpose

Introduce `autoe2e` (`https://github.com/open-onion/autoe2e`), prove how its AI-first closed loop (`preflight --json` -> `inspect --json` -> typed `Scenario` -> `check` -> `replay --json`) works, explain the WeChat-only scope and public/private branch isolation model, and give both human developers and AI agents immediate copyable commands and `llms.txt` endpoints.

## Positioning

`autoe2e` is exclusively engineered for **WeChat Mini Programs** (`@weapp-vite/miniprogram-automator`) — never pretending untested cross-platform support. Its architecture enforces read/write separation (polling assertions, single-shot non-retrying mutations, strict unique-match by default), native `wx.showModal` stubbing with automatic teardown, secret-free `input.env` injection, and built-in read-only page inspection (`pnpm inspect --json`) designed for AI agents.

## Operating Context

Developers work across macOS/Windows with WeChat DevTools, Node 24.24.0, pnpm 10.34.5, and physical phones via QR pairing (`pnpm test:remote`). Downstream teams maintain a local `scaffold` branch tracking `open-onion/autoe2e:main` and merge one-way into a private business branch that is never pushed upstream.

## Capabilities and Constraints

- Exclusively WeChat Mini Programs (Alipay, Douyin, Baidu, and other platforms are untested and unsupported).
- Zero intrusion into mini-program application source or bundle.
- 13 typed scenario primitives: `open`, `push`, `tab`, `back`, `mockWx`, `restoreWx`, `tap`, `input` (`value` | `env`), `route`, `notRoute`, `contains`, `excludes`, `count` (`equals` | `min`/`max`).
- Built-in CLI tools: `pnpm check`, `pnpm preflight --json`, `pnpm inspect --json`, `pnpm scenarios --json`, `pnpm demo`, `pnpm demo:prepare`, `pnpm test:simulator`, `pnpm test:remote`, `pnpm test:remote:auto`.
- Honest runtime boundaries: `<web-view>` H5 internals, native `wx.chooseMedia`/OCR pickers, and fullscreen native video remain outside WeChat WXML automation.
- Bilingual support (`中文` primary with instant `EN` toggle).

## Brand Commitments

- Project name: `autoe2e` (all lowercase).
- Organization: `open-onion` (`https://github.com/open-onion/autoe2e`).
- Live Pages URL: `https://autoe2e.github.io/` (project-only root domain, zero subdirectory, hosted at `autoe2e/autoe2e.github.io`).
- AI-first presentation: serves `/llms.txt` and `/llms-full.txt` at site root, plus one-click copy for AI agent prompt & `llms.txt` URL.

## Evidence on Hand

- Verified repository `open-onion/autoe2e` (`main` branch): 99 unit & contract tests passing, 99.16% line coverage, 0 lint warnings, 0 TypeScript errors, 2x headless native WeChat demo passing.
- Battle-tested WeChat DevTools pitfalls documented in `docs/wechat-pitfalls.md`: `touristappid` rejection, multi-root Taro page queries, ~10s `back -> reLaunch` delay, `wx.showModal` stubbing, dynamic lists & ID-less forms, clickable wrapper vs inner `<text>`, `<web-view>` H5 boundary.
- No invented user counts, star counts, company logos, or synthetic benchmark speedups.

## Product Principles

1. Truth over cross-platform hype — exclusively WeChat Mini Programs, honest about runtime boundaries.
2. AI-first ergonomics — every workflow outputs clean JSON and exposes `llms.txt` / `llms-full.txt`.
3. Safety by default — mutations never retry, ambiguous clicks fail fast, secrets never enter Git or reports.
4. Clean branch isolation — public scaffold upstream, private business tests downstream via one-way merge.
