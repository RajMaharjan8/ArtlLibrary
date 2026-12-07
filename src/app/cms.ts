// All site content comes from DatoCMS, fetched once per build.
// Content changes go live through a rebuild (DatoCMS build trigger → Vercel deploy hook).
// ponytail: one query for the whole site, fine for hundreds of records; split per page if the blog grows past ~100 posts.

const img = 'url alt width height'
const btn = '... on ButtonRecord { label url style newTab }'
const seo = 'seo { title description image { url } twitterCard noIndex }'
const page = `${seo} kicker heading lede`
const recLinks = 'links { __typename ... on WorkRecord { id slug } ... on PostRecord { id slug } ... on CaseStudyRecord { id slug } }'
// posts and service pages can also link to service pages
const recLinksLp = recLinks.replace('CaseStudyRecord { id slug } }', 'CaseStudyRecord { id slug } ... on LandingPageRecord { id slug } }')
const work = `id title slug story ${seo} sketch { ${img} } linework { ${img} } colour { ${img} }`
const blocks = `blocks {
  __typename ... on RecordInterface { id }
  ... on StagesBlockRecord { work { ${work} } }
  ... on WorksBlockRecord { works { ${work} } }
  ... on ImageBlockRecord { image { ${img} } caption }
}`

const QUERY = `{
  settings: siteSetting {
    siteName siteUrl email phone instagram youtube avatar { url } byline authorBio
    disciplines software jobTitles topics stageNames stageNotes
    footerHeading footerText footerCtas { ${btn} } copyright featuredCaseStudy { slug }
    linkedin whatsappMessage hireHeading hireText
  }
  home: homePage {
    ${seo} heroKicker heroHeading heroText heroLinkLabel heroWork { slug }
    journeyKicker journeyHeading journeyEndHeading journeyEndText motionKicker motionHeading motionText
    craftKicker craftHeading faqKicker faqLabel faqHeading faqText contactHeading contactText contactCtas { ${btn} }
  }
  characterDesign: characterDesignPage { ${page} ctas { ${btn} } tiles { url } workKicker workHeading faqKicker faqHeading faqs { id question answer } }
  about: aboutPage { ${page} elsewhereKicker elsewhereHeading ctas { ${btn} } }
  workPage { ${page} illustrationKicker footnote }
  blog: blogPage { ${page} }
  motion: motionPage { ${page} }
  contact: contactPage { ${page} }
  faq: faqPage { ${page} }
  works: allWorks(first: 100, orderBy: position_ASC) { ${work} }
  caseStudies: allCaseStudies(first: 100) {
    id title slug ${seo} kicker heading lede facts cover { ${img} } note clientName clientLocation genres
    cardKicker cardHeading cardText teaserHeading teaserText
    body {
      __typename
      ... on TextBlockRecord { id text { value ${recLinks} } }
      ... on ImageBlockRecord { id image { ${img} } caption }
      ... on ImagePairBlockRecord { id imageA { ${img} } labelA captionA imageB { ${img} } labelB captionB tintB }
    }
  }
  posts: allPosts(first: 100, orderBy: [date_DESC, _createdAt_DESC]) {
    id title slug description date focusKeyword _updatedAt cover { ${img} } ${seo}
    body { value ${recLinksLp} ${blocks} }
  }
  services: allLandingPages(first: 100, orderBy: position_ASC) {
    id title slug summary focusKeyword _updatedAt ${page} ctas { ${btn} } galleryKicker galleryHeading gallery { ${img} }
    body { value ${recLinksLp} ${blocks} }
    faqKicker faqHeading faqs { id question answer }
  }
  faqs: allFaqs(first: 100, orderBy: position_ASC, filter: { showOnFaqPage: { eq: true } }) { id question answer }
  clips: allClips(first: 100, orderBy: position_ASC) { title length video { url } poster { url } }
}`

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Img = { url: string; alt?: string | null; width?: number; height?: number } | null
export type Seo = { title?: string; description?: string; image?: { url: string } | null; twitterCard?: string; noIndex?: boolean } | null
export type Work = { id: string; title: string; slug: string; story: string; seo: Seo; sketch: Img; linework: Img; colour: Img }
export type Post = { id: string; title: string; slug: string; description: string; date: string; cover: Img; seo: Seo; body: any; focusKeyword?: string; _updatedAt?: string }
export type CaseStudy = Record<string, any> & { id: string; title: string; slug: string; cover: Img; seo: Seo }
export type Site = Record<string, any> & { works: Work[]; posts: Post[]; caseStudies: CaseStudy[]; services: Service[] }
export type Service = Record<string, any> & { id: string; title: string; slug: string; summary: string; seo: Seo }

const BUILD = process.env.VERCEL_DEPLOYMENT_ID ?? Date.now()

async function load(): Promise<Site> {
  const token = process.env.DATOCMS_READ_TOKEN
  if (!token) throw new Error('DATOCMS_READ_TOKEN is not set (see .env.local / Vercel env vars)')
  // Next caches fetch() in .next/cache (and Vercel restores it between builds), which would
  // rebuild with stale content after a DatoCMS publish. A per-build key makes every build fetch fresh.
  const res = await fetch(`https://graphql.datocms.com/?build=${BUILD}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY }),
  })
  const json = await res.json()
  if (json.errors) throw new Error('DatoCMS: ' + JSON.stringify(json.errors))
  return json.data
}

// fetched once per build process; fresh on every request in `next dev`
let cached: Promise<Site> | undefined
export const getSite = () => (process.env.NODE_ENV === 'development' ? load() : (cached ??= load()))

export const lines = (s?: string | null) => (s ?? '').split('\n').map((l) => l.trim()).filter(Boolean)
// Dato image CDN: modern formats, capped width
export const src = (i: Img | { url: string } | null | undefined, w = 1600) => (i ? `${i.url}?auto=format&fit=max&w=${w}` : '')
export const recordHref = (r: { __typename: string; slug: string }) =>
  r.__typename === 'PostRecord' ? `/blog/${r.slug}` : r.__typename === 'LandingPageRecord' ? `/${r.slug}` : `/work/${r.slug}`
// SEO field → Next metadata, with fallbacks
export const meta = (seo: Seo, fallback: { title?: string; description?: string; image?: string } = {}) => {
  const title = seo?.title || fallback.title
  const description = seo?.description || fallback.description
  const image = seo?.image?.url || fallback.image
  return { title, description, ...(image && { openGraph: { title, description, images: image } }), ...(seo?.noIndex && { robots: { index: false } }) }
}
