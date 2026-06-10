export interface User {
  id: string;
  phone: string;
  name: string;
  type: "seeker" | "worker";
  category?: string;
  location?: { latitude: number; longitude: number; address: string };
  avatar?: string;
  bio?: string;
}

export interface Worker {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviewCount: number;
  distance: string;
  location: string;
  avatar: string;
  bio: string;
  isVerified: boolean;
  phone: string;
  followers: number;
  postCount: number;
}

export interface Post {
  id: string;
  workerId: string;
  workerName: string;
  workerAvatar: string;
  workerCategory: string;
  imageUrl: string;
  caption: string;
  likes: number;
  commentCount: number;
  timeAgo: string;
  location: string;
  isLiked: boolean;
  isSaved: boolean;
}

export interface Category {
  id: string;
  label: string;
  icon: string;
}

export interface Notification {
  id: string;
  type: "like" | "comment" | "follow" | "nearby";
  userName: string;
  userAvatar: string;
  message: string;
  timeAgo: string;
  isRead: boolean;
}
