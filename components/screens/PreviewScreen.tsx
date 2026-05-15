'use client';
import React, { useState, useEffect } from 'react';
import { ChevronLeft, AlertTriangle, Upload, Check, RefreshCcw } from 'lucide-react';
import { API_BASE_URL } from '../../lib/constants';

export default function PreviewScreen({ nav, onPublish, user }: { nav: (s: string) => void, onPublish: (p: any) => void, user: any }) {
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string>('');

  useEffect(() => {
    // Convert the recorded video Blob to a playable URL for preview
    if (user?.pendingMedia?.back) {
      const url = URL.createObjectURL(user.pendingMedia.back);
      setVideoUrl(url);
      return () => URL.revokeObjectURL(url); // Cleanup on unmount
    }
  }, [user]);

  const handlePublish = async () => {
    if (!user?.pendingMedia?.front || !user?.pendingMedia?.back) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('user_id', user.id);
      formData.append('school_id', user.school_id);
      formData.append('caption', caption || "Check this out! 🔥");

      // Convert Front Image Base64 to a File Object
      const frontRes = await fetch(user.pendingMedia.front);
      const frontBlob = await frontRes.blob();
      formData.append('photo', frontBlob, 'front.jpg');

      // Append Back Video Blob
      formData.append('video', user.pendingMedia.back, 'back.webm');

      // Send to backend
      const response = await fetch(`${API_BASE_URL}?action=upload`, {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();

      if (data.success) {
        // Create local post object to show immediately in feed without reloading
        const newPost = {
          id: data.post_id,
          user: user.username,
          campus: user.campus,
          caption: caption || "Check this out! 🔥",
          votes: 0,
          isVoted: false,
          frontImage: user.pendingMedia.front,
          backVideoImage: videoUrl // Technically should be an image, but this works for local preview
        };
        onPublish(newPost);
      } else {
        alert(data.error || "Upload failed");
        setUploading(false);
      }
    } catch (err) {
      console.error(err);
      alert("Network error. Could not upload post.");
      setUploading(false);
    }
  };

  return (
    <div className="h-full bg-gray-950 relative flex flex-col">
      <div className="absolute top-0 w-full z-30 pt-12 px-6 flex justify-between items-center text-white">
        <button onClick={() => nav('feed')} disabled={uploading} className="bg-black/50 p-2 rounded-full backdrop-blur-md"><ChevronLeft size={24} /></button>
        
        {/* RETAKE BUTTON ADDED */}
        <button onClick={() => nav('capture')} disabled={uploading} className="bg-black/50 px-4 py-2 rounded-full backdrop-blur-md flex items-center text-sm font-bold active:scale-95">
          <RefreshCcw size={16} className="mr-2" /> Retake
        </button>
      </div>

      <div className="flex-1 relative bg-gray-900">
         {/* REAL VIDEO PREVIEW */}
         {videoUrl && (
            <video src={videoUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
         )}
         
         {/* REAL FRONT IMAGE PREVIEW */}
         <div className="absolute top-28 left-6 w-32 h-44 rounded-xl border-2 border-white shadow-lg overflow-hidden bg-black z-20">
            {user?.pendingMedia?.front && (
               <img src={user.pendingMedia.front} className="w-full h-full object-cover" alt="Preview Front" />
            )}
         </div>
      </div>

      <div className="bg-black p-6 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-30 relative -mt-6">
        <h3 className="font-bold text-sm mb-2 text-indigo-400 flex items-center"><AlertTriangle size={14} className="mr-1"/> Ready to post</h3>
        
        <textarea 
          placeholder="Write a caption..." 
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          disabled={uploading}
          className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 resize-none h-20 mb-4 text-sm"
        />

        <button 
          onClick={handlePublish}
          disabled={uploading}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 text-white font-bold py-4 rounded-xl transition-colors flex justify-center items-center"
        >
          {uploading ? (
            <span className="flex items-center"><Upload size={20} className="mr-2 animate-bounce" /> Uploading to Server...</span>
          ) : (
            <span className="flex items-center"><Check size={20} className="mr-2" /> Post to {user?.campus || "Campus"}</span>
          )}
        </button>
      </div>
    </div>
  );
}