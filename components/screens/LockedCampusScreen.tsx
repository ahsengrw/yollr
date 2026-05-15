'use client';
import React, { useState, useEffect } from 'react';
import { Lock, Unlock, MessageCircle, Check } from 'lucide-react';
import { API_BASE_URL } from '../../lib/constants';

export default function LockedCampusScreen({ school, user, onUnlock }: { school: any; user?: any; onUnlock: () => void }) {
  const [userCount, setUserCount] = useState(school?.student_count || 0); 
  const [showToast, setShowToast] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const GOAL = 50;

  // Poll the backend every 3 seconds to get the live count of users who joined
  useEffect(() => {
    if (!school?.id || unlocked) return;

    const fetchLiveCount = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}?action=school_status&school_id=${school.id}`);
        const data = await res.json();
        
        if (data.success) {
          setUserCount(data.student_count);
          
          // If the real count hits the goal, unlock the campus!
          if (data.student_count >= GOAL) {
            setUnlocked(true);
            setTimeout(onUnlock, 2000); 
          }
        }
      } catch (err) {
        console.error("Failed to fetch live school status", err);
      }
    };

    // Fetch immediately on mount, then poll every 3 seconds
    fetchLiveCount();
    const interval = setInterval(fetchLiveCount, 3000);

    return () => clearInterval(interval);
  }, [school?.id, unlocked, onUnlock]);

  const handleInvite = () => {
    // Generate the real invite link
    const inviteLink = `https://dra.freeaitools.xyz/?ref=${school?.id || 1}`;
    
    if (navigator.share) {
       navigator.share({
         title: 'Unlock our Campus!',
         text: `Help me unlock ${school?.name} on Yollr! We need ${GOAL} students.`,
         url: inviteLink
       }).catch(console.error);
    } else {
       // Fallback for devices/browsers that don't support native sharing (copies to clipboard)
       navigator.clipboard.writeText(inviteLink);
       setShowToast(true);
       setTimeout(() => setShowToast(false), 3000);
    }
  };

  const progressPercent = Math.min((userCount / GOAL) * 100, 100);

  if (unlocked) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-indigo-600 p-6 text-center transition-all duration-500">
        <Unlock size={80} className="text-white mb-6 animate-bounce" />
        <h2 className="text-4xl font-black mb-2 uppercase">{school?.name} UNLOCKED!</h2>
        <p className="text-indigo-200 text-lg">Taking you to the feed...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-950 p-6 relative">
      {showToast && (
        <div className="absolute top-12 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-4 py-2 rounded-full shadow-lg text-xs font-semibold z-50 whitespace-nowrap flex items-center">
          <Check size={14} className="text-green-400 mr-2" />
          Link Copied to Clipboard!
        </div>
      )}

      <div className="flex-1 flex flex-col justify-center items-center text-center">
        <div className="relative mb-8">
          <div className="w-24 h-24 bg-gray-900 rounded-full flex items-center justify-center border-4 border-gray-800 z-10 relative">
            <Lock size={40} className="text-red-500" />
          </div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-gray-800 rounded-full animate-ping opacity-20"></div>
        </div>

        <h2 className="text-3xl font-black mb-2 uppercase tracking-tight">
          {school?.name} IS LOCKED
        </h2>
        <p className="text-gray-400 text-lg mb-10">
          <span className="text-white font-bold">{Math.max(GOAL - userCount, 0)}</span> more students needed to unlock the first Heist.
        </p>

        <div className="w-full max-w-sm mb-12">
          <div className="flex justify-between text-xs font-bold text-gray-500 mb-2 px-1">
            <span>{userCount} Inside</span>
            <span>{GOAL} Needed</span>
          </div>
          <div className="w-full h-6 bg-gray-900 rounded-full overflow-hidden border border-gray-800 relative shadow-inner">
            <div 
              className="h-full bg-gradient-to-r from-red-500 to-yellow-500 transition-all duration-1000 ease-out relative"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%,transparent)] bg-[length:1rem_1rem] opacity-50"></div>
            </div>
          </div>
        </div>

        <div className="w-full max-w-sm">
          <button 
            onClick={handleInvite}
            className="w-full bg-white hover:bg-gray-200 text-black font-black text-lg py-5 rounded-2xl shadow-[0_0_40px_rgba(255,255,255,0.15)] transition-transform active:scale-95 flex justify-center items-center"
          >
            <MessageCircle size={24} className="mr-3" />
            TEXT 5 CLASSMATES
          </button>
        </div>
      </div>
    </div>
  );
}