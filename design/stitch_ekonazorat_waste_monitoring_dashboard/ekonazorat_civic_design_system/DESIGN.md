---
name: EkoNazorat Civic Design System
colors:
  surface: '#f9f9ff'
  surface-dim: '#cfdaf2'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eeff'
  surface-container-high: '#dee8ff'
  surface-container-highest: '#d8e3fb'
  on-surface: '#111c2d'
  on-surface-variant: '#3f4940'
  inverse-surface: '#263143'
  inverse-on-surface: '#ecf1ff'
  outline: '#6f7a6f'
  outline-variant: '#becabd'
  surface-tint: '#016d38'
  primary: '#006030'
  on-primary: '#ffffff'
  primary-container: '#1b7a43'
  on-primary-container: '#abffbf'
  inverse-primary: '#80d998'
  secondary: '#855300'
  on-secondary: '#ffffff'
  secondary-container: '#fea619'
  on-secondary-container: '#684000'
  tertiary: '#a9000f'
  on-tertiary: '#ffffff'
  tertiary-container: '#d11c20'
  on-tertiary-container: '#ffe7e4'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#9bf6b2'
  primary-fixed-dim: '#80d998'
  on-primary-fixed: '#00210d'
  on-primary-fixed-variant: '#005228'
  secondary-fixed: '#ffddb8'
  secondary-fixed-dim: '#ffb95f'
  on-secondary-fixed: '#2a1700'
  on-secondary-fixed-variant: '#653e00'
  tertiary-fixed: '#ffdad6'
  tertiary-fixed-dim: '#ffb4ab'
  on-tertiary-fixed: '#410002'
  on-tertiary-fixed-variant: '#93000b'
  background: '#f9f9ff'
  on-background: '#111c2d'
  surface-variant: '#d8e3fb'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  container-max: 1440px
  gutter: 24px
  sidebar-width: 280px
  margin-mobile: 16px
  margin-desktop: 32px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 24px
---

## Brand & Style
The design system is engineered for **EkoNazorat**, a government-led ecological monitoring platform. The brand personality is authoritative yet accessible, embodying the efficiency of modern civic-tech. It prioritizes clarity, environmental responsibility, and public trust.

The design style is **Corporate / Modern** with a focus on data density and legibility. It utilizes a structured "Information First" approach, characterized by generous white space, a disciplined grid, and a professional aesthetic that balances government formality with contemporary usability standards. The UI aims to evoke a sense of organized oversight and proactive environmental management.

## Colors
The palette is rooted in environmental stewardship and administrative clarity.
- **Primary (Deep Green):** Represents the ecological mission and provides a stable, authoritative base for the brand.
- **Secondary (Amber):** Reserved strictly for warnings, pending reports, and cautionary data thresholds.
- **Tertiary (Red):** Used for critical environmental violations, full capacity alerts, and urgent system errors.
- **Neutral (Slate):** Provides high-contrast legibility for complex data sets and administrative text.
- **Surface Strategy:** We use a tiered background approach. The main canvas is pure white, while sidebars and secondary navigation panels use a Soft Gray to provide subtle structural depth without relying on heavy borders.

## Typography
The design system utilizes **Inter** exclusively to ensure a systematic, utilitarian feel that excels in data-heavy environments. 

- **Language Support:** All styles must support Uzbek Latin script, ensuring proper rendering of characters like `O‘`, `G‘`, and `Sh`.
- **Hierarchy:** Use `display-lg` for primary dashboard titles. `label-md` is intended for table headers and small category tags to maintain a clean, organized look.
- **Readability:** Line heights are kept generous (1.5x for body) to ensure that technical reports are easily scannable by government officials and field operators.

## Layout & Spacing
This design system employs a **Fixed Grid** philosophy for desktop dashboards to ensure data visualization remains predictable and aligned.

- **Desktop (1440px+):** A 12-column grid with a 280px fixed left sidebar. Content resides in a central container with 32px outer margins.
- **Tablet (768px - 1439px):** The sidebar collapses into a narrow icon rail (64px) to maximize the map and data area. Margins reduce to 24px.
- **Mobile (<767px):** A fluid single-column layout. The sidebar becomes a bottom navigation bar or a hidden drawer. 
- **Rhythm:** An 8px base unit governs all padding and margins to maintain a strict geometric consistency across components.

## Elevation & Depth
Depth is communicated through **Tonal Layers** and **Ambient Shadows**. This system avoids heavy borders in favor of soft shadows to distinguish between the background and interactive elements.

- **Level 0 (Background):** White or Soft Gray surfaces for the main canvas.
- **Level 1 (Cards/Panels):** Uses `shadow-sm` (4px blur, 2% opacity black) to lift report cards and map overlays slightly off the canvas.
- **Level 2 (Dropdowns/Modals):** Uses `shadow-md` (12px blur, 8% opacity black) to create clear separation for temporary UI elements like filters or detailed report popups.
- **Interactive Depth:** On hover, clickable cards should transition from `shadow-sm` to `shadow-md` to provide tactile feedback.

## Shapes
The design system uses a **Rounded** shape language to soften the institutional feel and make the dashboard appear more modern and user-friendly.

- **Base Radius:** 12px (`rounded-xl`) is applied to all primary containers, including dashboard cards, input fields, and map detail panels.
- **Inner Radius:** Nested elements (like buttons inside cards) should use a slightly smaller radius (8px) to maintain visual harmony.
- **Exceptions:** KPI chips and status badges use a fully rounded (pill) shape to differentiate them from actionable cards.

## Components
Consistent component behavior is vital for the EkoNazorat administrative experience.

- **Sidebar Navigation:** Use a vertical layout with Deep Green as the active state color. Icons should be 24px, accompanied by `body-md` labels.
- **KPI Chips:** Small, high-visibility capsules showing metrics (e.g., "98% Tozalangan"). Use light tinted backgrounds of the status color (e.g., light green for success).
- **Interactive Map Markers:** Circular markers with 12px radius. Use a white ring border to ensure visibility against the map terrain. Critical zones use the Tertiary Red with a subtle pulse animation.
- **Status Badges:** Used in report cards. Labels include: *Yangi* (Blue), *Jarayonda* (Amber), *Bajarildi* (Green), and *Rad etildi* (Red).
- **Report Cards:** White background, 12px radius, `shadow-sm`. Headers use `headline-md`. They must include a clear status badge in the top right.
- **Input Fields:** 48px height for accessibility, Soft Gray background, 12px radius. Focused state uses a 2px Deep Green border.
- **Buttons:**
    - *Primary:* Deep Green background, white text.
    - *Secondary:* Transparent background, Deep Green 1px border.
    - *Danger:* Red background, white text.