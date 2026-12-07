# Midas Design System — Figma Spec

This document maps every page in the `design/` prototype to its corresponding Figma frames, components, and variables for 1:1 rebuild. All assets are **premium**, **international**, and **independent** — the Midas brand is distinct from the Coach reference repository.

## Color Tokens (Figma Variables)

| Variable name | Hex | Usage |
|---|---|---|
| `--gold-100` | `#F5F0E1` | Page backgrounds, subtle cards |
| `--gold-200` | `#E8E4D6` | Lines, dividers, subtle borders |
| `--gold-300` | `#D8D0C5` | Muted text, secondary labels |
| `--gold-400` | `#C5B6A6` | Inactive states, placeholder text |
| `--gold-500` | `#A39180` | Body text, captions |
| `--gold-600` | `#705D4C` | Heading text, primary accents |
| `--ink-900` | `#181612` | Primary text on light backgrounds |
| `--ink-700` | `#33302B` | Secondary headings |
| `--sale-600` | `#C0392B` | Sale badges, error states |
| `--success-600` | `#27AE60` | Success tags, kill switch ON |
| `--warn-600` | `#E67E22` | Warnings, below-target margins |
| `--line-100` | `#F0ECE4` | Light separator lines |
| `--line-50` | `#F8F6F3` | Subtle section dividers |

## Typography Tokens (Figma Variables)

| Variable name | Font | Weight | Size | Line height |
|---|---|---|---|---|
| `--font-display` | Playfair Display | 700 | 32–96px | 1.1–1.3 |
| `--font-body` | Inter | 400–500 | 14–18px | 1.5–1.6 |
| `--font-mono` | Inter | 600 | 12–14px | 1.4 |

## Component Library Mapping

### `foundations.html` → Figma "Foundations" page
- Color variable grid (12 tokens)
- Typography scale sample text
- Spacing scale (4px grid)
- Corner radius presets (4px, 8px, 12px, 16px, 999px for pills/buttons)
- Shadow presets (none, subtle, elevated)

### `components.html` → Figma "Components" page
| Component | Figma frame | Key props |
|---|---|---|
| `.pkg-top` / `.pkg-top-inner` | Header banner | Crumb navigation, background `--gold-50` |
| `.admin-side` | Sidebar | Brand mark, navigation groups, footer kill switch |
| `.admin-main` | Main content area | Two-column layout on desktop, single column mobile |
| `.kpi-grid` | KPI metric cards | Grid: 4 on desktop, 2 on tablet, 1 on mobile; solid vs dashed borders for confirmed/estimated |
| `.kpi` | KPI card | Label/value/delta; `<k-label>` / `<k-value>` / `<k-delta>` |
| `.kpi--est` | Estimated KPI | Amber tag `--sale-600` "Est." overlay, dashed border |
| `.panel` | Content panel | Rounded corners, subtle elevation, headings |
| `.panel-head` | Panel header | H3 heading, action links |
| `.data-table` | Product/order table | Column pinning, hover states, compact mode |
| `.status-tag` | Badge component | 6 states: `st--pending`, `st--processing`, `st--confirmed`, `st--shipped`, `st--delivered`, `st--cancelled` |
| `.chip` | Pill badge | Inline or grouped; `is-active` variant |
| `.source-tag` | Small inline tag | Supplier/source origin |
| `.flow-board` / `.flow-col` / `.flow-card` | Fulfilment board | 5-column vertical flow; card background, status tag |
| `.admin-page-head` | Page head | Page title + subtitle + action buttons |
| `.btn` | Button | Primary (`btn--primary`), outline (`btn--outline`), small (`btn--sm`), disabled |
| `.select` | Form select | Border-radius 999px, subtle focus ring |
| `.input` | Form input | Border-radius 999px, padding |
| `.checkbox-row` | Checkbox row | Inline label + input |
| `.rating-bar` | Rating bar | Horizontal fill bar + label + value |
| `.bot-card` | Bot status card | Name, dot run status, metadata, statistic |
| `.spec-card` | Specification card | Two-column layout, spec-line pairs |

### `index.html` → Figma "Cover" page
- Full-width hero with brand typography
- Gradient-free background using `--gold-100`
- Primary navigation to all prototype pages

### `foundations.html` → Figma "Foundations" page
- Design token grids (colors, typography, spacing)
- Editorial guidelines summary

### `components.html` → Figma "Components" page
- Full component library with interaction states
- Accessible color contrast (AA/AAA)

### `storefront-home.html` → Figma "Homepage" page
- Hero carousel with editorial photography
- Featured product grid (4-column desktop)
- Trust badges, newsletter signup
- Gradient-free hero, subtle section dividers

