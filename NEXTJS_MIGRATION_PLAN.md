# ArtPortfolio → Next.js Migration Plan

**Branch:** `update-to-next`  
**Current Stack:** Vite + React 19 (CSR)  
**Target Stack:** Next.js 15 (App Router) + React 19 + TypeScript  
**Goal:** SEO-ready, indexable pages, optimal Core Web Vitals

---

## 📦 Phase 0: Repository Setup (Day 1)

### 0.1 Initialize Next.js in Place
```bash
# From project root
npx create-next-app@latest . \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --use-npm \
  --no-turbopack
```
- **Overwrite** `package.json`, `tsconfig.json`, `next.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`
- **Keep** `src/index.css` (rename to `src/app/globals.css`)
- **Keep** `public/` assets as-is

### 0.2 Install Additional Dependencies
```bash
npm install gsap@^3.15.1 framer-motion@^11.0.0
npm install -D @types/gsap@^3.0.0  # if needed
```

### 0.3 Configure `next.config.ts`
```ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [],
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  // Enable static exports for full SSG if needed later
  // output: 'export',
}

export default nextConfig
```

---

## 🗂 Phase 1: Route Structure & File-Based Routing (Day 1–2)

### 1.1 Define Route Map
| Current Hash | New Route | Type | Priority |
|--------------|-----------|------|----------|
| `#top` (hero) | `/` | SSG | Critical |
| `#journey` | `/journey` | SSG | Critical |
| `#journey/:piece` | `/journey/[piece]` | SSG | High |
| `#motion` | `/motion` | SSG | High |
| `#motion/:clip` | `/motion/[clip]` | SSG | Medium |
| `#craft` | `/craft` | SSG | Medium |
| `#faq` | `/faq` | SSG | Medium |
| `#contact` | `/contact` | SSG | Medium |

### 1.2 Create Route Files
```
src/app/
├── layout.tsx           # Root layout: metadata, fonts, globals.css
├── page.tsx             # Home/Hero (was #top)
├── globals.css          # Global styles (from index.css)
├── journey/
│   ├── page.tsx         # Journey overview (was #journey)
│   └── [piece]/
│       └── page.tsx     # Individual piece detail (NEW — indexable URLs!)
├── motion/
│   ├── page.tsx         # Motion gallery (was #motion)
│   └── [clip]/
│       └── page.tsx     # Individual video page (NEW)
├── craft/
│   └── page.tsx         # Skills/software (was #craft)
├── faq/
│   └── page.tsx         # FAQ (was #faq)
├── contact/
│   └── page.tsx         # Contact (was #contact)
└── sitemap.ts           # Auto-generated
```

---

## 🎨 Phase 2: Component Extraction & Migration (Day 2–4)

### 2.1 Extract Reusable Components
Create `src/components/`:
```
src/components/
├── ui/
│   ├── Button.tsx
│   ├── Link.tsx
│   ├── Icon.tsx
│   └── ...
├── layout/
│   ├── Header.tsx       # Nav + brand + socials
│   └── Footer.tsx       # Contact + copyright
├── hero/
│   ├── Hero.tsx         # Hero section with animated layers
│   └── LayerShowcase.tsx
├── journey/
│   ├── JourneyTrack.tsx      # Horizontal scroll track
│   ├── Chapter.tsx           # Each piece chapter
│   ├── StagePlate.tsx        # Sketch/Linework/Colour figure
│   └── ProgressBar.tsx
├── motion/
│   ├── Reel.tsx
│   ├── ClipCard.tsx
│   └── Lightbox.tsx          # Video modal (use <dialog>)
├── craft/
│   └── SkillsGrid.tsx
├── faq/
│   ├── FAQList.tsx
│   └── FAQItem.tsx
└── providers/
    └── GSAPProvider.tsx   # Client-side only GSAP registration
```

### 2.2 Convert GSAP → Framer Motion (Recommended)
| GSAP Feature | Framer Motion Equivalent |
|--------------|--------------------------|
| `gsap.from()` | `<motion.div initial={{y:40, opacity:0}} animate={{y:0, opacity:1}}>` |
| `ScrollTrigger` | `whileInView` + `viewport={{once: true}}` |
| `SplitText` | Custom component or `motion.span` per word/line |
| Pinned horizontal scroll | `useScroll` + `useTransform` (or keep GSAP just for this) |

