import type { Metadata } from 'next'
import Shell from '../Shell'
import { FAQS } from '../site'

export const metadata: Metadata = {
  title: 'FAQ | Weebonomics, Digital Artist & Character Designer in Nepal',
  description: 'Answers about working with Weebonomics: services, process, turnaround, software, location and how to hire a character designer in Nepal.',
  alternates: { canonical: '/faq' },
}

// FAQ as structured data: answer engines (Google AI, ChatGPT, Perplexity) can quote these directly
const ld = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
}

export default function Faq() {
  return (
    <Shell>
      <section className="qa-band faq-page">
        <div>
          <span className="kicker">FAQ</span>
          <h1>Questions, <em>answered.</em></h1>
          <p className="lede">Still unsure? <a href="/contact">Just ask.</a></p>
        </div>
        <div className="qa">
          {FAQS.map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>{q}<span className="pm" aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </Shell>
  )
}
