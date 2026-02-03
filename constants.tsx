
import { User, ChatSession, Story, Reel, Page, Product, VideoPost, Game, CreatorStats, Transaction, CallRecord, AdCampaign } from './types';

export const CURRENT_USER: User = {
  id: 'me',
  name: 'John Doe',
  avatar: 'https://picsum.photos/seed/me/200',
  status: 'online'
};

export const MOCK_AD_CAMPAIGNS: AdCampaign[] = [
  {
    id: 'ad-1',
    name: 'Summer Sale Promotion',
    status: 'active',
    type: 'video',
    budget: 5000,
    spent: 2450.50,
    impressions: 125400,
    clicks: 8420,
    startDate: '2024-05-01'
  },
  {
    id: 'ad-2',
    name: 'App Install Campaign',
    status: 'paused',
    type: 'image',
    budget: 2000,
    spent: 1800.00,
    impressions: 45000,
    clicks: 2100,
    startDate: '2024-04-15'
  },
  {
    id: 'ad-3',
    name: 'Brand Awareness - Q2',
    status: 'pending',
    type: 'story',
    budget: 10000,
    spent: 0,
    impressions: 0,
    clicks: 0,
    startDate: '2024-06-01'
  }
];

export const MOCK_CREATOR_STATS: CreatorStats = {
  totalFollowers: 124500,
  followerGrowth: 12.5,
  totalViews: '3.8M',
  viewGrowth: 8.4,
  estimatedEarnings: 1240.50,
  starsBalance: 4520
};

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 'tx1', type: 'earning', amount: 45.00, source: 'Ad Revenue', status: 'completed', date: 'Oct 24, 2023' },
  { id: 'tx2', type: 'earning', amount: 12.50, source: 'Stars Tipping', status: 'completed', date: 'Oct 23, 2023' },
  { id: 'tx3', type: 'payout', amount: -200.00, source: 'Bank Transfer', status: 'pending', date: 'Oct 22, 2023' },
  { id: 'tx4', type: 'earning', amount: 150.00, source: 'Brand Collaboration', status: 'completed', date: 'Oct 20, 2023' },
];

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

export const MOCK_CALL_HISTORY: CallRecord[] = [
  { id: 'c1', userId: 'gemini', type: 'video', timestamp: new Date(Date.now() - 86400000), duration: 125, status: 'completed' },
  { id: 'c2', userId: '1', type: 'audio', timestamp: new Date(Date.now() - 172800000), duration: 45, status: 'completed' },
  { id: 'c3', userId: '2', type: 'video', timestamp: new Date(Date.now() - 259200000), status: 'missed' },
];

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
    shares: 89,
    isLiked: false
  },
  {
    id: 'r2',
    userId: '4',
    thumbnailUrl: 'https://picsum.photos/seed/reel2/1080/1920',
    caption: 'Check out this amazing street art! 🎨 #citylife #art',
    likes: 850,
    comments: 22,
    shares: 12,
    isLiked: true
  },
  {
    id: 'r3',
    userId: 'gemini',
    thumbnailUrl: 'https://picsum.photos/seed/reel3/1080/1920',
    caption: 'Thinking about the future of AI... 🤖✨ #technology #innovation',
    likes: 5432,
    comments: 112,
    shares: 432,
    isLiked: false
  }
];

export const MOCK_WATCH_VIDEOS: VideoPost[] = [
  {
    id: 'v1',
    userId: 'gemini',
    thumbnailUrl: 'https://picsum.photos/seed/watch1/1280/720',
    title: 'The Future of AI Communication',
    description: 'Exploring how multimodal AI is bridging the gap between digital and human interaction. Join us for a deep dive into the next generation of ImoClone features.',
    views: '1.2M',
    timestamp: '2 hours ago',
    likes: 45200,
    comments: 1205,
    isLiked: false,
    starsReceived: 120
  },
  {
    id: 'v2',
    userId: '4',
    thumbnailUrl: 'https://picsum.photos/seed/watch2/1280/720',
    title: 'Top 10 Hidden Vacation Spots in 2025',
    description: 'Looking for your next getaway? We traveled the world to find these stunning locations that are still off the beaten path.',
    views: '850K',
    timestamp: 'Yesterday',
    likes: 12400,
    comments: 840,
    isLiked: true,
    starsReceived: 45
  },
  {
    id: 'v3',
    userId: '1',
    thumbnailUrl: 'https://picsum.photos/seed/watch3/1280/720',
    title: 'Unboxing the Newest Flagship Smartphone',
    description: 'Is it worth the hype? We test the camera, battery life, and overall performance of the latest mobile technology.',
    views: '3.4M',
    timestamp: '3 days ago',
    likes: 98000,
    comments: 4500,
    isLiked: false,
    starsReceived: 890
  }
];

export const MOCK_GAMES: Game[] = [
  {
    id: 'g1',
    name: 'Neon Racer',
    thumbnailUrl: 'https://picsum.photos/seed/game1/600/400',
    category: 'Action',
    playersCount: '12K',
    rating: 4.8,
    description: 'High-speed synthwave racing through futuristic cityscapes.',
    isTrending: true
  },
  {
    id: 'g2',
    name: 'Zen Garden Puzzle',
    thumbnailUrl: 'https://picsum.photos/seed/game2/600/400',
    category: 'Puzzle',
    playersCount: '8K',
    rating: 4.9,
    description: 'Relaxing match-3 gameplay in a beautiful Japanese garden.'
  },
  {
    id: 'g3',
    name: 'Urban Football',
    thumbnailUrl: 'https://picsum.photos/seed/game3/600/400',
    category: 'Sports',
    playersCount: '25K',
    rating: 4.6,
    description: 'Fast-paced street soccer with players from around the world.'
  },
  {
    id: 'g4',
    name: 'Space Defense',
    thumbnailUrl: 'https://picsum.photos/seed/game4/600/400',
    category: 'Strategy',
    playersCount: '15K',
    rating: 4.7,
    description: 'Protect the galaxy from invading alien swarms.'
  },
  {
    id: 'g5',
    name: 'Cooking Fever',
    thumbnailUrl: 'https://picsum.photos/seed/game5/600/400',
    category: 'Casual',
    playersCount: '18K',
    rating: 4.5,
    description: 'Manage a busy restaurant and serve hungry customers.'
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
  }
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'pd1',
    name: 'Ultra Wireless Headphones',
    price: 89.99,
    originalPrice: 129.99,
    image: 'https://picsum.photos/seed/headphones/400/400',
    category: 'Electronics',
    rating: 4.8,
    reviews: 1205,
    isFeatured: true
  },
  {
    id: 'pd2',
    name: 'Smart Watch Series X',
    price: 199.00,
    image: 'https://picsum.photos/seed/watch/400/400',
    category: 'Electronics',
    rating: 4.9,
    reviews: 840
  }
];
