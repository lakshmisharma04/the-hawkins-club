import type { CampusPost } from '../types'
import { Avatar } from './Avatar'

type PostCardProps = {
  post: CampusPost
  liked: boolean
  likeCount: number
  onToggleLike: (id: string) => void
  authorAvatarUrl?: string
}

export function PostCard({ post, liked, likeCount, onToggleLike, authorAvatarUrl }: PostCardProps) {
  return (
    <article className="card post-card">
      <header className="post-head">
        <Avatar name={post.author} imageUrl={authorAvatarUrl} />
        <div>
          <p className="post-name">{post.author}</p>
          <p className="muted">
            @{post.handle} · {post.year}
          </p>
        </div>
        <span className="tag">{post.tag}</span>
      </header>
      <p className="post-body">{post.body}</p>
      {post.imageUrl ? (
        <img className="post-image" src={post.imageUrl} alt="Local post attachment preview" />
      ) : null}
      <footer className="post-foot">
        <button
          type="button"
          className={liked ? 'like liked' : 'like'}
          onClick={() => onToggleLike(post.id)}
          aria-pressed={liked}
        >
          <span aria-hidden="true">{liked ? '♥' : '♡'}</span>
          {liked ? 'Signal sent' : 'Send signal'} · {likeCount}
        </button>
        <span className="muted">
          {post.comments} replies · {post.timeAgo}
        </span>
      </footer>
    </article>
  )
}
