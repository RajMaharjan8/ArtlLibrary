// One-time content update (Dec 2026): /cartoonist service page + five drawing tutorials
// targeting "how to draw cartoon characters / faces / anime characters / a cartoon cat", "learn to draw" and "cartoonist in Nepal".
// Images in public/art/learn/ were exported from the artwork .mdp files using only sketch, linework, colour and shading layers.
//   node --env-file=.env.local scripts/add-drawing-tutorials.mjs
import { buildClient, buildBlockRecord } from '@datocms/cma-client-node'
import { parse5ToStructuredText } from 'datocms-html-to-structured-text'
import { parse } from 'parse5'

const client = buildClient({ apiToken: process.env.DATOCMS_API_TOKEN })
// Source images live outside the repo (Vercel size); everything the site shows is served from DatoCMS.
const PUBLIC = process.env.MEDIA_DIR ?? `${process.env.HOME}/Documents/artworks/portfolio-site-media/`
const models = Object.fromEntries((await client.itemTypes.list()).map((m) => [m.api_key, m.id]))
const existing = await client.items.list({ filter: { type: 'landing_page', fields: { slug: { eq: 'cartoonist' } } } })
if (existing.length) { console.error('Already added (/cartoonist exists).'); process.exit(1) }

const up = {}
const upload = async (path, alt) => {
  up[path] ??= (await client.uploads.createFromLocalFile({ localPath: PUBLIC + path, skipCreationIfAlreadyExists: true })).id
  return { upload_id: up[path], alt, title: null, custom_data: {}, focal_point: null }
}
const created = []
const create = async (type, fields) => { const r = await client.items.create({ item_type: { type: 'item_type', id: models[type] }, ...fields }); created.push(r.id); return r }
const block = (type, fields) => buildBlockRecord({ item_type: { type: 'item_type', id: models[type] }, ...fields })
const html = async (h) => (await parse5ToStructuredText(parse(h))).document.children
const doc = async (...parts) => {
  const children = []
  for (const p of parts) {
    if (typeof p === 'string') children.push(...(await html(p)))
    else children.push({ type: 'block', item: await p() })
  }
  return { schema: 'dast', document: { type: 'root', children } }
}
const img = (path, alt, caption) => async () => block('image_block', { image: await upload(path, alt), caption })
const L = 'art/learn/'

const settings = (await client.items.list({ filter: { type: 'site_setting' } }))[0]
const EMAIL = settings.email
const PHONE = settings.phone
const wa = (msg) => `https://wa.me/${PHONE.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`
const mail = (subject) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`
const btn = (label, url, style = 'outline') => block('button', { label, url, style, new_tab: /^https?:/.test(url) })
const faq = async (question, answer) => (await create('faq', { question, answer, show_on_faq_page: false })).id

// ---------- /cartoonist ----------
await create('landing_page', {
  title: 'Cartoonist', slug: 'cartoonist', summary: 'Cartoon illustrations & characters', focus_keyword: 'cartoonist in Nepal',
  seo: {
    title: 'Cartoonist in Nepal: Cartoons & Characters | Weebonomics',
    description: 'Weebonomics is a cartoonist in Nepal drawing cartoon illustrations, characters, chibi art and gag comics. See the work, then message on WhatsApp or email.',
    image: (await upload(L + 'asl-suits.webp', 'Cartoon Sabo, Luffy and Ace in suits by Weebonomics')).upload_id,
  },
  kicker: 'Cartoonist · Illustrator · Nepal', heading: 'Cartoonist *in Nepal.*',
  lede: 'Cartoon illustrations, characters and gag comics with big expressions, in a cartoon or anime style. Drawn by Weebonomics, a cartoonist in Nepal.',
  ctas: [btn('Start a cartoon ↗', mail('Cartoon project'), 'solid'), btn('WhatsApp ↗', wa("Hi Weebonomics! I'd like a cartoon drawn."), 'light')],
  gallery_kicker: 'Cartoons', gallery_heading: 'Cartoon and *anime styles.*',
  gallery: [
    await upload(L + 'asl-suits.webp', 'Cartoon Sabo, Luffy and Ace grinning in matching suits, fan art by Weebonomics'),
    await upload('art/boa-luffy.webp', 'Boa Hancock holding a grinning Luffy’s face, anime-style fan art by Weebonomics'),
    await upload(L + 'jinshi-pointing.webp', 'Cartoon Jinshi from The Apothecary Diaries smiling with one finger raised, fan art by Weebonomics'),
    await upload(L + 'nami-and-chibi-luffy.webp', 'Nami looking annoyed next to a tiny chibi Luffy, cartoon fan art by Weebonomics'),
    await upload('art/luffy-suit.webp', 'Luffy in a grey suit, anime-style fan art by Weebonomics'),
    await upload('art/sabo.webp', 'Sabo in a shirt and waistcoat, anime-style fan art by Weebonomics'),
  ],
  body: await doc(`<p>Weebonomics is a <strong>cartoonist in Nepal</strong> drawing <strong>cartoon illustrations, characters, chibi art and single-panel gag comics</strong>. I draw digitally, in passes: sketch, linework, colour, then shading. Most illustrations are finished in under a week.</p>
