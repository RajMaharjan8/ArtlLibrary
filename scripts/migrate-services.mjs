// One-time content update (Dec 2026): service landing pages, 5 keyword-focused posts,
// focus keyword fields, LinkedIn/WhatsApp contact fields, refreshed copy for comic/mascot/sticker work.
//   node --env-file=.env.local scripts/migrate-services.mjs
import { buildClient, buildBlockRecord } from '@datocms/cma-client-node'
import { parse5ToStructuredText } from 'datocms-html-to-structured-text'
import { parse } from 'parse5'

const client = buildClient({ apiToken: process.env.DATOCMS_API_TOKEN })
// Source images live outside the repo (Vercel size); everything the site shows is served from DatoCMS.
const PUBLIC = process.env.MEDIA_DIR ?? `${process.env.HOME}/Documents/artworks/portfolio-site-media/`
const models = Object.fromEntries((await client.itemTypes.list()).map((m) => [m.api_key, m.id]))
if (models.landing_page) { console.error('Already migrated (landing_page exists).'); process.exit(1) }

const one = async (type) => (await client.items.list({ filter: { type } }))[0]
const all = (type) => client.items.list({ filter: { type }, page: { limit: 100 } })
const field = (model, f) => client.fields.create(models[model], f)
const txt = (api_key, label, hint) => ({ api_key, label, hint, field_type: 'text', appearance: { editor: 'textarea', parameters: {}, addons: [] } })
const focus = { api_key: 'focus_keyword', label: 'Focus keyword', field_type: 'string', hint: 'The one search phrase this page targets. Use it in the title, first paragraph, one heading and the meta description. Check with: npm run seo' }

// ---------- schema ----------
await field('post', focus)
await field('site_setting', { api_key: 'linkedin', label: 'LinkedIn URL (optional)', field_type: 'string' })
await field('site_setting', txt('whatsapp_message', 'WhatsApp pre-filled message'))
await field('site_setting', { api_key: 'hire_heading', label: 'Hire box heading (end of posts & service pages)', field_type: 'string' })
await field('site_setting', txt('hire_text', 'Hire box text'))

const lp = await client.itemTypes.create({ name: 'Service page', api_key: 'landing_page', sortable: true, draft_mode_active: true, hint: 'Pages like /comic-artist, one per service you want to rank for' })
models.landing_page = lp.id
const lpFields = [
  { api_key: 'title', label: 'Title (menu & footer)', field_type: 'string', validators: { required: {} } },
  { api_key: 'slug', label: 'Slug (URL)', field_type: 'slug', validators: { slug_title_field: 'title', required: {}, unique: {} } },
  { api_key: 'summary', label: 'Menu one-liner', field_type: 'string' },
  focus,
  { api_key: 'seo', label: 'SEO', field_type: 'seo' },
  { api_key: 'kicker', label: 'Kicker', field_type: 'string' },
  txt('heading', 'Heading', 'Wrap words in *asterisks* for the italic accent. New line = line break.'),
  txt('lede', 'Intro text', 'Supports [link text](/url)'),
  { api_key: 'ctas', label: 'Buttons', field_type: 'rich_text', validators: { rich_text_blocks: { item_types: [models.button] } } },
  { api_key: 'gallery_kicker', label: 'Gallery kicker', field_type: 'string' },
  txt('gallery_heading', 'Gallery heading'),
  { api_key: 'gallery', label: 'Gallery (set alt text on each image)', field_type: 'gallery' },
  { api_key: 'body', label: 'Body (first paragraph = the highlighted direct answer)', field_type: 'structured_text', validators: { structured_text_blocks: { item_types: ['stages_block', 'works_block', 'image_block'].map((k) => models[k]) }, structured_text_links: { item_types: ['work', 'post', 'case_study', 'landing_page'].map((k) => models[k]) } } },
  { api_key: 'faq_kicker', label: 'Questions kicker', field_type: 'string' },
  txt('faq_heading', 'Questions heading'),
  { api_key: 'faqs', label: 'Questions', field_type: 'links', validators: { items_item_type: { item_types: [models.faq] } } },
]
const made = {}
for (const f of lpFields) {
  const v = { ...f.validators }
  if (v.slug_title_field) v.slug_title_field = { title_field_id: made.title }
  made[f.api_key] = (await field('landing_page', { ...f, validators: v })).id
}
// posts may link to service pages too
for (const f of await client.fields.list(models.post)) {
  if (f.api_key !== 'body') continue
  const links = f.validators.structured_text_links
  await client.fields.update(f.id, { validators: { ...f.validators, structured_text_links: { ...links, item_types: [...links.item_types, models.landing_page] } } })
}
console.log('schema ok')

