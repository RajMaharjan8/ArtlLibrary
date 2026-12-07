import type { Metadata } from 'next'
import Shell from '../Shell'
import { getSite, meta } from '../cms'
import { rich } from '../ui'

export async function generateMetadata(): Promise<Metadata> {
  return { ...meta((await getSite()).faq.seo), alternates: { canonical: '/faq' } }
}

export default async function Faq() {
  const { faq: p, faqs } = await getSite()
  const qa: { id: string; question: string; answer: string }[] = faqs
  // FAQ as structured data: answer engines (Google AI, ChatGPT, Perplexity) can quote these directly
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: qa.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  }
  return (
    <Shell>
      <section className="qa-band faq-page">
        <div>
          <span className="kicker">{p.kicker}</span>
          <h1>{rich(p.heading)}</h1>
          <p className="lede">{rich(p.lede)}</p>
        </div>
        <div className="qa">
          {qa.map((f, i) => (
            <details key={f.id} open={i === 0}>
              <summary>{f.question}<span className="pm" aria-hidden="true" /></summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </Shell>
  )
}
