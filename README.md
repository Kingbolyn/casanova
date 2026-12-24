# CasaNova

Luxury real estate platform for the Nigerian market. Built on Next.js 16, deployed on Vercel.

**Live:** `https://casanova.ng` (target domain)  
**Stack:** Next.js 16 · React 19 · TypeScript · Tailwind v4 · Framer Motion 12 · EmailJS

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env.local
# Fill in the three NEXT_PUBLIC_EMAILJS_ variables listed below

# 3. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

All variables are documented in [`.env.example`](.env.example).

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID` | Yes | EmailJS service that sends form messages |
| `NEXT_PUBLIC_EMAILJS_CONTACT_TEMPLATE_ID` | Yes | EmailJS contact template (sets the recipient and Reply-To) |
| `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` | Yes | EmailJS public key |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical URL and OG metadata |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Sprint 2 | Google Analytics 4 |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Sprint 2 | Interactive map tiles (replaces OSM embed) |

**Security rule:** only the EmailJS public key belongs here. The EmailJS private key must never be added to this project.

---

## Project Structure

```
app/
  (marketing)/         — Public-facing pages (home, about, contact, etc.)
  property/[id]/       — Individual property detail pages
  api/
    contact/           — Contact form API route (POST)
    enquiry/           — Property enquiry API route (POST)
components/
  layout/              — Navbar, Footer, Breadcrumb, Section, Container
  property/            — PropertyGallery, PropertyMap, EnquiryForm, etc.
  sections/            — Page-level section components (HeroSection, etc.)
  ui/                  — Primitive UI components (Button, Typography, Input, etc.)
  motion/              — Animation wrappers (FadeIn, LazyMotion provider)
lib/
  data/                — Static property and neighbourhood data
  types/               — Shared TypeScript types
  hooks/               — Custom React hooks
  motion.ts            — Framer Motion duration and easing constants
  seo.ts               — Canonical URL and metadata helpers
styles/
  tokens.css           — Design token definitions (colours, type, spacing)
  globals.css          — Global styles, Tailwind directives, component classes
```

---

## Key Commands

```bash
npm run dev        # Start development server (http://localhost:3000)
npm run build      # Production build (runs TypeScript check + static generation)
npm run start      # Serve the production build locally
npm run lint       # ESLint
npx tsc --noEmit   # TypeScript type-check only
```

---

## Architecture Notes

- **Static-first.** All property, neighbourhood, and collection pages are statically generated via `generateStaticParams`. The only server-rendered routes are the two API handlers.
- **No external map API key required.** Sprint 1 uses an OpenStreetMap iframe embed (`components/property/PropertyMap.tsx`). To upgrade to Mapbox in Sprint 2, only that file changes.
- **Email delivery.** The API routes (`/api/contact`, `/api/enquiry`) check and rate limit each message, then the browser sends it through EmailJS (`lib/emailjs.ts`).
- **Reduced motion.** `useReducedMotion()` from Framer Motion gates all infinite/parallax JS animations. The global CSS `prefers-reduced-motion` rule handles CSS transitions only.
- **WCAG 2.2 AA.** Focus rings, touch targets (44px minimum), semantic landmark regions, and `aria-live` status messages are implemented throughout.

---

## Deployment

See [`DEPLOYMENT.md`](DEPLOYMENT.md) for the full Vercel deployment runbook.

---

## Sprint Status

| Sprint | Focus | Status |
|---|---|---|
| Sprint 1 | Foundation, forms, map, accessibility | Complete |
| Sprint 2 | Analytics, Mapbox, search, performance | Planned |
| Sprint 3 | CMS integration, authentication | Planned |

Full roadmap: `CA-004_Sprint_Execution_Plan` in `APEXCODEPRINCIPLE/`.
