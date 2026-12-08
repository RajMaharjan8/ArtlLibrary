// One-time setup: builds the DatoCMS schema and imports the site's current content.
// Run once against an EMPTY DatoCMS project:
//   DATOCMS_API_TOKEN=<full-access token> node scripts/seed-dato.mjs
// (or put DATOCMS_API_TOKEN in .env.local and run: node --env-file=.env.local scripts/seed-dato.mjs)
import { buildClient, buildBlockRecord } from '@datocms/cma-client-node'
import { parse5ToStructuredText } from 'datocms-html-to-structured-text'
import { parse } from 'parse5'

const client = buildClient({ apiToken: process.env.DATOCMS_API_TOKEN })
// Source images live outside the repo (Vercel size); everything the site shows is served from DatoCMS.
const PUBLIC = process.env.MEDIA_DIR ?? `${process.env.HOME}/Documents/artworks/portfolio-site-media/`

if ((await client.itemTypes.list()).some((m) => m.api_key === 'post')) {
  console.error('This project already has a "post" model: the seed only runs on an empty project.')
  process.exit(1)
}

// ---------- schema ----------

// field builders
const str = (api_key, label, o = {}) => ({ api_key, label, field_type: 'string', ...o })
const txt = (api_key, label, hint) => ({ api_key, label, hint, field_type: 'text', appearance: { editor: 'textarea', parameters: {}, addons: [] } })
const lines = (api_key, label) => txt(api_key, label, 'One per line')
const heading = (api_key, label) => txt(api_key, label, 'Wrap words in *asterisks* for the italic accent. New line = line break.')
const file = (api_key, label, o = {}) => ({ api_key, label, field_type: 'file', ...o })
const bool = (api_key, label) => ({ api_key, label, field_type: 'boolean' })
const seo = () => ({ api_key: 'seo', label: 'SEO', field_type: 'seo' })
const link = (api_key, label, model, o = {}) => ({ api_key, label, field_type: 'link', validators: { item_item_type: { item_types: [model] }, ...o } })
const links = (api_key, label, model) => ({ api_key, label, field_type: 'links', validators: { items_item_type: { item_types: [model] } } })
const blocks = (api_key, label, ...b) => ({ api_key, label, field_type: 'rich_text', validators: { rich_text_blocks: { item_types: b } } })
const st = (api_key, label, b = []) => ({ api_key, label, field_type: 'structured_text', validators: { structured_text_blocks: { item_types: b }, structured_text_links: { item_types: ['work', 'post', 'case_study'] } } })
const title = () => str('title', 'Title', { validators: { required: {} } })
const slug = () => ({ api_key: 'slug', label: 'Slug (URL)', field_type: 'slug', validators: { slug_title_field: 'title', required: {}, unique: {} } })
const page = (...extra) => [seo(), str('kicker', 'Kicker'), heading('heading', 'Heading'), txt('lede', 'Intro text', 'Supports [link text](/url)'), ...extra]
const CTAS = blocks('ctas', 'Buttons', 'button')

