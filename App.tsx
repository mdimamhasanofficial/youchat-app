
import React, { useState, useCallback } from 'react';
import { ChatList } from './components/ChatList';
import { ChatWindow } from './components/ChatWindow';
import { VideoCall } from './components/VideoCall';
import { StoryBar } from './components/StoryBar';
import { Reels } from './components/Reels';
import { Pages } from './components/Pages';
import { MOCK_CHATS, CURRENT_USER } from './constants';
import { ChatSession, Message } from './types';

const App: React.FC = () => {
  const [chats, setChats] = useState<ChatSession[]>(MOCK_CHATS);
  const [activeChatId, setActiveChatId] = useState<string | null>(MOCK_CHATS[0].id);
  const [activeCallUser, setActiveCallUser] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'chats' | 'contacts' | 'reels' | 'pages' | 'explore'>('chats');

  const activeChat = chats.find(c => c.id === activeChatId) || null;

  const handleSendMessage = useCallback((chatId: string, text: string) => {
    setChats(prev => prev.map(chat => {
      if (chat.id === chatId) {
        const newMessage: Message = {
          id: Math.random().toString(36).substr(2, 9),
          senderId: text.toLowerCase().includes('sorry, i\'m having') || text === 'Hello! I am your AI assistant. How can I help you today?' ? chat.participant.id : CURRENT_USER.id,
          text,
          timestamp: new Date(),
          type: 'text',
          status: 'sent'
        };
        return {
          ...chat,
          messages: [...chat.messages, newMessage],
          unreadCount: 0
        };
      }
      return chat;
    }));
  }, []);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'reels':
        return <Reels />;
      case 'pages':
        return <Pages />;
      case 'contacts':
        return (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-gray-50">
            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-4 text-blue-300">
              <i className="fas fa-user-friends text-5xl"></i>
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Contacts</h2>
            <p className="text-gray-500 max-w-xs">Your contact list will appear here. Find and invite your friends to ImoClone.</p>
          </div>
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
            onSendMessage={handleSendMessage}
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
        <nav className="flex flex-col gap-6 flex-1">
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
            onClick={() => setActiveTab('pages')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'pages' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            title="Pages"
          >
            <i className="fas fa-layer-group text-xl"></i>
          </button>
          <button 
            onClick={() => setActiveTab('contacts')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'contacts' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            title="Contacts"
          >
            <i className="fas fa-user-friends text-xl"></i>
          </button>
          <button 
            onClick={() => setActiveTab('explore')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'explore' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            title="Explore"
          >
            <i className="fas fa-compass text-xl"></i>
          </button>
        </nav>
        <button className="mt-auto p-3 rounded-2xl hover:bg-white/10">
          <i className="fas fa-cog text-xl"></i>
        </button>
        <img src={CURRENT_USER.avatar} className="w-10 h-10 rounded-full border-2 border-white/50 cursor-pointer" alt="Me" />
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col md:flex-row bg-white shadow-2xl overflow-hidden relative">
        
        {/* Left Column (Chat List) - Only visible when in chats tab or on larger screens */}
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

        {/* Dynamic Content Column */}
        <div className={`flex-1 flex flex-col ${activeTab === 'chats' && !activeChatId && 'hidden md:flex'} bg-gray-50 overflow-hidden`}>
          {/* Header for non-chat tabs on mobile */}
          {activeTab !== 'chats' && (
             <div className="md:hidden flex items-center justify-between p-4 bg-white border-b sticky top-0 z-20 shrink-0">
                <h1 className="text-xl font-bold text-gray-800 capitalize">{activeTab}</h1>
                <div className="flex gap-2">
                   <button className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-600">
                      <i className="fas fa-search text-sm"></i>
                   </button>
                   <img src={CURRENT_USER.avatar} className="w-8 h-8 rounded-full border" alt="Me" />
                </div>
             </div>
          )}
          
          {/* Main content viewport */}
          <div className="flex-1 relative overflow-hidden h-full">
            {renderTabContent()}
          </div>
        </div>

        {/* Mobile Bottom Nav */}
        <div className="md:hidden flex justify-around items-center p-3 border-t bg-white shrink-0">
          <button onClick={() => setActiveTab('chats')} className={`flex flex-col items-center ${activeTab === 'chats' ? 'text-blue-500' : 'text-gray-400'}`}>
            <i className="fas fa-comments text-xl"></i>
            <span className="text-[10px] mt-1">Chats</span>
          </button>
          <button onClick={() => setActiveTab('reels')} className={`flex flex-col items-center ${activeTab === 'reels' ? 'text-blue-500' : 'text-gray-400'}`}>
            <i className="fas fa-play-circle text-xl"></i>
            <span className="text-[10px] mt-1">Reels</span>
          </button>
          <button onClick={() => setActiveTab('pages')} className={`flex flex-col items-center ${activeTab === 'pages' ? 'text-blue-500' : 'text-gray-400'}`}>
            <i className="fas fa-layer-group text-xl"></i>
            <span className="text-[10px] mt-1">Pages</span>
          </button>
          <button onClick={() => setActiveTab('contacts')} className={`flex flex-col items-center ${activeTab === 'contacts' ? 'text-blue-500' : 'text-gray-400'}`}>
            <i className="fas fa-user-friends text-xl"></i>
            <span className="text-[10px] mt-1">Contacts</span>
          </button>
          <button onClick={() => setActiveTab('explore')} className={`flex flex-col items-center ${activeTab === 'explore' ? 'text-blue-500' : 'text-gray-400'}`}>
            <i className="fas fa-compass text-xl"></i>
            <span className="text-[10px] mt-1">Explore</span>
          </button>
        </div>
      </div>

      {/* Overlays */}
      {activeCallUser && (
        <VideoCall 
          user={chats.find(c => c.participant.id === activeCallUser)!.participant} 
          onClose={() => setActiveCallUser(null)}
        />
      )}
    </div>
  );
};

export default App;
