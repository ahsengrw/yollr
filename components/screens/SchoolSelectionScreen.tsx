'use client';
import React, { useState } from 'react';
import { Search, Building2, ChevronRight, AlertTriangle, RefreshCcw, Loader2 } from 'lucide-react';

interface SchoolSelectionProps {
  schools: any[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelect: (s: any) => void;
}

export default function SchoolSelectionScreen({ schools, isLoading, error, onRetry, onSelect }: SchoolSelectionProps) {
  const [search, setSearch] = useState('');
  
  const filteredSchools = (schools || []).filter(s => 
    s.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-gray-950">
      <div className="pt-16 px-6 pb-6 border-b border-gray-900 shadow-md z-10 relative">
        <h2 className="text-2xl font-bold mb-2">Find Your School</h2>
        <p className="text-gray-400 text-sm mb-6">Select your campus to join the Heist.</p>
        <div className="relative">
          <Search size={20} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search campuses..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            disabled={isLoading || !!error}
            className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-50"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 pb-10">
        
        {isLoading ? (
           <div className="flex flex-col items-center justify-center h-48 text-gray-500 mt-10">
             <Loader2 size={40} className="animate-spin mb-4 text-indigo-500" />
             <p className="font-bold">Locating campuses...</p>
           </div>
        ) : 
        
        error ? (
           <div className="flex flex-col items-center justify-center h-48 text-center px-4 mt-10">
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
        
        filteredSchools.length === 0 ? (
           <div className="flex flex-col items-center justify-center h-48 text-gray-500 mt-10">
             <Building2 size={48} className="mb-4 opacity-20" />
             <p className="font-bold text-white mb-1">No campuses found</p>
             <p className="text-sm">Try a different search term.</p>
           </div>
        ) : (
          
          filteredSchools.map((school, i) => {
            const isFull = school.student_count >= 50;

            return (
              <button 
                key={i}
                onClick={() => {
                  if (isFull) {
                    alert("This campus is full! 50/50 capacity reached.");
                  } else {
                    onSelect(school);
                  }
                }}
                className={`w-full flex items-center justify-between p-4 mb-3 bg-gray-900 rounded-xl transition-all shadow-sm border border-gray-800/50 ${isFull ? 'opacity-60 cursor-not-allowed' : 'hover:bg-gray-800 active:scale-[0.98]'}`}
              >
                <div className="flex items-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 border ${isFull ? 'bg-gray-800 border-gray-600' : 'bg-indigo-900/30 border-indigo-500/30'}`}>
                    <Building2 size={20} className={isFull ? 'text-gray-500' : 'text-indigo-400'} />
                  </div>
                  <div className="text-left">
                     <span className="font-semibold text-lg block text-white">{school.name}</span>
                     <span className={`text-xs font-bold ${isFull ? 'text-red-400' : 'text-indigo-300'}`}>
                       {school.student_count} / 50 <span className="text-gray-500 font-normal">{isFull ? 'FULL' : 'inside'}</span>
                     </span>
                  </div>
                </div>
                {isFull ? (
                  <span className="text-xs font-bold text-red-500 px-2 py-1 bg-red-500/10 rounded-md">FULL</span>
                ) : (
                  <ChevronRight size={20} className="text-gray-600" />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}