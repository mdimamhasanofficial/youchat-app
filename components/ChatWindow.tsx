
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChatSession, Message } from '../types';
import { CURRENT_USER } from '../constants';
import { Avatar } from './Avatar';
import { geminiService } from '../services/geminiService';
import { encryptionService } from '../services/encryptionService';
import { ForwardModal } from './ForwardModal';
import { VideoMessagePlayer } from './VideoMessagePlayer';

interface ChatWindowProps {
  chat: ChatSession;
  allChats: ChatSession[];
  onSendMessage: (chatId: string, text: string, type?: 'text' | 'image' | 'voice' | 'video') => void;
  onForwardMessage: (sourceChatId: string, message: Message, targetChatIds: string[]) => void;
  onReactToMessage: (chatId: string, messageId: string, emoji: string) => void;
  onClearChat: (chatId: string) => void;
  onCall: (type: 'audio' | 'video') => void;
}

const REACTION_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

// Helper component for encrypted message display
const EncryptedMessage: React.FC<{ message: Message; chatId: string; isMe: boolean }> = ({ message, chatId, isMe }) => {
  const [decryptedContent, setDecryptedContent] = useState<string>('...');

  useEffect(() => {
    let isMounted = true;
    const decrypt = async () => {
      const text = message.isEncrypted 
        ? await encryptionService.decrypt(message.text, chatId)
        : message.text;
      if (isMounted) setDecryptedContent(text);
    };
    decrypt();
    return () => { isMounted = false; };
  }, [message.text, message.isEncrypted, chatId]);

  if (message.type === 'video') {
    return <VideoMessagePlayer src={decryptedContent} isMe={isMe} />;
  }

  const renderStatus = () => {
    if (!isMe) return null;
    
    switch (message.status) {
      case 'read':
        // Bright cyan for "Read" - distinct and visible on blue bubble
        return <i className="fas fa-check-double text-cyan-200 ml-1.5 text-[10px]" title="Read"></i>;
      case 'delivered':
        // Light blue double check for "Delivered"
        return <i className="fas fa-check-double text-blue-200/60 ml-1.5 text-[10px]" title="Delivered"></i>;
      case 'sent':
      default:
        // Single check for "Sent"
        return <i className="fas fa-check text-blue-200/60 ml-1.5 text-[10px]" title="Sent"></i>;
    }
  };

  return (
    <div className={`max-w-[85%] min-w-[70px] rounded-2xl px-4 py-2 shadow-sm relative ${
      isMe ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none'
    }`}>
      <p className="text-sm leading-relaxed">{decryptedContent}</p>
      <div className={`flex items-center justify-end gap-0.5 mt-1 text-[9px] font-bold tracking-tight ${isMe ? 'text-blue-100/80' : 'text-gray-400'}`}>
        {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        {renderStatus()}
      </div>
    </div>
  );
};

export const ChatWindow: React.FC<ChatWindowProps> = ({ 
  chat, 
  allChats, 
  onSendMessage, 
  onForwardMessage,
  onReactToMessage, 
  onClearChat,
  onCall 
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [forwardingMessage, setForwardingMessage] = useState<Message | null>(null);
  const [forwardPreviewText, setForwardPreviewText] = useState<string>('');
  
  // Video Recording State
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingPreviewRef = useRef<HTMLVideoElement>(null);
  const timerIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chat.messages, isTyping, isRecordingVideo]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;
    const text = inputValue;
    setInputValue('');
    onSendMessage(chat.id, text);

    setIsTyping(true);

    if (chat.participant.id === 'gemini') {
      const decryptedHistoryPromises = chat.messages.map(async m => ({
        role: m.senderId === 'me' ? 'user' : 'assistant',
        parts: [{ text: m.isEncrypted ? await encryptionService.decrypt(m.text, chat.id) : m.text }]
      }));
      const history = await Promise.all(decryptedHistoryPromises);
      
      const aiResponse = await geminiService.getChatResponse(text, history);
      setIsTyping(false);
      if (aiResponse) {
        onSendMessage(chat.id, aiResponse);
      }
    } else {
      setTimeout(() => {
        setIsTyping(false);
        const responses = [
          "That sounds interesting!",
          "I'm a bit busy right now, can we talk later?",
          "Sure thing! 👍",
          "I'll look into it.",
          "Awesome, thanks for sharing!"
        ];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        onSendMessage(chat.id, randomResponse);
      }, 2500);
    }
  };

  const startVideoRecording = async () => {
    try {
      // Check for hardware availability first
      const devices = await navigator.mediaDevices.enumerateDevices();
      const hasAudio = devices.some(device => device.kind === 'audioinput');
      const hasVideo = devices.some(device => device.kind === 'videoinput');

      if (!hasVideo) {
        alert("Camera not detected. Please ensure your camera is connected and you've granted permission.");
        return;
      }

      // Dynamically request based on availability to avoid "Requested device not found"
      const constraints = { 
        video: true, 
        audio: hasAudio 
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      videoStreamRef.current = stream;
      
      if (recordingPreviewRef.current) {
        recordingPreviewRef.current.srcObject = stream;
      }

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      recordedChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setVideoPreviewUrl(url);
      };

      recorder.start();
      setIsRecordingVideo(true);
      setRecordingTime(0);
      timerIntervalRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error("Error accessing camera:", err);
      let errorDetail = "Please allow camera and microphone access to record video messages.";
      if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorDetail = "Camera or microphone could not be found. Check your connections.";
      } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorDetail = "Permission was denied. Please allow access in your browser settings.";
      }
      alert(errorDetail);
    }
  };

  const stopVideoRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (videoStreamRef.current) {
      videoStreamRef.current.getTracks().forEach(track => track.stop());
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  };

  const cancelVideoRecording = () => {
    stopVideoRecording();
    setIsRecordingVideo(false);
    setVideoPreviewUrl(null);
    setRecordingTime(0);
  };

  const sendVideoMessage = async () => {
    if (recordedChunksRef.current.length > 0) {
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result as string;
        onSendMessage(chat.id, base64data, 'video');
        setIsRecordingVideo(false);
        setVideoPreviewUrl(null);
        setRecordingTime(0);
      };
      reader.readAsDataURL(blob);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleOpenForward = async (msg: Message) => {
    const text = msg.isEncrypted 
      ? await encryptionService.decrypt(msg.text, chat.id) 
      : msg.text;
    setForwardPreviewText(text);
    setForwardingMessage(msg);
  };

  const toggleReaction = (messageId: string, emoji: string) => {
    onReactToMessage(chat.id, messageId, emoji);
    setShowReactionPicker(null);
  };

  const handleClear = () => {
    if (window.confirm("Are you sure you want to clear all messages in this chat? This cannot be undone.")) {
      onClearChat(chat.id);
      setShowMenu(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#f0f2f5]">
      {/* Chat Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b shadow-sm z-10">
        <div className="flex items-center">
          <Avatar user={chat.participant} size="md" />
          <div className="ml-3">
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-gray-900 leading-tight">{chat.participant.name}</h2>
              <i className="fas fa-lock text-[10px] text-green-500" title="End-to-end encrypted"></i>
            </div>
            <div className="flex items-center gap-1.5">
               {isTyping && <span className="flex gap-0.5 items-center">
                  <span className="w-1 h-1 bg-blue-500 rounded-full animate-bounce"></span>
                  <span className="w-1 h-1 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1 h-1 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
               </span>}
               <p className={`text-xs font-medium ${isTyping ? 'text-blue-500 italic' : 'text-gray-400'}`}>
                 {isTyping ? 'typing...' : chat.participant.status === 'online' ? 'Online' : chat.participant.lastSeen || 'Offline'}
               </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-4 relative">
          <button onClick={() => onCall('audio')} className="p-2 text-blue-500 hover:bg-blue-50 rounded-full transition-colors">
            <i className="fas fa-phone-alt text-lg"></i>
          </button>
          <button onClick={() => onCall('video')} className="p-2 text-blue-500 hover:bg-blue-50 rounded-full transition-colors">
            <i className="fas fa-video text-xl"></i>
          </button>
          <div className="relative">
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className={`p-2 rounded-full transition-colors ${showMenu ? 'bg-gray-100 text-blue-500' : 'text-gray-400 hover:bg-gray-50'}`}
            >
              <i className="fas fa-ellipsis-v"></i>
            </button>
            {showMenu && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowMenu(false)}
                ></div>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-bounce-in">
                  <button 
                    onClick={handleClear}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                  >
                    <i className="fas fa-trash-alt w-4"></i>
                    Clear Chat
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors">
                    <i className="fas fa-bell-slash w-4"></i>
                    Mute Notifications
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors">
                    <i className="fas fa-user-circle w-4"></i>
                    View Profile
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef} 
        className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar"
        onClick={() => {
          setShowReactionPicker(null);
          setShowMenu(false);
        }}
      >
        <div className="flex justify-center mb-6 mt-2">
          <div className="bg-yellow-50 border border-yellow-100 px-4 py-2 rounded-xl flex items-center gap-3 shadow-sm max-w-[90%]">
            <i className="fas fa-lock text-yellow-600 text-xs"></i>
            <p className="text-[11px] text-yellow-800 leading-tight text-center">
              Messages are end-to-end encrypted. No one outside of this chat, not even ImoClone, can read or listen to them.
            </p>
          </div>
        </div>

        {chat.messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-48 opacity-40">
            <i className="fas fa-comments text-4xl mb-2 text-gray-300"></i>
            <p className="text-xs font-medium">No messages yet</p>
          </div>
        )}

        {chat.messages.map((msg) => {
          const isMe = msg.senderId === CURRENT_USER.id;
          const hasReactions = msg.reactions && Object.keys(msg.reactions).length > 0;
          
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <div className={`relative flex items-center group ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Message Bubble */}
                <EncryptedMessage message={msg} chatId={chat.id} isMe={isMe} />

                {/* Actions (Forward & React) */}
                <div className={`opacity-0 group-hover:opacity-100 transition-opacity mx-2 flex items-center gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                   <button 
                     onClick={(e) => {
                       e.stopPropagation();
                       setShowReactionPicker(showReactionPicker === msg.id ? null : msg.id);
                     }}
                     className="w-8 h-8 rounded-full bg-white shadow-md border flex items-center justify-center text-gray-400 hover:text-blue-500 transition-all hover:scale-110"
                   >
                     <i className="far fa-smile"></i>
                   </button>
                   
                   <button 
                     onClick={(e) => {
                       e.stopPropagation();
                       handleOpenForward(msg);
                     }}
                     className="w-8 h-8 rounded-full bg-white shadow-md border flex items-center justify-center text-gray-400 hover:text-green-500 transition-all hover:scale-110"
                     title="Forward"
                   >
                     <i className="fas fa-share text-[10px]"></i>
                   </button>

                   {/* Reaction Picker Popover */}
                   {showReactionPicker === msg.id && (
                     <div className={`absolute bottom-10 ${isMe ? 'right-0' : 'left-0'} z-50 flex items-center gap-1 p-1 bg-white rounded-full shadow-xl border animate-bounce-in`}>
                       {REACTION_EMOJIS.map(emoji => {
                         const isSelected = (msg.reactions?.[emoji] as string[] | undefined)?.includes(CURRENT_USER.id);
                         return (
                           <button
                             key={emoji}
                             onClick={(e) => {
                               e.stopPropagation();
                               toggleReaction(msg.id, emoji);
                             }}
                             className={`w-9 h-9 flex items-center justify-center text-xl hover:scale-125 transition-transform rounded-full ${isSelected ? 'bg-blue-50' : ''}`}
                           >
                             {emoji}
                           </button>
                         );
                       })}
                     </div>
                   )}
                </div>
              </div>

              {/* Display Reactions */}
              {hasReactions && (
                <div className={`flex flex-wrap gap-1 mt-1 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                  {Object.entries(msg.reactions!).map(([emoji, val]) => {
                    const userIds = val as string[];
                    if (userIds.length === 0) return null;
                    const reactedByMe = userIds.includes(CURRENT_USER.id);
                    return (
                      <button
                        key={emoji}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleReaction(msg.id, emoji);
                        }}
                        className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-bold shadow-sm transition-all ${
                          reactedByMe ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-gray-100 text-gray-500'
                        }`}
                      >
                        <span>{emoji}</span>
                        <span>{userIds.length}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
        {isTyping && (
          <div className="flex justify-start animate-fade-in">
            <div className="bg-white rounded-2xl px-5 py-3 shadow-sm rounded-bl-none">
              <div className="flex gap-1.5 items-center">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              </div>
            </div>
          </div>
        )}

        {/* Video Recording Preview */}
        {isRecordingVideo && (
          <div className="flex justify-end animate-fade-in">
            <div className="relative group">
              <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-red-500 shadow-xl bg-black">
                {videoPreviewUrl ? (
                  <video src={videoPreviewUrl} autoPlay loop muted className="w-full h-full object-cover" />
                ) : (
                  <video ref={recordingPreviewRef} autoPlay muted className="w-full h-full object-cover" />
                )}
              </div>
              <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                {formatTime(recordingTime)}
              </div>
              {!videoPreviewUrl ? (
                <button 
                  onClick={stopVideoRecording}
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white text-red-600 flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                >
                  <i className="fas fa-stop"></i>
                </button>
              ) : (
                <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
                  <button 
                    onClick={cancelVideoRecording}
                    className="w-10 h-10 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center shadow-lg hover:bg-white"
                  >
                    <i className="fas fa-trash"></i>
                  </button>
                  <button 
                    onClick={sendVideoMessage}
                    className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-lg hover:bg-blue-600"
                  >
                    <i className="fas fa-paper-plane"></i>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Message Input */}
      <div className="p-4 bg-white border-t">
        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2">
          {!isRecordingVideo ? (
            <>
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
                  <button className="text-gray-500 hover:text-blue-500" onClick={startVideoRecording}>
                    <i className="fas fa-video text-lg"></i>
                  </button>
                  <button className="text-gray-500 hover:text-blue-500">
                    <i className="fas fa-microphone text-lg"></i>
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-between py-1">
              <div className="flex items-center gap-2 text-red-600 text-sm font-bold">
                <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
                Recording Video... {formatTime(recordingTime)}
              </div>
              <button onClick={cancelVideoRecording} className="text-gray-500 hover:text-red-500 font-bold text-sm">
                CANCEL
              </button>
            </div>
          )}
        </div>
      </div>

      <ForwardModal 
        isOpen={!!forwardingMessage}
        onClose={() => setForwardingMessage(null)}
        messagePreview={forwardPreviewText}
        chats={allChats}
        onForward={(targetIds) => {
          if (forwardingMessage) {
            onForwardMessage(chat.id, forwardingMessage, targetIds);
          }
        }}
      />
    </div>
  );
};
