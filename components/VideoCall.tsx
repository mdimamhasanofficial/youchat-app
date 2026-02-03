
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { User } from '../types';
import { geminiService, decode, decodeAudioData, encode } from '../services/geminiService';
import { LiveServerMessage, Blob } from '@google/genai';
import { Avatar } from './Avatar';

interface VideoCallProps {
  user: User;
  onClose: () => void;
}

export const VideoCall: React.FC<VideoCallProps> = ({ user, onClose }) => {
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [status, setStatus] = useState('Connecting...');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const frameIntervalRef = useRef<number | null>(null);
  const durationIntervalRef = useRef<number | null>(null);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const blobToBase64 = (blob: Uint8Array | globalThis.Blob): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      if (blob instanceof globalThis.Blob) {
        reader.readAsDataURL(blob);
      } else {
        reader.readAsDataURL(new globalThis.Blob([blob]));
      }
    });
  };

  const cleanupResources = () => {
    if (sessionRef.current) sessionRef.current.close();
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
    if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);
    if (cameraStreamRef.current) cameraStreamRef.current.getTracks().forEach(t => t.stop());
    if (screenStreamRef.current) screenStreamRef.current.getTracks().forEach(t => t.stop());
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
  };

  const startCall = useCallback(async () => {
    try {
      setErrorMsg(null);
      setIsEnded(false);
      setDuration(0);
      setStatus('Connecting...');
      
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
      cameraStreamRef.current = stream;
      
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
          
          // Start Duration Timer
          durationIntervalRef.current = window.setInterval(() => {
            setDuration(prev => prev + 1);
          }, 1000);

          // Audio Input Streaming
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

          // Video Frame Perception Streaming (Multimodal)
          frameIntervalRef.current = window.setInterval(() => {
            if (videoRef.current && canvasRef.current && sessionRef.current && !isVideoOff) {
              const video = videoRef.current;
              const canvas = canvasRef.current;
              const ctx = canvas.getContext('2d');
              
              if (ctx && video.videoWidth > 0) {
                canvas.width = video.videoWidth / 2;
                canvas.height = video.videoHeight / 2;
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                
                canvas.toBlob(async (blob) => {
                  if (blob) {
                    const base64Data = await blobToBase64(blob);
                    sessionPromise.then(s => {
                      s.sendRealtimeInput({
                        media: { data: base64Data, mimeType: 'image/jpeg' }
                      });
                    });
                  }
                }, 'image/jpeg', 0.6);
              }
            }
          }, 1000);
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
        onclose: () => {
          handleEndCall();
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err: any) {
      console.error("Failed to start call:", err);
      setStatus('Failed');
      setErrorMsg(err.message || 'Could not access camera or microphone.');
    }
  }, [isMuted, isVideoOff]);

  const handleEndCall = () => {
    cleanupResources();
    setIsActive(false);
    setIsEnded(true);
    setStatus('Call Ended');
  };

  const toggleScreenShare = async () => {
    try {
      if (isScreenSharing) {
        if (screenStreamRef.current) {
          screenStreamRef.current.getTracks().forEach(t => t.stop());
          screenStreamRef.current = null;
        }
        if (videoRef.current && cameraStreamRef.current) {
          videoRef.current.srcObject = cameraStreamRef.current;
        }
        setIsScreenSharing(false);
      } else {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false
        });
        screenStreamRef.current = screenStream;
        if (videoRef.current) {
          videoRef.current.srcObject = screenStream;
        }
        setIsScreenSharing(true);

        screenStream.getTracks()[0].onended = () => {
          setIsScreenSharing(false);
          if (videoRef.current && cameraStreamRef.current) {
            videoRef.current.srcObject = cameraStreamRef.current;
          }
        };
      }
    } catch (err) {
      console.error("Screen share failed:", err);
    }
  };

  useEffect(() => {
    startCall();
    return cleanupResources;
  }, []);

  if (isEnded) {
    return (
      <div className="fixed inset-0 bg-slate-900 z-50 flex flex-col items-center justify-center p-8 animate-fade-in overflow-hidden">
        {/* Background Decor */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-[120px]"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
          <div className="relative mb-8 animate-bounce-in">
             <Avatar user={user} size="xl" showStatus={false} />
             <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border-4 border-slate-900 shadow-xl">
               <i className="fas fa-phone-slash text-red-400 text-sm"></i>
             </div>
          </div>

          <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Call Ended</h2>
          <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs mb-8">Summary of your session</p>

          <div className="w-full bg-white/5 backdrop-blur-md rounded-[32px] p-8 border border-white/10 shadow-2xl mb-12">
            <div className="flex flex-col gap-6">
              <div className="flex justify-between items-center px-4">
                <span className="text-slate-400 text-sm font-medium">Duration</span>
                <span className="text-white text-xl font-black font-mono">{formatDuration(duration)}</span>
              </div>
              <div className="h-[1px] bg-white/5"></div>
              <div className="flex justify-between items-center px-4">
                <span className="text-slate-400 text-sm font-medium">Participant</span>
                <span className="text-white text-sm font-bold">{user.name}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col w-full gap-4">
            <button 
              onClick={startCall}
              className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-[24px] font-black text-lg shadow-xl shadow-blue-900/40 transition-all active:scale-95 flex items-center justify-center gap-3"
            >
              <i className="fas fa-redo-alt text-sm"></i>
              CALL BACK
            </button>
            <button 
              onClick={onClose}
              className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-[24px] font-bold text-sm transition-all flex items-center justify-center gap-3"
            >
              CLOSE
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gray-900 z-50 flex flex-col items-center justify-between p-6 overflow-hidden">
      <canvas ref={canvasRef} className="hidden" />
      
      <div className="w-full flex justify-between items-center text-white relative z-10">
        <button onClick={handleEndCall} className="p-2 hover:bg-white/10 rounded-full transition-colors">
          <i className="fas fa-chevron-down text-xl"></i>
        </button>
        <div className="text-center">
          <h2 className="text-xl font-bold">{user.name}</h2>
          <div className="flex items-center justify-center gap-2 mt-1">
             <p className={`text-xs ${errorMsg ? 'text-red-400' : 'text-gray-400'}`}>
               {errorMsg || status}
             </p>
             {isActive && (
               <span className="text-xs font-mono text-blue-400 font-bold">
                 • {formatDuration(duration)}
               </span>
             )}
          </div>
        </div>
        <div className="w-10"></div>
      </div>

      <div className="relative w-full max-w-4xl flex-1 my-6 bg-gray-800 rounded-3xl overflow-hidden shadow-2xl flex items-center justify-center">
        {/* Remote User Content */}
        <div className={`flex flex-col items-center justify-center text-center p-6 transition-opacity duration-500 ${isScreenSharing ? 'opacity-20' : 'opacity-100'}`}>
          <div className="relative">
            <img src={user.avatar} className="w-32 h-32 md:w-48 md:h-48 rounded-full border-4 border-blue-500/50 object-cover shadow-2xl" alt="" />
            <div className={`absolute -inset-2 border-2 border-blue-500/30 rounded-full ${isActive ? 'animate-ping' : ''} opacity-20`}></div>
          </div>
          <div className="mt-8">
            <h3 className="text-white text-2xl font-bold mb-2">{user.name}</h3>
            {!errorMsg && <div className="text-blue-400 font-medium animate-pulse">Connected to AI Voice Session</div>}
            {errorMsg && <p className="text-red-400 text-sm mt-2">{errorMsg}</p>}
          </div>
        </div>

        {/* Local Video Preview / Screen Share Content */}
        {!isVideoOff && !errorMsg && (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className={`absolute transition-all duration-500 shadow-xl border-2 border-white/20 object-cover ${
              isScreenSharing 
              ? 'inset-0 w-full h-full rounded-none' 
              : 'bottom-4 right-4 w-32 md:w-48 aspect-[3/4] rounded-2xl'
            }`}
          />
        )}
        
        {isScreenSharing && (
          <div className="absolute top-4 left-4 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-2 shadow-lg z-10">
            <i className="fas fa-desktop animate-pulse"></i>
            Sharing Screen
          </div>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-4 md:gap-8 items-center pb-4 relative z-10">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all ${isMuted ? 'bg-red-500 shadow-lg shadow-red-900/30' : 'bg-gray-700 hover:bg-gray-600'}`}
          title={isMuted ? "Unmute" : "Mute"}
        >
          <i className={`fas ${isMuted ? 'fa-microphone-slash' : 'fa-microphone'} text-white text-lg md:text-xl`}></i>
        </button>

        <button 
          onClick={toggleScreenShare}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all ${isScreenSharing ? 'bg-blue-500 shadow-lg shadow-blue-900/30' : 'bg-gray-700 hover:bg-gray-600'}`}
          title={isScreenSharing ? "Stop Sharing" : "Share Screen"}
        >
          <i className={`fas fa-desktop text-white text-lg md:text-xl`}></i>
        </button>
        
        <button 
          onClick={handleEndCall}
          className="w-16 h-16 md:w-20 md:h-20 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center transition-all shadow-xl shadow-red-900/40 transform hover:scale-105 active:scale-95"
          title="End Call"
        >
          <i className="fas fa-phone-slash text-white text-2xl md:text-3xl rotate-[135deg]"></i>
        </button>

        <button 
          onClick={() => setIsVideoOff(!isVideoOff)}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all ${isVideoOff ? 'bg-red-500 shadow-lg shadow-red-900/30' : 'bg-gray-700 hover:bg-gray-600'}`}
          title={isVideoOff ? "Turn Camera On" : "Turn Camera Off"}
        >
          <i className={`fas ${isVideoOff ? 'fa-video-slash' : 'fa-video'} text-white text-lg md:text-xl`}></i>
        </button>
      </div>
    </div>
  );
};
