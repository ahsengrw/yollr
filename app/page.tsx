'use client';
import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../lib/constants';

import SplashScreen from '../components/screens/SplashScreen';
import PhoneAuthScreen from '../components/screens/PhoneAuthScreen';
import VerifyAuthScreen from '../components/screens/VerifyAuthScreen';
import SchoolSelectionScreen from '../components/screens/SchoolSelectionScreen';
import LockedCampusScreen from '../components/screens/LockedCampusScreen';
import FeedScreen from '../components/screens/FeedScreen';
import CaptureScreen from '../components/screens/CaptureScreen';
import PreviewScreen from '../components/screens/PreviewScreen';
import LeaderboardScreen from '../components/screens/LeaderboardScreen';
import ProfileScreen from '../components/screens/ProfileScreen';
import ChallengeScreen from '../components/screens/ChallengeScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<string>('splash');
  const [user, setUser] = useState<any>(null); 
  const [posts, setPosts] = useState<any[]>([]);
  const [schools, setSchools] = useState<any[]>([]);
  const [inviteRef, setInviteRef] = useState<string | null>(null);

  const [isLoadingSchools, setIsLoadingSchools] = useState<boolean>(true);
  const [schoolsError, setSchoolsError] = useState<string | null>(null);
  const [isFeedLoading, setIsFeedLoading] = useState<boolean>(true);
  const [feedError, setFeedError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const ref = urlParams.get('ref');
      if (ref) setInviteRef(ref);
    }
    fetchSchoolsList();
  }, []);

  const fetchSchoolsList = () => {
    setIsLoadingSchools(true);
    setSchoolsError(null);
    
    fetch(`${API_BASE_URL}?action=schools`)
      .then(res => res.json())
      .then((data: any) => {
        if (data.success) {
          setSchools(data.data);
          checkSessionAndRoute(data.data); 
        } else {
          setSchoolsError(data.error || 'Failed to load campuses.');
          checkSessionAndRoute([]); 
        }
      })
      .catch(() => {
        setSchoolsError('Network error. Could not reach the server.');
        checkSessionAndRoute([]); 
      })
      .finally(() => {
        setIsLoadingSchools(false);
      });
  };

  // Dedicated routing function based on live capacity
  const routeUserToSchool = (schoolObj: any, currentUser: any) => {
    const updatedUser = { ...currentUser, school_id: schoolObj.id, campus: schoolObj.name, schoolObj: schoolObj };
    setUser(updatedUser);
    localStorage.setItem('yoller_session', JSON.stringify(updatedUser));
    
    if (schoolObj.student_count < 50) {
      setCurrentScreen('locked_campus');
    } else {
      loadPosts(schoolObj.id);
      setCurrentScreen('feed');
    }
  };

  const checkSessionAndRoute = (loadedSchools: any[]) => {
    const savedUserStr = localStorage.getItem('yoller_session');
    
    if (savedUserStr) {
      try {
        const savedUser = JSON.parse(savedUserStr);
        setUser(savedUser);
        
        if (savedUser.school_id) {
          const s = loadedSchools.find(sch => sch.id == savedUser.school_id);
          if (s) {
            routeUserToSchool(s, savedUser);
          } else {
            // Failsafe: Fetch live status if schools array missed it
            fetch(`${API_BASE_URL}?action=school_status&school_id=${savedUser.school_id}`)
              .then(res => res.json())
              .then(data => {
                 routeUserToSchool({ id: savedUser.school_id, name: savedUser.campus, student_count: data.success ? data.student_count : 1 }, savedUser);
              });
          }
        } else {
          setCurrentScreen('select_school');
        }
      } catch (e) {
        localStorage.removeItem('yoller_session');
        setTimeout(() => setCurrentScreen('auth_phone'), 1500);
      }
    } else {
      setTimeout(() => setCurrentScreen('auth_phone'), 1500);
    }
  };

  const loadPosts = (schoolId: string | number) => {
    setIsFeedLoading(true);
    setFeedError(null);
    
    fetch(`${API_BASE_URL}?action=feed&school_id=${schoolId}`)
      .then(res => res.json())
      .then((data: any) => {
        if (data.success) {
          setPosts(data.data || []);
        } else {
          setFeedError(data.error || 'Failed to load posts.');
        }
      })
      .catch(() => {
        setFeedError('Network error. Could not load the feed.');
      })
      .finally(() => {
        setIsFeedLoading(false);
      });
  };

  const handleAuthSuccess = async (userData: any) => {
    localStorage.setItem('yoller_session', JSON.stringify(userData));
    setUser(userData);
    
    if (userData.school_id) {
      let s = schools.find(sch => sch.id == userData.school_id);
      if (!s) {
        // Fetch live count so we don't accidentally send them to the locked screen!
        try {
           const res = await fetch(`${API_BASE_URL}?action=school_status&school_id=${userData.school_id}`);
           const data = await res.json();
           s = { id: userData.school_id, name: userData.campus, student_count: data.success ? data.student_count : 1 };
        } catch (e) {
           s = { id: userData.school_id, name: userData.campus, student_count: 1 };
        }
      }
      routeUserToSchool(s, userData);
    } else {
      setCurrentScreen('select_school');
    }
  };

  // ACTUAL DATABASE ASSIGNMENT
  const handleSchoolSelect = async (schoolObj: any) => {
    if (schoolObj.student_count >= 50) {
      alert("This campus is full! 50/50 capacity reached.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}?action=assign_school`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, school_id: schoolObj.id })
      });
      const data = await res.json();
      
      if (data.success) {
        const updatedSchool = { ...schoolObj, student_count: data.student_count };
        routeUserToSchool(updatedSchool, user);
      } else {
        alert("Failed to join campus. Please try again.");
      }
    } catch (err) {
      alert("Network error while joining campus.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('yoller_session');
    setUser(null);
    setCurrentScreen('auth_phone');
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash': return <SplashScreen onFinish={() => {}} />;
      case 'auth_phone': return <PhoneAuthScreen onNext={(phone: string) => setCurrentScreen(`auth_verify_${phone}`)} />;
      case 'select_school': return <SchoolSelectionScreen schools={schools} isLoading={isLoadingSchools} error={schoolsError} onRetry={fetchSchoolsList} onSelect={(s: any) => handleSchoolSelect(s)} />;
      case 'locked_campus': return <LockedCampusScreen school={user?.schoolObj} user={user} onUnlock={() => { loadPosts(user?.school_id); setCurrentScreen('feed'); }} />;
      case 'feed': return <FeedScreen posts={posts} setPosts={setPosts} nav={(s: string) => setCurrentScreen(s)} user={user} isLoading={isFeedLoading} error={feedError} onRetry={() => loadPosts(user?.school_id)} />;
      case 'capture': return <CaptureScreen nav={(s: string) => setCurrentScreen(s)} onComplete={(media: any) => { setCurrentScreen('preview'); setUser({...user, pendingMedia: media}); }} />;
      case 'preview': return <PreviewScreen nav={(s: string) => setCurrentScreen(s)} user={user} onPublish={(p: any) => { setPosts([p, ...posts]); setCurrentScreen('feed'); }} />;
      case 'leaderboard': return <LeaderboardScreen posts={posts} nav={(s: string) => setCurrentScreen(s)} user={user} />;
      case 'challenge': return <ChallengeScreen nav={(s: string) => setCurrentScreen(s)} />;
      case 'profile': return <ProfileScreen user={user} nav={(s: string) => setCurrentScreen(s)} posts={posts} onUpdateUser={(u: any) => { setUser(u); localStorage.setItem('yoller_session', JSON.stringify(u)); }} onLogout={handleLogout} />;
      default:
        if (currentScreen.startsWith('auth_verify_')) {
          const phone = currentScreen.split('_')[2];
          return <VerifyAuthScreen phone={phone} inviteRef={inviteRef} onAuthSuccess={handleAuthSuccess} />;
        }
        return <FeedScreen posts={posts} setPosts={setPosts} nav={(s: string) => setCurrentScreen(s)} user={user} isLoading={isFeedLoading} error={feedError} onRetry={() => loadPosts(user?.school_id)} />;
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 font-sans">
      <div className="w-full max-w-[400px] h-[100dvh] sm:h-[800px] sm:rounded-[3rem] bg-black text-white relative overflow-hidden shadow-2xl sm:border-[8px] border-gray-800">
        {renderScreen()}
      </div>
    </div>
  );
}