<h2>What I draw as a cartoonist</h2><ul><li><p>Cartoon illustrations of characters and people.</p></li><li><p>Original characters, through <a href="/character-design">character design</a>.</p></li><li><p>Single-panel gag comics: see the <a href="/comic-artist">comic artist</a> page.</p></li><li><p>Mascots for shops and brands: see <a href="/mascot-design">mascot design</a>.</p></li><li><p>Chibi art and stickers: see <a href="/sticker-design">sticker design</a>.</p></li></ul>
<h2>Cartoon or anime style</h2><p>Some pieces are pure cartoon, with big heads and simple shapes, like the suited Sabo, Luffy and Ace above. Others lean anime, with longer proportions and detailed hair, like Boa and Luffy. Tell me which you want, or send a reference you like.</p>
<h2>Working with a cartoonist in Nepal</h2><p>Everything is drawn and delivered digitally, so you can brief me on WhatsApp or email. Send what the cartoon is for, who is in it, any references and your deadline. I share the sketch first, so changes happen before linework and colour.</p>
<h2>See how I draw</h2><p>The tutorials show the same four passes on real files: <a href="/blog/how-to-draw-cartoon-characters">how to draw cartoon characters</a>, <a href="/blog/how-to-draw-cartoon-faces">how to draw cartoon faces</a>, <a href="/blog/how-to-draw-anime-characters">how to draw anime characters</a> and <a href="/blog/how-to-draw-a-cartoon-cat">how to draw a cartoon cat</a>.</p>`),
  faq_kicker: 'Questions', faq_heading: 'Before we *start.*',
  faqs: [
    await faq('What kind of cartoons do you draw?', 'Cartoon illustrations, original characters, chibi art, stickers, mascots and single-panel gag comics, in a cartoon or anime style.'),
    await faq('Can you draw my own character or brand mascot as a cartoon?', 'Yes. Send references and say where the drawing will be used, and I will sketch it first for your feedback.'),
    await faq('How long does a cartoon illustration take?', 'Most illustrations are finished in under a week, from first sketch to final colour.'),
    await faq('How do I hire you as a cartoonist?', `Email ${EMAIL} or WhatsApp ${PHONE} with what the cartoon is for, who is in it and your deadline.`),
  ],
})
console.log('cartoonist page ok')

// ---------- posts ----------
const DATE = '2026-12-08'
const POSTS = [
  { slug: 'how-to-draw-cartoon-characters', focus_keyword: 'how to draw cartoon characters',
    title: 'How to draw cartoon characters step by step',
    description: 'How to draw cartoon characters in four steps: sketch, linework, flat colour and shading, shown layer by layer on a real cartoon of Maomao.',
    cover: [L + 'maomao-steps.webp', 'Cartoon Maomao in four stages: sketch, linework, colour and shading, by Weebonomics'],
    body: [`<p>Here is how to draw cartoon characters step by step: work in <strong>four passes</strong>, a <strong>loose sketch</strong> built from simple shapes, <strong>clean linework</strong> over it, <strong>flat colour</strong> under the lines, then <strong>shading</strong>. Keep each pass on its own layer, so you can fix one without redrawing the others.</p>
