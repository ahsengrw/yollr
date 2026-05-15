'use client';
import React from 'react';
import { Home, Trophy, Camera, User, Target } from 'lucide-react';

export default function BottomNav({ active, nav, phase = { canSubmit: true, name: '' } }: { active: string, nav: (s: string) => void, phase?: { canSubmit: boolean, name?: string } }) {
  const handleCaptureClick = () => {
    if (!phase.canSubmit) {
       alert(`Submissions are closed! ${phase.name} is currently active.`);
       return;
    }
    nav('capture');
  };

  return (
    <div className="absolute bottom-0 w-full bg-gray-950/90 backdrop-blur-lg border-t border-gray-800 pb-safe z-50">
      <div className="flex justify-around items-center h-16 px-4">
        <button onClick={() => nav('feed')} className={`flex flex-col items-center justify-center w-16 h-full transition-colors ${active === 'feed' ? 'text-white' : 'text-gray-500'}`}>
          <Home size={24} className={active === 'feed' ? 'fill-current' : ''} />
          <span className="text-[10px] mt-1 font-medium">Feed</span>
        </button>
        
        <button onClick={() => nav('leaderboard')} className={`flex flex-col items-center justify-center w-16 h-full transition-colors ${active === 'leaderboard' ? 'text-white' : 'text-gray-500'}`}>
          <Trophy size={24} className={active === 'leaderboard' ? 'fill-current text-yellow-400' : ''} />
          <span className="text-[10px] mt-1 font-medium">Ranks</span>
        </button>

        <div className="relative -top-5">
          <button 
            onClick={handleCaptureClick} 
            className={`w-14 h-14 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.5)] border-4 border-gray-950 transform transition hover:scale-105 active:scale-95 ${phase.canSubmit ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-400'}`}
          >
            <Camera size={24} />
          </button>
        </div>
        
        {/* NEW CHALLENGE BUTTON (Replaced the empty spacer) */}
        <button onClick={() => nav('challenge')} className={`flex flex-col items-center justify-center w-16 h-full transition-colors ${active === 'challenge' ? 'text-white' : 'text-gray-500'}`}>
          <Target size={24} className={active === 'challenge' ? 'text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]' : ''} />
          <span className="text-[10px] mt-1 font-medium">Mission</span>
        </button>

        <button onClick={() => nav('profile')} className={`flex flex-col items-center justify-center w-16 h-full transition-colors ${active === 'profile' ? 'text-white' : 'text-gray-500'}`}>
          <User size={24} className={active === 'profile' ? 'fill-current' : ''} />
          <span className="text-[10px] mt-1 font-medium">Profile</span>
        </button>
      </div>
    </div>
  );
}