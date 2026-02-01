
import React, { useState, useRef, useEffect } from 'react';
import { ChatSession, Message } from '../types';
import { CURRENT_USER } from '../constants';
import { Avatar } from './Avatar';
import { geminiService } from '../services/geminiService';

interface ChatWindowProps {
  chat: ChatSession;
  onSendMessage: (chatId: string, text: string) => void;
  onCall: (type: 'audio' | 'video') => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ chat, onSendMessage, onCall }) => {
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chat.messages, isTyping]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;
    const text = inputValue;
    setInputValue('');
    onSendMessage(chat.id, text);

    if (chat.participant.id === 'gemini') {
      setIsTyping(true);
      const history = chat.messages.map(m => ({
        role: m.senderId === 'me' ? 'user' : 'assistant',
        parts: [{ text: m.text }]
      }));
      const aiResponse = await geminiService.getChatResponse(text, history);
      setIsTyping(false);
      onSendMessage(chat.id, aiResponse);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#f0f2f5]">
      {/* Chat Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b shadow-sm z-10">
        <div className="flex items-center">
          <Avatar user={chat.participant} size="md" />
          <div className="ml-3">
            <h2 className="font-bold text-gray-900 leading-tight">{chat.participant.name}</h2>
            <p className="text-xs text-blue-500 font-medium">
              {isTyping ? 'typing...' : chat.participant.status === 'online' ? 'Online' : chat.participant.lastSeen || 'Offline'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => onCall('audio')} className="p-2 text-blue-500 hover:bg-blue-50 rounded-full transition-colors">
            <i className="fas fa-phone-alt text-lg"></i>
          </button>
          <button onClick={() => onCall('video')} className="p-2 text-blue-500 hover:bg-blue-50 rounded-full transition-colors">
            <i className="fas fa-video text-xl"></i>
          </button>
          <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-full transition-colors">
            <i className="fas fa-ellipsis-v"></i>
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {chat.messages.map((msg) => {
          const isMe = msg.senderId === CURRENT_USER.id;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl px-4 py-2 shadow-sm ${
                isMe ? 'bg-blue-500 text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none'
              }`}>
                <p className="text-sm">{msg.text}</p>
                <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${isMe ? 'text-blue-100' : 'text-gray-400'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {isMe && (
                    <i className={`fas fa-check-double ${msg.status === 'read' ? 'text-blue-200' : 'text-blue-300'}`}></i>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white rounded-2xl px-4 py-2 shadow-sm rounded-bl-none">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Message Input */}
      <div className="p-4 bg-white border-t">
        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2">
          <button className="text-gray-500 hover:text-blue-500">
            <i className="fas fa-smile text-xl"></i>
          </button>
          <button className="text-gray-500 hover:text-blue-500">
            <i className="fas fa-plus text-lg"></i>
          </button>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Write a message..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-1"
          />
          {inputValue.trim() ? (
            <button onClick={handleSend} className="text-blue-500 hover:text-blue-600 font-bold px-2">
              SEND
            </button>
          ) : (
            <div className="flex gap-4">
              <button className="text-gray-500 hover:text-blue-500">
                <i className="fas fa-camera text-lg"></i>
              </button>
              <button className="text-gray-500 hover:text-blue-500">
                <i className="fas fa-microphone text-lg"></i>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
