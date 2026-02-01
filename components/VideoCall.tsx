
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { User } from '../types';
import { geminiService, decode, decodeAudioData, encode } from '../services/geminiService';
import { LiveServerMessage, Blob } from '@google/genai';

interface VideoCallProps {
  user: User;
  onClose: () => void;
}

export const VideoCall: React.FC<VideoCallProps> = ({ user, onClose }) => {
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [status, setStatus] = useState('Connecting...');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const startCall = useCallback(async () => {
    try {
      setErrorMsg(null);
      // Determine what devices are available to avoid "Requested device not found"
      const devices = await navigator.mediaDevices.enumerateDevices();
      const hasAudio = devices.some(device => device.kind === 'audioinput');
      const hasVideo = devices.some(device => device.kind === 'videoinput');

      if (!hasAudio && !hasVideo) {
        throw new Error('No camera or microphone found on this device.');
      }

      const constraints = {
        audio: hasAudio,
        video: hasVideo
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (videoRef.current && hasVideo) {
        videoRef.current.srcObject = stream;
      } else if (!hasVideo) {
        setIsVideoOff(true);
      }

      if (hasAudio) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      }
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      const sessionPromise = geminiService.connectLive({
        onopen: () => {
          setStatus('In Call');
          setIsActive(true);
          
          if (hasAudio && audioContextRef.current) {
            const source = audioContextRef.current.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              if (isMuted) return;
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
              
              const pcmBlob: Blob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then(s => s.sendRealtimeInput({ media: pcmBlob }));
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current.destination);
          }
        },
        onmessage: async (message: LiveServerMessage) => {
          const audioBase64 = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (audioBase64 && outputAudioContextRef.current) {
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current.currentTime);
            const buffer = await decodeAudioData(decode(audioBase64), outputAudioContextRef.current, 24000, 1);
            const source = outputAudioContextRef.current.createBufferSource();
            source.buffer = buffer;
            source.connect(outputAudioContextRef.current.destination);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            sourcesRef.current.add(source);
            source.onended = () => sourcesRef.current.delete(source);
          }
          
          if (message.serverContent?.interrupted) {
            sourcesRef.current.forEach(s => s.stop());
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }
        },
        onerror: (e: any) => {
          console.error("Live Error:", e);
          setStatus('Error');
          setErrorMsg('AI connection failed.');
        },
        onclose: () => setStatus('Call ended')
      });

      sessionRef.current = await sessionPromise;
    } catch (err: any) {
      console.error("Failed to start call:", err);
      setStatus('Failed');
      setErrorMsg(err.message || 'Could not access camera or microphone.');
    }
  }, [isMuted]);

  useEffect(() => {
    startCall();
    return () => {
      if (sessionRef.current) sessionRef.current.close();
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-gray-900 z-50 flex flex-col items-center justify-between p-6 overflow-hidden">
      <div className="w-full flex justify-between items-center text-white">
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full">
          <i className="fas fa-chevron-down text-xl"></i>
        </button>
        <div className="text-center">
          <h2 className="text-xl font-bold">{user.name}</h2>
          <p className={`text-sm ${errorMsg ? 'text-red-400' : 'text-gray-400'}`}>{errorMsg || status}</p>
        </div>
        <div className="w-10"></div>
      </div>

      <div className="relative w-full max-w-2xl flex-1 my-6 bg-gray-800 rounded-3xl overflow-hidden shadow-2xl flex items-center justify-center">
        {/* Remote User Content */}
        <div className="flex flex-col items-center justify-center text-center p-6">
          <div className="relative">
            <img src={user.avatar} className="w-32 h-32 md:w-48 md:h-48 rounded-full border-4 border-blue-500/50 object-cover shadow-2xl" alt="" />
            <div className="absolute -inset-2 border-2 border-blue-500/30 rounded-full animate-ping opacity-20"></div>
          </div>
          <div className="mt-8">
            <h3 className="text-white text-2xl font-bold mb-2">{user.name}</h3>
            {!errorMsg && <div className="text-blue-400 font-medium animate-pulse">Connected to AI Voice Session</div>}
            {errorMsg && <p className="text-red-400 text-sm mt-2">{errorMsg}</p>}
          </div>
        </div>

        {/* Local Video Preview (Picture in Picture style) */}
        {!isVideoOff && !errorMsg && (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="absolute bottom-4 right-4 w-32 md:w-48 aspect-[3/4] bg-black rounded-2xl object-cover border-2 border-white/20 shadow-xl"
          />
        )}
      </div>

      <div className="flex gap-6 md:gap-8 items-center pb-4">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${isMuted ? 'bg-red-500 shadow-lg shadow-red-900/30' : 'bg-gray-700 hover:bg-gray-600'}`}
          title={isMuted ? "Unmute" : "Mute"}
        >
          <i className={`fas ${isMuted ? 'fa-microphone-slash' : 'fa-microphone'} text-white text-xl`}></i>
        </button>
        
        <button 
          onClick={onClose}
          className="w-16 h-16 md:w-20 md:h-20 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center transition-all shadow-xl shadow-red-900/40 transform hover:scale-105 active:scale-95"
          title="End Call"
        >
          <i className="fas fa-phone-slash text-white text-2xl md:text-3xl rotate-[135deg]"></i>
        </button>

        <button 
          onClick={() => setIsVideoOff(!isVideoOff)}
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${isVideoOff ? 'bg-red-500 shadow-lg shadow-red-900/30' : 'bg-gray-700 hover:bg-gray-600'}`}
          title={isVideoOff ? "Turn Camera On" : "Turn Camera Off"}
        >
          <i className={`fas ${isVideoOff ? 'fa-video-slash' : 'fa-video'} text-white text-xl`}></i>
        </button>
      </div>
    </div>
  );
};
