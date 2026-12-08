// One-time content update (Dec 2026): /cartoonist gallery shows cartoon pieces only; the anime-style
// phone case designs (Boa & Luffy, Luffy, Sabo) move to their own /phone-case-design page and are used only there.
//   node --env-file=.env.local scripts/cartoonist-gallery-and-phone-cases.mjs
import { buildClient, buildBlockRecord } from '@datocms/cma-client-node'
import { parse5ToStructuredText } from 'datocms-html-to-structured-text'
import { parse } from 'parse5'

const client = buildClient({ apiToken: process.env.DATOCMS_API_TOKEN })
const models = Object.fromEntries((await client.itemTypes.list()).map((m) => [m.api_key, m.id]))
const page = async (slug) => (await client.items.list({ filter: { type: 'landing_page', fields: { slug: { eq: slug } } } }))[0]
if (await page('phone-case-design')) { console.error('Already done (/phone-case-design exists).'); process.exit(1) }

const ups = {}
for await (const u of client.uploads.listPagedIterator()) ups[u.filename] = u.id
const im = (filename, alt) => {
  if (!ups[filename]) throw new Error('missing upload ' + filename)
  return { upload_id: ups[filename], alt, title: null, custom_data: {}, focal_point: null }
}
const doc = async (h) => ({ schema: 'dast', document: { type: 'root', children: (await parse5ToStructuredText(parse(h))).document.children } })
const settings = (await client.items.list({ filter: { type: 'site_setting' } }))[0]
const wa = (msg) => `https://wa.me/${settings.phone.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`
const mail = (subject) => `mailto:${settings.email}?subject=${encodeURIComponent(subject)}`
const btn = (label, url, style) => buildBlockRecord({ item_type: { type: 'item_type', id: models.button }, label, url, style, new_tab: /^https?:/.test(url) })

// ---------- /cartoonist: cartoon pieces only ----------
const cartoonist = await page('cartoonist')
await client.items.update(cartoonist.id, {
  seo: { ...cartoonist.seo, image: ups['kitchen-drama.webp'] },
  gallery_heading: 'Big heads, *bigger expressions.*',
  gallery: [
    im('kitchen-drama.webp', 'Cartoon of a cook looming behind a startled man eating rice, by Weebonomics'),
    im('thukuna.webp', 'Chibi Sukuna from Jujutsu Kaisen laughing with one foot up, by Weebonomics'),
    im('ufo-ride.webp', 'Birdman and Shinchan riding a UFO, fan art by Weebonomics'),
    im('shinchan-signal.webp', 'Cartoon Ninja Hattori characters at a traffic light, fan art by Weebonomics'),
    im('gojo-croissant.webp', 'Chibi Gojo holding a croissant, fan art by Weebonomics'),
    im('spongebob.webp', 'Cartoon SpongeBob sitting in a giant shell on a dock, from Gone Fishing, fan art by Weebonomics'),
    im('finn-brushing.webp', 'Cartoon Finn brushing his teeth while Jake naps, from Adventure Time, fan art by Weebonomics'),
    im('jinshi-pointing.webp', 'Cartoon Jinshi from The Apothecary Diaries smiling with one finger raised, fan art by Weebonomics'),
  ],
  body: await doc(`<p>Weebonomics is a <strong>cartoonist in Nepal</strong> drawing <strong>cartoon illustrations, characters, chibi art and single-panel gag comics</strong>. I draw digitally, in passes: sketch, linework, colour, then shading. Most illustrations are finished in under a week.</p>
<h2>What I draw as a cartoonist</h2><ul><li><p>Cartoon illustrations of characters and people.</p></li><li><p>Original characters, through <a href="/character-design">character design</a>.</p></li><li><p>Single-panel gag comics: see the <a href="/comic-artist">comic artist</a> page.</p></li><li><p>Mascots for shops and brands: see <a href="/mascot-design">mascot design</a>.</p></li><li><p>Chibi art and stickers: see <a href="/sticker-design">sticker design</a>.</p></li><li><p>Phone case artwork: see the <a href="/phone-case-design">phone cases</a> I designed.</p></li></ul>
<h2>Cartoon or anime style</h2><p>Most pieces are pure cartoon, with big heads, simple shapes and big expressions, like chibi Sukuna or Birdman and Shinchan on their UFO above. Some lean anime, like Jinshi from The Apothecary Diaries. Tell me which you want, or send a reference you like.</p>
<h2>Working with a cartoonist in Nepal</h2><p>Everything is drawn and delivered digitally, so you can brief me on WhatsApp or email. Send what the cartoon is for, who is in it, any references and your deadline. I share the sketch first, so changes happen before linework and colour.</p>
<h2>See how I draw</h2><p>The tutorials show the same passes on real files: <a href="/blog/how-to-draw-cartoon-characters">how to draw cartoon characters</a>, <a href="/blog/how-to-draw-cartoon-faces">how to draw cartoon faces</a>, <a href="/blog/how-to-draw-anime-characters">how to draw anime characters</a> and <a href="/blog/how-to-draw-a-cartoon-cat">how to draw a cartoon cat</a>.</p>`),
})
console.log('cartoonist updated')

