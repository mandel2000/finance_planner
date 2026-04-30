# Design System: Finance Planner

## Pattern
- **Name:** Trust & Authority
- **CTA Placement:** Above fold
- **Sections:** Hero > Features > CTA

## Style
- **Name:** Minimalism & Swiss Style
- **Mode Support:** Light ✓ Full | Dark ✓ Full
- **Keywords:** Clean, simple, spacious, functional, white space, high contrast, geometric, sans-serif, grid-based, essential
- **Best For:** Enterprise apps, dashboards, documentation sites, SaaS platforms, professional tools
- **Performance:** ⚡ Excellent | **Accessibility:** ✓ WCAG AAA

## Colors

| Role | Hex | Usage |
|------|-----|-------|
| Primary | `#F59E0B` | Gold - CTAs, highlights, trust |
| Secondary | `#FBBF24` | Light gold - secondary highlights |
| Accent | `#8B5CF6` | Purple - tech, secondary actions |
| Background | `#0F172A` | Dark navy - main background (dark mode) |
| Foreground | `#F8FAFC` | Light slate - text on dark |
| Muted | `#272F42` | Slate - borders, dividers |
| Border | `#334155` | Slate - component borders |
| Destructive | `#EF4444` | Red - errors, delete actions |
| Success | `#10B981` | Green - positive, income |

## Typography
- **Heading:** IBM Plex Sans (600-700 weight)
- **Body:** IBM Plex Sans (400 weight)
- **Label:** IBM Plex Sans (500 weight)
- **Mood:** Financial, trustworthy, professional, corporate, banking, serious
- **Google Fonts:** https://fonts.google.com/share?selection.family=IBM+Plex+Sans:wght@300;400;500;600;700
- **Font Scale:** 12 14 16 18 24 32 48

## Key Effects
- Subtle hover (200-250ms)
- Smooth transitions (150-300ms)
- Sharp shadows if any (card elevation)
- Clear type hierarchy
- Fast loading
- Respect prefers-reduced-motion

## Component Style
- **Cards:** Subtle border, light shadow, rounded corners (8px)
- **Buttons:** Gold primary, purple secondary, smooth states
- **Inputs:** High contrast, clear labels, no placeholder-only
- **Progress:** Gold for success, yellow for warning, red for danger
- **Icons:** Lucide icons (24px default), SVG only, no emoji

## Spacing Scale
Use 4px/8px increments:
- `xs`: 4px
- `sm`: 8px
- `md`: 16px
- `lg`: 24px
- `xl`: 32px

## Anti-patterns
- ❌ Playful design
- ❌ Unclear fees/numbers
- ❌ AI purple/pink gradients (too trendy)
- ❌ Emoji icons
- ❌ Hard-to-read contrast
- ❌ Jarring animations

## Pre-Delivery Checklist
- [ ] No emojis as icons (use SVG: Lucide)
- [ ] cursor-pointer on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light/dark mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard nav
- [ ] prefers-reduced-motion respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
- [ ] IBM Plex Sans loaded and applied
