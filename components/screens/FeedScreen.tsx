'use client';
import React, { useState, useEffect, useRef } from 'react';
import { ArrowUp, MessageCircle, Share2, MapPin, Volume2, VolumeX, AlertTriangle, RefreshCcw, Loader2, Camera } from 'lucide-react';
import BottomNav from '../shared/BottomNav';
import { getWeeklyPhase, API_BASE_URL } from '../../lib/constants';

interface FeedScreenProps {
  posts: any[];
  setPosts: (posts: any[]) => void;
  nav: (s: string) => void;
  user: any;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

// --- SMART URL FIXER ---
// Forces HTTPS and corrects accidental localhost URLs from the backend
const getSecureMediaUrl = (url: string) => {
  if (!url) return '';
  if (url.startsWith('blob:') || url.startsWith('data:')) return url; // Allow local preview blobs
  
  let safeUrl = url.replace('http://', 'https://');
  safeUrl = safeUrl.replace('https://localhost', 'https://dra.freeaitools.xyz');
  safeUrl = safeUrl.replace('http://localhost', 'https://dra.freeaitools.xyz');
  return safeUrl;
};

// --- INDIVIDUAL POST COMPONENT ---
const FeedPostItem = ({ post, isActive, isPreloaded, handleVote, user }: any) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    if (!videoRef.current) return;
    if (isActive) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch((e) => console.log('Playback error:', e));
    } else {
      videoRef.current.pause();
    }
  }, [isActive]);

  // Apply the URL Fixer
  const backMedia = getSecureMediaUrl(post.back_vid_url || post.backVideoImage);
  const frontMedia = getSecureMediaUrl(post.front_img_url || post.frontImage);
  const userName = post.username || post.phone || post.user || 'yoller';
  
  const isVideo = backMedia && (backMedia.endsWith('.mp4') || backMedia.endsWith('.webm') || backMedia.startsWith('blob:'));

  return (
    <div className="h-full w-full snap-start relative bg-gray-900 flex-shrink-0">
      {isVideo ? (
        isPreloaded ? (
          <video
            ref={videoRef}
            src={backMedia}
            loop
            muted={isMuted}
            playsInline
            preload="auto"
            className="w-full h-full object-cover cursor-pointer"
            onClick={() => setIsMuted(!isMuted)}
          />
        ) : (
          <div className="w-full h-full bg-gray-800 flex items-center justify-center">
             <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )
      ) : (
        <img src={backMedia || frontMedia} alt="background" className="w-full h-full object-cover" />
      )}

      {isVideo && (
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className="absolute top-28 right-4 p-2 bg-black/50 backdrop-blur-md rounded-full text-white z-20 transition-transform active:scale-95"
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      )}
      
      <div className="absolute top-28 left-4 w-28 h-36 rounded-xl overflow-hidden border-2 border-white shadow-lg bg-black z-10 pointer-events-none">
        <img src={frontMedia} alt="reaction" className="w-full h-full object-cover" />
      </div>

      <div className="absolute right-4 bottom-24 flex flex-col items-center space-y-6 z-10">
        <button className="flex flex-col items-center group" onClick={() => handleVote(post.id)}>
          <div className={`p-3 rounded-full backdrop-blur-sm transition-colors ${post.isVoted ? 'bg-indigo-600 text-white' : 'bg-gray-800/80 text-white group-hover:bg-gray-700'}`}>
            <ArrowUp size={28} className={post.isVoted ? 'animate-bounce' : ''} />
          </div>
          <span className={`text-xs font-bold mt-1 drop-shadow-md ${post.isVoted ? 'text-indigo-400' : 'text-white'}`}>{post.votes}</span>
        </button>
        <button className="flex flex-col items-center">
          <div className="p-3 rounded-full bg-gray-800/60 backdrop-blur-sm text-white">
            <MessageCircle size={28} />
          </div>
          <span className="text-xs font-bold mt-1 drop-shadow-md text-white">12</span>
        </button>
        <button className="flex flex-col items-center">
          <div className="p-3 rounded-full bg-gray-800/60 backdrop-blur-sm text-white">
            <Share2 size={28} />
          </div>
        </button>
      </div>

      <div className="absolute bottom-20 left-4 right-20 z-10 text-white pointer-events-none">
        <div className="flex items-center space-x-2 mb-2">
          <h3 className="font-bold text-lg drop-shadow-md">@{userName}</h3>
          <span className="bg-white/20 backdrop-blur-sm text-[10px] px-2 py-0.5 rounded-sm">Freshman</span>
          <span className="text-xs text-gray-300 drop-shadow-md flex items-center"><MapPin size={10} className="mr-0.5"/>{post.campus || user?.campus || 'Campus'}</span>
        </div>
        <p className="text-sm text-gray-100 drop-shadow-md line-clamp-2">{post.caption}</p>
      </div>
    </div>
  );
};

