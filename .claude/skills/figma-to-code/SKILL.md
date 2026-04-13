---
name: figma-to-code
description: Convert Figma designs into production-ready frontend code. Use when given a Figma URL, screenshot, design spec, or visual mockup that needs to be implemented as React/HTML/CSS. Triggers on: "implement this design", "build this UI", "figma link", "convert to code", "make it look like the mockup", "pixel perfect".
---

# Figma to Code

Convert visual designs into clean, production-ready frontend code.

## Input Formats Accepted

- Figma share URL (read via browser/fetch)
- Screenshot or image of the design
- Written design spec ("a card with a blue header, two columns...")
- Existing HTML/CSS that needs to match a new design

## Step-by-Step Process

### 1. Analyze the Design

Before writing any code, extract:

```
Layout:
- Overall structure (flex, grid, columns)
- Spacing between elements (margin, gap, padding)
- Alignment (center, space-between, etc.)

Typography:
- Font family, weight, size for each text element
- Line height, letter spacing

Colors:
- Background, text, border, shadow colors (in hex/rgb)
- Hover/focus/active state colors

Components:
- Identify reusable components (buttons, cards, inputs, badges)
- Note interactive states (hover, disabled, error)

Responsiveness:
- Mobile breakpoints visible in the design
- Elements that stack vs. stay side-by-side on small screens
```

### 2. Match the Tech Stack

Adapt output to the project's existing stack:

```bash
# Detect what's in use
grep -r "tailwind\|styled-components\|css modules\|emotion\|chakra\|mui" package.json
ls src/components/ | head -10
cat src/components/Button.tsx 2>/dev/null | head -20
```

Then use the same patterns. Don't introduce a new CSS methodology if the project already uses one.

### 3. Implement Component-First

Build from the smallest reusable unit up:

```
1. Atomic components: Button, Input, Badge, Icon
2. Composed components: Card, Form, NavItem
3. Layout components: Sidebar, Header, PageLayout
4. Page: assemble layout + composed components
```

### 4. Code Standards

#### React + Tailwind (most common)
```tsx
// Match spacing scale: 4px = 1, 8px = 2, 16px = 4, 24px = 6, etc.
// Use design tokens if they exist in tailwind.config.js

export function ProductCard({ title, price, image, badge }: ProductCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
      <img src={image} alt={title} className="w-full h-48 object-cover rounded-lg" />
      <div className="mt-3 flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          <p className="mt-1 text-lg font-bold text-gray-900">${price}</p>
        </div>
        {badge && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">{badge}</span>}
      </div>
    </div>
  )
}
```

#### CSS Modules
```tsx
import styles from './ProductCard.module.css'

export function ProductCard({ title }: Props) {
  return <div className={styles.card}><h3 className={styles.title}>{title}</h3></div>
}
```

### 5. Responsive Breakpoints

Default mobile-first breakpoints:
```
sm: 640px   → tablet portrait
md: 768px   → tablet landscape  
lg: 1024px  → desktop
xl: 1280px  → wide desktop
```

### 6. Accessibility (Always Include)

```
- img tags: always alt=""  
- interactive elements: keyboard-navigable (tabIndex, onKeyDown)
- color contrast: text must be ≥4.5:1 ratio on background
- form inputs: always paired with a <label>
- icon-only buttons: aria-label="..."
```

## Common Patterns

### Pixel-Perfect Spacing from Figma

Figma uses px values. Map to Tailwind scale:
- 4px → `p-1` / `m-1`
- 8px → `p-2` / `gap-2`
- 12px → `p-3`
- 16px → `p-4`
- 24px → `p-6`
- 32px → `p-8`
- 48px → `p-12`

### Typography from Figma

| Figma | Tailwind |
|-------|---------|
| 12px / Regular | `text-xs font-normal` |
| 14px / Medium | `text-sm font-medium` |
| 16px / Semibold | `text-base font-semibold` |
| 20px / Bold | `text-xl font-bold` |
| 24px / Bold | `text-2xl font-bold` |

### Color Extraction

If given exact hex values, use them as inline styles or extend `tailwind.config.js`:
```js
// tailwind.config.js
theme: {
  extend: {
    colors: {
      brand: { DEFAULT: '#4F46E5', hover: '#4338CA' }
    }
  }
}
```

## Quality Check Before Delivering

- [ ] Matches the design at the specified breakpoints
- [ ] Uses existing CSS methodology (no mixing Tailwind + CSS-in-JS)
- [ ] All text has correct font size, weight, color
- [ ] Spacing matches design (±4px tolerance)
- [ ] Interactive states implemented (hover, focus, disabled)
- [ ] Images have alt text
- [ ] Form inputs have labels
- [ ] Component is typed (TypeScript props interface)
- [ ] No hardcoded magic numbers without comment
