# Human Mode Design System

Reference concept:
`/Users/roccia/.codex/generated_images/019e6cdb-9647-7dd0-8fc1-a56086ffc852/ig_0c34222f484e74ac016a180d886e70819383c955377de356bc.png`

Reference frame: 1558 x 1010.

## Product Surface

Human Mode is a lightweight desktop utility. It must read as one simple control surface, not an analytics dashboard.

Primary hierarchy:
1. Left icon rail
2. Header with product name, on/off switch, current schedule state, scan/settings actions
3. Three equal-weight work columns:
   - Detected AI tools
   - No-AI schedule
   - Today

The first viewport should expose all three columns on normal laptop desktop widths. At 1180 px app width the layout must remain three columns, with reduced spacing. Collapse is allowed only below 980 px.

## Layout Tokens

Desktop target:
- App shell: full viewport, no body scroll
- Rail width: 120 px on wide desktop, 96 px on compact desktop
- Header horizontal padding: 54 px wide, 34 px compact
- Header vertical padding: 34 px top, 28 px bottom
- Dashboard columns: three columns with vertical dividers, no card wrappers around columns
- Column padding: 38-48 px wide, 24-30 px compact
- Grid line: 44 px background grid, 1 px low-contrast

Breakpoints:
- `>= 1180 px`: three columns, design-faithful desktop
- `980-1179 px`: three columns, compressed rail/padding/type
- `< 980 px`: one column sections
- `< 760 px`: mobile rail becomes top bar

## Color Tokens

- Canvas: `#fbfaf7`
- Text primary: `#151512`
- Text muted: `#8a867d`
- Text secondary: `#55524c`
- Border: `#dedbd5`
- Border soft: `#e8e5de`
- Control surface: `#fbfaf7`
- Active black: `#11110f`
- Active green: `#34a853`
- Running amber: `#f28b00`
- Warning background: `#fff8e7`
- Error background: `#fff0f0`

No gradients except the subtle grid. No heavy shadows. No purple or AI-blue gradient treatment.

## Typography

Font stack:
- UI and content: `SF Pro Display`, `SF Pro Text`, `Helvetica Neue`, Arial, sans-serif
- Mono: `SF Mono`, `JetBrains Mono`, Menlo, monospace

Desktop type scale:
- H1: 46-48 px, 780 weight, line-height 1, tracking -0.055em
- Section title: 20-22 px, 760 weight
- Body/control text: 14-16 px, 520-560 weight
- Table text: 14-15 px
- Muted/helper text: 12-13 px
- Metric value: 36-44 px, 780 weight

Compact desktop type scale:
- H1: 36-40 px
- Section title: 18-20 px
- Body/control text: 13-14 px
- Metric value: 30-38 px

Do not let app text grow with viewport width beyond the reference scale.

## Component Specs

Icon rail:
- Width 120 px wide, 96 px compact
- HM mark: 58 x 58 px wide, 46 x 46 px compact
- Nav icon button: 58 x 58 px wide, 46 x 46 px compact
- Active nav background: `#f0efeb`
- In a native Tauri window, do not render fake traffic-light dots inside the page because the OS titlebar already provides them.

Header:
- H1 left aligned
- Main switch: 112 x 56 px wide, 92 x 46 px compact
- Switch thumb: 48 px wide, 38 px compact
- Status block separated by a 1 px vertical divider on wide desktop
- Header buttons: 58 px high wide, 44 px compact

Detected tools:
- Table, not cards
- Header row: Tool / Type / Status / Block
- Row height: 62 px wide, 54-58 px compact
- Avatar: 34 px wide, 30 px compact
- Checkbox: 22 px wide, 20 px compact
- Dividers only, no row shadows

Schedule:
- Time block rows are bordered rectangles with 7 px radius
- Row height: 110 px wide, 88-96 px compact
- Time inputs: 65 px wide, 34 px high
- Day chips: 26 px high, 5 px radius
- Add time block: dashed border, 78 px wide height, no shadow

Today:
- Summary box with two metric cells
- Chart is simple vertical bars with dashed horizontal guides
- Chart height: 210 px wide, 150-170 px compact
- Copy sits below chart, muted

## Interaction Rules

- Main switch toggles schedule guard.
- Scan tools refreshes installed/running AI detection.
- Notify before closing requests notification permission.
- Schedule time/day controls are directly editable.
- Selected tools are included in blocking during active windows.
- Running selected tools increment today's AI time while detected.

## Fidelity Gate

Before handoff, compare against the concept on:
- Three-column presence at 1180 px app width
- H1 and control sizes
- Table row density
- Schedule card height and day-chip sizing
- Today metric and chart scale
- Rail width and icon spacing
- Background/border palette
