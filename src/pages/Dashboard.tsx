import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { EventCard } from '../components/EventCard'
import { Avatar } from '../components/Avatar'
import { PostCard } from '../components/PostCard'
import { SearchBar } from '../components/SearchBar'
import { Sidebar } from '../components/Sidebar'
import { ThemeToggle } from '../components/ThemeProvider'
import { clubDataSource } from '../data'
import type {
  Announcement,
  CampusEvent,
  CampusPost,
  DashboardSection,
  MemberProfile,
  PostLikeState,
  StudentClub,
} from '../types'

type DashboardProps = {
  onLeave: () => void
}

type SearchCategoryId =
  | 'lost-found'
  | 'students'
  | 'events'
  | 'announcements'
  | 'trending'
  | 'moments'

type SearchCategory = {
  id: SearchCategoryId
  title: string
  subtitle: string
  color: string
  mark: string
}

const categories: SearchCategory[] = [
  { id: 'lost-found', title: 'Lost & Found', subtitle: 'Things left behind', color: '#633B83', mark: '↗' },
  { id: 'students', title: 'Find Students', subtitle: 'Find your people', color: '#176C65', mark: '◎' },
  { id: 'events', title: 'Campus Events', subtitle: 'What is happening', color: '#A64D32', mark: '◷' },
  { id: 'announcements', title: 'Announcements', subtitle: 'Official signals', color: '#315D91', mark: '⌁' },
  { id: 'trending', title: 'Trending Posts', subtitle: 'Most signals sent', color: '#79552B', mark: '↗' },
  { id: 'moments', title: 'Campus Moments', subtitle: 'Notes from Hawkins', color: '#70425D', mark: '✳' },
]

const messagePreviews = [
  {
    id: 'mira',
    name: 'Mira Chen',
    handle: '@mira.radio',
    preview: 'The signal check starts at nine.',
    time: '8 min',
    unread: true,
    messages: [
      { from: 'Mira Chen', body: 'The signal check starts at nine.' },
      { from: 'You', body: 'Copy that. I will bring the spare headphones.' },
    ],
  },
  {
    id: 'jonah',
    name: 'Jonah Hale',
    handle: '@jhale.maps',
    preview: 'Meet by Gate 3 before sunset?',
    time: '32 min',
    unread: false,
    messages: [
      { from: 'Jonah Hale', body: 'Meet by Gate 3 before sunset?' },
      { from: 'You', body: 'Sounds good. I will be there.' },
    ],
  },
  {
    id: 'priya',
    name: 'Priya Desai',
    handle: '@priya.lab',
    preview: 'I saved you a seat in Hall C.',
    time: 'Yesterday',
    unread: false,
    messages: [
      { from: 'Priya Desai', body: 'I saved you a seat in Hall C.' },
      { from: 'You', body: 'Thanks! See you at the study circle.' },
    ],
  },
]

const postTags = ['Campus', 'Night Watch', 'Study', 'Arts', 'Housing']
const profilePictureStorageKey = 'hawkins-profile-picture-preview'
const allowedProfilePictureTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

function matchesQuery(haystack: string, query: string) {
  return haystack.toLowerCase().includes(query.trim().toLowerCase())
}

function postSearchText(post: CampusPost) {
  return `${post.author} ${post.handle} ${post.year} ${post.timeAgo} ${post.body} ${post.tag} ${post.likes} ${post.comments}`
}

function eventSearchText(event: CampusEvent) {
  return `${event.title} ${event.date} ${event.time} ${event.place} ${event.host} ${event.spots} ${event.blurb}`
}

function announcementSearchText(item: Announcement) {
  return `${item.title} ${item.from} ${item.when} ${item.body} ${item.urgent ? 'Urgent' : 'Notice'}`
}

function CategoryCard({
  category,
  onSelect,
}: {
  category: SearchCategory
  onSelect: (id: SearchCategoryId) => void
}) {
  return (
    <button
      type="button"
      className="category-card"
      style={{ '--category-color': category.color } as CSSProperties}
      onClick={() => onSelect(category.id)}
    >
      <span className="category-mark" aria-hidden="true">{category.mark}</span>
      <span className="category-copy">
        <strong>{category.title}</strong>
        <small>{category.subtitle}</small>
      </span>
      <span className="category-arrow" aria-hidden="true">↗</span>
    </button>
  )
}

function PersonAvatar({
  name,
  imageUrl,
  className = '',
}: {
  name: string
  imageUrl?: string
  className?: string
}) {
  return <Avatar name={name} imageUrl={imageUrl} className={className} />
}

