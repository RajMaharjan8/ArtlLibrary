import { EMAIL, PHONE, STAGES, WORKS, slug } from '../site'

// Add a post: copy one entry, change the fields. Newest first.
// cover is optional: text posts don't need one.
// Open each post with a 1–2 sentence direct answer: that is the part AI answer engines quote.
export type Post = { slug: string; title: string; description: string; date: string; cover?: string; body: React.ReactNode }

// one piece's sketch → linework → colour, side by side
const Stages = ({ file, title }: { file: string; title: string }) => (
  <div className="post-stages">
    {STAGES.map((s, i) => (
      <figure key={s}>
        <div className="mat"><img src={`/journey/${file}-${i + 1}.webp`} alt={`${title}, ${s.toLowerCase()} stage`} loading="lazy" /></div>
        <figcaption><b>0{i + 1}</b> {s}</figcaption>
      </figure>
    ))}
  </div>
)

export const POSTS: Post[] = [
  {
    slug: 'character-designer-vs-character-artist',
    title: 'Character designer vs character artist: what is the difference?',
    description: 'A character designer invents how a character looks; a character artist draws or builds that character for the final work. Here is how the two roles overlap.',
    date: '2026-12-04',
    body: (
      <>
        <p className="answer">A <strong>character designer</strong> decides what a character looks like: shape, proportions, costume, colours and personality. A <strong>character artist</strong> takes a design and produces the finished art, such as illustrations, animation frames or game assets. In small projects, one person usually does both.</p>
        <h2>What a character designer does</h2>
        <p>Design starts before anything is final. The designer explores silhouettes, poses and expressions until the character reads clearly at a glance, then settles the details that make it recognisable: hair, clothes, props and a colour palette.</p>
        <h2>What a character artist does</h2>
        <p>A character artist draws the established character again and again, in new poses and scenes, while keeping it on-model. In animation this can mean drawing frames; in games it can mean sprites or 3D models; in illustration it means finished pieces.</p>
        <h2>Where the roles overlap</h2>
        <p>Freelance cartoon work rarely splits the two. For pieces like <a href="/work/finn-and-jake">Finn & Jake</a>, the same sketch stage that settles the pose also settles the look, and the same person carries it through linework and colour.</p>
        <h2>Which one do you need?</h2>
        <p>If the character does not exist yet, you need design. If it exists and you need it drawn in new scenes, you need character art. I do both, as a <a href="/character-design">character designer in Nepal</a> working in a cartoon style.</p>
      </>
    ),
  },
  {
    slug: 'what-does-a-character-designer-do',
    title: 'What does a character designer do?',
    description: 'A character designer turns an idea into a character people recognise instantly: pose, shape, expression and colour, settled step by step.',
    date: '2026-12-04',
    body: (
      <>
        <p className="answer">A character designer turns an idea into a character people recognise at a glance. The work covers <strong>shape and silhouette, pose, expression, costume and colour</strong>, and it is settled in rough sketches before any final art is made.</p>
        <h2>1. Find the shape</h2>
        <p>Strong characters read from their silhouette alone. Early sketches are loose on purpose: for <a href="/work/ponyo-in-a-bowl">Ponyo in a Bowl</a>, the first pass was gesture shapes to find the squish of her pose.</p>
        <h2>2. Find the personality</h2>
        <p>Pose and expression carry personality more than detail does. A slumped back, a squint or a stretched limb tells the viewer who the character is before they notice the costume.</p>
        <h2>3. Lock it in with linework</h2>
        <p>Once the sketch works, clean linework fixes proportions and details so the character can be drawn the same way again.</p>
        <h2>4. Colour</h2>
        <p>Colour comes last, because it is the most expensive stage to change.</p>
        <h2>Skills behind it</h2>
        <p>Character design draws on anatomy, sketching and concept art, and often continues into 2D animation. Those are the disciplines I work in, with Photoshop, FireAlpaca, Illustrator and Toon Boom.</p>
      </>
    ),
  },
  {
    slug: 'how-to-hire-a-character-designer-in-nepal',
    title: 'How to hire a character designer in Nepal',
    description: 'What to prepare before you contact a character designer in Nepal, what the process looks like, and how to reach me.',
    date: '2026-12-04',
    body: (
      <>
        <p className="answer">To hire a character designer in Nepal, look at their portfolio for a style that matches yours, then send a short brief: <strong>what the character is for, a few reference images, the style you want and your deadline</strong>. A good designer will show you a sketch for feedback before finishing.</p>
        <h2>1. Check the style first</h2>
        <p>Every designer has a natural style. Mine is playful, expressive cartoon work, like <a href="/work/shinchan-and-hattori">Shinchan & Hattori</a>. If the portfolio does not show the kind of thing you want, ask before you brief.</p>
        <h2>2. Prepare a short brief</h2>
        <ul>
          <li><strong>Purpose:</strong> a mascot, a comic, a sticker, an animation, a gift.</li>
          <li><strong>References:</strong> two or three images of characters or styles you like.</li>
          <li><strong>Personality:</strong> three words that describe the character.</li>
          <li><strong>Deadline:</strong> when you need the final file.</li>
        </ul>
        <h2>3. Expect a sketch round</h2>
        <p>Changes are cheap at the sketch stage and expensive after colour. I share the sketch first, then do linework and colour once it is approved. Most illustrations are finished in under a week.</p>
        <h2>4. Get in touch</h2>
        <p>Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or WhatsApp <a href={`https://wa.me/${PHONE.replace(/\D/g, '')}`}>{PHONE}</a>. More about the process on the <a href="/character-design">character design</a> page.</p>
      </>
    ),
  },
  {
    slug: 'photoshop-vs-firealpaca-for-cartoon-art',
    title: 'Photoshop vs FireAlpaca for cartoon art',
    description: 'FireAlpaca is free and light; Photoshop is a paid subscription with far more tools. Both can make finished cartoon art.',
    date: '2026-12-04',
    body: (
      <>
        <p className="answer"><strong>FireAlpaca</strong> is free, lightweight and quick to learn, which makes it great for sketching and clean cartoon linework. <strong>Photoshop</strong> is a paid subscription with many more tools for painting, effects and print-ready files. You can make finished cartoon art in either.</p>
        <h2>FireAlpaca</h2>
        <ul>
          <li>Free, and runs well on modest computers.</li>
          <li>A simple interface with the essentials: brushes, layers, selection.</li>
          <li>Good for getting a sketch and linework down fast.</li>
        </ul>
        <h2>Photoshop</h2>
        <ul>
          <li>Paid, through an Adobe subscription.</li>
          <li>Deep brush, colour and adjustment tools for finishing.</li>
          <li>The standard file format many clients and printers expect.</li>
        </ul>
        <h2>What I use</h2>
        <p>Both, plus Illustrator for vector work and Toon Boom when a character needs to move. A piece with lots of props, like <a href="/work/gone-fishing">Gone Fishing</a>, still goes sketch, linework, colour whichever app it is in.</p>
        <h2>Which should you start with?</h2>
        <p>If you are starting out, FireAlpaca costs nothing and teaches the same basics: layers, clean lines and flat colour. The skill is in the drawing, not the app.</p>
      </>
    ),
  },
  {
    slug: 'five-cartoon-fan-art-illustrations',
    title: 'Five cartoon fan art illustrations',
    description: 'Ponyo, SpongeBob, Shinchan, a sleepy coder cat and Finn & Jake: five fan art pieces and the idea behind each one.',
    date: '2026-12-04',
    cover: '/journey/hattori-3.webp',
    body: (
      <>
        <p className="answer">Fan art is where I practise character design on characters people already love: <strong>pose, expression and a single gag</strong> carry each piece. Here are five, with the idea behind each.</p>
        {WORKS.map(([file, title, story]) => (
          <section key={file}>
            <h2><a href={`/work/${slug(title)}`}>{title}</a></h2>
            <p>{story}</p>
            <figure className="mat post-img"><img src={`/journey/${file}-3.webp`} alt={`${title}, cartoon fan art by Weebonomics`} loading="lazy" /></figure>
          </section>
        ))}
        <p>Fan art characters belong to their respective owners. For original client work, see the <a href="/work/sweetfusion">SweetFusion brand illustration</a>.</p>
      </>
    ),
  },
  {
    slug: 'how-i-draw-a-cartoon-character',
    title: 'Sketch, linework, colour: how I draw a cartoon character',
    description: 'The three-stage process behind every Weebonomics illustration, shown step by step on one piece.',
    date: '2026-12-04',
    cover: '/journey/code-3.webp',
    body: (
      <>
        <p className="answer">I draw every cartoon character in three stages: a <strong>loose sketch</strong> for pose and expression, <strong>clean linework</strong> over it, then <strong>colour</strong>. Here is that process on one illustration, <a href="/work/how-i-code">How I Code</a>.</p>
        <Stages file="code" title="How I Code" />
        <h2>1. Sketch</h2>
        <p>The sketch is loose on purpose. I am looking for gesture, pose and expression, not detail. This is also when I ask for feedback, because changing a sketch is quick and changing finished colour is not.</p>
        <h2>2. Linework</h2>
        <p>Once the sketch works, I draw clean lines over it.</p>
        <h2>3. Colour</h2>
        <p>Colour and finishing come last. From first sketch to final colour, most illustrations take under a week.</p>
        <h2>Tools</h2>
        <p>I use Photoshop, FireAlpaca and Illustrator for illustration, and Toon Boom when a character needs to move.</p>
        <p>Want a character drawn this way? See <a href="/character-design">character design</a> or <a href="/contact">get in touch</a>.</p>
      </>
    ),
  },
]