// ---------- helpers ----------
const up = {}
const upload = async (path, alt) => {
  up[path] ??= (await client.uploads.createFromLocalFile({ localPath: PUBLIC + path, skipCreationIfAlreadyExists: true })).id
  return { upload_id: up[path], alt, title: null, custom_data: {}, focal_point: null }
}
const created = []
const create = async (type, fields) => { const r = await client.items.create({ item_type: { type: 'item_type', id: models[type] }, ...fields }); created.push(r.id); return r }
const block = (type, fields) => buildBlockRecord({ item_type: { type: 'item_type', id: models[type] }, ...fields })
const doc = async (...parts) => {
  const children = []
  for (const p of parts) {
    if (typeof p === 'string') children.push(...(await parse5ToStructuredText(parse(p))).document.children)
    else children.push({ type: 'block', item: p })
  }
  return { schema: 'dast', document: { type: 'root', children } }
}
const img = async (path, alt, caption) => block('image_block', { image: await upload(path, alt), caption })

const settings = await one('site_setting')
const EMAIL = settings.email
const PHONE = settings.phone
const WA_MSG = "Hi Weebonomics! I found your portfolio and I'd like to talk about a project."
const wa = (msg = WA_MSG) => `https://wa.me/${PHONE.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`
const mail = (subject) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`
const btn = (label, url, style = 'outline') => block('button', { label, url, style, new_tab: /^https?:/.test(url) })
const faq = async (question, answer) => (await create('faq', { question, answer, show_on_faq_page: false })).id

// ---------- service pages ----------
const COMIC = 'art/pikachu-shinchan.webp'
await create('landing_page', {
  title: 'Comic artist', slug: 'comic-artist', summary: 'Gag comics & comic strips', focus_keyword: 'comic artist',
  seo: { title: 'Comic Artist for Hire in Nepal: Gag Comics & Comic Strips | Weebonomics', description: 'Weebonomics is a comic artist in Nepal drawing single-panel gag comics, comic strips and cartoon characters. See the comics, then message on WhatsApp or email.', image: (await upload(COMIC, 'Pikachu and Shinchan gag comic by Weebonomics')).upload_id },
  kicker: 'Comic artist · Cartoonist · Nepal', heading: 'Comic artist *for hire.*',
  lede: 'Short cartoon comics that land one joke: single-panel gag comics told in two or three beats, comic strips, and the characters in them. Drawn by Weebonomics, a comic artist in Nepal.',
  ctas: [btn('Start a comic ↗', mail('Comic project'), 'solid'), btn('WhatsApp ↗', wa("Hi Weebonomics! I'd like a comic drawn."), 'light')],
  gallery_kicker: 'Comics', gallery_heading: 'One image, *one joke.*',
  gallery: [
    await upload(COMIC, 'Three-beat gag comic: Shinchan hugs Pikachu, gets shocked down to his skeleton, then stands frazzled'),
    await upload('art/shinchan-hattori.webp', 'Two-beat gag comic: Shinchan tugs a red sash, then Hattori is left without it'),
    await upload('art/how-i-code.webp', 'Two-beat gag comic: a sleepy cat presses Enter on a laptop, then goes back to sleep'),
    await upload('art/bubu-shinchan.webp', 'Two-beat banana peel gag comic featuring Shinchan'),
  ],
  body: await doc(`<p>A <strong>comic artist</strong> turns a joke or a story beat into drawings people read in seconds. I draw <strong>single-panel gag comics</strong>: one image, two or three beats from top to bottom, with expression and timing doing the work instead of long dialogue.</p>