// [api_key, name, options, fields]; model ids resolve by api_key, so order does not matter
const SCHEMA = [
  ['button', 'Button', { modular_block: true }, [
    str('label', 'Label', { validators: { required: {} } }), str('url', 'Link', { validators: { required: {} } }),
    str('style', 'Style', { validators: { enum: { values: ['solid', 'outline', 'light', 'ink'] } }, appearance: { editor: 'string_select', parameters: { options: ['solid', 'outline', 'light', 'ink'].map((v) => ({ label: v, value: v })) }, addons: [] } }),
    bool('new_tab', 'Open in new tab'),
  ]],
  ['text_block', 'Text', { modular_block: true }, [st('text', 'Text')]],
  ['image_block', 'Image', { modular_block: true }, [file('image', 'Image', { validators: { required: {} } }), str('caption', 'Caption')]],
  ['image_pair_block', 'Image pair', { modular_block: true }, [
    file('image_a', 'Left image'), str('label_a', 'Left label'), str('caption_a', 'Left caption'),
    file('image_b', 'Right image'), str('label_b', 'Right label'), str('caption_b', 'Right caption'), bool('tint_b', 'Pink background behind right image'),
  ]],
  ['stages_block', 'Sketch → linework → colour', { modular_block: true, hint: 'Shows the three stages of one work' }, [link('work', 'Work', 'work')]],
  ['works_block', 'Works gallery', { modular_block: true }, [links('works', 'Works', 'work')]],

  ['work', 'Work (illustration)', { sortable: true, draft_mode_active: true }, [
    title(), slug(), txt('story', 'Story', 'Short description, also used on cards and in search results'),
    file('sketch', 'Sketch'), file('linework', 'Linework'), file('colour', 'Colour (final)'), seo(),
  ]],
  ['case_study', 'Case study', { draft_mode_active: true }, [
    title(), slug(), seo(), str('kicker', 'Kicker'), heading('heading', 'Heading'), txt('lede', 'Intro text'),
    lines('facts', 'Facts (Label: Value, one per line)'), file('cover', 'Cover image', { validators: { required: {} } }),
    blocks('body', 'Body', 'text_block', 'image_block', 'image_pair_block'), txt('note', 'Small print'),
    str('client_name', 'Client name'), str('client_location', 'Client location'), lines('genres', 'Genres (structured data)'),
    str('card_kicker', 'Card kicker (Work page)'), heading('card_heading', 'Card heading (Work page)'), txt('card_text', 'Card text (Work page)'),
    heading('teaser_heading', 'Teaser heading (Home / About / Character design)'), txt('teaser_text', 'Teaser text'),
  ]],
  ['post', 'Blog post', { draft_mode_active: true }, [
    title(), slug(), txt('description', 'Description', 'Shown under the title, in lists and as the meta description'),
    { api_key: 'date', label: 'Date', field_type: 'date', validators: { required: {} } },
    file('cover', 'Cover image (optional)'),
    st('body', 'Body (first paragraph = the highlighted direct answer)', ['stages_block', 'works_block', 'image_block']), seo(),
  ]],
  ['faq', 'FAQ', { sortable: true }, [str('question', 'Question', { validators: { required: {} } }), txt('answer', 'Answer'), bool('show_on_faq_page', 'Show on home & FAQ page')]],
  ['clip', 'Animation clip', { sortable: true }, [title(), file('video', 'Video (mp4)'), file('poster', 'Poster image'), str('length', 'Length (e.g. 0:21)')]],

  ['site_setting', 'Site settings', { singleton: true }, [
    str('site_name', 'Site name'), str('site_url', 'Site URL', { hint: 'Live domain, e.g. https://weebonomics.com' }),
    str('email', 'Email'), str('phone', 'Phone / WhatsApp'), str('instagram', 'Instagram URL'), str('youtube', 'YouTube URL'),
    file('avatar', 'Avatar / logo'), str('byline', 'Author byline'), txt('author_bio', 'Author bio (end of blog posts)'),
    lines('disciplines', 'Disciplines'), lines('software', 'Software'), lines('job_titles', 'Job titles (structured data)'), lines('topics', 'Extra topics (structured data)'),
    lines('stage_names', 'Process stage names'), lines('stage_notes', 'Process stage notes'),
    heading('footer_heading', 'Footer heading'), txt('footer_text', 'Footer text'), blocks('footer_ctas', 'Footer buttons', 'button'), str('copyright', 'Copyright line'),
    link('featured_case_study', 'Featured case study', 'case_study'),
  ]],
  ['home_page', 'Home page', { singleton: true }, [
    seo(), str('hero_kicker', 'Hero kicker'), heading('hero_heading', 'Hero heading'), txt('hero_text', 'Hero text'), str('hero_link_label', 'Hero link label'),
    link('hero_work', 'Hero animated piece', 'work'),
    str('journey_kicker', 'Journey kicker'), heading('journey_heading', 'Journey heading'), heading('journey_end_heading', 'Journey end heading'), txt('journey_end_text', 'Journey end text'),
    str('motion_kicker', 'Motion kicker'), heading('motion_heading', 'Motion heading'), txt('motion_text', 'Motion text'),
    str('craft_kicker', 'Craft kicker'), heading('craft_heading', 'Craft heading'),
    str('faq_kicker', 'FAQ kicker'), str('faq_label', 'FAQ label'), heading('faq_heading', 'FAQ heading'), txt('faq_text', 'FAQ text'),
    heading('contact_heading', 'Contact heading'), txt('contact_text', 'Contact text'), blocks('contact_ctas', 'Contact buttons', 'button'),
  ]],
  ['character_design_page', 'Character design page', { singleton: true }, page(CTAS,
    { api_key: 'tiles', label: 'Banner images (wall of art)', field_type: 'gallery' },
    str('work_kicker', 'Work kicker'), heading('work_heading', 'Work heading'),
    str('faq_kicker', 'Questions kicker'), heading('faq_heading', 'Questions heading'), links('faqs', 'Questions', 'faq'))],
  ['about_page', 'About page', { singleton: true }, page(str('elsewhere_kicker', 'Elsewhere kicker'), heading('elsewhere_heading', 'Elsewhere heading'), CTAS)],
  ['work_page', 'Work page', { singleton: true }, page(str('illustration_kicker', 'Illustration kicker'), txt('footnote', 'Footnote', 'Supports [link text](/url)'))],
  ['blog_page', 'Blog page', { singleton: true }, page()],
  ['motion_page', 'Motion page', { singleton: true }, page()],
  ['contact_page', 'Contact page', { singleton: true }, page()],
  ['faq_page', 'FAQ page', { singleton: true }, page()],
]