<p>Every step below is a real layer from my file for this cartoon of Maomao from The Apothecary Diaries, drawn in FireAlpaca.</p>
<h2>1. Sketch the character with simple shapes</h2><p>Start rough. A circle for the head, a bell or bean shape for the body, quick lines for the arms. At this stage you are only deciding the pose, the size of the head and the mood. Draw it light: my sketches are on a pale green layer at low opacity, so the clean lines drawn over them stand out.</p>`,
      img(L + 'maomao-sketch.webp', 'Rough green sketch of cartoon Maomao, step 1 of drawing a cartoon character', 'Step 1: a loose sketch, only pose and proportions'),
      `<h2>2. Draw clean linework</h2><p>Make a new layer and trace the parts of the sketch you want to keep, in long, confident strokes. Leave out anything the colour will show anyway. In this file the head and hair sit on one layer and the eyes on another, so the same head can wear different expressions later.</p>`,
      img(L + 'maomao-lines.webp', 'Clean black linework of cartoon Maomao over the sketch, step 2', 'Step 2: clean lines'),
      `<h2>3. Fill flat colour under the lines</h2><p>Put colour on a layer below the lines and keep it flat: one colour per area, no shading yet. A short palette makes a cartoon read quickly. Maomao is mostly dark teal hair, pale skin and two greens.</p>`,
      img(L + 'maomao-colour.webp', 'Cartoon Maomao with flat colour fills under the linework, step 3', 'Step 3: flat colour'),
      `<h2>4. Add shading</h2><p>Shade on its own layer above the colour. Mine is a grey layer at about 20 to 25 percent opacity with hard edges, which keeps the flat cartoon look. A few shapes where forms fold or overlap are enough.</p>`,
      img(L + 'maomao-shading.webp', 'Finished cartoon Maomao with soft grey shading, step 4', 'Step 4: shading on top'),
      `<h2>Change one thing at a time</h2><p>Once a character works, new drawings get faster: keep the base and change only what the moment needs. In these three Gojo drawings the pose stays the same while the arm, the mouth and the prop change. Faces work the same way; see <a href="/blog/how-to-draw-cartoon-faces">how to draw cartoon faces</a>.</p>`,
      img(L + 'gojo-pose-changes.webp', 'Three chibi Gojo drawings in the same sitting pose: resting, pointing, holding money, by Weebonomics', 'Same pose, three small changes'),
      `<h2>Drawing cartoon people</h2><p>Cartoon people follow the same four steps. Push the proportions: a bigger head makes a character cuter and simpler, which is the idea behind <a href="/blog/what-is-chibi-art">chibi art</a>. Hands can be rounded mitten shapes, and clothing needs only the folds that show movement.</p>
<h2>How to draw cartoon characters easily</h2><ul><li><p><strong>Keep the shapes simple.</strong> If the sketch reads as circles and beans, the finished character will read too.</p></li><li><p><strong>Choose one or two signature features</strong> and keep them in every drawing: Maomao's hair ornament, Gojo's blindfold.</p></li><li><p><strong>Limit the palette</strong> to three or four main colours.</p></li><li><p><strong>Draw the same character many times</strong> before adding detail.</p></li></ul>
<h2>Next steps</h2><p>See the same stages on a finished illustration in <a href="/blog/how-i-draw-a-cartoon-character">sketch, linework, colour: how I draw a cartoon character</a>, then try <a href="/blog/how-to-draw-anime-characters">anime characters</a> or a <a href="/blog/how-to-draw-a-cartoon-cat">cartoon cat</a>. Want a character drawn for you? See <a href="/character-design">character design</a> or the <a href="/cartoonist">cartoonist</a> page.</p>`] },

  { slug: 'how-to-draw-cartoon-faces', focus_keyword: 'how to draw cartoon faces',
    title: 'How to draw cartoon faces: eyes, mouths and expressions',
    description: 'How to draw cartoon faces: guidelines first, then eyes, eyebrows and mouths that carry the expression. Shown on real cartoon faces, step by step.',
    cover: [L + 'jinshi-crying.webp', 'Cartoon Jinshi from The Apothecary Diaries crying streams of tears, by Weebonomics'],
    body: [`<p>Here is how to draw cartoon faces: start with a <strong>head shape and guidelines</strong> for the eyes and mouth, place the features on those lines, then let the <strong>eyes, eyebrows and mouth</strong> carry the expression. Exaggerate more than feels natural, because a cartoon face is read in a second.</p>