<h2>What I draw as a comic artist</h2><ul><li><p>Single-panel gag comics for Instagram and other feeds.</p></li><li><p>Short comic strips built around one punchline.</p></li><li><p>The characters in them, through <a href="/character-design">character design</a>.</p></li><li><p>Cartoon versions of characters you already have.</p></li></ul>
<h2>How a comic gets made</h2><p>Every comic goes sketch, linework, colour. The sketch is where the timing is decided, so that is when you give feedback. The whole method is in <a href="/blog/how-to-write-a-single-panel-gag-comic">how to write a single-panel gag comic</a>.</p>
<h2>Before you hire a comic artist</h2><p>Have the setup and punchline ready, plus references for any existing characters. <a href="/blog/comic-artist-for-hire">Comic artist for hire: how to brief a short comic</a> has a checklist.</p>`),
  faq_kicker: 'Questions', faq_heading: 'Before we *start.*',
  faqs: [
    await faq('What kind of comics do you draw?', 'Single-panel gag comics in a cartoon style, usually told in two or three beats inside one image, plus short comic strips and the characters in them.'),
    await faq('Can you draw a comic with my own characters?', 'Yes. Send references for existing characters, or I can design new ones first.'),
    await faq('Do your comics need dialogue?', 'No. Most of my comics are visual gags that work without words, which makes them easy to post anywhere.'),
    await faq('How do I hire you as a comic artist?', `Email ${EMAIL} or WhatsApp ${PHONE} with the joke or story beat, the characters and where the comic will be posted.`),
  ],
})

const SF = 'clients/sweetfusion/'
await create('landing_page', {
  title: 'Mascot design', slug: 'mascot-design', summary: 'Shop mascots & logo characters', focus_keyword: 'mascot design',
  seo: { title: 'Mascot Design & Logo Characters in Nepal | Weebonomics', description: 'Cute mascot design and logo characters for shops and brands, by Weebonomics, a character designer in Nepal. See the SweetFusion mascot from rough to logo.', image: (await upload(SF + 'final-full.webp', 'SweetFusion mascot illustration')).upload_id },
  kicker: 'Mascot design · Logo characters · Nepal', heading: 'Mascot design *for your brand.*',
  lede: 'A character your customers remember: a cute mascot for your shop or brand, drawn as a full illustration and as a logo. Designed in Nepal by Weebonomics.',
  ctas: [btn('Start a mascot ↗', mail('Mascot design'), 'solid'), btn('WhatsApp ↗', wa("Hi Weebonomics! I'd like a mascot for my business."), 'light')],
  gallery_kicker: 'SweetFusion, Pimbahal', gallery_heading: 'From rough *to logo.*',
  gallery: [
    await upload(SF + 'rough.webp', 'SweetFusion mascot rough sketch: Chopper sipping from a cup labelled Sweet fusion'),
    await upload(SF + 'final-full.webp', 'SweetFusion mascot illustration: Chopper with a purple drink and an ice cream under a yellow banner'),
    await upload(SF + 'logo.webp', 'SweetFusion logo: the same mascot in a red circle under a yellow banner'),
  ],
  body: await doc(`<p><strong>Mascot design</strong> gives a business a character customers remember. A good mascot is <strong>simple enough to read at logo size, expressive enough to carry a mood, and tied to what you sell</strong>. For SweetFusion, a shop in Pimbahal, Lalitpur, that was a cute character holding a drink and an ice cream.</p>