const ids = {}
for (const [api_key, name, o] of SCHEMA) ids[api_key] = (await client.itemTypes.create({ api_key, name, ...o })).id
const resolve = (arr) => arr.map((k) => ids[k])
for (const [api_key, , , fields] of SCHEMA) {
  const made = {}
  for (const f of fields) {
    const v = { ...f.validators }
    for (const k of ['item_item_type', 'items_item_type', 'rich_text_blocks', 'structured_text_blocks', 'structured_text_links'])
      if (v[k]) v[k] = { ...v[k], item_types: resolve(v[k].item_types) }
    if (v.slug_title_field) v.slug_title_field = { title_field_id: made[v.slug_title_field] }
    made[f.api_key] = (await client.fields.create(ids[api_key], { ...f, validators: v })).id
  }
  console.log('model', api_key)
}

// ---------- uploads ----------

const up = {}
const upload = async (path, alt = '') => {
  if (!up[path]) {
    up[path] = (await client.uploads.createFromLocalFile({ localPath: PUBLIC + path, skipCreationIfAlreadyExists: true })).id
    console.log('upload', path)
  }
  return { upload_id: up[path], alt, title: null, custom_data: {}, focal_point: null }
}

// ---------- content ----------

const records = []
const create = async (type, fields) => {
  const r = await client.items.create({ item_type: { type: 'item_type', id: ids[type] }, ...fields })
  records.push(r.id)
  return r
}
const block = (type, fields) => buildBlockRecord({ item_type: { type: 'item_type', id: ids[type] }, ...fields })
const btn = (label, url, style = 'outline', new_tab = /^https?:/.test(url)) => block('button', { label, url, style, new_tab })
// HTML pieces and blocks, joined into one structured text document
const doc = async (...parts) => {
  const children = []
  for (const p of parts) {
    if (typeof p === 'string') children.push(...(await parse5ToStructuredText(parse(p))).document.children)
    else children.push({ type: 'block', item: p })
  }
  return { schema: 'dast', document: { type: 'root', children } }
}

const EMAIL = 'rajm48952@gmail.com'
const PHONE = '+977 9761754285'
const WA = 'https://wa.me/9779761754285'
const INSTA = 'https://www.instagram.com/weebonomics101/'
const YOUTUBE = 'https://www.youtube.com/@weebonomics_101'

// works
const WORKS = [
  ['ponyo', 'Ponyo in a Bowl', 'ponyo-in-a-bowl', 'A tiny fish with very big feelings. It began as loose gesture shapes to find the squish of her pose.'],
  ['sponge', 'Gone Fishing', 'gone-fishing', 'A lazy afternoon on the dock. Lots of props, so the rough stage was all about composition.'],
  ['hattori', 'Shinchan & Hattori', 'shinchan-and-hattori', 'A visual gag between two friends: timing and expression first, details later.'],
  ['code', 'How I Code', 'how-i-code', 'One lazy paw on Enter, then straight back to the nap. A two-beat gag about how coding really feels.'],
  ['finn', 'Finn & Jake', 'finn-and-jake', 'Morning routine, Adventure Time style. Stretchy Jake meant a lot of thinking about form and flow.'],
]
const work = {}
for (const [f, title, slug, story] of WORKS) {
  work[f] = await create('work', {
    title, slug, story,
    sketch: await upload(`journey/${f}-1.webp`, `${title}, sketch stage`),
    linework: await upload(`journey/${f}-2.webp`, `${title}, linework stage`),
    colour: await upload(`journey/${f}-3.webp`, `${title}, cartoon illustration by Weebonomics`),
    seo: {
      title: `${title}: Cartoon Illustration & Character Design | Weebonomics`,
      description: `${story} Cartoon illustration by Weebonomics, digital artist and character designer in Nepal.`,
      image: up[`journey/${f}-3.webp`],
    },
  })
}

