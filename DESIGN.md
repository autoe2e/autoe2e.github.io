# Design System — `autoe2e-website`

## Visual World

**Precision WeChat Inspection Sheet**: Warm architectural drafting paper (`#F6F5F0`) sectioned by `1px` structural hairlines (`#DAD7CD`), contrasted against a deep anodized instrument console (`#101412`) that hosts the live interactive WeChat replay & inspector workbench.

## Palette

- Ground: `#F6F5F0`
- Elevated sheet: `#FFFFFF`
- Tinted alternating band: `#EDEAE1`
- Primary ink: `#141615` (>15:1 on ground)
- Secondary ink: `#434B46` (>7:1 on ground)
- Muted ink: `#59635D` (>5.4:1 on ground)
- WeChat Jade signal (dark console / live markers): `#07C160` / `#19D974`
- Calibrated Jade ink (light surfaces, >=4.6:1 contrast): `#057A3D`
- Console ground / panel / border: `#101412` / `#161C19` / `#25302B`

## Typography

- Display: `Bricolage Grotesque` + `Noto Sans SC` (600–900, tight negative tracking `-0.025em` to `-0.032em`)
- Body / UI: `Archivo` + `Noto Sans SC` (400–700)
- Code / Readouts / Timings: `JetBrains Mono` (`font-variant-numeric: tabular-nums`)

## Craft Guardrails

- Zero kickers/eyebrows above headings; zero gradient text; zero decorative blur; zero emoji icons (consistent `1.75px` stroke SVG icon set).
- `impeccable detect --json` verified clean (`[]`).