<h2>What you get</h2><ul><li><p>A mascot illustration, agreed on as a rough before final colour.</p></li><li><p>A simplified logo version of the same character, if you need one.</p></li></ul>
<h2>How mascot design works</h2><p>We start from the feeling you want customers to have, agree on a rough sketch, then I draw the final. The full story is in the <a href="/work/sweetfusion">SweetFusion case study</a> and in <a href="/blog/mascot-design-for-small-business">mascot design for a small business</a>.</p>`),
  faq_kicker: 'Questions', faq_heading: 'Before we *start.*',
  faqs: [
    await faq('Can you design a mascot for my shop?', 'Yes. For SweetFusion in Pimbahal, Lalitpur I drew a mascot illustration the shop now uses, and later their logo with the same character.'),
    await faq('Can the mascot be used as a logo?', 'Yes. A mascot can be drawn as a full illustration and as a simplified logo version, as SweetFusion’s was.'),
    await faq('Should my mascot be an original character?', 'If you want to fully own it, yes. Existing anime and cartoon characters belong to their creators.'),
    await faq('How do I start a mascot project?', `Email ${EMAIL} or WhatsApp ${PHONE} with what you sell, who your customers are and the feeling the mascot should give.`),
  ],
})

await create('landing_page', {
  title: 'Stickers & emotes', slug: 'sticker-and-emote-design', summary: 'Custom stickers, emotes & chibi art', focus_keyword: 'custom emotes',
  seo: { title: 'Custom Emotes, Stickers & Chibi Art | Weebonomics, Nepal', description: 'Custom emotes for Twitch and Discord, sticker packs and chibi art: expressive cartoon characters that read at small sizes, by Weebonomics in Nepal.', image: (await upload('art/gojo-croissant.webp', 'Chibi Gojo with a croissant')).upload_id },
  kicker: 'Stickers · Emotes · Chibi art', heading: 'Custom emotes *& stickers.*',
  lede: 'Custom emotes for Twitch and Discord, sticker packs and chibi art: cartoon characters with big expressions that still read when they are tiny.',
  ctas: [btn('Order emotes ↗', mail('Custom emotes / stickers'), 'solid'), btn('WhatsApp ↗', wa("Hi Weebonomics! I'd like custom emotes or stickers."), 'light')],
  gallery_kicker: 'Chibi & cartoon characters', gallery_heading: 'Expression *first.*',
  gallery: [
    await upload('art/gojo-croissant.webp', 'Chibi-style Gojo holding a croissant, cartoon fan art by Weebonomics'),
    await upload('art/apothecary-tears.webp', 'Chibi-style Apothecary Diaries characters hugging in tears, fan art by Weebonomics'),
    await upload('art/shinchan-signal.webp', 'Cartoon Ninja Hattori characters at a traffic light, fan art by Weebonomics'),
    await upload('art/ufo-ride.webp', 'Birdman and Shinchan riding a UFO, fan art by Weebonomics'),
    await upload('art/shinchan-ganmo.webp', 'Cartoon Shinchan character piece, fan art by Weebonomics'),
  ],
  body: await doc(`<p><strong>Custom emotes</strong> and stickers are tiny drawings that have to work at a glance. The ones that work have <strong>one clear expression, a bold silhouette and thick outlines</strong>, which is why playful cartoon and chibi styles suit them so well.</p>