// case study
const SF = 'clients/sweetfusion/'
const sweetfusion = await create('case_study', {
  title: 'SweetFusion', slug: 'sweetfusion',
  seo: {
    title: 'SweetFusion Brand Illustration: Cute Anime Art for a Shop | Weebonomics',
    description: 'Case study: the cute Chopper brand illustration Weebonomics, a character designer in Nepal, made for SweetFusion in Pimbahal, Lalitpur, from agreed rough to final, plus their logo.',
    image: (await upload(SF + 'final-full.webp', 'SweetFusion brand illustration: Chopper sipping a purple drink with an ice cream, under a yellow Sweet Fusion banner')).upload_id,
  },
  kicker: 'Client work · Character design',
  heading: 'SweetFusion *brand illustration.*',
  lede: 'A shop in Pimbahal, Lalitpur that wanted something cute everyone would like, a Chopper design agreed on as a rough, and a final the shop now uses.',
  facts: 'Client: SweetFusion\nLocation: Pimbahal, Lalitpur\nDelivered: Brand illustration · Logo\nCharacter: Chopper (One Piece)\nStatus: In use by the shop',
  cover: await upload(SF + 'final-full.webp', 'SweetFusion brand illustration: Chopper sipping a purple drink with an ice cream, under a yellow Sweet Fusion banner'),
  body: [
    block('text_block', { text: await doc(`<h2>The brief</h2><p>SweetFusion, a shop in Pimbahal, Lalitpur, was having trouble deciding on a design that would bring in the customers they wanted. They wanted something <strong>cute that everyone would like</strong>, and suggested using the anime character <strong>Chopper</strong>.</p><h2>The rough we agreed on</h2><p>I sketched Chopper sipping from a cup with the shop's name on it, ice cream in hand. The notes on the page were about putting the focus on the ice cream and getting the cup's length right. This is the rough the shop approved.</p>`) }),
    block('image_pair_block', {
      image_a: await upload(SF + 'rough.webp', 'SweetFusion rough sketch: Chopper sipping from a cup labelled Sweet fusion'), label_a: 'Rough', caption_a: 'The version we agreed on',
      image_b: await upload(SF + 'final-full.webp', 'SweetFusion final brand illustration'), label_b: 'Final', caption_b: 'Used by the shop', tint_b: true,
    }),
    block('text_block', { text: await doc(`<h2>The final</h2><p>The final keeps everything from the rough: Chopper, the drink and the ice cream. The cup became a purple and pink drink, and the shop's name moved into a yellow banner above him. SweetFusion started using it.</p><h2>Later: the logo</h2><p>After the illustration, SweetFusion also asked me for a logo. It reuses the same character: Chopper holding a drink and an ice cream in a red circle, under the same yellow banner.</p>`) }),
    block('image_block', { image: await upload(SF + 'logo.webp', 'SweetFusion logo: Chopper with a drink and an ice cream under a yellow Sweet Fusion banner'), caption: 'The SweetFusion logo' }),
    block('text_block', { text: await doc(`<p>Need cute artwork or a logo for your shop? <a href="mailto:${EMAIL}">Email me</a> or see <a href="/character-design">character design</a>.</p>`) }),
  ],
  note: 'Chopper is a character from One Piece by Eiichiro Oda; rights belong to their respective owners.',
  client_name: 'SweetFusion', client_location: 'Pimbahal, Lalitpur', genres: 'Character design\nBrand illustration\nLogo design',
  card_kicker: 'Client work · Character design', card_heading: 'SweetFusion *brand illustration.*',
  card_text: 'A cute Chopper illustration, from the rough we agreed on to the final the shop now uses. Plus their logo.',
  teaser_heading: 'Artwork the shop *actually uses.*',
  teaser_text: 'SweetFusion, a shop in Pimbahal, Lalitpur, wanted something cute that everyone would like, with the anime character Chopper. We agreed on a rough, I drew the final, and the shop started using it. Later they asked me for their logo too.',
})

