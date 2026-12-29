import type {
  Announcement,
  CampusEvent,
  CampusPost,
  MemberProfile,
  PostLikeState,
  StudentClub,
  CreateCampusPostInput,
} from '../types'

export interface ClubDataSource {
  getPosts: () => Promise<CampusPost[]>
  getFollowedPosts: () => Promise<CampusPost[]>
  getEvents: () => Promise<CampusEvent[]>
  getAnnouncements: () => Promise<Announcement[]>
  getMembers: () => Promise<MemberProfile[]>
  getCurrentMember: () => Promise<MemberProfile>
  getClubs: () => Promise<StudentClub[]>
  setClubMembership: (clubId: string, isMember: boolean) => Promise<StudentClub>
  createPost: (input: CreateCampusPostInput) => Promise<CampusPost>
  togglePostLike: (
    postId: string,
    currentState: PostLikeState,
  ) => Promise<PostLikeState>
}
