'use client'

import { Children, cloneElement, isValidElement, useState } from 'react'

// Every post is in the HTML (crawlable); the button only reveals more of them.
export default function LoadMore({ children, step }: { children: React.ReactNode; step: number }) {
  const [shown, setShown] = useState(step)
  const items = Children.toArray(children)
  return (
    <>
      <ul className="posts">
        {items.map((li, i) => (isValidElement<{ hidden?: boolean }>(li) ? cloneElement(li, { hidden: i >= shown }) : li))}
      </ul>
      {shown < items.length && (
        <div className="load-more">
          <button type="button" className="btn ink" onClick={() => setShown(shown + step)}>
            Load more posts <span>({items.length - shown} more)</span>
          </button>
        </div>
      )}
    </>
  )
}