// posts, newest first
const POSTS = [
  ['character-designer-vs-character-artist', 'Character designer vs character artist: what is the difference?',
    'A character designer invents how a character looks; a character artist draws or builds that character for the final work. Here is how the two roles overlap.', null,
    [`<p>A <strong>character designer</strong> decides what a character looks like: shape, proportions, costume, colours and personality. A <strong>character artist</strong> takes a design and produces the finished art, such as illustrations, animation frames or game assets. In small projects, one person usually does both.</p>
<h2>What a character designer does</h2><p>Design starts before anything is final. The designer explores silhouettes, poses and expressions until the character reads clearly at a glance, then settles the details that make it recognisable: hair, clothes, props and a colour palette.</p>
<h2>What a character artist does</h2><p>A character artist draws the established character again and again, in new poses and scenes, while keeping it on-model. In animation this can mean drawing frames; in games it can mean sprites or 3D models; in illustration it means finished pieces.</p>
<h2>Where the roles overlap</h2><p>Freelance cartoon work rarely splits the two. For pieces like <a href="/work/finn-and-jake">Finn &amp; Jake</a>, the same sketch stage that settles the pose also settles the look, and the same person carries it through linework and colour.</p>
<h2>Which one do you need?</h2><p>If the character does not exist yet, you need design. If it exists and you need it drawn in new scenes, you need character art. I do both, as a <a href="/character-design">character designer in Nepal</a> working in a cartoon style.</p>`]],
  ['what-does-a-character-designer-do', 'What does a character designer do?',
    'A character designer turns an idea into a character people recognise instantly: pose, shape, expression and colour, settled step by step.', null,
    [`<p>A character designer turns an idea into a character people recognise at a glance. The work covers <strong>shape and silhouette, pose, expression, costume and colour</strong>, and it is settled in rough sketches before any final art is made.</p>
<h2>1. Find the shape</h2><p>Strong characters read from their silhouette alone. Early sketches are loose on purpose: for <a href="/work/ponyo-in-a-bowl">Ponyo in a Bowl</a>, the first pass was gesture shapes to find the squish of her pose.</p>
<h2>2. Find the personality</h2><p>Pose and expression carry personality more than detail does. A slumped back, a squint or a stretched limb tells the viewer who the character is before they notice the costume.</p>
<h2>3. Lock it in with linework</h2><p>Once the sketch works, clean linework fixes proportions and details so the character can be drawn the same way again.</p>
<h2>4. Colour</h2><p>Colour comes last, because it is the most expensive stage to change.</p>
<h2>Skills behind it</h2><p>Character design draws on anatomy, sketching and concept art, and often continues into 2D animation. Those are the disciplines I work in, with Photoshop, FireAlpaca, Illustrator and Toon Boom.</p>`]],
  ['how-to-hire-a-character-designer-in-nepal', 'How to hire a character designer in Nepal',
    'What to prepare before you contact a character designer in Nepal, what the process looks like, and how to reach me.', null,
    [`<p>To hire a character designer in Nepal, look at their portfolio for a style that matches yours, then send a short brief: <strong>what the character is for, a few reference images, the style you want and your deadline</strong>. A good designer will show you a sketch for feedback before finishing.</p>
<h2>1. Check the style first</h2><p>Every designer has a natural style. Mine is playful, expressive cartoon work, like <a href="/work/shinchan-and-hattori">Shinchan &amp; Hattori</a>. If the portfolio does not show the kind of thing you want, ask before you brief.</p>
<h2>2. Prepare a short brief</h2><ul><li><p><strong>Purpose:</strong> a mascot, a comic, a sticker, an animation, a gift.</p></li><li><p><strong>References:</strong> two or three images of characters or styles you like.</p></li><li><p><strong>Personality:</strong> three words that describe the character.</p></li><li><p><strong>Deadline:</strong> when you need the final file.</p></li></ul>
<h2>3. Expect a sketch round</h2><p>Changes are cheap at the sketch stage and expensive after colour. I share the sketch first, then do linework and colour once it is approved. Most illustrations are finished in under a week.</p>
<h2>4. Get in touch</h2><p>Email <a href="mailto:${EMAIL}">${EMAIL}</a> or WhatsApp <a href="${WA}">${PHONE}</a>. More about the process on the <a href="/character-design">character design</a> page.</p>`]],
  ['photoshop-vs-firealpaca-for-cartoon-art', 'Photoshop vs FireAlpaca for cartoon art',
    'FireAlpaca is free and light; Photoshop is a paid subscription with far more tools. Both can make finished cartoon art.', null,
    [`<p><strong>FireAlpaca</strong> is free, lightweight and quick to learn, which makes it great for sketching and clean cartoon linework. <strong>Photoshop</strong> is a paid subscription with many more tools for painting, effects and print-ready files. You can make finished cartoon art in either.</p>
<h2>FireAlpaca</h2><ul><li><p>Free, and runs well on modest computers.</p></li><li><p>A simple interface with the essentials: brushes, layers, selection.</p></li><li><p>Good for getting a sketch and linework down fast.</p></li></ul>
<h2>Photoshop</h2><ul><li><p>Paid, through an Adobe subscription.</p></li><li><p>Deep brush, colour and adjustment tools for finishing.</p></li><li><p>The standard file format many clients and printers expect.</p></li></ul>
<h2>What I use</h2><p>Both, plus Illustrator for vector work and Toon Boom when a character needs to move. A piece with lots of props, like <a href="/work/gone-fishing">Gone Fishing</a>, still goes sketch, linework, colour whichever app it is in.</p>
<h2>Which should you start with?</h2><p>If you are starting out, FireAlpaca costs nothing and teaches the same basics: layers, clean lines and flat colour. The skill is in the drawing, not the app.</p>`]],
  ['five-cartoon-fan-art-illustrations', 'Five cartoon fan art illustrations',
    'Ponyo, SpongeBob, Shinchan, a sleepy coder cat and Finn & Jake: five fan art pieces and the idea behind each one.', 'journey/hattori-3.webp',
    [`<p>Fan art is where I practise character design on characters people already love: <strong>pose, expression and a single gag</strong> carry each piece. Here are five, with the idea behind each.</p>`,
      () => block('works_block', { works: WORKS.map(([f]) => work[f].id) }),
      `<p>Fan art characters belong to their respective owners. For original client work, see the <a href="/work/sweetfusion">SweetFusion brand illustration</a>.</p>`]],
  ['how-i-draw-a-cartoon-character', 'Sketch, linework, colour: how I draw a cartoon character',
    'The three-stage process behind every Weebonomics illustration, shown step by step on one piece.', 'journey/code-3.webp',
    [`<p>I draw every cartoon character in three stages: a <strong>loose sketch</strong> for pose and expression, <strong>clean linework</strong> over it, then <strong>colour</strong>. Here is that process on one illustration, <a href="/work/how-i-code">How I Code</a>.</p>`,
      () => block('stages_block', { work: work.code.id }),
      `<h2>1. Sketch</h2><p>The sketch is loose on purpose. I am looking for gesture, pose and expression, not detail. This is also when I ask for feedback, because changing a sketch is quick and changing finished colour is not.</p>
<h2>2. Linework</h2><p>Once the sketch works, I draw clean lines over it.</p>
<h2>3. Colour</h2><p>Colour and finishing come last. From first sketch to final colour, most illustrations take under a week.</p>
<h2>Tools</h2><p>I use Photoshop, FireAlpaca and Illustrator for illustration, and Toon Boom when a character needs to move.</p>
<p>Want a character drawn this way? See <a href="/character-design">character design</a> or <a href="/contact">get in touch</a>.</p>`]],
]
for (const [slug, title, description, cover, parts] of [...POSTS].reverse()) {
  await create('post', {
    title, slug, description, date: '2026-12-04',
    cover: cover ? await upload(cover, title) : null,
    body: await doc(...parts.map((p) => (typeof p === 'function' ? p() : p))),
  })
}

