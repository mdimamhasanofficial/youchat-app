
export interface User {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline' | 'away';
  lastSeen?: string;
}

export interface AdCampaign {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'pending' | 'completed';
  type: 'video' | 'image' | 'story';
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  startDate: string;
}

export interface AdStats {
  totalSpent: number;
  totalImpressions: number;
  totalClicks: number;
  averageCTR: number;
}

export interface CallRecord {
  id: string;
  userId: string;
  type: 'audio' | 'video';
  timestamp: Date;
  duration?: number;
  status: 'missed' | 'completed' | 'declined';
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
  type: 'text' | 'image' | 'voice' | 'video';
  status: 'sent' | 'delivered' | 'read';
  reactions?: { [emoji: string]: string[] };
  isEncrypted?: boolean;
}

export interface ChatSession {
  id: string;
  participant: User;
  messages: Message[];
  unreadCount: number;
}

export interface Story {
  id: string;
  userId: string;
  imageUrl: string;
  timestamp: Date;
}

export interface Reel {
  id: string;
  userId: string;
  videoUrl?: string;
  thumbnailUrl: string;
  caption: string;
  likes: number;
  comments: number;
  shares: number;
  isLiked?: boolean;
}

export interface VideoPost {
  id: string;
  userId: string;
  thumbnailUrl: string;
  title: string;
  description: string;
  views: string;
  timestamp: string;
  likes: number;
  comments: number;
  isLiked?: boolean;
  starsReceived?: number;
}

export interface Game {
  id: string;
  name: string;
  thumbnailUrl: string;
  category: string;
  playersCount: string;
  rating: number;
  description: string;
  isTrending?: boolean;
}

export interface Page {
  id: string;
  name: string;
  avatar: string;
  coverUrl: string;
  subscribers: string;
  category: string;
  description: string;
  isFollowing: boolean;
}

export interface CreatorStats {
  totalFollowers: number;
  followerGrowth: number;
  totalViews: string;
  viewGrowth: number;
  estimatedEarnings: number;
  starsBalance: number;
}

export interface Transaction {
  id: string;
  type: 'earning' | 'payout' | 'purchase';
  amount: number;
  source: string;
  status: 'completed' | 'pending' | 'failed';
  date: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  rating: number;
  reviews: number;
  isFeatured?: boolean;
}

export interface FriendRequest {
  id: string;
  from: User;
  timestamp: Date;
}