<h2>What I draw</h2><ul><li><p>Custom emotes for Twitch and Discord.</p></li><li><p>Sticker packs of one character in different moods.</p></li><li><p>Chibi versions of you, your mascot or your characters.</p></li></ul>
<h2>Made to read at small sizes</h2><p>Twitch shows emotes as small as 28 px, so each design is checked at that size before final colour. More in <a href="/blog/custom-emotes-for-twitch-and-discord">custom emotes for Twitch and Discord</a> and <a href="/blog/what-is-chibi-art">what is chibi art?</a></p>`),
  faq_kicker: 'Questions', faq_heading: 'Before we *start.*',
  faqs: [
    await faq('Do you draw custom emotes for Twitch and Discord?', 'Yes: expressive cartoon and chibi characters designed to read at small emote sizes.'),
    await faq('Can you turn my character into a sticker pack?', 'Yes. Send references for the character, or I can design one first, then draw it in different expressions.'),
    await faq('Do you draw chibi art?', 'Yes. Chibi keeps a character’s signature features while giving it a big head and small body, so expressions stay clear.'),
    await faq('How do I order emotes or stickers?', `Email ${EMAIL} or WhatsApp ${PHONE} with the character, how many expressions you need and where they will be used.`),
  ],
})
console.log('service pages ok')

// ---------- posts (one focus keyword each, interlinked) ----------
const POSTS = [
  { slug: 'comic-artist-for-hire', focus_keyword: 'comic artist for hire', date: '2026-12-07',
    title: 'Comic artist for hire: how to brief a short comic or comic strip',
    description: 'Looking for a comic artist for hire? What to send, how a short gag comic gets made, and how to reach a cartoon comic artist in Nepal.',
    body: [`<p>To work with a <strong>comic artist for hire</strong>, send a short brief with <strong>the joke or story beat, the characters, where the comic will be posted and your deadline</strong>. A good comic artist sketches the beats first, so you can approve the timing before any linework or colour.</p>
<h2>What a comic artist for hire draws</h2><p>Comics range from multi-page books to a single image that lands one joke. Mine are short gag comics: one image, two or three beats, read top to bottom. <a href="/work/how-i-code">How I Code</a> has two beats: a cat presses Enter, then goes straight back to sleep.</p>
<h2>What to put in your brief</h2><ul><li><p><strong>The beat:</strong> the setup and the punchline, in one or two sentences.</p></li><li><p><strong>Characters:</strong> existing ones with references, or new ones that need <a href="/character-design">character design</a> first.</p></li><li><p><strong>Format:</strong> where it will be posted (Instagram, a newsletter, a shop wall, print), so the layout fits.</p></li><li><p><strong>Text:</strong> any dialogue or captions, or "no words" if the joke is visual.</p></li><li><p><strong>Deadline:</strong> when you need the final file.</p></li></ul>
<h2>How the comic gets made</h2><p>The same three stages as every piece I draw: sketch, linework, colour. For comics the sketch matters most, because that is where the timing of the joke is decided. The full method is in <a href="/blog/how-to-write-a-single-panel-gag-comic">how to write a single-panel gag comic</a>.</p>
<h2>Visual gags travel well</h2><p>A comic that works without words can be posted anywhere. In <a href="/work/shinchan-and-hattori">Shinchan &amp; Hattori</a>, Shinchan tugs a red sash in the first beat; the second beat shows whose it was. No dialogue needed.</p>
<h2>Hiring a comic artist in Nepal</h2><p>I draw cartoon gag comics and short comic strips in a playful, expressive style, and most illustrations are finished in under a week. See examples on the <a href="/comic-artist">comic artist</a> page, or <a href="/contact">get in touch</a>.</p>`] },

  { slug: 'how-to-write-a-single-panel-gag-comic', focus_keyword: 'single-panel comic', date: '2026-12-07',
    title: 'How to write a single-panel gag comic',
    description: 'A single-panel comic tells a whole joke in one image. How I plan the setup, punchline and timing, shown on my own gag comics.',
    body: [`<p>A <strong>single-panel comic</strong> tells a whole joke in one image. To write one, pick <strong>one setup and one punchline</strong>, decide whether the reader sees them at once or in two or three beats down the image, and cut anything that does not help the joke land.</p>
<h2>Start with the punchline</h2><p>Write the last beat first. If you know what the reader should laugh at, every earlier beat only has to set it up. In my Pikachu and Shinchan comic the punchline is the third beat: Shinchan, frazzled and furious after the hug went wrong.</p>`,
      async () => img(COMIC, 'Three-beat single-panel comic: Shinchan hugs Pikachu, gets shocked, then stands frazzled', 'Three beats in one image: the hug, the shock, the aftermath'),
      `<h2>Decide how many beats</h2><p>A single-panel comic can be one moment, or a few beats stacked in the same image. I usually use two or three:</p><ul><li><p><strong>Two beats:</strong> action, then result. <a href="/work/how-i-code">How I Code</a>: press Enter, back to sleep.</p></li><li><p><strong>Three beats:</strong> setup, twist, aftermath. The Pikachu comic above.</p></li></ul>