<h2>1. Start with guidelines</h2><p>Draw the head as a simple round shape, then add light lines for where the eyes and mouth will sit. On a face turned slightly to one side, the lines curve around the head, which keeps the features lined up when you draw them.</p>`,
      img(L + 'face-guidelines.webp', 'Green construction sketch of a cartoon head with guidelines for the eyes and mouth', 'Guidelines before features'),
      `<h2>2. Build the face in passes</h2><p>Sketch, then clean lines, then tone, then shading, the same as a whole <a href="/blog/how-to-draw-cartoon-characters">cartoon character</a>. In this Luffy sketch the pupils are two solid dots on their own layer, the simplest cartoon eyes there are.</p>`,
      img(L + 'luffy-face-steps.webp', 'Cartoon Luffy face in four stages: green sketch, clean lines, grey tone and shading, by Weebonomics', 'Sketch, lines, tone, shading'),
      `<h2>How to draw cartoon eyes</h2><p>Eyes tell the reader what a character feels before anything else. Three things change them:</p><ul><li><p><strong>Eyelids:</strong> half-closed lids read as bored, sleepy or unimpressed; wide-open eyes read as surprise.</p></li><li><p><strong>Pupils:</strong> small pupils look shocked or scared; big ones look cute.</p></li><li><p><strong>Eyebrows:</strong> angled down toward the nose for anger, up in the middle for worry.</p></li></ul><p>Closed eyes drawn as curves are a cartoon shortcut for calm or happy. The same Maomao head goes from annoyed to blissful just by changing the eyes.</p>`,
      img(L + 'maomao-eyes.webp', 'Two chibi Maomao faces: annoyed side-eye and peaceful closed eyes, by Weebonomics', 'Same head, different eyes'),
      `<h2>Mouths do half the work</h2><p>Keep the eyes and change only the mouth, and the mood still shifts. In these three Luffy frames the mouth is drawn on separate layers, so it can be swapped: a small "o", a wide open grumble and gritted teeth.</p>`,
      img(L + 'luffy-three-mouths.webp', 'Three cartoon Luffy faces with the same eyes and different mouths, by Weebonomics', 'Only the mouth changes'),
      `<h2>Exaggerate the big emotions</h2><p>Cartoon anger can mean glowing eyes and a mouth full of jagged teeth. Cartoon crying can mean tears pouring out in streams. Realism is not the goal; being understood at a glance is.</p>`,
      img(L + 'nami-angry.webp', 'Cartoon Nami furious with glowing red eyes and jagged teeth, by Weebonomics', 'Anger, pushed all the way'),
      `<h2>A quick cartoon expression cheat sheet</h2><ul><li><p><strong>Happy:</strong> eyes closed as upward curves, wide open smile.</p></li><li><p><strong>Angry:</strong> brows down in a V, teeth showing.</p></li><li><p><strong>Sad:</strong> brows raised in the middle, mouth turned down, tears.</p></li><li><p><strong>Bored:</strong> half-closed lids, flat mouth.</p></li><li><p><strong>Shocked:</strong> tiny pupils, round open mouth.</p></li></ul>
