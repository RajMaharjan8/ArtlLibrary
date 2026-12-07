import { StructuredText, renderNodeRule } from 'react-datocms'
import { isParagraph } from 'datocms-structured-text-utils'
import { src, recordHref, type Work } from './cms'

/* eslint-disable @typescript-eslint/no-explicit-any */

// one piece's sketch → linework → colour, side by side
export const Stages = ({ w, names }: { w: Work; names: string[] }) => (
  <div className="post-stages">
    {[w.sketch, w.linework, w.colour].map((im, i) => (
      <figure key={i}>
        <div className="mat"><img src={src(im, 800)} alt={`${w.title}, ${names[i]?.toLowerCase()} stage`} loading="lazy" /></div>
        <figcaption><b>0{i + 1}</b> {names[i]}</figcaption>
      </figure>
    ))}
  </div>
)

// Structured text from DatoCMS. The first paragraph gets the highlighted "answer" style:
// open with a 1–2 sentence direct answer, that is the part AI answer engines quote.
export default function Rich({ data, stages = [], answer = true }: { data: any; stages?: string[]; answer?: boolean }) {
  const first = answer && data?.value?.document?.children?.find(isParagraph)
  return (
    <StructuredText
      data={data}
      renderLinkToRecord={({ record, children }) => <a href={recordHref(record as any)}>{children}</a>}
      renderBlock={({ record }: { record: any }) => {
        switch (record.__typename) {
          case 'StagesBlockRecord':
            return record.work ? <Stages w={record.work} names={stages} /> : null
          case 'WorksBlockRecord':
            return (
              <>
                {record.works.map((w: Work) => (
                  <section key={w.id}>
                    <h2><a href={`/work/${w.slug}`}>{w.title}</a></h2>
                    <p>{w.story}</p>
                    <figure className="mat post-img"><img src={src(w.colour, 1200)} alt={`${w.title}, cartoon fan art by Weebonomics`} loading="lazy" /></figure>
                  </section>
                ))}
              </>
            )
          case 'ImageBlockRecord':
            return (
              <figure className="mat post-img">
                <img src={src(record.image, 1200)} alt={record.image.alt ?? ''} loading="lazy" />
                {record.caption && <figcaption>{record.caption}</figcaption>}
              </figure>
            )
          default:
            return null
        }
      }}
      customNodeRules={[
        renderNodeRule(isParagraph, ({ node, children, key }) => (
          <p key={key} className={node === first ? 'answer' : undefined}>{children}</p>
        )),
      ]}
    />
  )
}
