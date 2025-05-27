export interface OrianeUser {
  id: string;
  username: string;
  isCreator: boolean;
  isWatched: boolean;
  checkFrequency: number;

  priority: string;
  environment: string;

  nextCheckAt: string;
  lastCursor?: string;
  lastChecked: string;

  isDeactivated: boolean;
  stateError: boolean;
  accountStatus: string;

  errorMessage?: string;
}

export interface InstagramProfile {
  id: string;
  username: string;
  platform: string;
  isVerified: boolean;

  biography?: string;
  profilePic?: string;
  followersCount: number;
  followingCount: number;

  createdAt: string;
  updatedAt: string;
  engagementRate: number;

  averageLikes: number;
  averageComments: number;

  accountType: string;
  isBusinessAccount: boolean;

  category?: string;
  externalUrl?: string;
  publicEmail?: string;

  lastPostDate?: string;
  accountRef?: string;
  lastUpdated: string;

  isTracked: boolean;
  isOnboarded: boolean;

  fullName: string;
  isPrivate: boolean;
  mediaCount: number;

  orianeUserId: string;
  userId: string;
}

export interface WatchedContent {
  id: string;
  mediaId: string;
  userId: string;
  username: string;

  thumbnailUrl: string;
  videoUrl: string;
  caption?: string;
  createdAt: string;
  updatedAt: string;
  alerts: number;

  engagementRate: number;
  likeCount: number;
  commentCount: number;
  viewsCount: number;
  playCount: number;
  reshareCount?: number;

  fbPlayCount?: number;
  igPlayCount?: number;
  mediaType: number;

  status: string;
  duration?: number;

  watchedDate?: string;
  watchedBy?: string;
  lastUpdated: string;

  locationPk?: string;
  locationName?: string;
  locationAddress?: string;
  locationCity?: string;

  ownerPk?: string;
  ownerId?: string;
  ownerUsername?: string;
  ownerFullName?: string;
  ownerIsPrivate?: boolean;
  ownerIsVerified?: boolean;

  code: string;

  usertags?: string[];
  usertagUserPk?: string;
  usertagUserUsername?: string;
  usertagUserFullName?: string;
  usertagPositionX?: number;
  usertagPositionY?: number;
  usertagCategories?: string[];

  originalWidth?: number;
  originalHeight?: number;
  videoType?: number;
  videoWidth?: number;
  videoHeight?: number;

  clipsOriginalSoundTitle?: string;
  clipsOriginalSound?: string;
  clipsDurationMs?: number;
  clipsAudioAssetId?: string;

  musicCanonicalId?: string;
  musicAudioType?: string;
  musicIsExplicit?: boolean;
  musicArtist?: string;
  musicAlbum?: string;

  mezqlToken?: string;
  integrityReviewDecision?: string;
  isVisualReplyCommenterNoticeEnabled?: boolean;

  videoDashManifest?: string;
  scrubberSpritesheetInfoCandidates?: JSON;
  isMonitorized?: boolean;

  coauthor_producers?: {
    username: string;
    profileUrl: string;
  }[];
}

export interface ProtectedContent extends WatchedContent {
  protectedDate?: string;
  protectedBy?: string;
  isWatched?: boolean;
}
export interface Comments {
  id: string;
  text: string;
  createdAt: Date;
  mediaId: number;
  userId: number;
  username: string;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InstagramContent {
  id: string;
  media_id: string;
  user_id: string;
  username: string;
  status: string;
  code: string;
  caption: string;
  createdAt: string;
  publishDate: string;
  isMonitored: boolean;
  isWatched: boolean;
  igPlayCount: number;
  reshareCount: number;
  commentCount: number;
  likeCount: number;
  videoUrl: string;
  isExtracted: boolean;
  isRemoved: boolean;
  imageUrl: string;
  coauthorProducers: string;
  lastRefreshedAt: string;
  updatedAt: string;
  monitoredBy: string;
  searchText: string;
}
