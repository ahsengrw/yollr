'use client';
import React, { useState } from 'react';
import { Phone, ChevronRight } from 'lucide-react';

export default function PhoneAuthScreen({ onNext }: { onNext: (phone: string) => void }) {
  const [phone, setPhone] = useState('');

  return (
    <div className="flex flex-col h-full p-6 bg-gray-950">
      <div className="flex-1 flex flex-col justify-center">
        <div className="mb-10 text-center">
          <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <Phone size={32} className="text-indigo-400" />
          </div>
          <h2 className="text-3xl font-bold mb-2">Get Started</h2>
          <p className="text-gray-400 text-sm">Enter phone number. Demo OTP is 123456.</p>
        </div>
        <div className="space-y-4">
          <input 
            type="tel" 
            placeholder="(555) 000-0000" 
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-4 text-white text-center text-xl tracking-widest focus:outline-none focus:border-indigo-500 transition-colors"
          />
          <button 
            onClick={() => onNext(phone)}
            disabled={phone.length < 5}
            className="w-full bg-indigo-600 disabled:bg-gray-800 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl transition-colors flex justify-center items-center"
          >
            Send Code <ChevronRight size={20} className="ml-2" />
          </button>
        </div>
      </div>
    </div>
  );
}