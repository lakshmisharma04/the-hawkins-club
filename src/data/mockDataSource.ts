import type { ClubDataSource } from './dataSource'
import type { CampusPost, StudentClub } from '../types'
import { announcements, clubs, currentMember, events, members, posts } from './mock'

let localPosts = posts.map((post) => ({ ...post }))
let nextPostId = 1

const followedHandles = new Set(['mira.radio', 'priya.lab', 'noor.night'])
const joinedClubIds = new Set<string>()

function getClubSnapshot(clubId: string): StudentClub {
  const club = clubs.find((item) => item.id === clubId)
  if (!club) {
    throw new Error(`Cannot update membership for unknown club: ${clubId}`)
  }

  const isMember = joinedClubIds.has(club.id)
  return { ...club, members: club.members + (isMember ? 1 : 0), isMember }
}

export const mockDataSource: ClubDataSource = {
  async getPosts() {
    return localPosts.map((post) => ({ ...post }))
  },
  async getFollowedPosts() {
    return localPosts
      .filter((post) => followedHandles.has(post.handle))
      .map((post) => ({ ...post }))
  },
  async getEvents() {
    return events.map((event) => ({ ...event }))
  },
  async getAnnouncements() {
    return announcements.map((announcement) => ({ ...announcement }))
  },
  async getMembers() {
    return members.map((member) => ({ ...member }))
  },
  async getCurrentMember() {
    return { ...currentMember, interests: [...(currentMember.interests ?? [])] }
  },
  async getClubs() {
    return clubs.map((club) => getClubSnapshot(club.id))
  },
  async setClubMembership(clubId, isMember) {
    if (!clubs.some((club) => club.id === clubId)) {
      throw new Error(`Cannot update membership for unknown club: ${clubId}`)
    }

    if (isMember) {
      joinedClubIds.add(clubId)
    } else {
      joinedClubIds.delete(clubId)
    }
    return getClubSnapshot(clubId)
  },
  async createPost(input) {
    const newPost: CampusPost = {
      id: `local-post-${nextPostId++}`,
      author: currentMember.name,
      handle: currentMember.handle ?? 'hawkins.preview',
      year: currentMember.year,
      timeAgo: 'Just now',
      body: input.body,
      tag: input.tag,
      likes: 0,
      comments: 0,
      liked: false,
      ...(input.imageUrl ? { imageUrl: input.imageUrl } : {}),
    }
    localPosts = [newPost, ...localPosts]
    return { ...newPost }
  },
  async togglePostLike(postId, currentState) {
    if (!localPosts.some((post) => post.id === postId)) {
      throw new Error(`Cannot toggle like for unknown post: ${postId}`)
    }

    return {
      liked: !currentState.liked,
      count: currentState.count + (currentState.liked ? -1 : 1),
    }
  },
}