<h2>Practise how to draw cartoon faces</h2><p>Draw one character's head six times on one page, each with a different emotion. It is the fastest way to learn which lines matter. Expressions like these drive my <a href="/blog/how-to-design-cartoon-stickers">cartoon stickers</a> and <a href="/blog/how-to-write-a-single-panel-gag-comic">gag comics</a>. For a whole character, read <a href="/blog/how-to-draw-cartoon-characters">how to draw cartoon characters</a>, or see the <a href="/cartoonist">cartoonist</a> page to have one drawn.</p>`] },

  { slug: 'how-to-draw-anime-characters', focus_keyword: 'how to draw anime characters',
    title: 'How to draw anime characters: from sketch to shading',
    description: 'How to draw anime characters step by step: sketch, linework, flat colour and cel shading, plus anime vs chibi proportions. Shown on real Luffy layers.',
    cover: [L + 'luffy-steps.webp', 'Anime Luffy in four stages: sketch, linework, colour and shading, by Weebonomics'],
    body: [`<p>Here is how to draw anime characters: <strong>sketch the pose and hair shapes loosely</strong>, draw <strong>clean, thin linework</strong>, fill <strong>flat colour</strong>, then add <strong>hard-edged cel shading</strong>. What makes it read as anime is the face: large eyes, a small nose and mouth, and hair drawn in clumps and spikes rather than strands.</p>
<p>The steps below are the real layers from my file for this Luffy from One Piece.</p>
<h2>1. Sketch the head, hair and pose</h2><p>Block in the head, neck and shoulders, then the hair as big shapes. Anime hair is a silhouette first: a few large clumps that frame the face. The hat and hair together are most of what makes Luffy recognisable, so they get the most attention here.</p>`,
      img(L + 'luffy-sketch.webp', 'Green rough sketch of anime Luffy in a straw hat, step 1 of drawing an anime character', 'Step 1: rough sketch'),
      `<h2>2. Draw thin, clean linework</h2><p>Anime linework is usually thin and even. Draw the hair in pointed clumps, the eyes with a strong upper lash line, and the nose as a short mark. Fewer lines on the face keep it clean.</p>`,
      img(L + 'luffy-lines.webp', 'Clean linework of anime Luffy, step 2', 'Step 2: linework'),
      `<h2>3. Fill flat colour</h2><p>Lay down flat colour under the lines: skin, hair, hat, shirt. Keep each area one colour. Anime colour palettes are often simple, with the detail coming from shading rather than many hues.</p>`,
      img(L + 'luffy-colour.webp', 'Anime Luffy with flat colour under the linework, step 3', 'Step 3: flat colour'),
      `<h2>4. Add cel shading</h2><p>Cel shading means shadows with hard edges instead of soft blends, like animation cels. Here it is one grey layer at low opacity, about 13 percent, over the colour: under the hat brim, under the chin, in the shirt folds.</p>`,
      img(L + 'luffy-shading.webp', 'Finished anime Luffy with soft grey cel shading, step 4', 'Step 4: cel shading'),
      `<h2>Anime vs chibi proportions</h2><p>A standard anime character is drawn close to real-world proportions, around seven heads tall for an adult. <a href="/blog/what-is-chibi-art">Chibi</a> squashes that to two or three heads, with a huge face and a tiny body. Here is Maomao both ways.</p>`,
      img(L + 'maomao-anime-vs-chibi.webp', 'Maomao from The Apothecary Diaries drawn in anime proportions and as a chibi, by Weebonomics', 'Anime and chibi versions of the same character'),
      `<p>Going chibi, keep the signature features and drop the rest. This chibi Sukuna keeps the pink hair and face markings; almost everything else is simplified.</p>`,
      img(L + 'thukuna.webp', 'Chibi Sukuna from Jujutsu Kaisen laughing with one foot up, by Weebonomics', 'Chibi Sukuna: hair and markings stay'),
      `<h2>Practise in greyscale</h2><p>Colour can hide weak drawing. Working in greyscale first shows whether the lines and shading hold up. This Law sketch goes from a green rough to finished grey tones without any colour.</p>`,
      img(L + 'law-sketch-to-shading.webp', 'Trafalgar Law from One Piece: green rough sketch and finished greyscale drawing, by Weebonomics', 'Rough to greyscale'),
      `<h2>How to draw anime characters you already love</h2><p>Fan art is a good way to practise, because you can compare your drawing with the original. Pick the two or three features that make the character recognisable, like Luffy's straw hat and the scar under his eye, or Law's spotted hat, and get those right first. Remember that these characters belong to their creators; for something you can own, start with <a href="/character-design">an original character</a>.</p>
<h2>Next steps</h2><p>Read <a href="/blog/how-to-draw-cartoon-faces">how to draw cartoon faces</a> for expressions, or <a href="/blog/how-to-draw-cartoon-characters">how to draw cartoon characters</a> for a full-body walkthrough. To have an anime-style character drawn, see the <a href="/cartoonist">cartoonist</a> page.</p>`] },

  { slug: 'how-to-draw-a-cartoon-cat', focus_keyword: 'how to draw a cartoon cat',
    title: 'How to draw a cartoon cat in four steps',
    description: 'How to draw a cartoon cat: block in simple shapes, draw clean lines, fill flat colour, add shading. Shown layer by layer on a sleepy cartoon cat.',
    cover: [L + 'cat-steps.webp', 'A sleeping cartoon cat in four stages: sketch, lines, colour and shading, by Weebonomics'],
    body: [`<p>Here is how to draw a cartoon cat: block it in with <strong>simple shapes</strong> (a round head, triangle ears, a bean-shaped body and a tail), draw <strong>clean lines</strong> over the sketch, fill <strong>flat colour</strong>, then add a light layer of <strong>shading</strong>. A curled-up sleeping cat is the easiest pose to start with, because the whole body fits inside one oval.</p>
<p>Each step is a real layer from the file for my <a href="/work/how-i-code">How I Code</a> comic.</p>
<h2>1. Sketch the cat with simple shapes</h2><p>Draw a big oval for the curled body, a circle for the head overlapping it, two triangles for the ears and a curve for the tail wrapping around. Make the head big: a cartoon cat's head can be almost as wide as its body.</p>`,
      img(L + 'cat-sketch.webp', 'Rough green sketch of a curled-up cartoon cat, step 1 of drawing a cartoon cat', 'Step 1: shapes and pose'),
      `<h2>2. Draw clean lines</h2><p>Trace the outline, then add only a few details: a short line for each closed or half-closed eye, a small nose, a few whisker marks and tufts of fur on the cheeks. Paws can be rounded shapes with two short lines for toes.</p>`,
      img(L + 'cat-lines.webp', 'Clean linework of a sleeping cartoon cat on a cushion, step 2', 'Step 2: clean lines'),
      `<h2>3. Fill flat colour</h2><p>Use one main fur colour and a lighter one for the muzzle, under the lines. A coloured cushion gives the cat something to sit on and makes the shape easier to read.</p>`,
      img(L + 'cat-colour.webp', 'Sleeping cartoon cat with flat brown fur colour and a pink cushion, step 3', 'Step 3: flat colour'),
      `<h2>4. Add shading</h2><p>Put a grey layer at low opacity, about 24 percent, over the colour. Shade where the body curls over itself and add a shadow under the cushion, which grounds the cat on the page.</p>`,
      img(L + 'cat-shading.webp', 'Finished sleeping cartoon cat with grey shading and a shadow under the cushion, step 4', 'Step 4: shading'),
      `<h2>Give the cat an expression</h2><p>Heavy, half-closed lids make this cat look sleepy and unimpressed at the same time. Cats in cartoons act like people, so give them a face that tells the joke: wide eyes for surprise, flattened ears for grumpy, eyes closed as curves for content.</p>
<h2>Try a second pose</h2><p>Once the cat works lying down, the same shapes carry into other poses. Here the same cat reaches out to press a key on a laptop.</p>`,
      img(L + 'cat-typing.webp', 'Cartoon cat lying on a cushion and pressing a laptop key with one paw, by Weebonomics', 'Same cat, new pose'),
      `<h2>Tips for how to draw a cartoon cat</h2><ul><li><p>Set the ears on the top corners of the head, not straight up.</p></li><li><p>Draw a few whiskers or none; too many crowd the face.</p></li><li><p>Use the tail to show mood: wrapped around for calm, puffed up for scared.</p></li><li><p>Suggest fur with a few tufts on the cheeks and chest instead of drawing strands.</p></li></ul>
<h2>Next steps</h2><p>Faces matter as much for animals as for people: read <a href="/blog/how-to-draw-cartoon-faces">how to draw cartoon faces</a>, or <a href="/blog/how-to-draw-cartoon-characters">how to draw cartoon characters</a> for the full process. Want a cartoon drawn for you? See the <a href="/cartoonist">cartoonist</a> page.</p>`] },

  { slug: 'learn-to-draw-cartoons', focus_keyword: 'learn to draw',
    title: 'Learn to draw cartoons: a simple practice plan',
    description: 'Want to learn to draw? Short daily practice, simple shapes, copying from reference and drawing in layers. A one-week plan for learning to draw cartoons.',
    cover: [L + 'mirror-steps.webp', 'Cartoon of Luffy looking in a mirror in three stages: sketch, lines and shading, by Weebonomics'],
    body: [`<p>The quickest way to <strong>learn to draw</strong> is <strong>short, daily practice</strong> on a few basics: simple shapes, copying from reference, and drawing the same subject again and again. Pick a style you enjoy, such as cartoons, and study how its drawings are built, one layer at a time.</p>
<h2>Learn to draw with simple shapes</h2><p>Almost every drawing starts as circles, ovals, boxes and lines. Before adding detail, practise seeing your subject as those shapes and drawing them in the right sizes and places. If the shapes are right, the finished drawing usually is too.</p>
<h2>Draw a little every day</h2><p>Ten to thirty minutes a day does more than one long session a week. Keep a sketchbook or a drawing app open and make it a habit. Quick, loose drawings count.</p>
<h2>Copy, then study how it was made</h2><p>Copying drawings you like is a normal way to start. The point is to notice the decisions: how big the head is, where the lines are thick or thin, what got left out. Process files help, because you can see a drawing before it was finished.</p>`,
      img(L + 'law-sketch-to-shading.webp', 'Trafalgar Law drawing as a green rough sketch and as a finished greyscale drawing, by Weebonomics', 'Before and after: the rough sketch under the finished drawing'),
      `<h2>Draw in layers</h2><p>Do not try to get it right in one go. Sketch light and loose, draw clean lines over the sketch, then add colour or tone, then shading. On paper that means a light pencil first; digitally, each pass gets its own layer.</p>`,
      img(L + 'mirror-steps.webp', 'Cartoon of Luffy looking in a mirror in three stages: green sketch, clean lines and grey shading, by Weebonomics', 'Sketch, lines, shading'),
      `<h2>A one-week plan to learn to draw cartoons</h2><ul><li><p><strong>Day 1, shapes:</strong> fill a page with circles, ovals and beans, then turn some into heads and bodies.</p></li><li><p><strong>Day 2, faces:</strong> follow <a href="/blog/how-to-draw-cartoon-faces">how to draw cartoon faces</a> and draw one head with guidelines.</p></li><li><p><strong>Day 3, expressions:</strong> draw that head six times with six emotions.</p></li><li><p><strong>Day 4, a full character:</strong> follow <a href="/blog/how-to-draw-cartoon-characters">how to draw cartoon characters</a>.</p></li><li><p><strong>Day 5, an animal:</strong> try <a href="/blog/how-to-draw-a-cartoon-cat">how to draw a cartoon cat</a>.</p></li><li><p><strong>Day 6, anime or chibi:</strong> try <a href="/blog/how-to-draw-anime-characters">how to draw anime characters</a>.</p></li><li><p><strong>Day 7, redraw:</strong> draw Day 4's character again and compare the two.</p></li></ul>
<h2>What you need to start</h2><p>A pencil and paper are enough. If you want to draw digitally, FireAlpaca is free and has the layers used in these tutorials; I compare it with Photoshop in <a href="/blog/photoshop-vs-firealpaca-for-cartoon-art">Photoshop vs FireAlpaca for cartoon art</a>.</p>
<h2>Keep going</h2><p>Progress in drawing is slow, then sudden. Date your pages so you can look back after a month. To see where practice leads, browse the <a href="/work">work</a> or the <a href="/cartoonist">cartoonist</a> page.</p>`] },
]

