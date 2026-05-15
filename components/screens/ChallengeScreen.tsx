'use client';
import React from 'react';
import { Eye, Camera, ArrowUp, Trophy, Timer, Zap } from 'lucide-react';
import BottomNav from '../shared/BottomNav';
import { getWeeklyPhase } from '../../lib/constants';

export default function ChallengeScreen({ nav }: { nav: (s: string) => void }) {
  const currentPhase = getWeeklyPhase();

  const schedule = [
    { days: 'MON', title: 'Reveal Challenge', desc: 'The weekly theme drops. Time to brainstorm.', icon: Eye, color: 'text-purple-400', bg: 'bg-purple-900/30', border: 'border-purple-500/50' },
    { days: 'TUE–WED', title: 'Submissions Open', desc: 'Capture both sides. Post your entry.', icon: Camera, color: 'text-indigo-400', bg: 'bg-indigo-900/30', border: 'border-indigo-500/50' },
    { days: 'THU–FRI', title: 'Voting Phase', desc: 'No more posting. Vote for the best ones.', icon: ArrowUp, color: 'text-pink-400', bg: 'bg-pink-900/30', border: 'border-pink-500/50' },
    { days: 'SAT', title: 'Winner Crowned', desc: 'The top post takes the glory.', icon: Trophy, color: 'text-yellow-400', bg: 'bg-yellow-900/30', border: 'border-yellow-500/50' },
    { days: 'SUN', title: 'Cooldown', desc: 'Rest up. The next cycle starts soon.', icon: Timer, color: 'text-gray-400', bg: 'bg-gray-800/50', border: 'border-gray-600/50' },
  ];

  return (
    <div className="h-full bg-gray-950 flex flex-col relative">
      
      {/* Header */}
      <div className="pt-12 px-6 pb-4 bg-gray-900 border-b border-gray-800 z-10 relative shadow-md">
        <div className="flex items-center space-x-2 mb-1">
          <Zap size={24} className="text-purple-500 animate-pulse" />
          <h1 className="text-2xl font-black uppercase tracking-wide">The Heist Cycle</h1>
        </div>
        <p className="text-sm text-gray-400">Current Phase: <span className="text-white font-bold">{currentPhase.name}</span></p>
      </div>

      {/* Timeline List */}
      <div className="flex-1 overflow-y-auto px-6 py-8 pb-[100px] relative">
        {/* Background connecting line */}
        <div className="absolute left-11 top-12 bottom-32 w-1 bg-gray-800 rounded-full z-0"></div>
        
        <div className="space-y-6 relative z-10">
          {schedule.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="flex items-start">
                {/* Icon Circle */}
                <div className={`w-12 h-12 rounded-full ${step.bg} border-2 ${step.border} flex items-center justify-center shrink-0 mr-4 shadow-lg`}>
                  <Icon size={20} className={step.color} />
                </div>
                
                {/* Content Card */}
                <div className="flex-1 bg-gray-900 border border-gray-800 rounded-xl p-4 shadow-lg relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-1 h-full ${step.bg.replace('/30', '')}`}></div>
                  <span className={`text-[10px] font-black tracking-widest uppercase mb-1 block ${step.color}`}>
                    {step.days}
                  </span>
                  <h3 className="text-lg font-bold text-white leading-tight mb-1">{step.title}</h3>
                  <p className="text-xs text-gray-400">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <BottomNav active="challenge" nav={nav} phase={currentPhase} />
    </div>
  );
}