// --- MAIN FEED SCREEN ---
export default function FeedScreen({ posts, setPosts, nav, user, isLoading, error, onRetry }: FeedScreenProps) {
  const phase = getWeeklyPhase();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const index = Math.round(scrollRef.current.scrollTop / scrollRef.current.clientHeight);
    if (index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  const handleVote = (id: string | number) => {
    if (!phase.canVote) {
       alert("Voting is only allowed on Thursday & Friday!");
       return;
    }

    fetch(`${API_BASE_URL}?action=vote`, {
      method: 'POST',
      body: JSON.stringify({ post_id: id })
    }).catch(() => {});

    setPosts(posts.map(p => {
      if (p.id === id) {
        return { ...p, isVoted: !p.isVoted, votes: p.isVoted ? p.votes - 1 : p.votes + 1 };
      }
      return p;
    }));
  };

  return (
    <div className="h-full relative bg-black">
      <div className="absolute top-0 w-full z-20 pt-12 pb-4 px-4 bg-gradient-to-b from-black/80 to-transparent flex justify-between items-start pointer-events-none text-white">
        <div>
          <span className="bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-sm mb-1 inline-block uppercase">YO-BEAST ENGINE</span>
          <h2 className="text-lg font-bold shadow-black drop-shadow-md leading-tight">Craziest Study Spot 📚</h2>
        </div>
        <div className="text-right flex flex-col items-end">
          <span className={`text-xs font-bold drop-shadow-md px-2 py-1 rounded-md ${phase.canVote ? 'bg-yellow-500 text-black' : 'bg-gray-800 text-white'}`}>
            {phase.name}
          </span>
          <p className="text-[10px] text-gray-300 drop-shadow-md mt-1">{phase.desc}</p>
        </div>
      </div>

      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar pb-[70px]"
      >
        {/* 1. LOADING STATE */}
        {isLoading ? (
           <div className="h-full flex flex-col items-center justify-center text-gray-500">
             <Loader2 size={40} className="animate-spin mb-4 text-indigo-500" />
             <p className="font-bold">Loading feed...</p>
           </div>
        ) : 
        
        /* 2. ERROR STATE */
        error ? (
           <div className="h-full flex flex-col items-center justify-center text-center px-6">
             <AlertTriangle size={48} className="text-red-500 mb-4" />
             <p className="text-red-400 font-bold text-lg mb-2">Connection Error</p>
             <p className="text-gray-400 text-sm mb-8">{error}</p>
             <button 
                onClick={onRetry} 
                className="flex items-center bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-full font-bold transition-transform active:scale-95 shadow-lg"
             >
               <RefreshCcw size={18} className="mr-2" /> Try Again
             </button>
           </div>
        ) : 
        
        /* 3. EMPTY STATE */
        posts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-500 px-6 text-center">
             <Camera size={48} className="mb-4 opacity-30" />
             <p className="font-bold text-white mb-2 text-lg">No posts yet!</p>
             <p className="text-sm">Be the first to capture the moment on your campus.</p>
          </div>
        ) : (

        /* 4. SUCCESS STATE */
        posts.map((post, index) => (
          <FeedPostItem 
            key={post.id}
            post={post}
            isActive={index === activeIndex} 
            isPreloaded={Math.abs(index - activeIndex) <= 5} 
            handleVote={handleVote}
            user={user}
          />
        )))}
      </div>

      <BottomNav active="feed" nav={nav} phase={phase} />
    </div>
  );
}