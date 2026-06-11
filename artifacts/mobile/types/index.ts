export interface User {
  id: number;
  phone: string;
  name: string;
  type: "seeker" | "worker";
  category?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
}

export interface Worker {
  id: number;
  name: string;
  category: string;
  rating: number;
  reviewCount: number;
  distance: string;
  location: string;
  avatarUrl: string;
  bio: string;
  isVerified: boolean;
  phone: string;
  followers: number;
  postCount: number;
  isFollowing: boolean;
  experienceYears?: number | null;
  startingPrice?: number | null;
  responseTimeMinutes?: number | null;
}

export interface Post {
  id: number;
  workerId: number;
  workerName: string;
  workerAvatarUrl: string;
  workerCategory: string;
  imageUrl: string;
  caption: string;
  likes: number;
  commentCount: number;
  timeAgo: string;
  location: string;
  isLiked: boolean;
}

export interface Category {
  id: string;
  label: string;
  icon: string;
}

export interface Notification {
  id: number;
  type: string;
  fromUserName: string;
  fromUserAvatarUrl: string;
  message: string;
  timeAgo: string;
  isRead: boolean;
}