**Strategy**: Keep GSAP **only** for the complex horizontal journey track (pinning + scrub). Move all other animations to Framer Motion.

```tsx
// src/components/providers/GSAPProvider.tsx
'use client'
import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function GSAPProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    return () => ScrollTrigger.getAll().forEach(t => t.kill())
  }, [])
  return <>{children}</>
}
```

Wrap in layout:
```tsx
// src/app/layout.tsx
import { GSAPProvider } from '@/components/providers/GSAPProvider'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <GSAPProvider>{children}</GSAPProvider>
      </body>
    </html>
  )
}
```

### 2.3 Image Optimization with `next/image`
```tsx
// Before (Vite)
<img src={`/journey/${file}-${i+1}.webp`} alt="..." loading="lazy" />

// After (Next.js)
import Image from 'next/image'

<Image
  src={`/journey/${file}-${i+1}.webp`}
  alt={...}
  width={800}
  height={600}
  sizes="(max-width: 768px) 100vw, 50vw"
  placeholder="blur"
  blurDataURL="data:image/webp;base64,..."
/>
```
- Hero image: `priority={true}` + `fetchPriority="high"`
- Generate blur placeholders: `npm install sharp` + build-time script

---

## 🏷 Phase 3: Metadata & SEO per Route (Day 3–4)

### 3.1 Root Layout Metadata (`src/app/layout.tsx`)
```tsx
import type { Metadata, Viewport } from 'next'

export const metadata: Metadata = {
  title: {
    default: 'Weebonomics — Illustrator & 2D Animator',
    template: '%s | Weebonomics',
  },
  description: 'Portfolio of Weebonomics: character illustration, chibi design, comics and 2D animation. See the journey from sketch to story.',
  keywords: ['illustrator', '2D animator', 'character design', 'concept art', 'Toon Boom', 'portfolio'],
  authors: [{ name: 'Weebonomics', url: 'https://weebonomics.com' }],
  creator: 'Weebonomics',
  publisher: 'Weebonomics',
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://weebonomics.com',
    siteName: 'Weebonomics',
    title: 'Weebonomics — Illustrator & 2D Animator',
    description: 'Portfolio of Weebonomics: character illustration, chibi design, comics and 2D animation.',
    images: [
      { url: '/art/weebonomics.webp', width: 1200, height: 630, alt: 'Weebonomics portfolio' },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Weebonomics — Illustrator & 2D Animator',
    description: 'Portfolio of Weebonomics: character illustration, chibi design, comics and 2D animation.',
    images: ['/art/weebonomics.webp'],
    creator: '@weebonomics101',
  },
  verification: {
    google: 'your-google-site-verification-code',
  },
}

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
}
```

### 3.2 Per-Page Metadata Examples

**`src/app/journey/page.tsx`**
```tsx
export const metadata: Metadata = {
  title: 'The Journey — Sketch to Colour',
  description: 'Walk through five pieces from messy sketch to finished illustration. See the three-stage process: Sketch → Linework → Colour.',
  openGraph: {
    title: 'The Journey — Weebonomics',
    description: 'Five pieces, three stages each. Scroll through the creative process.',
    images: ['/journey/ponyo-3.webp'],
  },
}
```

**`src/app/journey/[piece]/page.tsx`**
```tsx
interface Props { params: Promise<{ piece: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { piece } = await params
  const pieceData = WORKS.find(w => w[0] === piece)
  if (!pieceData) return { title: 'Not Found' }

  const [, title, story] = pieceData
  return {
    title: `${title} — Process Breakdown`,
    description: `${story} See the evolution from sketch to final colour.`,
    openGraph: {
      title: `${title} — Weebonomics`,
      description: story,
      images: [`/journey/${piece}-3.webp`],
      type: 'article',
    },
  }
}
```

### 3.3 JSON-LD Structured Data Components

