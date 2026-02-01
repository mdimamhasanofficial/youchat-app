
export interface User {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline' | 'away';
  lastSeen?: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
  type: 'text' | 'image' | 'voice';
  status: 'sent' | 'delivered' | 'read';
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
  isLiked?: boolean;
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
