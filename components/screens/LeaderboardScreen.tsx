'use client';
import React, { useState } from 'react';
import { MapPin, ArrowUp, Trophy } from 'lucide-react';
import BottomNav from '../shared/BottomNav';
import { getWeeklyPhase } from '../../lib/constants';

// --- SMART URL FIXER ---
// Forces HTTPS and corrects accidental localhost URLs
const getSecureMediaUrl = (url: string) => {
  if (!url) return '';
  if (url.startsWith('blob:') || url.startsWith('data:')) return url;
  let safeUrl = url.replace('http://', 'https://');
  safeUrl = safeUrl.replace('https://localhost', 'https://dra.freeaitools.xyz');
  safeUrl = safeUrl.replace('http://localhost', 'https://dra.freeaitools.xyz');
  return safeUrl;
};

// --- SMART AVATAR COMPONENT ---
// Handles missing images and broken links gracefully
const Avatar = ({ src, name }: { src: string, name: string }) => {
  const [imgError, setImgError] = useState(false);
  const initial = (name || 'Y').charAt(0).toUpperCase();

  if (!src || imgError) {
    return (
      <div className="w-12 h-12 rounded-full bg-indigo-900 border-2 border-gray-700 mr-4 flex items-center justify-center text-indigo-200 font-bold text-xl shrink-0 shadow-inner">
        {initial}
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={name} 
      onError={() => setImgError(true)} // Triggers the fallback if the URL is broken
      className="w-12 h-12 rounded-full object-cover border-2 border-gray-700 mr-4 shrink-0 bg-gray-800" 
    />
  );
};

export default function LeaderboardScreen({ posts, nav, user }: { posts: any[], nav: (s: string) => void, user: any }) {
  // Sort posts safely, defaulting to 0 if votes are undefined
  const sortedPosts = [...(posts || [])].sort((a, b) => (b.votes || 0) - (a.votes || 0));

  return (
    <div className="h-full bg-gray-950 flex flex-col">
      <div className="pt-12 px-6 pb-4 bg-gray-900 border-b border-gray-800 shadow-md z-10 relative">
        <h1 className="text-2xl font-bold mb-1 text-white">Leaderboard 🏆</h1>
        <p className="text-sm text-gray-400 flex items-center">
          <MapPin size={14} className="mr-1"/> {user?.campus || "Campus"} Rankings
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-[90px]">
        {/* EMPTY STATE */}
        {sortedPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-600">
            <Trophy size={48} className="mb-4 opacity-20" />
            <p className="font-bold text-gray-400">No rankings yet</p>
            <p className="text-sm">Be the first to claim the #1 spot!</p>
          </div>
        ) : (
          /* LIST STATE */
          sortedPosts.map((post, index) => {
            // Safely grab the username from wherever the database stored it
            const userName = post.username || post.user || post.phone || 'yoller';
            
            // For the leaderboard avatar, we use their front-facing reaction cam
            const avatarUrl = getSecureMediaUrl(post.front_img_url || post.frontImage);

            return (
              <div key={post.id || index} className="bg-gray-900 rounded-xl p-4 flex items-center relative overflow-hidden shadow-sm">
                <div className={`text-2xl font-black mr-4 w-6 text-center shrink-0 ${index === 0 ? 'text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]' : index === 1 ? 'text-gray-300' : index === 2 ? 'text-amber-600' : 'text-gray-600'}`}>
                  {index + 1}
                </div>
                
                {/* USE OUR NEW AVATAR COMPONENT */}
                <Avatar src={avatarUrl} name={userName} />
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-md text-white truncate">@{userName}</h3>
                  <p className="text-xs text-gray-400 line-clamp-1 pr-2">{post.caption}</p>
                </div>
                
                <div className="text-right ml-2 flex flex-col items-end shrink-0">
                  <div className="text-lg font-bold text-indigo-400 flex items-center drop-shadow-md">
                    <ArrowUp size={14} className="mr-1"/> {post.votes}
                  </div>
                  <div className="text-[10px] text-gray-500 uppercase tracking-wide">Votes</div>
                </div>

                {/* Golden border for the #1 spot */}
                {index === 0 && <div className="absolute inset-0 border-2 border-yellow-500/30 rounded-xl pointer-events-none"></div>}
              </div>
            );
          })
        )}
      </div>

      <BottomNav active="leaderboard" nav={nav} phase={getWeeklyPhase()} />
    </div>
  );
}