'use client';
import React, { useEffect } from 'react';
import { Zap } from 'lucide-react';

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onFinish, 2000);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-indigo-600 to-purple-800">
      <div className="animate-bounce mb-4">
        <Zap size={64} className="text-yellow-400" />
      </div>
      <h1 className="text-5xl font-extrabold tracking-tighter">YOLLR</h1>
      <p className="mt-2 text-indigo-200 tracking-widest text-sm font-semibold">CAPTURE. VOTE. WIN.</p>
    </div>
  );
}