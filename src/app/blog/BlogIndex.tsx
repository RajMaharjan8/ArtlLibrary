import Shell from '../Shell'
import PostList from './PostList'
import { getSite } from '../cms'
import { rich } from '../ui'

export const PER_PAGE = 6

export default async function BlogIndex() {
  const { blog: b, posts } = await getSite()
  return (
    <Shell>
      <header className="blog-head">
        <span className="kicker">{b.kicker}</span>
        <h1>{rich(b.heading)}</h1>
        <p className="lede">{rich(b.lede)}</p>
      </header>
      <PostList posts={posts} step={PER_PAGE} />
    </Shell>
  )
}