export function Dashboard({ onLeave }: DashboardProps) {
  const [section, setSection] = useState<DashboardSection>('home')
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<SearchCategoryId | null>(null)
  const [posts, setPosts] = useState<CampusPost[]>([])
  const [followedPosts, setFollowedPosts] = useState<CampusPost[]>([])
  const [events, setEvents] = useState<CampusEvent[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [members, setMembers] = useState<MemberProfile[]>([])
  const [clubs, setClubs] = useState<StudentClub[]>([])
  const [profile, setProfile] = useState<MemberProfile | null>(null)
  const [profileDraft, setProfileDraft] = useState<MemberProfile | null>(null)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [profilePicturePreview, setProfilePicturePreview] = useState('')
  const [profilePictureError, setProfilePictureError] = useState('')
  const [profilePictureNotice, setProfilePictureNotice] = useState('')
  const [selectedClubId, setSelectedClubId] = useState<string | null>(null)
  const [clubActionId, setClubActionId] = useState<string | null>(null)
  const [clubError, setClubError] = useState('')
  const [likeState, setLikeState] = useState<Record<string, PostLikeState>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [dataError, setDataError] = useState('')
  const [likeError, setLikeError] = useState('')
  const [createError, setCreateError] = useState('')
  const [createNotice, setCreateNotice] = useState('')
  const [draftBody, setDraftBody] = useState('')
  const [draftTag, setDraftTag] = useState(postTags[0])
  const [imagePreview, setImagePreview] = useState('')
  const [isPublishing, setIsPublishing] = useState(false)
  const [messagesOpen, setMessagesOpen] = useState(false)
  const [activeConversation, setActiveConversation] = useState<string | null>(null)
  const messagesTriggerRef = useRef<HTMLButtonElement>(null)
  const messagesCloseRef = useRef<HTMLButtonElement>(null)
  const messagesDialogRef = useRef<HTMLElement>(null)
  const profilePictureReaderRef = useRef<FileReader | null>(null)

  useEffect(() => {
    let active = true

    Promise.all([
      clubDataSource.getPosts(),
      clubDataSource.getFollowedPosts(),
      clubDataSource.getEvents(),
      clubDataSource.getAnnouncements(),
      clubDataSource.getMembers(),
      clubDataSource.getCurrentMember(),
      clubDataSource.getClubs(),
    ])
      .then(([nextPosts, nextFollowedPosts, nextEvents, nextAnnouncements, nextMembers, nextProfile, nextClubs]) => {
        if (!active) {
          return
        }

        setPosts(nextPosts)
        setFollowedPosts(nextFollowedPosts)
        setEvents(nextEvents)
        setAnnouncements(nextAnnouncements)
        setMembers(nextMembers)
        let savedProfilePicture = ''
        try {
          savedProfilePicture = window.localStorage.getItem(profilePictureStorageKey) ?? ''
        } catch {
          setProfilePictureNotice('Browser storage is unavailable. Picture changes will remain in this session only.')
        }
        const profileWithPicture = {
          ...nextProfile,
          ...(savedProfilePicture ? { avatarUrl: savedProfilePicture } : {}),
        }
        setProfile(profileWithPicture)
        setProfileDraft(profileWithPicture)
        setClubs(nextClubs)
        setLikeState(
          Object.fromEntries(
            nextPosts.map((post) => [
              post.id,
              { liked: post.liked, count: post.likes },
            ]),
          ),
        )
      })
      .catch((error: unknown) => {
        if (active) {
          setDataError(error instanceof Error ? error.message : 'Unable to load preview data.')
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => () => {
    profilePictureReaderRef.current?.abort()
  }, [])

  useEffect(() => {
    if (!messagesOpen) {
      return
    }

    const trigger = messagesTriggerRef.current

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMessagesOpen(false)
        setActiveConversation(null)
        return
      }

      if (event.key === 'Tab' && messagesDialogRef.current) {
        const focusable = messagesDialogRef.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled), [href], [tabindex]:not([tabindex="-1"])',
        )
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }

    messagesCloseRef.current?.focus()
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      trigger?.focus()
    }
  }, [messagesOpen])

  const filteredPosts = useMemo(
    () => posts.filter((post) => matchesQuery(postSearchText(post), query)),
    [posts, query],
  )
  const filteredEvents = useMemo(
    () => events.filter((event) => matchesQuery(eventSearchText(event), query)),
    [events, query],
  )
  const filteredAnnouncements = useMemo(
    () => announcements.filter((item) => matchesQuery(announcementSearchText(item), query)),
    [announcements, query],
  )
  const searchableMembers = useMemo(
    () => profile
      ? [profile, ...members.filter((member) => member.id !== profile.id)]
      : members,
    [members, profile],
  )
  const filteredMembers = useMemo(
    () =>
      searchableMembers.filter((member) =>
        matchesQuery(`${member.name} ${member.role} ${member.year} ${member.status}`, query),
      ),
    [searchableMembers, query],
  )
  const filteredClubs = useMemo(
    () =>
      clubs.filter((club) =>
        matchesQuery(`${club.name} ${club.category} ${club.description}`, query),
      ),
    [clubs, query],
  )
  const selectedCategory = categories.find((category) => category.id === activeCategory)

  async function toggleLike(id: string) {
    setLikeError('')
    try {
      const currentState = likeState[id]
      if (!currentState) {
        return
      }
      const nextState = await clubDataSource.togglePostLike(id, currentState)
      setLikeState((current) => ({ ...current, [id]: nextState }))
    } catch (error) {
      setLikeError(error instanceof Error ? error.message : 'Unable to update this preview like.')
    }
  }

  function navigate(next: DashboardSection) {
    setSection(next)
    setQuery('')
    setActiveCategory(null)
    setCreateError('')
    setCreateNotice('')
    setMessagesOpen(false)
    setActiveConversation(null)
    if (next !== 'search') {
      setSelectedClubId(null)
    }
  }

  async function publishPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body = draftBody.trim()
    if (!body) {
      setCreateError('Add a message before sending your signal.')
      return
    }

    setCreateError('')
    setCreateNotice('')
    setIsPublishing(true)
    try {
      const created = await clubDataSource.createPost({
        body,
        tag: draftTag,
        ...(imagePreview ? { imageUrl: imagePreview } : {}),
      })
      setPosts((current) => [created, ...current])
      setLikeState((current) => ({ ...current, [created.id]: { liked: false, count: 0 } }))
      setDraftBody('')
      setDraftTag(postTags[0])
      setImagePreview('')
      setCreateNotice('Signal added to this local preview. It is not saved to a server.')
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : 'The local preview could not add this post.')
    } finally {
      setIsPublishing(false)
    }
  }

  function selectImage(file?: File) {
    setCreateError('')
    setImagePreview('')
    if (!file) {
      return
    }
    if (!file.type.startsWith('image/')) {
      setCreateError('Choose an image file to preview.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setCreateError('The preview image must be 5 MB or smaller.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result)
      }
    }
    reader.onerror = () => setCreateError('The selected image could not be previewed.')
    reader.readAsDataURL(file)
  }

  function beginProfileEdit() {
    if (profile) {
      setProfileDraft({ ...profile, interests: [...(profile.interests ?? [])] })
      setIsEditingProfile(true)
    }
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!profileDraft) {
      return
    }
    setProfile({ ...profileDraft })
    setIsEditingProfile(false)
  }

  function selectProfilePicture(file?: File) {
    setProfilePictureError('')
    setProfilePictureNotice('')
    if (!file) {
      return
    }

    if (!allowedProfilePictureTypes.has(file.type)) {
      setProfilePictureError('Choose a JPG, JPEG, PNG, or WebP image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfilePictureError('The profile picture must be 5 MB or smaller.')
      return
    }

    profilePictureReaderRef.current?.abort()
    const reader = new FileReader()
    profilePictureReaderRef.current = reader
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfilePicturePreview(reader.result)
        setProfilePictureError('')
      } else {
        setProfilePictureError('The selected picture could not be previewed.')
      }
      if (profilePictureReaderRef.current === reader) {
        profilePictureReaderRef.current = null
      }
    }
    reader.onerror = () => {
      setProfilePictureError('The selected picture could not be read.')
      if (profilePictureReaderRef.current === reader) {
        profilePictureReaderRef.current = null
      }
    }
    reader.readAsDataURL(file)
  }

  function applyProfilePicture() {
    if (!profile || !profilePicturePreview) {
      return
    }

    setProfile({ ...profile, avatarUrl: profilePicturePreview })
    setProfileDraft((current) => current ? { ...current, avatarUrl: profilePicturePreview } : current)
    setProfilePicturePreview('')
    setProfilePictureError('')
    try {
      window.localStorage.setItem(profilePictureStorageKey, profilePicturePreview)
      setProfilePictureNotice('Picture applied to this local preview and saved in this browser only.')
    } catch {
      setProfilePictureNotice('Picture applied to this local preview, but browser storage is unavailable. It may not persist after closing.')
    }
  }

  function cancelProfilePicturePreview() {
    setProfilePicturePreview('')
    setProfilePictureError('')
    setProfilePictureNotice('')
  }

  function removeProfilePicture() {
    if (!profile) {
      return
    }

    const profileWithoutPicture = { ...profile }
    delete profileWithoutPicture.avatarUrl
    setProfile(profileWithoutPicture)
    setProfileDraft((current) => {
      if (!current) {
        return current
      }
      const draftWithoutPicture = { ...current }
      delete draftWithoutPicture.avatarUrl
      return draftWithoutPicture
    })
    setProfilePicturePreview('')
    setProfilePictureError('')
    try {
      window.localStorage.removeItem(profilePictureStorageKey)
      setProfilePictureNotice('Picture removed from this local preview and this browser.')
    } catch {
      setProfilePictureNotice('Picture removed from this session preview, but browser storage could not be updated.')
    }
  }

  async function updateClubMembership(club: StudentClub) {
    setClubError('')
    setClubActionId(club.id)
    try {
      const updatedClub = await clubDataSource.setClubMembership(club.id, !club.isMember)
      setClubs((current) => current.map((item) => item.id === updatedClub.id ? updatedClub : item))
    } catch (error) {
      setClubError(error instanceof Error ? error.message : 'Unable to update sample club membership.')
    } finally {
      setClubActionId(null)
    }
  }

  function updateProfile<K extends keyof MemberProfile>(key: K, value: MemberProfile[K]) {
    setProfileDraft((current) => current ? { ...current, [key]: value } : current)
  }

  const pageTitle: Record<DashboardSection, string> = {
    home: 'Home',
    search: 'Search',
    create: 'Create',
    profile: 'Profile',
  }

  function renderSearchResults() {
    switch (activeCategory) {
      case 'lost-found': {
        const foundPosts = filteredPosts.filter((post) => /lost|found|left|missing|bike/i.test(post.body))
        return foundPosts.length
          ? foundPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              liked={likeState[post.id]?.liked ?? post.liked}
              likeCount={likeState[post.id]?.count ?? post.likes}
              onToggleLike={toggleLike}
              authorAvatarUrl={getPostAvatarUrl(post)}
            />
          ))
          : <p className="empty-state">No sample Lost & Found posts match this search.</p>
      }
      case 'students':
        return filteredMembers.length
          ? <div className="people-grid">{filteredMembers.map((member) => (
            <article className="person-card" key={member.id}>
              <PersonAvatar
                name={member.name}
                imageUrl={member.id === profile?.id ? profile?.avatarUrl : member.avatarUrl}
              />
              <div>
                <h3>{member.name}</h3>
                <p>{member.role} · {member.year}</p>
              </div>
              <span className={`status ${member.status}`}>{member.status}</span>
            </article>
          ))}</div>
          : <p className="empty-state">No sample students match that search.</p>
      case 'events':
        return filteredEvents.length
          ? <div className="event-grid">{filteredEvents.map((event) => <EventCard key={event.id} event={event} />)}</div>
          : <p className="empty-state">No sample events match this search.</p>
      case 'announcements':
        return filteredAnnouncements.length
          ? filteredAnnouncements.map((item) => (
            <article className={`announcement-card${item.urgent ? ' urgent' : ''}`} key={item.id}>
              <p className="eyebrow">{item.urgent ? 'Priority transmission' : 'Campus notice'}</p>
              <h3>{item.title}</h3>
              <p className="announcement-meta">{item.from} <span>·</span> {item.when}</p>
              <p>{item.body}</p>
            </article>
          ))
          : <p className="empty-state">No sample announcements match this search.</p>
      case 'trending': {
        const trendingPosts = [...filteredPosts].sort((a, b) => b.likes - a.likes)
        return trendingPosts.length
          ? trendingPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              liked={likeState[post.id]?.liked ?? post.liked}
              likeCount={likeState[post.id]?.count ?? post.likes}
              onToggleLike={toggleLike}
              authorAvatarUrl={getPostAvatarUrl(post)}
            />
          ))
          : <p className="empty-state">No sample posts match this search.</p>
      }
      case 'moments':
        return filteredPosts.length
          ? filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              liked={likeState[post.id]?.liked ?? post.liked}
              likeCount={likeState[post.id]?.count ?? post.likes}
              onToggleLike={toggleLike}
              authorAvatarUrl={getPostAvatarUrl(post)}
            />
          ))
          : <p className="empty-state">No campus moments match this search.</p>
      default:
        return null
    }
  }

  const currentConversation = messagePreviews.find((item) => item.id === activeConversation)
  const selectedClub = clubs.find((club) => club.id === selectedClubId)
  const profilePosts = posts.filter((post) => post.handle === profile?.handle)
  const getPostAvatarUrl = (post: CampusPost) =>
    post.handle === profile?.handle || post.author === profile?.name ? profile?.avatarUrl : undefined

  return (
    <div className="app-shell">
      <Sidebar section={section} onSection={navigate} onLeave={onLeave} />

      <main className="app-main">
        <header className="app-header">
          <div className="app-heading">
            <p className="eyebrow"><span className="live-dot" /> HAWKINS CAMPUS NETWORK · PREVIEW</p>
            <h1>{pageTitle[section]}</h1>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="messages-trigger"
              ref={messagesTriggerRef}
              onClick={() => {
                setMessagesOpen(true)
                setActiveConversation(null)
              }}
              aria-label="Open messages preview"
            >
              <span aria-hidden="true">✉</span>
              <span className="messages-label">Messages</span>
              <span className="unread-dot" aria-label="Sample unread message" />
            </button>
            <ThemeToggle />
          </div>
        </header>

        <p className="preview-notice" role="status">
          <span aria-hidden="true">⌁</span>
          Local sample data only. Nothing here is connected to a campus server.
        </p>
        {dataError ? <p className="inline-error" role="alert">{dataError}</p> : null}
        {likeError ? <p className="inline-error" role="alert">{likeError}</p> : null}

        {section === 'home' ? (
          <div className="dashboard-content">
            <section className="home-intro">
              <div>
                <p className="eyebrow">TRANSMISSION // 011</p>
                <h2>The Night Feed</h2>
                <p>Signals from students you follow. Latest first, no algorithm.</p>
              </div>
              <button type="button" className="solid-button" onClick={() => navigate('create')}>
                <span aria-hidden="true">＋</span> Share a signal
              </button>
            </section>

            <div className="home-grid">
              <section className="feed-column" aria-label="Posts from followed students" aria-live="polite">
                {dataError ? (
                  <div className="empty-state" role="status">
                    <h3>Signal interrupted</h3>
                    <p>Sample feed data could not be loaded. See the notice above.</p>
                  </div>
                ) : isLoading ? (
                  <div className="loading-card" role="status"><span className="loading-signal" /> Tuning into the feed…</div>
                ) : followedPosts.length ? (
                  followedPosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      liked={likeState[post.id]?.liked ?? post.liked}
                      likeCount={likeState[post.id]?.count ?? post.likes}
                      onToggleLike={toggleLike}
                      authorAvatarUrl={getPostAvatarUrl(post)}
                    />
                  ))
                ) : (
                  <div className="empty-state">
                    <span className="empty-mark" aria-hidden="true">⌁</span>
                    <h3>No signals yet</h3>
                    <p>Follow students to bring their latest posts into your feed.</p>
                    <button type="button" className="text-button" onClick={() => navigate('search')}>Find students <span aria-hidden="true">→</span></button>
                  </div>
                )}
              </section>

              <aside className="signal-rail" aria-label="Hawkins dispatches">
                <div className="rail-heading">
                  <div><p className="eyebrow">FIELD NOTES</p><h2>On the signal</h2></div>
                  <span className="rail-frequency">89.4 FM</span>
                </div>
                {announcements.slice(0, 2).map((item) => (
                  <article className="rail-item" key={item.id}>
                    <p className={item.urgent ? 'rail-label urgent-label' : 'rail-label'}>
                      {item.urgent ? 'Urgent' : 'Notice'} <span>·</span> {item.when.replace('Posted ', '')}
                    </p>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </article>
                ))}
                <div className="rail-upcoming">
                  <p className="eyebrow">UP NEXT</p>
                  {events.slice(0, 1).map((event) => (
                    <div key={event.id}>
                      <strong>{event.title}</strong>
                      <span>{event.date} · {event.time}</span>
                    </div>
                  ))}
                  <button type="button" className="text-button" onClick={() => { navigate('search'); setActiveCategory('events') }}>
                    Browse events <span aria-hidden="true">→</span>
                  </button>
                </div>
              </aside>
            </div>
          </div>
        ) : null}

        {section === 'search' ? (
          <div className="dashboard-content search-page">
            <section className="search-hero">
              <p className="eyebrow">HAWKINS DISCOVERY BOARD</p>
              <h2>{selectedCategory ? selectedCategory.title : 'Find your signal.'}</h2>
              <p>
                {selectedCategory
                  ? selectedCategory.subtitle
                  : 'Search students, campus notes, and what is happening after dark.'}
              </p>
              <SearchBar value={query} onChange={setQuery} label="Search Hawkins" />
            </section>

            {activeCategory ? (
              <section className="category-results" aria-live="polite">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">DISCOVERY CHANNEL</p>
                    <h2>{selectedCategory?.title}</h2>
                  </div>
                  <button type="button" className="text-button" onClick={() => setActiveCategory(null)}>
                    ← All categories
                  </button>
                </div>
                {isLoading ? <div className="loading-card" role="status">Loading sample results…</div> : dataError ? (
                  <div className="empty-state" role="status"><p>Sample search data is unavailable. See the notice above.</p></div>
                ) : renderSearchResults()}
              </section>
            ) : (
              <>
                <section className="recent-section">
                  <div className="section-heading">
                    <div><p className="eyebrow">FRESH TRANSMISSIONS</p><h2>Recently Updated</h2></div>
                    <span className="sample-label">SAMPLE</span>
                  </div>
                  <div className="recent-grid">
                    {announcements.slice(0, 2).map((item) => (
                      <button
                        type="button"
                        className="recent-item"
                        key={item.id}
                        onClick={() => setActiveCategory('announcements')}
                      >
                        <span className="recent-icon" aria-hidden="true">⌁</span>
                        <span><small>{item.from}</small><strong>{item.title}</strong><em>{item.when}</em></span>
                        <span className="recent-arrow" aria-hidden="true">↗</span>
                      </button>
                    ))}
                    {events.slice(0, 1).map((event) => (
                      <button
                        type="button"
                        className="recent-item"
                        key={event.id}
                        onClick={() => setActiveCategory('events')}
                      >
                        <span className="recent-icon" aria-hidden="true">◷</span>
                        <span><small>{event.host}</small><strong>{event.title}</strong><em>{event.date} · {event.time}</em></span>
                        <span className="recent-arrow" aria-hidden="true">↗</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="categories-section">
                  <div className="section-heading">
                    <div><p className="eyebrow">TUNE IN</p><h2>Browse channels</h2></div>
                    <span className="sample-label">6 CHANNELS</span>
                  </div>
                  <div className="category-grid">
                    {categories.map((category) => (
                      <CategoryCard key={category.id} category={category} onSelect={setActiveCategory} />
                    ))}
                  </div>
                </section>

                {query.trim() ? (
                  <section className="unified-search-results" aria-live="polite">
                    <div className="section-heading">
                      <div><p className="eyebrow">CROSS-CHANNEL SEARCH</p><h2>Matching signals</h2></div>
                    </div>
                    {isLoading ? <div className="loading-card" role="status">Searching sample data…</div> : (
                      <div className="search-match-list">
                        {filteredPosts.map((post) => (
                          <button type="button" className="search-match" key={post.id} onClick={() => setActiveCategory('moments')}>
                            <span className="search-match-kind">POST</span>
                            <span><strong>{post.author}</strong><small>{post.body}</small></span>
                            <span aria-hidden="true">↗</span>
                          </button>
                        ))}
                        {filteredEvents.map((event) => (
                          <button type="button" className="search-match" key={event.id} onClick={() => setActiveCategory('events')}>
                            <span className="search-match-kind">EVENT</span>
                            <span><strong>{event.title}</strong><small>{event.date} · {event.place}</small></span>
                            <span aria-hidden="true">↗</span>
                          </button>
                        ))}
                        {filteredAnnouncements.map((item) => (
                          <button type="button" className="search-match" key={item.id} onClick={() => setActiveCategory('announcements')}>
                            <span className="search-match-kind">NOTICE</span>
                            <span><strong>{item.title}</strong><small>{item.from} · {item.when}</small></span>
                            <span aria-hidden="true">↗</span>
                          </button>
                        ))}
                        {filteredMembers.map((member) => (
                          <button type="button" className="search-match" key={member.id} onClick={() => setActiveCategory('students')}>
                            <span className="search-match-kind">STUDENT</span>
                            <span><strong>{member.name}</strong><small>{member.role} · {member.year}</small></span>
                            <span aria-hidden="true">↗</span>
                          </button>
                        ))}
                        {!filteredPosts.length && !filteredEvents.length && !filteredAnnouncements.length && !filteredMembers.length ? (
                          <p className="empty-state">No sample signals match “{query}”. Try a different search.</p>
                        ) : null}
                      </div>
                    )}
                  </section>
                ) : null}

                <section className="clubs-section">
                  <div className="section-heading">
                    <div><p className="eyebrow">FIND YOUR PEOPLE</p><h2>Student Clubs</h2></div>
                    <span className="sample-label">SAMPLE GROUPS</span>
                  </div>
                  {clubError ? <p className="inline-error" role="alert">{clubError}</p> : null}
                  {selectedClub ? (
                    <article className="club-detail panel-card">
                      <button type="button" className="text-button" onClick={() => setSelectedClubId(null)}>
                        ← Back to clubs
                      </button>
                      <div className="club-detail-identity" style={{ '--club-accent': selectedClub.accent } as CSSProperties}>
                        <span className="club-emblem" aria-hidden="true">{selectedClub.icon}</span>
                        <div>
                          <p className="eyebrow">{selectedClub.category}</p>
                          <h3>{selectedClub.name}</h3>
                        </div>
                      </div>
                      <p className="club-detail-description">{selectedClub.description}</p>
                      <div className="club-detail-meta">
                        <span>{selectedClub.members} sample members</span>
                        <span className="club-activity"><i aria-hidden="true" />{selectedClub.activity}</span>
                        <span>{selectedClub.isMember ? 'You are a member in this preview' : 'Not a member yet'}</span>
                      </div>
                      <div className="club-activities">
                        <p className="eyebrow">SAMPLE ACTIVITIES</p>
                        <ul>{selectedClub.activities.map((activity) => <li key={activity}>{activity}</li>)}</ul>
                      </div>
                      <button
                        type="button"
                        className={selectedClub.isMember ? 'outline-button' : 'solid-button'}
                        onClick={() => void updateClubMembership(selectedClub)}
                        disabled={clubActionId === selectedClub.id}
                      >
                        {clubActionId === selectedClub.id
                          ? 'Updating…'
                          : selectedClub.isMember ? 'Leave Club' : 'Join Club'}
                      </button>
                      <p className="preview-honesty">Membership changes are part of this local preview only; they are not saved to a club server.</p>
                    </article>
                  ) : (
                    <div className="club-grid">
                      {filteredClubs.map((club) => (
                        <article className="club-card" key={club.id} style={{ '--club-accent': club.accent } as CSSProperties}>
                          <div className="club-card-art" aria-hidden="true"><span className="club-emblem">{club.icon}</span><span className="club-orbit" /></div>
                          <p className="eyebrow">{club.category}</p>
                          <h3>{club.name}</h3>
                          <p>{club.description}</p>
                          <div className="club-card-meta">
                            <span>{club.members} sample members</span>
                            <span className="club-activity"><i aria-hidden="true" />Active</span>
                          </div>
                          <button type="button" className="outline-button" onClick={() => setSelectedClubId(club.id)}>
                            View Club <span aria-hidden="true">→</span>
                          </button>
                        </article>
                      ))}
                      {!filteredClubs.length ? <p className="empty-state">No sample clubs match that search.</p> : null}
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        ) : null}

        {section === 'create' ? (
          <div className="dashboard-content create-page">
            <section className="page-intro">
              <p className="eyebrow">OUTGOING TRANSMISSION</p>
              <h2>Share something.</h2>
              <p>A note, a moment, or something the campus should know.</p>
            </section>
            <div className="create-grid">
              <form className="create-form panel-card" onSubmit={publishPost}>
                <div className="form-heading">
                  <PersonAvatar name={profile?.name ?? 'S'} imageUrl={profile?.avatarUrl} />
                  <div><strong>{profile?.name ?? 'Sample Member'}</strong><span>Posting to your local preview</span></div>
                </div>
                <label className="field-label" htmlFor="post-body">Your message</label>
                <textarea
                  id="post-body"
                  value={draftBody}
                  onChange={(event) => setDraftBody(event.target.value)}
                  placeholder="What is happening around Hawkins?"
                  maxLength={500}
                  rows={7}
                  required
                />
                <div className="field-meta"><span>Keep it kind. Keep it real.</span><span>{draftBody.length}/500</span></div>
                <label className="field-label" htmlFor="post-category">Signal category</label>
                <select id="post-category" value={draftTag} onChange={(event) => setDraftTag(event.target.value)}>
                  {postTags.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
                </select>
                <label className="upload-field" htmlFor="post-image">
                  <span className="upload-icon" aria-hidden="true">＋</span>
                  <span><strong>Add an image preview</strong><small>Optional · Image only · Up to 5 MB</small></span>
                  <input
                    id="post-image"
                    type="file"
                    accept="image/*"
                    onChange={(event) => selectImage(event.currentTarget.files?.[0])}
                  />
                </label>
                {imagePreview ? (
                  <div className="attachment-preview">
                    <img src={imagePreview} alt="Selected image preview" />
                    <button type="button" className="text-button" onClick={() => setImagePreview('')}>Remove image</button>
                  </div>
                ) : null}
                {createError ? <p className="inline-error" role="alert">{createError}</p> : null}
                {createNotice ? <p className="success-note" role="status">{createNotice}</p> : null}
                <div className="form-actions">
                  <button type="button" className="quiet-button" onClick={() => { setDraftBody(''); setImagePreview(''); setCreateError(''); setCreateNotice(''); navigate('home') }}>
                    Cancel
                  </button>
                  <button type="submit" className="solid-button" disabled={isPublishing}>
                    {isPublishing ? 'Sending…' : 'Send signal'} <span aria-hidden="true">→</span>
                  </button>
                </div>
              </form>

              <aside className="create-preview">
                <p className="eyebrow">LIVE PREVIEW</p>
                <h2>Your transmission</h2>
                <article className="preview-post">
                  <div className="form-heading">
                    <PersonAvatar name={profile?.name ?? 'S'} imageUrl={profile?.avatarUrl} />
                    <div><strong>{profile?.name ?? 'Sample Member'}</strong><span>@{profile?.handle ?? 'hawkins.preview'} · Just now</span></div>
                  </div>
                  <span className="tag-pill">{draftTag}</span>
                  <p>{draftBody.trim() || 'Your words will appear here as you write.'}</p>
                  {imagePreview ? <img src={imagePreview} alt="Selected image preview" /> : null}
                </article>
                <p className="preview-honesty">Preview only. Sending adds this post to local in-memory sample data; it is not publicly published or permanently saved.</p>
              </aside>
            </div>
          </div>
        ) : null}

        {section === 'profile' ? (
          <div className="dashboard-content profile-page">
            {!profile && dataError ? (
              <div className="empty-state" role="status"><h3>Profile unavailable</h3><p>Sample profile data could not be loaded. See the notice above.</p></div>
            ) : !profile ? (
              <div className="loading-card" role="status">Loading sample profile…</div>
            ) : (
              <>
                <section className="profile-hero">
                  <div className="profile-cover">
                    <Avatar name={profile.name} imageUrl={profile.avatarUrl} className="profile-avatar" />
                    <span className="sample-label">MOCK PROFILE · NOT VERIFIED</span>
                  </div>
                  <div className="profile-summary">
                    <div>
                      <p className="eyebrow">STUDENT IDENTITY // PREVIEW</p>
                      <h2>{profile.name}</h2>
                      <p className="profile-handle">@{profile.handle}</p>
                    </div>
                    {!isEditingProfile ? (
                      <button type="button" className="outline-button" onClick={beginProfileEdit}>Edit profile</button>
                    ) : null}
                  </div>
                  <p className="profile-bio">{profile.bio}</p>
                  <div className="profile-stats">
                    <div><strong>{profilePosts.length}</strong><span>Posts</span></div>
                    <div><strong>{profile.interests?.length ?? 0}</strong><span>Interests</span></div>
                    <div><strong>Preview</strong><span>Membership</span></div>
                  </div>
                </section>

                <section className="profile-picture-editor panel-card">
                  <div className="section-heading">
                    <div><p className="eyebrow">LOCAL PROFILE PHOTO</p><h2>Profile picture</h2></div>
                    <span className="sample-label">PREVIEW ONLY</span>
                  </div>
                  <div className="picture-editor-content">
                    <Avatar
                      name={profile.name}
                      imageUrl={profilePicturePreview || profile.avatarUrl}
                      className="picture-editor-avatar"
                    />
                    <div className="picture-editor-controls">
                      <p>Choose a JPG, JPEG, PNG, or WebP image up to 5 MB.</p>
                      <label className="outline-button upload-picture-button" htmlFor="profile-picture-input">
                        {profile.avatarUrl ? 'Change Picture' : 'Add Profile Picture'}
                        <input
                          id="profile-picture-input"
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          aria-label="Profile picture"
                          onChange={(event) => {
                            selectProfilePicture(event.currentTarget.files?.[0])
                            event.currentTarget.value = ''
                          }}
                        />
                      </label>
                      {profilePicturePreview ? (
                        <div className="picture-preview-actions">
                          <span>Preview ready — apply it to update your avatar across this preview.</span>
                          <div>
                            <button type="button" className="solid-button" onClick={applyProfilePicture}>Apply</button>
                            <button type="button" className="quiet-button" onClick={cancelProfilePicturePreview}>Cancel</button>
                          </div>
                        </div>
                      ) : null}
                      {profile.avatarUrl ? (
                        <button type="button" className="text-button remove-picture-button" onClick={removeProfilePicture}>
                          Remove Picture
                        </button>
                      ) : null}
                      {profilePictureError ? <p className="inline-error" role="alert">{profilePictureError}</p> : null}
                      {profilePictureNotice ? <p className="success-note" role="status">{profilePictureNotice}</p> : null}
                      <p className="preview-honesty">This picture is only a local preview saved in this browser when storage permits. It has not been uploaded to a server.</p>
                    </div>
                  </div>
                </section>

                {isEditingProfile && profileDraft ? (
                  <form className="profile-edit panel-card" onSubmit={saveProfile}>
                    <div className="section-heading"><div><p className="eyebrow">LOCAL EDITOR</p><h2>Edit profile</h2></div></div>
                    <div className="profile-form-grid">
                      <label className="field-label">Display name<input value={profileDraft.name} onChange={(event) => updateProfile('name', event.target.value)} required /></label>
                      <label className="field-label">Username<input value={profileDraft.handle ?? ''} onChange={(event) => updateProfile('handle', event.target.value)} required /></label>
                      <label className="field-label">Branch<input value={profileDraft.branch ?? ''} onChange={(event) => updateProfile('branch', event.target.value)} /></label>
                      <label className="field-label">Current semester<input value={profileDraft.semester ?? ''} onChange={(event) => updateProfile('semester', event.target.value)} /></label>
                      <label className="field-label profile-wide">Bio<textarea value={profileDraft.bio ?? ''} onChange={(event) => updateProfile('bio', event.target.value)} maxLength={180} rows={3} /></label>
                      <label className="field-label profile-wide">Interests<input value={(profileDraft.interests ?? []).join(', ')} onChange={(event) => updateProfile('interests', event.target.value.split(',').map((interest) => interest.trim()).filter(Boolean))} /></label>
                    </div>
                    <p className="preview-honesty">USN and verification are sample-only and cannot be changed here. Edits remain in this session.</p>
                    <div className="form-actions">
                      <button type="button" className="quiet-button" onClick={() => { setProfileDraft(profile); setIsEditingProfile(false) }}>Cancel</button>
                      <button type="submit" className="solid-button">Save locally <span aria-hidden="true">→</span></button>
                    </div>
                  </form>
                ) : null}

                <div className="profile-details-grid">
                  <section className="profile-details panel-card">
                    <p className="eyebrow">CAMPUS DETAILS</p>
                    <dl>
                      <div><dt>VTU USN</dt><dd>{profile.usn}</dd></div>
                      <div><dt>Branch</dt><dd>{profile.branch}</dd></div>
                      <div><dt>Semester</dt><dd>{profile.semester}</dd></div>
                      <div><dt>Academic year</dt><dd>{profile.year}</dd></div>
                    </dl>
                    <div className="interest-list">
                      <p className="eyebrow">INTERESTS</p>
                      <div>{profile.interests?.map((interest) => <span className="tag-pill" key={interest}>{interest}</span>)}</div>
                    </div>
                  </section>
                  <section className="profile-posts">
                    <div className="section-heading"><div><p className="eyebrow">YOUR TRANSMISSIONS</p><h2>Posts</h2></div></div>
                    {profilePosts.length ? profilePosts.map((post) => (
                      <PostCard key={post.id} post={post} liked={likeState[post.id]?.liked ?? post.liked} likeCount={likeState[post.id]?.count ?? post.likes} onToggleLike={toggleLike} authorAvatarUrl={getPostAvatarUrl(post)} />
                    )) : (
                      <div className="empty-state compact-empty"><p>No local posts yet.</p><button type="button" className="text-button" onClick={() => navigate('create')}>Create the first one <span aria-hidden="true">→</span></button></div>
                    )}
                  </section>
                </div>
              </>
            )}
          </div>
        ) : null}
      </main>

      {messagesOpen ? (
        <div className="dialog-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) { setMessagesOpen(false); setActiveConversation(null) } }}>
          <section ref={messagesDialogRef} className="messages-dialog" role="dialog" aria-modal="true" aria-labelledby="messages-title">
            <header className="messages-header">
              <div>
                <p className="eyebrow">PRIVATE FREQUENCY · PREVIEW</p>
                <h2 id="messages-title">{currentConversation?.name ?? 'Messages'}</h2>
              </div>
              <button ref={messagesCloseRef} type="button" className="icon-button" aria-label="Close messages" onClick={() => { setMessagesOpen(false); setActiveConversation(null) }}>×</button>
            </header>
            <p className="messages-disclaimer">Sample conversations only. Messaging is not connected to a backend.</p>
            {currentConversation ? (
              <div className="conversation-view">
                <button type="button" className="text-button" onClick={() => setActiveConversation(null)}>← All conversations</button>
                <div className="conversation-meta"><PersonAvatar name={currentConversation.name} /><span>{currentConversation.handle}</span></div>
                <div className="message-bubbles">
                  {currentConversation.messages.map((message, index) => (
                    <div className={`message-row${message.from === 'You' ? ' outgoing' : ''}`} key={`${message.from}-${index}`}>
                      {message.from === 'You' ? <PersonAvatar name={profile?.name ?? 'You'} imageUrl={profile?.avatarUrl} /> : null}
                      <p className={message.from === 'You' ? 'message-bubble outgoing' : 'message-bubble'}>
                        <small>{message.from}</small>{message.body}
                      </p>
                    </div>
                  ))}
                </div>
                <label className="message-compose-label" htmlFor="message-compose">Reply preview</label>
                <div className="message-compose"><input id="message-compose" disabled placeholder="Messaging is preview-only" /><button type="button" disabled aria-label="Send message">↑</button></div>
              </div>
            ) : (
              <div className="conversation-list">
                {messagePreviews.map((conversation) => (
                  <button type="button" className="conversation-row" key={conversation.id} onClick={() => setActiveConversation(conversation.id)}>
                    <PersonAvatar name={conversation.name} />
                    <span className="conversation-copy"><strong>{conversation.name}</strong><small>{conversation.preview}</small></span>
                    <span className="conversation-time">{conversation.time}{conversation.unread ? <i aria-label="Unread sample message" /> : null}</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : null}
    </div>
  )
}