<h2>Let expression carry the joke</h2><p>Faces and poses do more than captions. Most of my comics have no dialogue at all, so the reader gets the joke as fast as they can look. That is a <a href="/blog/what-does-a-character-designer-do">character design</a> skill as much as a comics one.</p>
<h2>Keep the background quiet</h2><p>Each beat in my comics sits on one flat colour shape, with no scenery. The eye goes straight to the characters, and the beats stay separate without drawn panel borders.</p>
<h2>Sketch the timing first</h2><p>The rough sketch is where a gag comic succeeds or fails, so it is the stage I share for feedback, before <a href="/blog/how-i-draw-a-cartoon-character">linework and colour</a>.</p>
<h2>Where single-panel comics work</h2><p>Social feeds, newsletters, shop walls and merch: anywhere people give a drawing a few seconds. If you want one drawn, see the <a href="/comic-artist">comic artist</a> page or read <a href="/blog/comic-artist-for-hire">how to brief a comic artist</a>.</p>`] },

  { slug: 'mascot-design-for-small-business', focus_keyword: 'mascot design', date: '2026-12-07',
    title: 'Mascot design for a small business: a real shop example',
    description: 'How a cute mascot design came together for SweetFusion, a shop in Lalitpur: brief, rough, final illustration and logo, plus what to plan for your own.',
    body: [`<p><strong>Mascot design</strong> gives a small business a character customers remember. A good mascot is <strong>simple enough to read at logo size, expressive enough to carry a mood, and tied to what you sell</strong>. Here is how that worked for SweetFusion, a shop in Pimbahal, Lalitpur.</p>