### `storefront-catalog.html` → Figma "Catalogue / PLP" page
- Product grid with lazy-loaded imagery
- Filters and sort controls
- "Load more" infinite scroll indicator
- Product card: image, title, price, compare-at, badge

### `storefront-product.html` → Figma "PDP" page
- Main product image (zoomable)
- Price display with compare-at
- Quantity selector
- "Add to bag" CTA button
- Related products section
- Lifestyle imagery gallery

### `storefront-checkout.html` → Figma "Cart &amp; Checkout" page
- Cart summary with item thumbnails
- Checkout form fields
- Payment method tokens
- Order summary before submission
- Progress indicator: cart → checkout → confirmation

### `storefront-account.html` → Figma "Account" page
- Navigation: orders, wishlist, addresses, settings
- Order history card with status timelines
- Wishlist heart iconography
- Account security actions

### `storefront-content.html` → Figma "Content / Legal" page
- Static pages: About, Contact, Shipping, Returns, Privacy, Terms
- Campaign landing page layout
- Legal typography (small caps, line-height enhanced)

### `storefront-mobile.html` → Figma "Mobile Experience" page
- Full device frame (handset) wrapping storefront-home
- Touch-friendly hit targets (minimum 44px)
- Reduced chrome, thumb-reach navigation

### `admin.html` → Figma "Admin Part 1" page
- Sidebar navigation with group labels
- KPI grid (confirmed vs estimated distinction)
- Revenue & profit chart (bars + estimated dashed line)
- Recent orders table
- Fulfilment board (5-step flow diagram)
- Catalogue + publish queue

### `admin-operations.html` → Figma "Admin Part 2" page
- Tabs: Imports, Suppliers, Pricing, Marketing, Reports, Automation, Settings
- Import source table with dedupe status
- Supplier profile card (contacts, purchasing stats, reliability trend)
- Pricing calculator (supplier cost → landed cost → margin → Midas price)
- Marketing campaign table (spend, sessions, orders, ROAS)
- Business reports (unit economics, revenue by country, revenue by department)
- Bot registry (8 bots: SCOUT, WRITER, WARDEN, pSEO, MERCHANT, CLOSER, AMPLIFIER, ORDER-OPS)
- Settings: store config + roles & permissions

## Page-to-Figma Frame Recommendation

| Prototype page | Suggested Figma frame set |
|---|---|
| `index.html` | `Frame: Cover` |
| `foundations.html` | `Frame: Foundations` |
| `components.html` | `Frame: Components` |
| `storefront-home.html` | `Frame: Homepage` |
| `storefront-catalog.html` | `Frame: PLP` |
| `storefront-product.html` | `Frame: PDP` |
| `storefront-checkout.html` | `Frame: Checkout` |
| `storefront-account.html` | `Frame: Account` |
| `storefront-content.html` | `Frame: Content` |
| `storefront-mobile.html` | `Frame: Mobile (device)` |
| `admin.html` | `Frame: Admin (Part 1 — Overview/Orders/Catalogue)` |
| `admin-operations.html` | `Frame: Admin (Part 2 — Operations)` |

## Notes for 1:1 Rebuild

1. **Brand independence** — Midas uses Playfair Display (serif) for display + Inter (sans) for body, with a gold-brown palette (`#D9B485`–`#705D4C`). Do not reuse Coach teal/orange tokens.
2. **Estimated vs confirmed** — KPI cards distinguish confirmed (solid border) from estimated (dashed border + amber "Est." tag). This is a core business requirement carried through from the prototype to the live Figma file.
3. **Responsive breakpoints** — 320px (mobile), 768px (tablet), 1200px (desktop). All components fluid-layout between breakpoints.
4. **Accessibility** — Minimum contrast ratio 4.5:1 for body text, 3:1 for large text. Focus rings on interactive elements. Color-blind-safe palette choices.
5. **Editorial photography** — All product imagery in the prototype is unsplash-sourced (placeholder). Replace with licensed Midas catalogue photography during Figma rebuild. Lifestyle images use aspect ratio 4:3; product detail images 1:1.
6. **Gradients** — The spec uses subtle layered surfaces (inset shadows + light `:focus` rings) but no full-page gradients. Accent gold (`#C5B6A6`) on `--gold-200` backgrounds.
7. **Animations** — Subtle only: 200ms ease bar transitions in charts, 150ms fade-in on panel reveal, hover lift (+4px) on cards and buttons. No motion-reduce override needed in prototype, but should be added in production.
8. **International readiness** — Number formatting uses locale-aware separators (`,` for thousands, `.` for decimals). Currency symbols positioned per region (`$182,450` US, `£312.00` UK, `€249.50` DE, `$410.00` AU). Language direction: LTR only in this phase.

---
*Generated from the Midas design prototype. All assets are independent of the Coach reference repository. Midas remains an independent business, brand, application, and database.*