**`src/components/seo/PersonSchema.tsx`**
```tsx
'use client'
import Script from 'next/script'

export function PersonSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Weebonomics',
    url: 'https://weebonomics.com',
    sameAs: [
      'https://www.instagram.com/weebonomics101/',
      'https://www.youtube.com/@weebonomics_101',
    ],
    knowsAbout: [
      'Character Illustration',
      '2D Animation',
      'Concept Art',
      'Character Design',
      'Toon Boom Harmony',
      'Adobe Photoshop',
    ],
    jobTitle: 'Illustrator & 2D Animator',
    worksFor: {
      '@type': 'Organization',
      name: 'Weebonomics',
    },
  }

  return (
    <Script
      id="person-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
```

**`src/components/seo/CreativeWorkSchema.tsx`** (for journey pieces)
```tsx
interface Props { piece: typeof WORKS[0] }

export function CreativeWorkSchema({ piece }: Props) {
  const [file, title, story] = piece
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'VisualArtwork',
    name: title,
    description: story,
    creator: { '@type': 'Person', name: 'Weebonomics' },
    image: [
      `https://weebonomics.com/journey/${file}-1.webp`,
      `https://weebonomics.com/journey/${file}-2.webp`,
      `https://weebonomics.com/journey/${file}-3.webp`,
    ],
    artform: 'Digital Illustration',
    artMedium: 'Digital',
    dateCreated: '2026', // Update per piece
  }

  return (
    <Script
      id={`creativework-${file}`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
```

**`src/components/seo/FAQSchema.tsx`**
```tsx
export function FAQSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: a,
      },
    })),
  }

  return (
    <Script
      id="faq-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
```

---

## ⚡ Phase 4: Performance & Core Web Vitals (Day 4–5)

### 4.1 Font Optimization
```tsx
// src/app/layout.tsx
import { Inter, Space_Grotesk } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
})

<body className={`${inter.variable} ${spaceGrotesk.variable} font-sans`}>
```

### 4.2 Critical CSS & Script Loading
- Move GSAP to **client-only** components (already in `GSAPProvider`)
- Defer non-critical JS: `next/script` with `strategy="lazyOnload"`
- Preload hero image: `<link rel="preload" as="image" href="/journey/code-1.webp" />`

### 4.3 Bundle Analysis
```bash
npm install -D @next/bundle-analyzer
```
```ts
// next.config.ts
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})
module.exports = withBundleAnalyzer(nextConfig)
```
Run: `ANALYZE=true npm run build`

### 4.4 Target Metrics
| Metric | Target | Strategy |
|--------|--------|----------|
| **LCP** | < 2.5s | Priority hero image, preload, optimized fonts |
| **INP** | < 200ms | Minimize main-thread work, defer GSAP, use `useTransition` |
| **CLS** | < 0.1 | Explicit image dimensions, `next/image`, font `display: swap` |

---

## 🗺 Phase 5: Sitemap, Robots & Deployment (Day 5)

### 5.1 Auto-Generate Sitemap (`src/app/sitemap.ts`)
```ts
import { MetadataRoute } from 'next'

const BASE_URL = 'https://weebonomics.com'