<h2>Start from what customers should feel</h2><p>SweetFusion was having trouble deciding on a design that would bring in the customers they wanted. The brief was short: something <strong>cute that everyone would like</strong>. They suggested the anime character Chopper.</p>
<h2>Agree on a rough before anything else</h2><p>I sketched Chopper sipping from a cup with the shop's name on it, ice cream in hand. The notes were about putting the focus on the ice cream and getting the cup's length right. The shop approved this rough, so the final had no surprises.</p>`,
      async () => img(SF + 'rough.webp', 'SweetFusion mascot rough sketch', 'The approved rough'),
      `<h2>One character, many uses</h2><p>The final illustration became the shop's artwork. Later SweetFusion asked for a logo, and it reused the same character: Chopper with a drink and an ice cream in a red circle, under the same yellow banner. A mascot that works at both sizes saves you designing twice.</p>`,
      async () => img(SF + 'logo.webp', 'SweetFusion logo built from the mascot', 'The same mascot as a logo'),
      `<h2>Original or existing character?</h2><p>Existing anime and cartoon characters belong to their creators. If you want a mascot you fully own, ask for an original character; <a href="/character-design">character design</a> is that step.</p>
<h2>Planning your own mascot</h2><ul><li><p>Three words for how customers should feel.</p></li><li><p>What the mascot holds or does: tie it to what you sell.</p></li><li><p>Where it appears: signboard, cups, social posts, logo.</p></li></ul><p>Read the full <a href="/work/sweetfusion">SweetFusion case study</a>, or start your own on the <a href="/mascot-design">mascot design</a> page.</p>`] },

  { slug: 'what-is-chibi-art', focus_keyword: 'chibi art', date: '2026-12-07',
    title: 'What is chibi art? Proportions, expressions and uses',
    description: 'Chibi art draws characters with oversized heads and tiny bodies, so the expression does all the work. How the style works and why it suits stickers and emotes.',
    body: [`<p><strong>Chibi art</strong> is a cute drawing style from Japanese anime and manga where characters get <strong>a big head, a small body and simplified details</strong>. Because the face takes up so much of the drawing, expression carries everything, which is why chibi suits stickers and emotes.</p>
<h2>Chibi proportions</h2><p>A realistic adult is around seven to eight heads tall. A chibi character is usually two to three. Hands become small rounded shapes, legs get short, and clothing folds mostly disappear.</p>
<h2>Keep the signature features</h2><p>Simplifying is not the same as losing the character. In my chibi Gojo, the blindfold and white hair stay, so he is recognisable even with a toddler's proportions and a croissant in hand.</p>`,
      async () => img('art/gojo-croissant.webp', 'Chibi Gojo holding a croissant, fan art by Weebonomics', 'Chibi Gojo: blindfold and hair kept, everything else simplified'),
      `<h2>Expression first</h2><p>With a big head, the face is most of the drawing. Big eyes, a clear mouth shape and one strong emotion per drawing read best. The same rule drives my <a href="/blog/how-to-write-a-single-panel-gag-comic">gag comics</a>.</p>
<h2>Where chibi art works</h2><ul><li><p><a href="/blog/custom-emotes-for-twitch-and-discord">Custom emotes</a> for Twitch and Discord.</p></li><li><p>Sticker packs and merch.</p></li><li><p>Cute versions of a brand <a href="/mascot-design">mascot</a>.</p></li></ul>
<h2>Get chibi art drawn</h2><p>I draw chibi and cartoon characters for emotes, stickers and gifts. See the <a href="/sticker-and-emote-design">stickers and emotes</a> page or <a href="/contact">get in touch</a>.</p>`] },

  { slug: 'custom-emotes-for-twitch-and-discord', focus_keyword: 'custom emotes', date: '2026-12-07',
    title: 'Custom emotes for Twitch and Discord: what makes one readable',
    description: 'Custom emotes are shown tiny, so they need one expression, a bold silhouette and thick outlines. Design tips plus the Twitch and Discord size rules.',
    body: [`<p>Good <strong>custom emotes</strong> read at a glance even when they are tiny. They need <strong>one clear expression, a bold silhouette, thick outlines and very little detail</strong>. Design them at the smallest size they will be shown, not the largest.</p>
<h2>Design for 28 pixels</h2><p>Twitch asks for emotes at 112, 56 and 28 pixels square, and chat often shows the smallest. Fine lines and small text vanish at that size. Before final colour I check every sketch shrunk down to emote size.</p>
<h2>One emotion per emote</h2><p>An emote replaces a word or a reaction: laughing, crying, hype, sleepy. Pick one and push it. Exaggerated eyes and mouths work better than subtle ones, the same way a <a href="/blog/how-to-write-a-single-panel-gag-comic">gag comic</a> leans on expression.</p>
<h2>Why chibi suits emotes</h2><p>A big head means a big face, and the face is what people read. That is why many emotes use <a href="/blog/what-is-chibi-art">chibi art</a> proportions.</p>
<h2>Size and file rules</h2><ul><li><p><strong>Twitch:</strong> square images at 112×112, 56×56 and 28×28 px (you can upload one large square and let Twitch resize it), up to 1 MB.</p></li><li><p><strong>Discord:</strong> 128×128 px is recommended, up to 256 KB.</p></li></ul><p>Platforms change their rules, so check their help pages before uploading.</p>
<h2>What to send for custom emotes</h2><ul><li><p>The character: you, your mascot or your channel character, with references.</p></li><li><p>The list of emotions you need.</p></li><li><p>Where they will be used: Twitch, Discord or both.</p></li></ul><p>I draw expressive cartoon and chibi emotes. See the <a href="/sticker-and-emote-design">stickers and emotes</a> page, or <a href="/blog/how-to-hire-a-character-designer-in-nepal">how to hire a character designer</a> if you need the character designed first.</p>`] },
]
for (const p of POSTS) {
  const parts = []
  for (const x of p.body) parts.push(typeof x === 'function' ? await x() : x)
  await create('post', { ...p, cover: null, body: await doc(...parts) })
}
console.log('posts ok')

