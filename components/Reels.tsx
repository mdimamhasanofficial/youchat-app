
import React, { useState } from 'react';
import { MOCK_REELS, MOCK_USERS } from '../constants';
import { Reel } from '../types';

export const Reels: React.FC = () => {
  const [reels, setReels] = useState<Reel[]>(MOCK_REELS);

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

  return (
    <div className="flex-1 bg-black flex flex-col items-center overflow-y-scroll snap-y snap-mandatory h-full custom-scrollbar no-scrollbar">
      {reels.map((reel) => {
        const user = MOCK_USERS.find(u => u.id === reel.userId) || MOCK_USERS[0];
        return (
          <div key={reel.id} className="relative w-full h-full snap-start flex-shrink-0 flex items-center justify-center max-w-[450px] mx-auto overflow-hidden">
            {/* Reel Content (Using image for demo as we don't have actual video hosting) */}
            <img 
              src={reel.thumbnailUrl} 
              alt={reel.caption} 
              className="w-full h-full object-cover"
            />
            
            {/* Gradient Overlay for visibility */}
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

              <button className="flex flex-col items-center gap-1 group">
                <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center transition-all group-hover:scale-110">
                  <i className="fas fa-share text-2xl text-white"></i>
                </div>
                <span className="text-white text-xs font-semibold">Share</span>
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
    </div>
  );
};
