
import React, { useState } from 'react';
import { MOCK_WATCH_VIDEOS, MOCK_USERS } from '../constants';
import { VideoPost } from '../types';
import { Avatar } from './Avatar';

export const Watch: React.FC = () => {
  const [videos, setVideos] = useState<VideoPost[]>(MOCK_WATCH_VIDEOS);
  const [activeCategory, setActiveCategory] = useState('For You');
  const [isTipping, setIsTipping] = useState<string | null>(null);

  const categories = ['For You', 'Live', 'Music', 'Gaming', 'Following', 'Saved'];

  const toggleLike = (id: string) => {
    setVideos(prev => prev.map(v => 
      v.id === id ? { ...v, isLiked: !v.isLiked, likes: v.isLiked ? v.likes - 1 : v.likes + 1 } : v
    ));
  };

  const sendStars = (id: string, amount: number) => {
    setVideos(prev => prev.map(v => 
      v.id === id ? { ...v, starsReceived: (v.starsReceived || 0) + amount } : v
    ));
    setIsTipping(null);
    alert(`Success! Sent ${amount} stars to the creator.`);
  };

  return (
    <div className="flex-1 bg-[#f0f2f5] flex flex-col h-full overflow-hidden">
      {/* Watch Header */}
      <div className="bg-white border-b px-4 py-3 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-black text-gray-800 tracking-tight">Watch</h2>
          <div className="flex gap-2">
            <button className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-700 hover:bg-gray-200 transition-colors">
              <i className="fas fa-search"></i>
            </button>
            <button className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-700 hover:bg-gray-200 transition-colors">
              <i className="fas fa-user"></i>
            </button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
                activeCategory === cat 
                ? 'bg-blue-100 text-blue-600' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Video Feed */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2 md:p-4 space-y-4">
        <div className="max-w-3xl mx-auto space-y-4">
          {videos.map(video => {
            const user = MOCK_USERS.find(u => u.id === video.userId) || MOCK_USERS[0];
            return (
              <div key={video.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative">
                {/* Creator Header */}
                <div className="p-4 flex justify-between items-center">
                  <div className="flex gap-3">
                    <Avatar user={user} size="md" />
                    <div>
                      <div className="flex items-center gap-1">
                        <h4 className="font-bold text-gray-900 leading-tight hover:underline cursor-pointer">{user.name}</h4>
                        <i className="fas fa-check-circle text-blue-500 text-[10px]"></i>
                        <span className="text-blue-500 text-sm font-bold ml-2 cursor-pointer hover:underline">Follow</span>
                      </div>
                      <p className="text-xs text-gray-500">{video.timestamp} • <i className="fas fa-globe-americas"></i></p>
                    </div>
                  </div>
                  <button className="text-gray-400 hover:bg-gray-50 w-8 h-8 rounded-full">
                    <i className="fas fa-ellipsis-h"></i>
                  </button>
                </div>

                {/* Description */}
                <div className="px-4 pb-3">
                  <p className="text-sm text-gray-800 leading-relaxed">{video.description}</p>
                </div>

                {/* Video Player Placeholder */}
                <div className="relative aspect-video bg-black group cursor-pointer">
                  <img src={video.thumbnailUrl} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" alt="" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-black/40 backdrop-blur-sm border-2 border-white/30 flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xl">
                      <i className="fas fa-play text-white text-2xl ml-1"></i>
                    </div>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex items-center gap-2">
                       <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">Live</span>
                       <span className="text-white text-xs font-medium drop-shadow-md">{video.views} views</span>
                    </div>
                    <div className="flex gap-2">
                      <button className="w-8 h-8 rounded-lg bg-black/50 text-white flex items-center justify-center"><i className="fas fa-volume-up text-xs"></i></button>
                      <button className="w-8 h-8 rounded-lg bg-black/50 text-white flex items-center justify-center"><i className="fas fa-expand text-xs"></i></button>
                    </div>
                  </div>
                </div>

                {/* Engagement Counts */}
                <div className="px-4 py-2 border-b border-gray-100 flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <div className="flex -space-x-1">
                      <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center border-2 border-white"><i className="fas fa-thumbs-up text-[8px] text-white"></i></div>
                      <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center border-2 border-white"><i className="fas fa-heart text-[8px] text-white"></i></div>
                    </div>
                    <span className="text-xs text-gray-500 font-medium">{video.likes.toLocaleString()}</span>
                    {video.starsReceived && video.starsReceived > 0 && (
                      <span className="ml-2 bg-amber-50 text-amber-600 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                         <i className="fas fa-star"></i>
                         {video.starsReceived}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-3 text-xs text-gray-500 font-medium">
                    <span>{video.comments} comments</span>
                    <span>1.2K shares</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex p-1 relative">
                  <button 
                    onClick={() => toggleLike(video.id)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-colors ${video.isLiked ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:bg-gray-100'}`}
                  >
                    <i className={`${video.isLiked ? 'fas' : 'far'} fa-thumbs-up`}></i>
                    <span className="text-sm font-bold">Like</span>
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <i className="far fa-comment-alt"></i>
                    <span className="text-sm font-bold">Comment</span>
                  </button>
                  <button 
                    onClick={() => setIsTipping(isTipping === video.id ? null : video.id)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                  >
                    <i className="fas fa-star"></i>
                    <span className="text-sm font-bold">Stars</span>
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <i className="far fa-share-square"></i>
                    <span className="text-sm font-bold">Share</span>
                  </button>

                  {/* Star Tipping Popover */}
                  {isTipping === video.id && (
                    <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-64 bg-white rounded-3xl shadow-2xl border border-amber-100 p-4 z-50 animate-bounce-in">
                       <p className="text-xs font-black text-amber-600 uppercase tracking-widest text-center mb-3">Support Creator</p>
                       <div className="grid grid-cols-3 gap-2">
                          {[10, 50, 100].map(amount => (
                            <button 
                              key={amount}
                              onClick={() => sendStars(video.id, amount)}
                              className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-amber-50 border border-transparent hover:border-amber-200 transition-all"
                            >
                               <i className="fas fa-star text-amber-500 text-lg"></i>
                               <span className="text-sm font-bold text-slate-700">{amount}</span>
                            </button>
                          ))}
                       </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
