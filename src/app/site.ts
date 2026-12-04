// Edit these
export const SITE = 'https://example.com' // your live domain, used for canonical URL, sitemap and social previews
export const INSTA = 'https://www.instagram.com/weebonomics101/'
export const YOUTUBE = 'https://www.youtube.com/@weebonomics_101'
export const EMAIL = 'rajm48952@gmail.com'
export const PHONE = '+977 9761754285'
export const CRAFT = ['Concept Art', 'Anatomy', 'Sketching', 'Character Design', '2D Animation']

export const STAGES = ['Sketch', 'Linework', 'Colour']
export const WORKS: [file: string, title: string, story: string][] = [
  ['ponyo', 'Ponyo in a Bowl', 'A tiny fish with very big feelings. It began as loose gesture shapes to find the squish of her pose.'],
  ['sponge', 'Gone Fishing', 'A lazy afternoon on the dock. Lots of props, so the rough stage was all about composition.'],
  ['hattori', 'Shinchan & Hattori', 'A visual gag between two friends: timing and expression first, details later.'],
  ['code', 'How I Code', 'One lazy paw on Enter, then straight back to the nap. A two-beat gag about how coding really feels.'],
  ['finn', 'Finn & Jake', 'Morning routine, Adventure Time style. Stretchy Jake meant a lot of thinking about form and flow.'],
]
export const SOFTWARE = ['Photoshop', 'FireAlpaca', 'Illustrator', 'Toon Boom']
export const FAQS: [q: string, a: string][] = [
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
// [video file in /motion (with matching .jpg poster), title, length]
export const CLIPS: [file: string, title: string, length: string][] = [
  ['quaso', 'Quaso', '0:21'],
  ['apothecary-diaries', 'The Apothecary Diaries', '0:13'],
]
// URL slug from a title: 'Shinchan & Hattori' -> 'shinchan-and-hattori'
export const slug = (t: string) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