// FAQs
const FAQS = [
  ['Who is Weebonomics?', 'Weebonomics is a digital artist, character designer and cartoonist based in Nepal, making cartoon illustration, character art, shop logos, concept art and 2D animation.'],
  ['What kind of work do you do?', 'Illustration, character design, concept art and 2D animation, mostly in a playful, expressive cartoon style.'],
  ['What does your process look like?', 'Every piece goes sketch, linework, then colour, as shown in the Journey section. Feedback is gathered at the sketch stage, so changes happen early and cheaply.'],
  ['How long does a piece take?', 'Most illustrations are finished in under a week, from first sketch to final colour.'],
  ['Where are you based?', 'Nepal. Email or WhatsApp is the easiest way to reach me.'],
  ['Which software do you use?', 'Photoshop, FireAlpaca and Illustrator for illustration, and Toon Boom for 2D animation.'],
  ['Are you available for work?', 'Yes. I am open to freelance projects in illustration, concept art, character design and animation.'],
  ['How do I hire you as a character designer?', `Email ${EMAIL} or message ${PHONE} on WhatsApp with what the character is for. We agree on the sketch first, then linework and colour.`],
  ['Where can I see more of your work?', 'New pieces go up on Instagram and animations on YouTube. For anything else, email or WhatsApp works best.'],
]
for (const [question, answer] of FAQS) await create('faq', { question, answer, show_on_faq_page: true })
const CD_QA = [
  ['Who is a character designer in Nepal I can hire?', 'Weebonomics is a freelance character designer and digital artist based in Nepal, working in a playful cartoon style.'],
  ['Can you draw a character for my shop?', 'Yes. For SweetFusion I drew Chopper into a brand illustration, agreed on a rough first, and the shop now uses it. They later asked me for their logo too.'],
  ['How long does character design take?', 'Most illustrations are finished in under a week, from first sketch to final colour.'],
  ['Which software is used?', 'Photoshop, FireAlpaca, Illustrator for illustration, and Toon Boom for 2D animation.'],
  ['How do I get in touch?', `Email ${EMAIL} or WhatsApp ${PHONE}.`],
]
const cdFaqs = []
for (const [question, answer] of CD_QA) cdFaqs.push((await create('faq', { question, answer, show_on_faq_page: false })).id)

