
import { User, ChatSession, Story, Reel, Page } from './types';

export const CURRENT_USER: User = {
  id: 'me',
  name: 'John Doe',
  avatar: 'https://picsum.photos/seed/me/200',
  status: 'online'
};

export const MOCK_USERS: User[] = [
  { id: 'gemini', name: 'Gemini AI', avatar: 'https://www.gstatic.com/lamda/images/gemini_sparkle_v002.svg', status: 'online' },
  { id: '1', name: 'Alice Smith', avatar: 'https://picsum.photos/seed/1/200', status: 'online' },
  { id: '2', name: 'Bob Johnson', avatar: 'https://picsum.photos/seed/2/200', status: 'offline', lastSeen: '2h ago' },
  { id: '3', name: 'Charlie Brown', avatar: 'https://picsum.photos/seed/3/200', status: 'away' },
  { id: '4', name: 'Diana Prince', avatar: 'https://picsum.photos/seed/4/200', status: 'online' },
  { id: '5', name: 'Evan Wright', avatar: 'https://picsum.photos/seed/5/200', status: 'offline', lastSeen: '1d ago' },
];

export const MOCK_CHATS: ChatSession[] = MOCK_USERS.map(user => ({
  id: `chat-${user.id}`,
  participant: user,
  messages: [
    {
      id: `msg-${user.id}-1`,
      senderId: user.id,
      text: user.id === 'gemini' ? 'Hello! I am your AI assistant. How can I help you today?' : 'Hey there! How is it going?',
      timestamp: new Date(Date.now() - 3600000),
      type: 'text',
      status: 'read'
    }
  ],
  unreadCount: user.id === '1' ? 2 : 0
}));

export const MOCK_STORIES: Story[] = [
  { id: 's1', userId: '1', imageUrl: 'https://picsum.photos/seed/story1/400/600', timestamp: new Date() },
  { id: 's2', userId: '2', imageUrl: 'https://picsum.photos/seed/story2/400/600', timestamp: new Date() },
  { id: 's3', userId: '4', imageUrl: 'https://picsum.photos/seed/story3/400/600', timestamp: new Date() },
];

export const MOCK_REELS: Reel[] = [
  {
    id: 'r1',
    userId: '1',
    thumbnailUrl: 'https://picsum.photos/seed/reel1/1080/1920',
    caption: 'Beautiful sunset vibes! 🌅 #nature #peace',
    likes: 1204,
    comments: 45,
    isLiked: false
  },
  {
    id: 'r2',
    userId: '4',
    thumbnailUrl: 'https://picsum.photos/seed/reel2/1080/1920',
    caption: 'Check out this amazing street art! 🎨 #citylife #art',
    likes: 850,
    comments: 22,
    isLiked: true
  },
  {
    id: 'r3',
    userId: 'gemini',
    thumbnailUrl: 'https://picsum.photos/seed/reel3/1080/1920',
    caption: 'Thinking about the future of AI... 🤖✨ #technology #innovation',
    likes: 5432,
    comments: 112,
    isLiked: false
  }
];

export const MOCK_PAGES: Page[] = [
  {
    id: 'p1',
    name: 'Tech Insider',
    avatar: 'https://picsum.photos/seed/tech/200',
    coverUrl: 'https://picsum.photos/seed/tech-cover/800/300',
    subscribers: '1.2M',
    category: 'Technology',
    description: 'The latest gadgets, breakthroughs, and digital trends from around the globe.',
    isFollowing: false
  },
  {
    id: 'p2',
    name: 'Gourmet Kitchen',
    avatar: 'https://picsum.photos/seed/food/200',
    coverUrl: 'https://picsum.photos/seed/food-cover/800/300',
    subscribers: '850K',
    category: 'Lifestyle',
    description: 'Master the art of cooking with recipes from world-renowned chefs.',
    isFollowing: true
  },
  {
    id: 'p3',
    name: 'Global News Network',
    avatar: 'https://picsum.photos/seed/news/200',
    coverUrl: 'https://picsum.photos/seed/news-cover/800/300',
    subscribers: '5.4M',
    category: 'News',
    description: 'Real-time updates and breaking news from every corner of the world.',
    isFollowing: false
  },
  {
    id: 'p4',
    name: 'Zen Garden',
    avatar: 'https://picsum.photos/seed/zen/200',
    coverUrl: 'https://picsum.photos/seed/zen-cover/800/300',
    subscribers: '320K',
    category: 'Health',
    description: 'Daily mindfulness exercises and meditation techniques for a peaceful life.',
    isFollowing: false
  }
];
