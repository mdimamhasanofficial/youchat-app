
import React, { useState, useRef } from 'react';

interface VideoMessagePlayerProps {
  src: string;
  isMe: boolean;
}

export const VideoMessagePlayer: React.FC<VideoMessagePlayerProps> = ({ src, isMe }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div 
      className={`relative w-48 h-48 rounded-full overflow-hidden border-4 shadow-md cursor-pointer group ${
        isMe ? 'border-blue-400' : 'border-white'
      }`}
      onClick={togglePlay}
    >
      <video
        ref={videoRef}
        src={src}
        className="w-full h-full object-cover"
        loop
        playsInline
        onEnded={() => setIsPlaying(false)}
      />
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
          <div className="w-12 h-12 rounded-full bg-white/80 flex items-center justify-center text-blue-600 shadow-lg">
            <i className="fas fa-play ml-1"></i>
          </div>
        </div>
      )}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="bg-black/50 text-white text-[10px] px-2 py-1 rounded-full backdrop-blur-sm">
          {isPlaying ? 'Tap to pause' : 'Tap to play'}
        </span>
      </div>
    </div>
  );
};
