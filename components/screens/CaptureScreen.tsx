'use client';
import React, { useState, useEffect, useRef } from 'react';
import { X, Camera, Video, AlertCircle } from 'lucide-react';

interface CaptureScreenProps {
  nav: (screen: string) => void;
  onComplete: (media: any) => void;
}

export default function CaptureScreen({ nav, onComplete }: CaptureScreenProps) {
  const [step, setStep] = useState('front');
  const [isRecording, setIsRecording] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  
  // NEW: State to hold the transition illusion
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunks = useRef<BlobPart[]>([]);

  const [mediaObj, setMediaObj] = useState<{ front: string | null; back: Blob | null }>({ 
    front: null, 
    back: null 
  });

  useEffect(() => {
    startCamera('user');
    return () => stopCamera();
  }, []);

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null; 
    }
  };

  const startCamera = async (facingMode: 'user' | 'environment') => {
    stopCamera(); 
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode }, 
        audio: true 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setErrorMsg('');
      }
      return stream;
    } catch (err: any) {
      console.error(err);
      if (err.name === 'NotAllowedError') {
        setErrorMsg('Please allow Camera and Microphone permissions in settings.');
      } else {
        setErrorMsg('Camera hardware busy. Try restarting the app.');
      }
      return null;
    }
  };

  const handleCapture = async () => {
    if (step === 'front') {
      if (!videoRef.current) return;
      
      // 1. Capture Front Image
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.drawImage(videoRef.current, 0, 0);
      const imgData = canvas.toDataURL('image/jpeg', 0.8);
      
      setMediaObj({ ...mediaObj, front: imgData });
      setIsTransitioning(true); // Freeze the image on screen
      
      // Stop front camera immediately to free up the hardware
      stopCamera();
      setStep('back');
      
      // 2. Wait 250ms (absolute minimum for Android hardware reset)
      setTimeout(async () => {
        const backStream = await startCamera('environment');
        if (backStream) {
          setIsTransitioning(false); // Drop the illusion, hardware is ready!
          startRecording(backStream, imgData);
        } else {
          setIsTransitioning(false);
        }
      }, 250); 
    }
  };

  const startRecording = (stream: MediaStream, frontImg: string) => {
    setIsRecording(true);
    recordedChunks.current = [];
    
    try {
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunks.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const videoBlob = new Blob(recordedChunks.current, { type: 'video/webm' });
        stopCamera();
        onComplete({ front: frontImg, back: videoBlob });
      };

      mediaRecorder.start();

      // 3-Second Timer
      let currentProgress = 0;
      const interval = setInterval(() => {
        currentProgress += (100 / (3000 / 60)); 
        setProgress(currentProgress);
        
        if (currentProgress >= 100) {
          clearInterval(interval);
          mediaRecorder.stop();
          setIsRecording(false);
        }
      }, 60);

    } catch (e) {
      setErrorMsg('Video recording not supported on this device.');
    }
  };

  return (
    <div className="h-full bg-black relative flex flex-col">
      <div className="absolute top-0 w-full z-40 pt-12 px-6 flex justify-between items-center text-white">
        <button onClick={() => { stopCamera(); nav('feed'); }}><X size={28} /></button>
        <div className={`bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold flex items-center ${step === 'back' ? 'text-red-500' : 'text-white'}`}>
          {step === 'front' ? <Camera size={14} className="mr-2"/> : <Video size={14} className="mr-2 animate-pulse" />}
          {step === 'front' ? '1. Face Reaction' : '2. Context Video (3s)'}
        </div>
        <div className="w-7"></div>
      </div>

      <div className="flex-1 relative bg-gray-900 overflow-hidden flex items-center justify-center">
        {errorMsg ? (
           <div className="text-center p-8">
             <AlertCircle size={48} className="mx-auto mb-4 text-red-500"/>
             <p className="text-sm text-red-400 font-bold">{errorMsg}</p>
           </div>
        ) : (
           <video ref={videoRef} autoPlay playsInline muted={step === 'front'} className="w-full h-full object-cover" />
        )}

        {/* THE ILLUSION: Full screen frozen image while transitioning, then shrinks to PiP */}
        {mediaObj.front && (
           <div className={`absolute border-2 border-white overflow-hidden bg-black z-30 transition-all duration-300 ease-in-out ${
             isTransitioning 
               ? 'inset-0 w-full h-full rounded-none border-none' // Full screen freeze
               : 'top-28 left-6 w-24 h-32 rounded-xl shadow-lg' // PiP corner
           }`}>
              <img src={mediaObj.front} className="w-full h-full object-cover" alt="Front Capture" />
           </div>
        )}
      </div>

      <div className="h-40 bg-black flex flex-col items-center justify-center pb-8 relative z-20">
        <button 
          onClick={handleCapture}
          disabled={step === 'back'}
          className="relative w-20 h-20 rounded-full border-4 border-white flex items-center justify-center focus:outline-none transition-transform active:scale-95 disabled:opacity-50"
        >
          {isRecording && (
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="46" fill="none" stroke="#ef4444" strokeWidth="8" strokeDasharray={`${progress * 2.89} 289`} className="transition-all duration-75 ease-linear" />
            </svg>
          )}
          <div className={`transition-all ${step === 'back' ? 'w-10 h-10 bg-red-500 rounded-full' : 'w-14 h-14 bg-white rounded-full'} ${isRecording ? 'scale-75 rounded-sm' : ''}`} />
        </button>
      </div>
    </div>
  );
}