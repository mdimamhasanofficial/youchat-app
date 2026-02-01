
import React from 'react';
import { MOCK_STORIES, CURRENT_USER, MOCK_USERS } from '../constants';
import { Avatar } from './Avatar';

export const StoryBar: React.FC = () => {
  return (
    <div className="flex items-center gap-4 p-4 bg-white border-b overflow-x-auto custom-scrollbar no-scrollbar">
      <div className="flex flex-col items-center gap-1 shrink-0 cursor-pointer">
        <div className="relative">
          <img src={CURRENT_USER.avatar} className="w-14 h-14 rounded-full object-cover border-2 border-gray-100" alt="" />
          <div className="absolute bottom-0 right-0 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center border-2 border-white">
            <i className="fas fa-plus text-[10px] text-white"></i>
          </div>
        </div>
        <span className="text-[11px] font-medium text-gray-500">My Story</span>
      </div>

      {MOCK_STORIES.map((story) => {
        const user = MOCK_USERS.find(u => u.id === story.userId) || CURRENT_USER;
        return (
          <div key={story.id} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer group">
            <div className="w-[62px] h-[62px] rounded-full p-0.5 border-2 border-blue-500 group-hover:scale-105 transition-transform">
              <img src={user.avatar} className="w-full h-full rounded-full object-cover border-2 border-white" alt="" />
            </div>
            <span className="text-[11px] font-medium text-gray-700 truncate w-14 text-center">{user.name.split(' ')[0]}</span>
          </div>
        );
      })}
    </div>
  );
};
