# Brand Guide

## Logo

A navy shield with a green lightning bolt — the shield reads "reliable/
protective power" (fitting backup power + solar), the bolt reads "electricity."

| File | Use |
|---|---|
| `frontend/public/brand/logo-primary.svg` / `.png` | Full lockup (icon + wordmark) on light backgrounds |
| `frontend/public/brand/logo-primary-dark.svg` / `.png` | Full lockup on navy/dark backgrounds (used in the footer) |
| `frontend/public/brand/logo-icon.svg` / `.png` | Icon only, light backgrounds (app icons, social avatars) |
| `frontend/public/brand/logo-icon-dark.svg` / `.png` | Icon only, dark backgrounds |
| `frontend/public/brand/favicon.svg`, `.ico`, `favicon-*.png` | Browser tab / bookmark icon |

All logo files are hand-authored SVG (not a rasterized export), so they stay
crisp at any size and can be edited directly as text if the mark ever needs
tweaking — open any `.svg` file in a text editor to see the shape data.

## Colors

Defined as CSS custom properties in `frontend/src/styles/tokens.css` — change
them there, not per-component.

| Token | Hex | Use |
|---|---|---|
| `--color-navy` | `#0F2A4D` | Primary brand color — header text, headings, footer background |
| `--color-navy-dark` | `#081B30` | Darker navy for gradients/depth |
| `--color-green` | `#22A06B` | Accent — CTAs, links on hover, highlights |
| `--color-green-light` | `#4FD39A` | Accent on dark backgrounds (footer headings, hero tagline) |
| `--color-white` | `#FFFFFF` | Backgrounds, text on dark surfaces |
| `--color-bg-muted` | `#F4F6F8` | Section backgrounds for subtle contrast |
| `--color-text` | `#1A2733` | Body text |
| `--color-text-muted` | `#5A6B7A` | Secondary/supporting text |

## Typography

System font stack (`Segoe UI`, `Roboto`, `Arial`, sans-serif) — no custom
webfont is loaded yet, which keeps the site fast and avoids font-licensing
questions. If a custom typeface is wanted later, it's a one-line change in
`--font-family-base` in `tokens.css`.

## Usage rules

- Never stretch or recolor the logo outside the light/dark variants provided.
- Keep clear space around the logo roughly equal to the shield's own width.
- Use `logo-primary-dark` only on `--color-navy` or darker backgrounds —
  on light backgrounds it disappears.
