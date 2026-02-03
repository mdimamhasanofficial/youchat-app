
import React, { useState, useEffect } from 'react';
import { MOCK_REELS, MOCK_USERS } from '../constants';
import { Reel } from '../types';

export const Reels: React.FC = () => {
  const [reels, setReels] = useState<Reel[]>(MOCK_REELS);
  const [sharingReelId, setSharingReelId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toggleLike = (id: string) => {
    setReels(prev => prev.map(reel => {
      if (reel.id === id) {
        return {
          ...reel,
          isLiked: !reel.isLiked,
          likes: reel.isLiked ? reel.likes - 1 : reel.likes + 1
        };
      }
      return reel;
    }));
  };

  const handleShareClick = (reelId: string) => {
    setSharingReelId(reelId);
  };

  const executeShare = (method: string) => {
    if (!sharingReelId) return;

    setReels(prev => prev.map(reel => {
      if (reel.id === sharingReelId) {
        return { ...reel, shares: reel.shares + 1 };
      }
      return reel;
    }));

    setToastMessage(`Shared to ${method}!`);
    setSharingReelId(null);

    // Auto-hide toast
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  return (
    <div className="flex-1 bg-black flex flex-col items-center overflow-y-scroll snap-y snap-mandatory h-full custom-scrollbar no-scrollbar relative">
      {/* Feedback Toast */}
      {toastMessage && (
        <div className="absolute top-10 z-[100] bg-blue-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce-in font-bold text-sm">
          <i className="fas fa-check-circle"></i>
          {toastMessage}
        </div>
      )}

      {reels.map((reel) => {
        const user = MOCK_USERS.find(u => u.id === reel.userId) || MOCK_USERS[0];
        return (
          <div key={reel.id} className="relative w-full h-full snap-start flex-shrink-0 flex items-center justify-center max-w-[450px] mx-auto overflow-hidden">
            {/* Reel Content */}
            <img 
              src={reel.thumbnailUrl} 
              alt={reel.caption} 
              className="w-full h-full object-cover"
            />
            
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60"></div>

            {/* Right Side Actions */}
            <div className="absolute right-4 bottom-24 flex flex-col gap-6 items-center">
              <div className="flex flex-col items-center">
                <div className="relative">
                  <img src={user.avatar} className="w-12 h-12 rounded-full border-2 border-white object-cover" alt="" />
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-red-500 rounded-full w-5 h-5 flex items-center justify-center border-2 border-white">
                    <i className="fas fa-plus text-[10px] text-white"></i>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => toggleLike(reel.id)}
                className="flex flex-col items-center gap-1 group"
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all bg-white/10 backdrop-blur-sm group-hover:scale-110`}>
                  <i className={`fas fa-heart text-2xl ${reel.isLiked ? 'text-red-500' : 'text-white'}`}></i>
                </div>
                <span className="text-white text-xs font-semibold">{reel.likes.toLocaleString()}</span>
              </button>

              <button className="flex flex-col items-center gap-1 group">
                <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center transition-all group-hover:scale-110">
                  <i className="fas fa-comment-dots text-2xl text-white"></i>
                </div>
                <span className="text-white text-xs font-semibold">{reel.comments}</span>
              </button>

              <button 
                onClick={() => handleShareClick(reel.id)}
                className="flex flex-col items-center gap-1 group"
              >
                <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center transition-all group-hover:scale-110">
                  <i className="fas fa-share text-2xl text-white"></i>
                </div>
                <span className="text-white text-xs font-semibold">{reel.shares > 0 ? reel.shares : 'Share'}</span>
              </button>
              
              <button className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                <i className="fas fa-music text-lg text-white animate-spin-slow"></i>
              </button>
            </div>

            {/* Bottom Info */}
            <div className="absolute bottom-6 left-4 right-16">
              <div className="flex items-center gap-3 mb-3">
                <h4 className="text-white font-bold text-lg">{user.name}</h4>
                <button className="bg-transparent border border-white text-white text-xs px-3 py-1 rounded-md font-semibold hover:bg-white/10 transition-colors">
                  Follow
                </button>
              </div>
              <p className="text-white text-sm line-clamp-2 mb-3 leading-relaxed">
                {reel.caption}
              </p>
              <div className="flex items-center gap-2 text-white/80 text-xs">
                <i className="fas fa-music"></i>
                <span className="truncate">Original audio - {user.name}</span>
              </div>
            </div>
          </div>
        );
      })}

      {/* Share Modal Overlay */}
      {sharingReelId && (
        <div className="absolute inset-0 z-50 flex items-end justify-center animate-fade-in">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSharingReelId(null)}></div>
          <div className="relative w-full bg-white rounded-t-[40px] p-8 animate-slide-up shadow-2xl">
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-8"></div>
            <h3 className="text-xl font-black text-gray-800 text-center mb-8 uppercase tracking-widest">Share Reel</h3>
            
            <div className="grid grid-cols-4 gap-6 mb-10">
              <button 
                onClick={() => executeShare('your Story')}
                className="flex flex-col items-center gap-3 group"
              >
                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                  <i className="fas fa-plus"></i>
                </div>
                <span className="text-[11px] font-bold text-gray-500 uppercase">My Story</span>
              </button>
              
              <button 
                onClick={() => executeShare('your Feed')}
                className="flex flex-col items-center gap-3 group"
              >
                <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-2xl group-hover:bg-purple-600 group-hover:text-white transition-all shadow-sm">
                  <i className="fas fa-rss"></i>
                </div>
                <span className="text-[11px] font-bold text-gray-500 uppercase">Feed</span>
              </button>

              <button 
                onClick={() => executeShare('a Chat')}
                className="flex flex-col items-center gap-3 group"
              >
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-2xl group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-sm">
                  <i className="fas fa-comments"></i>
                </div>
                <span className="text-[11px] font-bold text-gray-500 uppercase">Chat</span>
              </button>

              <button 
                onClick={() => executeShare('clipboard')}
                className="flex flex-col items-center gap-3 group"
              >
                <div className="w-16 h-16 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-2xl group-hover:bg-gray-800 group-hover:text-white transition-all shadow-sm">
                  <i className="fas fa-link"></i>
                </div>
                <span className="text-[11px] font-bold text-gray-500 uppercase">Link</span>
              </button>
            </div>

            <button 
              onClick={() => setSharingReelId(null)}
              className="w-full py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slide-up {
          0% { transform: translateY(100%); }
          100% { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
