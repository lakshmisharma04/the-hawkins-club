export type DashboardSection = 'home' | 'search' | 'create' | 'profile'

export type ThemeMode = 'dark' | 'light'

export type CampusPost = {
  id: string
  author: string
  handle: string
  year: string
  timeAgo: string
  body: string
  tag: string
  likes: number
  comments: number
  liked: boolean
  imageUrl?: string
}

export type CreateCampusPostInput = {
  body: string
  tag: string
  imageUrl?: string
}

export type CampusEvent = {
  id: string
  title: string
  date: string
  time: string
  place: string
  host: string
  spots: string
  blurb: string
}

export type Announcement = {
  id: string
  title: string
  from: string
  when: string
  body: string
  urgent: boolean
}

export type MemberProfile = {
  id: string
  name: string
  role: string
  year: string
  status: 'online' | 'away' | 'offline'
  avatarUrl?: string
  handle?: string
  usn?: string
  branch?: string
  semester?: string
  bio?: string
  interests?: string[]
}

export type Member = MemberProfile

export type StudentClub = {
  id: string
  name: string
  category: string
  members: number
  description: string
  icon: string
  accent: string
  activity: string
  activities: string[]
  isMember: boolean
}

export type PostLikeState = {
  liked: boolean
  count: number
}
