
import React, { useState } from 'react';
import { User } from '../types';
import { MOCK_USERS } from '../constants';
import { Avatar } from './Avatar';

interface AddFriendModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendRequest: (userId: string) => void;
  currentFriendIds: string[];
  pendingRequestIds: string[];
}

export const AddFriendModal: React.FC<AddFriendModalProps> = ({ 
  isOpen, 
  onClose, 
  onSendRequest,
  currentFriendIds,
  pendingRequestIds
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const strangers = MOCK_USERS.filter(user => 
    user.id !== 'me' && 
    !currentFriendIds.includes(user.id) &&
    user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-bounce-in">
        <div className="p-6 border-b">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Add New Friend</h2>
            <button 
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>

          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <i className="fas fa-search"></i>
            </span>
            <input
              type="text"
              placeholder="Search by name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-100 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
              autoFocus
            />
          </div>
        </div>

        <div className="max-h-[400px] overflow-y-auto custom-scrollbar p-2">
          {strangers.length > 0 ? (
            <div className="space-y-1">
              {strangers.map(user => {
                const isPending = pendingRequestIds.includes(user.id);
                return (
                  <div key={user.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-2xl transition-colors">
                    <div className="flex items-center gap-3">
                      <Avatar user={user} size="md" />
                      <div>
                        <h4 className="font-bold text-gray-900">{user.name}</h4>
                        <p className="text-xs text-gray-500">Imo ID: {user.id.slice(0, 8)}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => !isPending && onSendRequest(user.id)}
                      disabled={isPending}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                        isPending 
                        ? 'bg-gray-100 text-gray-400 cursor-default' 
                        : 'bg-blue-500 text-white hover:bg-blue-600 shadow-md shadow-blue-200 active:scale-95'
                      }`}
                    >
                      {isPending ? 'Pending' : 'Add Friend'}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-center opacity-50">
              <i className="fas fa-user-plus text-4xl mb-3"></i>
              <p className="text-sm">No users found matching "{searchQuery}"</p>
            </div>
          )}
        </div>

        <div className="p-4 bg-gray-50 border-t">
          <p className="text-[10px] text-gray-400 text-center">
            Adding friends allows you to chat, call, and see each other's stories.
          </p>
        </div>
      </div>
    </div>
  );
};
