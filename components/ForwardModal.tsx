
import React, { useState } from 'react';
import { ChatSession, User } from '../types';
import { Avatar } from './Avatar';

interface ForwardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onForward: (chatIds: string[]) => void;
  chats: ChatSession[];
  messagePreview: string;
}

export const ForwardModal: React.FC<ForwardModalProps> = ({ 
  isOpen, 
  onClose, 
  onForward, 
  chats, 
  messagePreview 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChatIds, setSelectedChatIds] = useState<string[]>([]);

  if (!isOpen) return null;

  const filteredChats = chats.filter(chat => 
    chat.participant.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleSelection = (chatId: string) => {
    setSelectedChatIds(prev => 
      prev.includes(chatId) 
        ? prev.filter(id => id !== chatId) 
        : [...prev, chatId]
    );
  };

  const handleSend = () => {
    if (selectedChatIds.length === 0) return;
    onForward(selectedChatIds);
    setSelectedChatIds([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Modal Container */}
      <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-bounce-in flex flex-col max-h-[80vh]">
        <div className="p-6 border-b">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Forward Message</h2>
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
              placeholder="Search chats or contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          {filteredChats.map(chat => {
            const isSelected = selectedChatIds.includes(chat.id);
            return (
              <div 
                key={chat.id}
                onClick={() => toggleSelection(chat.id)}
                className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-colors ${
                  isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Avatar user={chat.participant} size="sm" />
                  <span className={`font-semibold text-sm ${isSelected ? 'text-blue-600' : 'text-gray-700'}`}>
                    {chat.participant.name}
                  </span>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-300'
                }`}>
                  {isSelected && <i className="fas fa-check text-[10px] text-white"></i>}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer with Preview and Send Button */}
        <div className="p-6 border-t bg-gray-50">
          <div className="mb-4">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Message Preview</p>
            <div className="bg-white border p-3 rounded-xl text-xs text-gray-600 italic line-clamp-2 shadow-sm">
              {messagePreview || "Encrypted content"}
            </div>
          </div>
          
          <button
            onClick={handleSend}
            disabled={selectedChatIds.length === 0}
            className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              selectedChatIds.length > 0 
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-100 hover:bg-blue-600 active:scale-95' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <i className="fas fa-share"></i>
            Forward {selectedChatIds.length > 0 && `to ${selectedChatIds.length} ${selectedChatIds.length === 1 ? 'chat' : 'chats'}`}
          </button>
        </div>
      </div>
    </div>
  );
};
