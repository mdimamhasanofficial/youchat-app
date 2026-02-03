
import React, { useState, useEffect } from 'react';
import { ChatSession, Message } from '../types';
import { Avatar } from './Avatar';
import { encryptionService } from '../services/encryptionService';

interface ChatListProps {
  chats: ChatSession[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
}

const ChatListItem: React.FC<{ chat: ChatSession; isActive: boolean; onClick: () => void }> = ({ chat, isActive, onClick }) => {
  const [lastMessageText, setLastMessageText] = useState<string>('...');
  const lastMsg = chat.messages[chat.messages.length - 1];

  useEffect(() => {
    let isMounted = true;
    const decryptLastMsg = async () => {
      if (!lastMsg) {
        setLastMessageText('No messages yet');
        return;
      }
      const text = lastMsg.isEncrypted 
        ? await encryptionService.decrypt(lastMsg.text, chat.id)
        : lastMsg.text;
      if (isMounted) setLastMessageText(text);
    };
    decryptLastMsg();
    return () => { isMounted = false; };
  }, [lastMsg, chat.id]);

  return (
    <div
      onClick={onClick}
      className={`flex items-center p-3 cursor-pointer hover:bg-blue-50 transition-colors ${
        isActive ? 'bg-blue-100' : ''
      }`}
    >
      <Avatar user={chat.participant} size="md" />
      <div className="ml-3 flex-1 overflow-hidden">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1.5 overflow-hidden">
            <h3 className="font-semibold text-gray-900 truncate">{chat.participant.name}</h3>
            <i className="fas fa-lock text-[8px] text-gray-400" title="End-to-end encrypted"></i>
          </div>
          <span className="text-xs text-gray-500">
            {lastMsg
              ? new Date(lastMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : ''}
          </span>
        </div>
        <div className="flex justify-between items-center mt-0.5">
          <p className="text-sm text-gray-500 truncate">
            {lastMessageText}
          </p>
          {chat.unreadCount > 0 && (
            <span className="bg-blue-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
              {chat.unreadCount}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export const ChatList: React.FC<ChatListProps> = ({ chats, activeChatId, onSelectChat }) => {
  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar">
      {chats.map((chat) => (
        <ChatListItem 
          key={chat.id} 
          chat={chat} 
          isActive={activeChatId === chat.id} 
          onClick={() => onSelectChat(chat.id)} 
        />
      ))}
    </div>
  );
};