for (const p of POSTS) {
  const [coverPath, coverAlt] = p.cover
  await create('post', { slug: p.slug, focus_keyword: p.focus_keyword, title: p.title, description: p.description, date: DATE,
    cover: await upload(coverPath, coverAlt), body: await doc(...p.body) })
  console.log('post ok', p.slug)
}

// ---------- link to the tutorials from two existing posts ----------
const ADD = {
  'how-i-draw-a-cartoon-character': '<p>New to drawing? Follow the beginner version: <a href="/blog/how-to-draw-cartoon-characters">how to draw cartoon characters step by step</a>.</p>',
  'what-is-chibi-art': '<p>To try it yourself, see <a href="/blog/how-to-draw-anime-characters">how to draw anime characters</a>, which compares anime and chibi proportions.</p>',
}
for (const [slug, h] of Object.entries(ADD)) {
  const post = (await client.items.list({ filter: { type: 'post', fields: { slug: { eq: slug } } }, nested: true }))[0]
  if (post.meta.status !== 'published') { console.warn('skip, has unpublished changes:', slug); continue }
  const body = post.body
  // keep existing blocks as ids (only new content is sent)
  const keep = (n) => (n.type === 'block' ? { ...n, item: n.item.id } : n.children ? { ...n, children: n.children.map(keep) } : n)
  body.document = keep(body.document)
  body.document.children.push(...(await html(h)))
  await client.items.update(post.id, { body })
  created.push(post.id)
}

for (const id of new Set(created)) await client.items.publish(id).catch((e) => console.warn('publish', id, e.message))
console.log('published', new Set(created).size)
