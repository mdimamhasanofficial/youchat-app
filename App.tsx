
import React, { useState, useCallback, useEffect } from 'react';
import { ChatList } from './components/ChatList';
import { ChatWindow } from './components/ChatWindow';
import { VideoCall } from './components/VideoCall';
import { StoryBar } from './components/StoryBar';
import { Reels } from './components/Reels';
import { Watch } from './components/Watch';
import { Games } from './components/Games';
import { Pages } from './components/Pages';
import { Shop } from './components/Shop';
import { CreatorStudio } from './components/CreatorStudio';
import { AdsManager } from './components/AdsManager';
import { Wallet } from './components/Wallet';
import { Contacts } from './components/Contacts';
import { Auth } from './components/Auth';
import { MOCK_CHATS, MOCK_USERS } from './constants';
import { ChatSession, Message, User, FriendRequest } from './types';
import { encryptionService } from './services/encryptionService';
import { notificationService } from './services/notificationService';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  const [friends, setFriends] = useState<User[]>(MOCK_USERS.slice(0, 4));
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([
    { id: 'req-1', from: MOCK_USERS[4], timestamp: new Date() }
  ]);

  const [chats, setChats] = useState<ChatSession[]>(MOCK_CHATS);
  const [activeChatId, setActiveChatId] = useState<string | null>(MOCK_CHATS[0].id);
  const [activeCallUser, setActiveCallUser] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'chats' | 'contacts' | 'reels' | 'watch' | 'games' | 'pages' | 'explore' | 'shop' | 'studio' | 'wallet' | 'ads'>('chats');

  useEffect(() => {
    // Request notification permission on load
    if (isAuthenticated) {
      notificationService.requestPermission();
    }
  }, [isAuthenticated]);

  const activeChat = chats.find(c => c.id === activeChatId) || null;

  const handleSendMessage = useCallback(async (chatId: string, text: string, type: 'text' | 'image' | 'voice' | 'video' = 'text') => {
    if (!currentUser) return;
    
    // Encrypt the message before storing it
    const encryptedText = await encryptionService.encrypt(text, chatId);
    
    // Determine sender
    const isAISender = text.toLowerCase().includes('sorry, i\'m having') || text === 'Hello! I am your AI assistant. How can I help you today?';
    
    setChats(prev => prev.map(chat => {
      if (chat.id === chatId) {
        const sender = isAISender ? chat.participant : currentUser;

        const newMessage: Message = {
          id: Math.random().toString(36).substr(2, 9),
          senderId: sender.id,
          text: encryptedText,
          timestamp: new Date(),
          type: type,
          status: 'sent',
          isEncrypted: true
        };

        // If it's an incoming message and tab is hidden, show notification
        if (sender.id !== currentUser.id && document.visibilityState === 'hidden') {
          notificationService.showNotification(sender.name, {
            body: text,
            icon: sender.avatar,
          });
        }

        // Status transition simulation for user messages
        if (sender.id === currentUser.id) {
          // Transition to Delivered after 1s
          setTimeout(() => {
            setChats(latest => latest.map(c => c.id === chatId ? {
              ...c,
              messages: c.messages.map(m => m.id === newMessage.id ? { ...m, status: 'delivered' } : m)
            } : c));
          }, 1000);

          // Transition to Read after 3s
          setTimeout(() => {
            setChats(latest => latest.map(c => c.id === chatId ? {
              ...c,
              messages: c.messages.map(m => m.id === newMessage.id ? { ...m, status: 'read' } : m)
            } : c));
          }, 3000);
        }

        return {
          ...chat,
          messages: [...chat.messages, newMessage],
          unreadCount: (activeChatId === chatId && document.visibilityState === 'visible') ? 0 : chat.unreadCount + (sender.id === currentUser.id ? 0 : 1)
        };
      }
      return chat;
    }));
  }, [currentUser, activeChatId]);

  const handleClearChat = useCallback((chatId: string) => {
    setChats(prev => prev.map(chat => {
      if (chat.id === chatId) {
        return {
          ...chat,
          messages: [],
          unreadCount: 0
        };
      }
      return chat;
    }));
  }, []);

  const handleForwardMessage = useCallback(async (sourceChatId: string, message: Message, targetChatIds: string[]) => {
    if (!currentUser) return;

    // 1. Decrypt original text
    const plainText = message.isEncrypted 
      ? await encryptionService.decrypt(message.text, sourceChatId)
      : message.text;

    // 2. Encrypt and send for each target
    for (const targetId of targetChatIds) {
      const reEncryptedText = await encryptionService.encrypt(plainText, targetId);
      
      setChats(prev => prev.map(chat => {
        if (chat.id === targetId) {
          const newMessage: Message = {
            id: `fwd-${Math.random().toString(36).substr(2, 9)}`,
            senderId: currentUser.id,
            text: reEncryptedText,
            timestamp: new Date(),
            type: message.type,
            status: 'sent',
            isEncrypted: true
          };
          return {
            ...chat,
            messages: [...chat.messages, newMessage],
            unreadCount: (chat.id === activeChatId) ? 0 : chat.unreadCount + 1
          };
        }
        return chat;
      }));
    }
  }, [currentUser, activeChatId]);

  const handleReactToMessage = useCallback((chatId: string, messageId: string, emoji: string) => {
    if (!currentUser) return;
    setChats(prev => prev.map(chat => {
      if (chat.id === chatId) {
        return {
          ...chat,
          messages: chat.messages.map(msg => {
            if (msg.id === messageId) {
              const reactions = { ...(msg.reactions || {}) } as { [key: string]: string[] };
              const userIds = reactions[emoji] || [];
              if (userIds.includes(currentUser.id)) {
                reactions[emoji] = userIds.filter(id => id !== currentUser.id);
                if (reactions[emoji].length === 0) delete reactions[emoji];
              } else {
                reactions[emoji] = [...userIds, currentUser.id];
              }
              return { ...msg, reactions };
            }
            return msg;
          })
        };
      }
      return chat;
    }));
  }, [currentUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  const handleStartChatFromContact = (userId: string) => {
    const existingChat = chats.find(c => c.participant.id === userId);
    if (existingChat) {
      setActiveChatId(existingChat.id);
    } else {
      const user = MOCK_USERS.find(u => u.id === userId) || friends.find(f => f.id === userId);
      if (user) {
        const newChat: ChatSession = {
          id: `chat-${userId}`,
          participant: user,
          messages: [],
          unreadCount: 0
        };
        setChats(prev => [newChat, ...prev]);
        setActiveChatId(newChat.id);
      }
    }
    setActiveTab('chats');
  };

  const handleStartCallFromContact = (userId: string) => {
    setActiveCallUser(userId);
  };

  const handleAcceptFriendRequest = (requestId: string) => {
    const request = friendRequests.find(r => r.id === requestId);
    if (request) {
      setFriends(prev => [...prev, request.from]);
      setFriendRequests(prev => prev.filter(r => r.id !== requestId));
      
      const newChat: ChatSession = {
        id: `chat-${request.from.id}`,
        participant: request.from,
        messages: [{
          id: `welcome-${request.from.id}`,
          senderId: request.from.id,
          text: `Hi! We are now friends.`,
          timestamp: new Date(),
          type: 'text',
          status: 'delivered'
        }],
        unreadCount: 1
      };
      setChats(prev => [newChat, ...prev]);
    }
  };

  const handleDeclineFriendRequest = (requestId: string) => {
    setFriendRequests(prev => prev.filter(r => r.id !== requestId));
  };

  const handleSendFriendRequest = (userId: string) => {
    console.log(`Sent friend request to ${userId}`);
  };

  const handleAddManualContact = (name: string, phone: string) => {
    const existingUser = MOCK_USERS.find(u => u.id === phone);
    
    const newUser: User = existingUser || {
      id: phone,
      name: name,
      avatar: `https://picsum.photos/seed/${phone}/200`,
      status: 'offline',
      lastSeen: 'Recently added'
    };

    setFriends(prev => {
      if (prev.find(f => f.id === newUser.id)) return prev;
      return [newUser, ...prev];
    });

    handleStartChatFromContact(newUser.id);
  };

  if (!isAuthenticated) {
    return <Auth onLogin={handleLogin} />;
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'reels':
        return <Reels />;
      case 'watch':
        return <Watch />;
      case 'games':
        return <Games />;
      case 'pages':
        return <Pages />;
      case 'shop':
        return <Shop />;
      case 'studio':
        return <CreatorStudio />;
      case 'ads':
        return <AdsManager />;
      case 'wallet':
        return <Wallet />;
      case 'contacts':
        return (
          <Contacts 
            friends={friends}
            friendRequests={friendRequests}
            onStartChat={handleStartChatFromContact}
            onStartCall={handleStartCallFromContact}
            onAcceptRequest={handleAcceptFriendRequest}
            onDeclineRequest={handleDeclineFriendRequest}
            onSendRequest={handleSendFriendRequest}
            onAddManualContact={handleAddManualContact}
          />
        );
      case 'explore':
        return (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-gray-50">
            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-4 text-blue-300">
              <i className="fas fa-compass text-5xl"></i>
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Explore</h2>
            <p className="text-gray-500 max-w-xs">Discover trending groups, stories, and popular reels from around the world.</p>
          </div>
        );
      case 'chats':
      default:
        return activeChat ? (
          <ChatWindow 
            chat={activeChat} 
            allChats={chats}
            onSendMessage={handleSendMessage}
            onForwardMessage={handleForwardMessage}
            onReactToMessage={handleReactToMessage}
            onClearChat={handleClearChat}
            onCall={(type) => setActiveCallUser(activeChat.participant.id)}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-gray-50">
            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-4 text-blue-300">
              <i className="fas fa-comments text-5xl"></i>
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Select a chat to start messaging</h2>
            <p className="text-gray-500 max-w-xs">ImoClone is a fast and simple communication app with AI powered smart calling.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen w-full bg-gray-100 overflow-hidden font-sans">
      {/* Sidebar - Desktop */}
      <div className="hidden md:flex w-20 lg:w-24 bg-blue-600 flex-col items-center py-6 gap-6 text-white shrink-0">
        <div className="mb-4">
          <i className="fas fa-comment-dots text-4xl"></i>
        </div>
        <nav className="flex flex-col gap-6 flex-1 custom-scrollbar overflow-y-auto no-scrollbar pb-10">
          <button 
            onClick={() => setActiveTab('chats')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'chats' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            title="Chats"
          >
            <i className="fas fa-comments text-xl"></i>
          </button>
          <button 
            onClick={() => setActiveTab('reels')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'reels' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            title="Reels"
          >
            <i className="fas fa-play-circle text-xl"></i>
          </button>
          <button 
            onClick={() => setActiveTab('watch')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'watch' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            title="Watch"
          >
            <i className="fas fa-tv text-xl"></i>
          </button>
          <button 
            onClick={() => setActiveTab('games')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'games' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            title="Games"
          >
            <i className="fas fa-gamepad text-xl"></i>
          </button>
          <button 
            onClick={() => setActiveTab('studio')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'studio' ? 'bg-white/20 shadow-inner' : 'hover:bg-white/10'}`}
            title="Creator Studio"
          >
            <i className="fas fa-video text-xl"></i>
          </button>
          <button 
            onClick={() => setActiveTab('ads')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'ads' ? 'bg-white/20 shadow-inner' : 'hover:bg-white/10'}`}
            title="Ads Manager"
          >
            <i className="fas fa-rectangle-ad text-xl"></i>
          </button>
          <button 
            onClick={() => setActiveTab('wallet')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'wallet' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            title="Wallet"
          >
            <i className="fas fa-wallet text-xl"></i>
          </button>
          <button 
            onClick={() => setActiveTab('pages')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'pages' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            title="Pages"
          >
            <i className="fas fa-layer-group text-xl"></i>
          </button>
          <button 
            onClick={() => setActiveTab('shop')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'shop' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            title="Shop"
          >
            <i className="fas fa-shopping-bag text-xl"></i>
          </button>
          <button 
            onClick={() => setActiveTab('contacts')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'contacts' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            title="Contacts"
          >
            <div className="relative">
              <i className="fas fa-user-friends text-xl"></i>
              {friendRequests.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border border-blue-600"></span>
              )}
            </div>
          </button>
        </nav>
        <button onClick={handleLogout} className="mt-auto p-3 rounded-2xl hover:bg-white/10" title="Log Out">
          <i className="fas fa-sign-out-alt text-xl"></i>
        </button>
        <img 
          src={currentUser?.avatar} 
          className="w-10 h-10 rounded-full border-2 border-white/50 cursor-pointer object-cover" 
          alt="Me" 
        />
      </div>

      <div className="flex flex-1 flex-col md:flex-row bg-white shadow-2xl overflow-hidden relative">
        {activeTab === 'chats' && (
          <div className={`flex flex-col w-full md:w-80 lg:w-96 border-r ${activeChatId && 'hidden md:flex'} shrink-0`}>
            <div className="p-4 border-b bg-white sticky top-0 z-20">
              <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold text-gray-800">Chats</h1>
                <div className="flex gap-2">
                  <button className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
                    <i className="fas fa-search"></i>
                  </button>
                  <button className="w-9 h-9 flex items-center justify-center rounded-full bg-blue-500 text-white hover:bg-blue-600">
                    <i className="fas fa-edit"></i>
                  </button>
                </div>
              </div>
              <StoryBar />
            </div>
            <ChatList 
              chats={chats} 
              activeChatId={activeChatId} 
              onSelectChat={setActiveChatId} 
            />
          </div>
        )}

        <div className={`flex-1 flex flex-col ${activeTab === 'chats' && !activeChatId && 'hidden md:flex'} bg-gray-50 overflow-hidden`}>
          {activeTab !== 'chats' && (
             <div className="md:hidden flex items-center justify-between p-4 bg-white border-b sticky top-0 z-20 shrink-0">
                <h1 className="text-xl font-bold text-gray-800 capitalize">{activeTab}</h1>
                <div className="flex gap-2">
                   <button className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-600">
                      <i className="fas fa-search text-sm"></i>
                   </button>
                   <img src={currentUser?.avatar} className="w-8 h-8 rounded-full border object-cover" alt="Me" />
                </div>
             </div>
          )}
          
          <div className="flex-1 relative overflow-hidden h-full">
            {renderTabContent()}
          </div>
        </div>

        <div className="md:hidden flex justify-around items-center p-3 border-t bg-white shrink-0 overflow-x-auto no-scrollbar">
          <button onClick={() => setActiveTab('chats')} className={`flex flex-col items-center shrink-0 px-3 ${activeTab === 'chats' ? 'text-blue-500' : 'text-gray-400'}`}>
            <i className="fas fa-comments text-xl"></i>
            <span className="text-[10px] mt-1">Chats</span>
          </button>
          <button onClick={() => setActiveTab('reels')} className={`flex flex-col items-center shrink-0 px-3 ${activeTab === 'reels' ? 'text-blue-500' : 'text-gray-400'}`}>
            <i className="fas fa-play-circle text-xl"></i>
            <span className="text-[10px] mt-1">Reels</span>
          </button>
          <button onClick={() => setActiveTab('watch')} className={`flex flex-col items-center shrink-0 px-3 ${activeTab === 'watch' ? 'text-blue-500' : 'text-gray-400'}`}>
            <i className="fas fa-tv text-xl"></i>
            <span className="text-[10px] mt-1">Watch</span>
          </button>
          <button onClick={() => setActiveTab('studio')} className={`flex flex-col items-center shrink-0 px-3 ${activeTab === 'studio' ? 'text-blue-500' : 'text-gray-400'}`}>
            <i className="fas fa-video text-xl"></i>
            <span className="text-[10px] mt-1">Studio</span>
          </button>
          <button onClick={() => setActiveTab('ads')} className={`flex flex-col items-center shrink-0 px-3 ${activeTab === 'ads' ? 'text-blue-500' : 'text-gray-400'}`}>
            <i className="fas fa-rectangle-ad text-xl"></i>
            <span className="text-[10px] mt-1">Ads</span>
          </button>
          <button onClick={() => setActiveTab('contacts')} className={`flex flex-col items-center shrink-0 px-3 ${activeTab === 'contacts' ? 'text-blue-500' : 'text-gray-400'}`}>
            <div className="relative">
              <i className="fas fa-user-friends text-xl"></i>
              {friendRequests.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
              )}
            </div>
            <span className="text-[10px] mt-1">Contacts</span>
          </button>
        </div>
      </div>

      {activeCallUser && (
        <VideoCall 
          user={MOCK_USERS.find(u => u.id === activeCallUser) || friends.find(f => f.id === activeCallUser) || MOCK_USERS[0]} 
          onClose={() => setActiveCallUser(null)}
        />
      )}
    </div>
  );
};

export default App;
