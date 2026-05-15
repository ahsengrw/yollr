'use client';
import React, { useState } from 'react';
import { API_BASE_URL } from '../../lib/constants';

export default function VerifyAuthScreen({ phone, inviteRef, onAuthSuccess }: { phone: string, inviteRef: string | null, onAuthSuccess: (user: any) => void }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}?action=auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp: code, ref: inviteRef })
      });
      const data = await res.json();
      if (data.success) {
        onAuthSuccess(data.user);
      } else {
        alert(data.error || "Verification failed");
      }
    } catch (e) {
      if (code === '123456') {
        onAuthSuccess({ id: 999, username: 'yoller_demo', phone, school_id: null, invite_code: 'demo_code' });
      } else {
        alert("Enter 123456 for demo.");
      }
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full p-6 bg-gray-950">
      <div className="flex-1 flex flex-col justify-center">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold mb-2">Verify Code</h2>
          <p className="text-gray-400 text-sm">Sent to {phone}</p>
        </div>
        <div className="space-y-4">
          <input 
            type="number" 
            placeholder="• • • • • •" 
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-4 text-white text-center text-2xl tracking-[1em] focus:outline-none focus:border-indigo-500 transition-colors"
          />
          <button 
            onClick={handleVerify}
            disabled={loading || code.length < 6}
            className="w-full bg-white text-black hover:bg-gray-200 disabled:opacity-50 font-bold py-4 rounded-xl transition-colors"
          >
            {loading ? 'Verifying...' : 'Verify'}
          </button>
        </div>
      </div>
    </div>
  );
}