// clips
for (const [f, title, length] of [['quaso', 'Quaso', '0:21'], ['apothecary-diaries', 'The Apothecary Diaries', '0:13']])
  await create('clip', { title, length, video: await upload(`motion/${f}.mp4`, title), poster: await upload(`motion/${f}.jpg`, title) })

// singletons
const DESC = 'Weebonomics is a digital artist, character designer and cartoonist in Nepal: character art, cartoon illustration, concept art and 2D animation. Open for freelance work.'
await create('site_setting', {
  site_name: 'Weebonomics', site_url: 'https://example.com', email: EMAIL, phone: PHONE, instagram: INSTA, youtube: YOUTUBE,
  avatar: await upload('art/weebonomics.webp', 'Weebonomics avatar'),
  byline: 'Digital artist & character designer, Nepal',
  author_bio: 'Digital artist, character designer and cartoonist in Nepal. Open for freelance character design, illustration and 2D animation.',
  disciplines: 'Concept Art\nAnatomy\nSketching\nCharacter Design\n2D Animation',
  software: 'Photoshop\nFireAlpaca\nIllustrator\nToon Boom',
  job_titles: 'Digital Artist\nCharacter Designer\nCharacter Artist\nCartoonist',
  topics: 'Cartoon Illustration\nDigital Art\nLogo Design',
  stage_names: 'Sketch\nLinework\nColour',
  stage_notes: 'Loose shapes for pose and expression.\nClean lines over the approved sketch.\nFinal colour and finish.',
  footer_heading: "Let's make\n*something together.*",
  footer_text: 'Digital artist & character designer in Nepal, open for freelance illustration, concept art, character design & animation.',
  footer_ctas: [btn('Email me', `mailto:${EMAIL}`, 'solid'), btn('WhatsApp ↗', WA)],
  copyright: '© 2026 Weebonomics · Fan art characters belong to their respective owners.',
  featured_case_study: sweetfusion.id,
})
await create('home_page', {
  seo: { title: 'Weebonomics | Digital Artist & Character Designer in Nepal', description: DESC, image: up['journey/code-3.webp'], twitter_card: 'summary_large_image' },
  hero_kicker: 'Digital Artist & Character Designer · Nepal',
  hero_heading: 'From a scribble\n*to a story.*',
  hero_text: "I'm Weebonomics, a digital artist, character designer and cartoonist in Nepal. I draw cartoon characters, illustrations and 2D animation. Every piece takes the same journey: a messy sketch, careful linework, then colour. Scroll to walk through it.",
  hero_link_label: 'Start the journey ↓',
  hero_work: work.code.id,
  journey_kicker: 'The Journey', journey_heading: 'Three stages,\nfive pieces.',
  journey_end_heading: '*Fin.*', journey_end_text: 'More on Instagram & YouTube.',
  motion_kicker: 'In Motion', motion_heading: 'And sometimes,\n*it moves.*', motion_text: 'Short character loops animated in Toon Boom.',
  craft_kicker: 'Craft', craft_heading: 'What goes into the work',
  faq_kicker: 'FAQs', faq_label: 'Questions, answered', faq_heading: 'Get answers to\n*your questions*',
  faq_text: 'Everything you might want to know before we work together. Still unsure? Just ask.',
  contact_heading: "Let's make\n*something together.*",
  contact_text: 'Open for freelance illustration, concept art, character design & animation.',
  contact_ctas: [btn('Email me', `mailto:${EMAIL}`, 'solid'), btn('WhatsApp ↗', WA)],
})
const TILES = ['ponyo', 'gojo-croissant', 'spongebob', 'marshmello', 'how-i-code', 'pikachu-shinchan', 'apothecary-nap', 'hotdog-crew', 'finn-brushing', 'sukuna', 'kitchen-drama', 'asl-brothers']
const tiles = []
for (const t of TILES) tiles.push(await upload(`art/${t}.webp`))
await create('character_design_page', {
  seo: { title: 'Character Designer & Character Artist in Nepal | Weebonomics', description: 'Weebonomics is a character designer and character artist in Nepal: cartoon characters, brand illustration and logos, usually finished in under a week. Email or WhatsApp to hire.', image: up['journey/ponyo-3.webp'] },
  kicker: 'Character designer · Character artist · Nepal', heading: 'Character designer *in Nepal.*',
  lede: 'Playful, expressive cartoon characters, brand illustration and logos, designed and drawn by Weebonomics, a digital artist in Nepal. Most pieces are finished in under a week.',
  ctas: [btn('Start a project ↗', `mailto:${EMAIL}`, 'solid'), btn('WhatsApp ↗', WA, 'light')],
  tiles, work_kicker: 'Selected work', work_heading: "Characters I've *drawn.*",
  faq_kicker: 'Questions', faq_heading: 'Before we *start.*', faqs: cdFaqs,
})
await create('about_page', {
  seo: { title: 'About Weebonomics | Digital Artist & Character Designer in Nepal', description: 'Weebonomics is a digital artist, character designer and cartoonist based in Nepal, making cartoon illustration, character art, concept art and 2D animation.' },
  kicker: 'About', heading: 'Digital artist *& character designer.*',
  lede: "I'm Weebonomics, a digital artist, character designer and cartoonist based in Nepal. I make playful, expressive cartoon illustration, character art, brand illustration, logos, concept art and 2D animation, and I'm open to freelance work.",
  elsewhere_kicker: 'Elsewhere', elsewhere_heading: 'New work goes up *here first.*',
  ctas: [btn('Instagram ↗', INSTA, 'ink'), btn('YouTube ↗', YOUTUBE, 'ink')],
})
await create('work_page', {
  seo: { title: 'Work | Cartoon Illustration & Character Art by Weebonomics', description: 'Cartoon illustration and character art by Weebonomics, a digital artist and character designer in Nepal. Includes the SweetFusion brand illustration.' },
  kicker: 'Work', heading: 'Cartoon illustration *& character art.*', lede: 'Client work, character art and cartoon illustration.',
  illustration_kicker: 'Illustration',
  footnote: 'Animation lives on the [Motion](/motion) page. Fan art characters belong to their respective owners.',
})
await create('blog_page', {
  seo: { title: 'Blog | Weebonomics, Digital Artist & Character Designer in Nepal', description: 'Notes on character design, cartoon illustration and digital art from Weebonomics, a digital artist and character designer in Nepal.' },
  kicker: 'Blog', heading: 'Notes from *the desk.*', lede: 'Character design, cartoon illustration and digital art, written down.',
})
await create('motion_page', {
  seo: { title: 'Motion | 2D Character Animation by Weebonomics', description: 'Short 2D character animation loops by Weebonomics, a digital artist and character designer in Nepal, animated in Toon Boom.' },
  kicker: 'Motion', heading: 'And sometimes, *it moves.*', lede: 'Short character loops animated in Toon Boom.',
})
await create('contact_page', {
  seo: { title: 'Contact | Hire Weebonomics, Character Designer in Nepal', description: `Hire Weebonomics, a digital artist and character designer in Nepal. Email ${EMAIL} or WhatsApp ${PHONE}.` },
  kicker: 'Contact', heading: 'Get in *touch.*', lede: 'Open for freelance illustration, concept art, character design and animation. Email or WhatsApp is the easiest way to reach me.',
})
await create('faq_page', {
  seo: { title: 'FAQ | Weebonomics, Digital Artist & Character Designer in Nepal', description: 'Answers about working with Weebonomics: services, process, turnaround, software, location and how to hire a character designer in Nepal.' },
  kicker: 'FAQ', heading: 'Questions, *answered.*', lede: 'Still unsure? [Just ask.](/contact)',
})

// models with drafts start unpublished: publish everything
for (const id of records) await client.items.publish(id).catch(() => {})
console.log(`Done: ${records.length} records, ${Object.keys(up).length} uploads.`)