export default function sitemap(): MetadataRoute.Sitemap {
  const pieces = WORKS.map(([file]) => file)
  const clips = CLIPS.map(([file]) => file)

  return [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: 'monthly', priority: 1 },
    { url: `${BASE_URL}/journey`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9 },
    ...pieces.map(p => ({
      url: `${BASE_URL}/journey/${p}`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.7,
    })),
    { url: `${BASE_URL}/motion`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    ...clips.map(c => ({
      url: `${BASE_URL}/motion/${c}`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.6,
    })),
    { url: `${BASE_URL}/craft`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.5 },
    { url: `${BASE_URL}/faq`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/contact`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.5 },
  ]
}
```

### 5.2 Robots.txt (`src/app/robots.ts`)
```ts
import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: 'https://weebonomics.com/sitemap.xml',
    host: 'https://weebonomics.com',
  }
}
```

### 5.3 Deploy to Vercel
```bash
# Push branch
git push origin update-to-next

# In Vercel dashboard:
# 1. Import project from GitHub
# 2. Set Root Directory: ./
# 3. Build Command: npm run build
# 4. Output Directory: .next (default)
# 5. Add Environment Variables if needed
# 6. Deploy
```

---

## ✅ Phase 6: Post-Launch Verification (Week 2)

### 6.1 Technical SEO Checklist
- [ ] Submit sitemap to **Google Search Console**
- [ ] Test **URL Inspection** for `/`, `/journey`, `/journey/ponyo`, `/motion/quaso`
- [ ] Validate **Rich Results** (Person, CreativeWork, FAQPage) in [Rich Results Test](https://search.google.com/test/rich-results)
- [ ] Check **Core Web Vitals** in PageSpeed Insights / Search Console
- [ ] Verify **mobile usability** in Search Console

### 6.2 Analytics Setup
- [ ] Add **Google Analytics 4** (via `next/script` or `@vercel/analytics`)
- [ ] Add **Google Search Console** verification
- [ ] Set up **Web Vitals** logging (Vercel Analytics or custom)

### 6.3 Content Expansion (Ongoing)
- [ ] Add blog section: `/blog/how-i-animate-in-toon-boom`
- [ ] Add case studies: `/case-studies/ponyo-bowl`
- [ ] Schema: `Article`, `HowTo`, `VideoObject`

---

## 🔄 Rollback Plan

If issues arise:
```bash
# Return to original Vite version
git checkout seo
npm install
npm run dev
```

The `seo` branch remains untouched with the working Vite version.

---

## 📋 Summary: File Changes Overview

### New Files (~35)
```
src/app/
├── layout.tsx
├── page.tsx
├── globals.css
├── sitemap.ts
├── robots.ts
├── journey/page.tsx
├── journey/[piece]/page.tsx
├── motion/page.tsx
├── motion/[clip]/page.tsx
├── craft/page.tsx
├── faq/page.tsx
├── contact/page.tsx

src/components/
├── providers/GSAPProvider.tsx
├── layout/Header.tsx
├── layout/Footer.tsx
├── hero/Hero.tsx
├── hero/LayerShowcase.tsx
├── journey/JourneyTrack.tsx
├── journey/Chapter.tsx
├── journey/StagePlate.tsx
├── journey/ProgressBar.tsx
├── motion/Reel.tsx
├── motion/ClipCard.tsx
├── motion/Lightbox.tsx
├── craft/SkillsGrid.tsx
├── faq/FAQList.tsx
├── faq/FAQItem.tsx
├── seo/PersonSchema.tsx
├── seo/CreativeWorkSchema.tsx
├── seo/FAQSchema.tsx
├── ui/Button.tsx
├── ui/Link.tsx
├── ui/Icon.tsx

next.config.ts (updated)
```

### Modified Files
- `package.json` (dependencies, scripts)
- `tsconfig.json` (Next.js paths)
- `vite.config.ts` → **delete** (replaced by `next.config.ts`)
- `index.html` → **delete** (Next.js handles HTML)
- `src/main.tsx` → **delete** (Next.js uses `layout.tsx` + `page.tsx`)
- `src/App.tsx` → **refactored** into components + route pages
- `src/index.css` → `src/app/globals.css`

### Deleted Files
- `vite.config.ts`
- `index.html`
- `src/main.tsx`
- `src/App.tsx` (logic distributed)

---

## 🎯 Success Criteria

| Criterion | Measurement |
|-----------|-------------|
| **All pages indexable** | `site:weebonomics.com` returns 10+ URLs |
| **Rich results appear** | Person, CreativeWork, FAQ in SERP |
| **Core Web Vitals pass** | LCP < 2.5s, INP < 200ms, CLS < 0.1 |
| **Zero console errors** | Clean Lighthouse audit |
| **Animations smooth** | 60fps on desktop/mobile, respects `prefers-reduced-motion` |
| **Build succeeds** | `npm run build` exits 0 |

---

**Estimated Effort:** 5–7 focused days  
**Risk:** Low (original branch preserved)  
**Reward:** Fully SEO-ready, indexable portfolio with room to grow