'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Settings, X, LogOut, Camera, Play, Volume2, VolumeX, Save, Copy, Check } from 'lucide-react';
import BottomNav from '../shared/BottomNav';
import { getWeeklyPhase } from '../../lib/constants';

interface ProfileScreenProps {
  user: any;
  nav: (s: string) => void;
  posts: any[];
  onUpdateUser: (u: any) => void;
  onLogout: () => void;
}

// Reuse the Smart URL Fixer to ensure media loads correctly
const getSecureMediaUrl = (url: string) => {
  if (!url) return '';
  if (url.startsWith('blob:') || url.startsWith('data:')) return url;
  let safeUrl = url.replace('http://', 'https://');
  safeUrl = safeUrl.replace('https://localhost', 'https://dra.freeaitools.xyz');
  safeUrl = safeUrl.replace('http://localhost', 'https://dra.freeaitools.xyz');
  return safeUrl;
};

export default function ProfileScreen({ user, nav, posts = [], onUpdateUser, onLogout }: ProfileScreenProps) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [isMuted, setIsMuted] = useState(true);
  
  // Settings State
  const [editUsername, setEditUsername] = useState(user?.username || '');
  const [copied, setCopied] = useState(false);

  // Filter posts that belong to the logged-in user
  const userPosts = posts.filter(p => p.username === user?.username || p.user_id === user?.id);
  const totalVotes = userPosts.reduce((acc, curr) => acc + (Number(curr.votes) || 0), 0);
  
  const videoRef = useRef<HTMLVideoElement>(null);

  // Auto-play modal video when opened
  useEffect(() => {
    if (selectedPost && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(e => console.log(e));
    }
  }, [selectedPost]);

  const handleSaveSettings = () => {
    onUpdateUser({ ...user, username: editUsername });
    setIsSettingsOpen(false);
  };

  const handleCopyInvite = () => {
    const inviteLink = `https://dra.freeaitools.xyz/?ref=${user?.school_id}`;
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-full bg-gray-950 flex flex-col relative overflow-hidden">
      {/* HEADER */}
      <div className="pt-12 px-6 pb-6 bg-gray-900 border-b border-gray-800 flex justify-between items-start z-10 relative">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-indigo-900 rounded-full flex items-center justify-center border-2 border-indigo-500 overflow-hidden shadow-lg">
             <Camera size={24} className="text-indigo-400 opacity-50" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">@{user?.username || 'user'}</h1>
            <span className="inline-flex items-center mt-1 px-2 py-1 bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-[10px] uppercase tracking-wider rounded-md font-bold">
              {user?.campus || 'No Campus'}
            </span>
          </div>
        </div>
        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="p-3 bg-gray-800 hover:bg-gray-700 active:scale-95 transition-all rounded-full text-white shadow-md"
        >
          <Settings size={20} />
        </button>
      </div>

      {/* STATS */}
      <div className="flex px-6 py-6 space-x-6 border-b border-gray-900 bg-gray-950 z-10 relative">
        <div className="text-center flex-1">
          <div className="text-2xl font-black text-white">0</div>
          <div className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Wins</div>
        </div>
        <div className="text-center flex-1">
          <div className="text-2xl font-black text-white">{userPosts.length}</div>
          <div className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Posts</div>
        </div>
        <div className="text-center flex-1">
          <div className="text-2xl font-black text-indigo-400">{totalVotes}</div>
          <div className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Votes Got</div>
        </div>
      </div>

      {/* POST GRID */}
      <div className="flex-1 p-1 grid grid-cols-3 gap-1 overflow-y-auto pb-[90px] content-start">
        {userPosts.length === 0 ? (
           <div className="col-span-3 flex flex-col items-center justify-center py-20 text-gray-600">
              <Camera size={40} className="mb-3 opacity-20" />
              <p className="text-sm font-bold">No captures yet</p>
           </div>
        ) : (
          userPosts.map((p, i) => {
            const mediaUrl = getSecureMediaUrl(p.front_img_url || p.frontImage);
            const isVid = p.back_vid_url?.endsWith('.mp4') || p.back_vid_url?.endsWith('.webm');
            return (
              <button 
                key={p.id || i} 
                onClick={() => setSelectedPost(p)}
                className="aspect-[3/4] bg-gray-900 relative group overflow-hidden active:scale-95 transition-transform"
              >
                 <img src={mediaUrl} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt="post thumbnail" />
                 {isVid && <Play size={20} className="absolute top-2 right-2 text-white drop-shadow-md" />}
                 <div className="absolute bottom-2 left-2 text-xs font-bold text-white drop-shadow-md">
                   {p.votes} 🔥
                 </div>
              </button>
            )
          })
        )}
      </div>

      <BottomNav active="profile" nav={nav} phase={getWeeklyPhase()} />

      {/* --- POST PLAYBACK MODAL --- */}
      {selectedPost && (
        <div className="absolute inset-0 z-50 bg-black flex flex-col animate-in fade-in duration-200">
          <div className="absolute top-0 w-full z-20 pt-12 px-6 flex justify-between items-center text-white bg-gradient-to-b from-black/80 to-transparent pb-4">
            <button onClick={() => setSelectedPost(null)} className="p-2 bg-black/50 backdrop-blur-md rounded-full active:scale-95">
              <X size={24} />
            </button>
            <div className="text-sm font-bold">{selectedPost.votes} Votes</div>
          </div>

          <div className="flex-1 relative">
            <video 
              ref={videoRef}
              src={getSecureMediaUrl(selectedPost.back_vid_url || selectedPost.backVideoImage)} 
              className="w-full h-full object-cover"
              loop playsInline muted={isMuted}
              onClick={() => setIsMuted(!isMuted)}
            />
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className="absolute top-28 right-4 p-2 bg-black/50 backdrop-blur-md rounded-full text-white z-20 transition-transform active:scale-95"
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <div className="absolute top-28 left-4 w-28 h-36 rounded-xl overflow-hidden border-2 border-white shadow-lg bg-black z-10 pointer-events-none">
              <img src={getSecureMediaUrl(selectedPost.front_img_url || selectedPost.frontImage)} alt="reaction" className="w-full h-full object-cover" />
            </div>
            <div className="absolute bottom-8 left-4 right-4 z-10 text-white pointer-events-none">
              <p className="text-sm text-gray-100 drop-shadow-md">{selectedPost.caption}</p>
            </div>
          </div>
        </div>
      )}

      {/* --- SETTINGS MODAL --- */}
      <div className={`absolute inset-0 z-50 bg-gray-950 flex flex-col transition-transform duration-300 ease-in-out ${isSettingsOpen ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="pt-12 px-6 pb-4 border-b border-gray-900 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Settings</h2>
          <button onClick={() => setIsSettingsOpen(false)} className="text-gray-400 p-2"><X size={24} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Profile Picture Placeholder */}
          <div className="flex flex-col items-center justify-center">
             <div className="w-24 h-24 bg-gray-900 rounded-full flex items-center justify-center border-2 border-gray-800 mb-3">
               <Camera size={32} className="text-gray-600" />
             </div>
             <p className="text-xs text-gray-500">Tap to change (Coming soon)</p>
          </div>

          {/* Edit Form */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Username</label>
              <input 
                type="text" 
                value={editUsername}
                onChange={(e) => setEditUsername(e.target.value)}
                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
            
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Your Campus</label>
              <input 
                type="text" 
                value={user?.campus || ''}
                disabled
                className="w-full bg-gray-900/50 border border-gray-800 rounded-xl px-4 py-3 text-gray-500 opacity-70"
              />
              <p className="text-[10px] text-gray-600 mt-1">Campus cannot be changed after joining.</p>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Invite Code</label>
              <div className="flex space-x-2">
                <input 
                  type="text" 
                  value={user?.invite_code || 'N/A'}
                  disabled
                  className="flex-1 bg-gray-900/50 border border-gray-800 rounded-xl px-4 py-3 text-gray-300 font-mono tracking-widest"
                />
                <button 
                  onClick={handleCopyInvite}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 rounded-xl flex items-center justify-center transition-colors active:scale-95"
                >
                  {copied ? <Check size={20} /> : <Copy size={20} />}
                </button>
              </div>
            </div>
          </div>

          <button 
            onClick={handleSaveSettings}
            className="w-full bg-white text-black font-bold py-4 rounded-xl flex justify-center items-center active:scale-95 transition-transform mt-4"
          >
            <Save size={20} className="mr-2" /> Save Changes
          </button>
        </div>

        <div className="p-6 border-t border-gray-900 pb-safe">
          <button 
            onClick={onLogout}
            className="w-full bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500/20 font-bold py-4 rounded-xl flex justify-center items-center active:scale-95 transition-transform"
          >
            <LogOut size={20} className="mr-2" /> Log Out
          </button>
        </div>
      </div>
    </div>
  );
}