// existing posts: give them focus keywords
const FOCUS = {
  'character-designer-vs-character-artist': 'character designer vs character artist',
  'what-does-a-character-designer-do': 'character designer',
  'how-to-hire-a-character-designer-in-nepal': 'hire a character designer',
  'photoshop-vs-firealpaca-for-cartoon-art': 'Photoshop vs FireAlpaca',
  'five-cartoon-fan-art-illustrations': 'cartoon fan art',
  'how-i-draw-a-cartoon-character': 'draw a cartoon character',
}
for (const p of await all('post')) if (FOCUS[p.slug]) { await client.items.update(p.id, { focus_keyword: FOCUS[p.slug] }); created.push(p.id) }

// ---------- refreshed copy (user confirmed: comics, mascots/logos, stickers/emotes/chibi) ----------
const footer = [btn('Email me', mail('Project enquiry'), 'solid'), btn('WhatsApp ↗', wa())]
await client.items.update(settings.id, {
  whatsapp_message: WA_MSG,
  disciplines: 'Character Design\nComics\nMascot & Logo Design\nStickers, Emotes & Chibi\nConcept Art\n2D Animation',
  job_titles: 'Character Designer\nComic Artist\nCharacter Artist\nCartoonist\nDigital Artist',
  topics: 'Cartoon Illustration\nGag Comics\nMascot Design\nCustom Emotes\nChibi Art\nDigital Art\nLogo Design',
  footer_text: 'Character designer & comic artist in Nepal, open for freelance character design, comics, mascots, stickers & emotes.',
  footer_ctas: footer,
  hire_heading: 'Have a character, comic or mascot in mind?',
  hire_text: 'Tell me what it is for. I reply on WhatsApp and email, and most illustrations are finished in under a week.',
})
created.push(settings.id)

const home = await one('home_page')
await client.items.update(home.id, {
  seo: { ...home.seo, title: 'Weebonomics | Character Designer & Comic Artist in Nepal', description: 'Weebonomics is a character designer and comic artist in Nepal: cartoon characters, gag comics, mascots, stickers, emotes and 2D animation. Open for freelance work.' },
  hero_kicker: 'Character Designer & Comic Artist · Nepal',
  hero_text: "I'm Weebonomics, a character designer, comic artist and cartoonist in Nepal. I draw cartoon characters, gag comics, mascots, stickers and 2D animation. Every piece takes the same journey: a messy sketch, careful linework, then colour. Scroll to walk through it.",
  contact_text: 'Open for freelance character design, comics, mascots, stickers & emotes, illustration and animation.',
  contact_ctas: footer,
})
created.push(home.id)

const cd = await one('character_design_page')
await client.items.update(cd.id, {
  ctas: [btn('Start a project ↗', mail('Character design project'), 'solid'), btn('WhatsApp ↗', wa("Hi Weebonomics! I'd like a character designed."), 'light')],
})
created.push(cd.id)

const about = await one('about_page')
await client.items.update(about.id, {
  lede: "I'm Weebonomics, a character designer, comic artist and cartoonist based in Nepal. I make playful, expressive cartoon characters, gag comics, mascots and logos, stickers and emotes, concept art and 2D animation, and I'm open to freelance work.",
})
created.push(about.id)

for (const f of await all('faq')) {
  const fix = {
    'Who is Weebonomics?': 'Weebonomics is a character designer, comic artist and cartoonist based in Nepal, making cartoon characters, gag comics, mascots and shop logos, stickers and emotes, concept art and 2D animation.',
    'What kind of work do you do?': 'Character design, single-panel gag comics, mascots and logos, stickers, emotes and chibi art, illustration, concept art and 2D animation, mostly in a playful, expressive cartoon style.',
    'Are you available for work?': 'Yes. I am open to freelance projects in character design, comics, mascots, stickers and emotes, illustration and animation.',
  }[f.question]
  if (fix) { await client.items.update(f.id, { answer: fix }); created.push(f.id) }
}

for (const id of new Set(created)) await client.items.publish(id).catch((e) => console.warn('publish', id, e.message))
console.log('Done.')
