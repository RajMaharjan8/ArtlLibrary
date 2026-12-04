import { SITE, EMAIL, PHONE, INSTA, YOUTUBE, CRAFT, SOFTWARE, WORKS, slug } from '../site'
import { POSTS } from '../blog/posts'

export const dynamic = 'force-static'

// plain-text summary for AI assistants (llms.txt convention)
export function GET() {
  const body = `# Weebonomics

> Digital artist, character designer, character artist and cartoonist based in Nepal. Open for freelance work.

- Disciplines: ${CRAFT.join(', ')}
- Software: ${SOFTWARE.join(', ')}
- Contact: ${EMAIL}, WhatsApp ${PHONE}
- Instagram: ${INSTA}
- YouTube: ${YOUTUBE}

## Pages

- [Home](${SITE}/): portfolio, process, animation, FAQ
- [Character design](${SITE}/character-design): character designer in Nepal, process and FAQ
- [Work](${SITE}/work): all illustrations
- [SweetFusion brand illustration](${SITE}/work/sweetfusion): client case study, a brand illustration featuring Chopper (rough to final) used by the SweetFusion shop in Pimbahal, Lalitpur, plus their logo
- [Motion](${SITE}/motion): 2D animation
- [About](${SITE}/about): who Weebonomics is
- [FAQ](${SITE}/faq): common questions
- [Contact](${SITE}/contact): email and WhatsApp
${WORKS.map(([, t, story]) => `- [${t}](${SITE}/work/${slug(t)}): ${story}`).join('\n')}

## Blog

${POSTS.map((p) => `- [${p.title}](${SITE}/blog/${p.slug}): ${p.description}`).join('\n')}
`
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
