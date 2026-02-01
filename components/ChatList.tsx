
import React from 'react';
import { ChatSession } from '../types';
import { Avatar } from './Avatar';

interface ChatListProps {
  chats: ChatSession[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
}

export const ChatList: React.FC<ChatListProps> = ({ chats, activeChatId, onSelectChat }) => {
  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar">
      {chats.map((chat) => (
        <div
          key={chat.id}
          onClick={() => onSelectChat(chat.id)}
          className={`flex items-center p-3 cursor-pointer hover:bg-blue-50 transition-colors ${
            activeChatId === chat.id ? 'bg-blue-100' : ''
          }`}
        >
          <Avatar user={chat.participant} size="md" />
          <div className="ml-3 flex-1 overflow-hidden">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-gray-900 truncate">{chat.participant.name}</h3>
              <span className="text-xs text-gray-500">
                {chat.messages.length > 0
                  ? new Date(chat.messages[chat.messages.length - 1].timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  : ''}
              </span>
            </div>
            <div className="flex justify-between items-center mt-0.5">
              <p className="text-sm text-gray-500 truncate">
                {chat.messages.length > 0 ? chat.messages[chat.messages.length - 1].text : 'No messages yet'}
              </p>
              {chat.unreadCount > 0 && (
                <span className="bg-blue-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {chat.unreadCount}
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
