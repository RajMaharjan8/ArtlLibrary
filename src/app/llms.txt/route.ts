import { getSite, lines } from '../cms'

export const dynamic = 'force-static'

// plain-text summary for AI assistants (llms.txt convention)
export async function GET() {
  const { settings: s, home, works, caseStudies, posts, services } = await getSite()
  const S = s.siteUrl
  const body = `# ${s.siteName}

> ${home.seo?.description ?? ''}

- Disciplines: ${lines(s.disciplines).join(', ')}
- Software: ${lines(s.software).join(', ')}
- Contact: ${s.email}, WhatsApp ${s.phone}
- Instagram: ${s.instagram}
- YouTube: ${s.youtube}

## Pages

- [Home](${S}/): portfolio, process, animation, FAQ
- [Character design](${S}/character-design): character designer in Nepal, process and FAQ
${services.map((x) => `- [${x.title}](${S}/${x.slug}): ${x.seo?.description || x.lede}`).join('\n')}
- [Work](${S}/work): all illustrations
- [Motion](${S}/motion): 2D animation
- [About](${S}/about): who ${s.siteName} is
- [FAQ](${S}/faq): common questions
- [Contact](${S}/contact): email and WhatsApp
${caseStudies.map((c) => `- [${c.title} case study](${S}/work/${c.slug}): ${c.seo?.description || c.lede}`).join('\n')}
${works.map((w) => `- [${w.title}](${S}/work/${w.slug}): ${w.story}`).join('\n')}

## Blog

${posts.map((p) => `- [${p.title}](${S}/blog/${p.slug}): ${p.description}`).join('\n')}
`
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