// ---------- /phone-case-design: the only place these three designs appear ----------
const pc = await client.items.create({
  item_type: { type: 'item_type', id: models.landing_page },
  title: 'Phone cases', slug: 'phone-case-design', summary: 'Phone case designs', focus_keyword: 'phone case design',
  seo: {
    title: 'Phone Case Design: Anime-Style Cases | Weebonomics',
    description: 'Phone case designs by Weebonomics in Nepal: anime-style One Piece artwork of Boa Hancock and Luffy, Luffy in a suit, and Sabo, drawn to fill a phone case.',
    image: ups['boa-luffy.webp'],
  },
  kicker: 'Phone cases · Anime style · Nepal', heading: 'Phone cases *I designed.*',
  lede: 'Anime-style artwork drawn for phone cases: Boa Hancock and Luffy, Luffy in a suit, and Sabo, from One Piece. Designed by Weebonomics in Nepal.',
  ctas: [btn('Ask about a case ↗', mail('Phone case design'), 'solid'), btn('WhatsApp ↗', wa("Hi Weebonomics! I'd like to ask about a phone case design."), 'light')],
  gallery_kicker: 'Phone case designs', gallery_heading: 'Art made for *the back of a phone.*',
  gallery: [
    im('boa-luffy.webp', 'Phone case design: Boa Hancock holding a grinning Luffy’s face, anime-style fan art by Weebonomics'),
    im('luffy-suit.webp', 'Phone case design: Luffy in a grey suit, anime-style fan art by Weebonomics'),
    im('sabo.webp', 'Phone case design: Sabo in a shirt and waistcoat, anime-style fan art by Weebonomics'),
  ],
  body: await doc(`<p>These are <strong>phone case designs</strong> I drew: full-colour, anime-style illustrations of One Piece characters made to cover the back of a phone. The Luffy and Sabo designs were drawn on a tall 1460 × 2600 px canvas, the shape of a phone, so the character fills the case.</p>
<h2>The designs</h2><ul><li><p><strong>Boa and Luffy:</strong> Boa Hancock holding a grinning Luffy's face.</p></li><li><p><strong>Luffy:</strong> Luffy in a grey suit, one hand on his hip.</p></li><li><p><strong>Sabo:</strong> Sabo in a shirt and waistcoat.</p></li></ul>
<h2>How the phone case design was drawn</h2><p>Each design went through the same passes as all my work: sketch, linework, flat colour, then shading. You can see those steps on another Luffy in <a href="/blog/how-to-draw-anime-characters">how to draw anime characters</a>.</p>
<h2>More artwork</h2><p>For cartoon-style pieces, see the <a href="/cartoonist">cartoonist</a> page, or browse all <a href="/work">work</a>.</p>`),
})
await client.items.publish(cartoonist.id)
await client.items.publish(pc.id)
console.log('phone cases page created and published')
