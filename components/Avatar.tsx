
import React from 'react';
import { User } from '../types';

interface AvatarProps {
  user: User;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showStatus?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({ user, size = 'md', showStatus = true }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  const statusColors = {
    online: 'bg-green-500',
    offline: 'bg-gray-400',
    away: 'bg-yellow-500'
  };

  return (
    <div className="relative inline-block">
      <img
        src={user.avatar}
        alt={user.name}
        className={`${sizeClasses[size]} rounded-full object-cover border-2 border-white shadow-sm`}
      />
      {showStatus && (
        <span className={`absolute bottom-0 right-0 ${size === 'sm' ? 'w-2 h-2' : 'w-3.5 h-3.5'} ${statusColors[user.status]} border-2 border-white rounded-full`}></span>
      )}
    </div>
  );
};
