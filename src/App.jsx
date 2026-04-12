import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase'; // Make sure you have this file
import { supabase } from './supabase';
import Home from './components/Home';
import Dashboard from './components/DashboardPersisted';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';
import PaperTradingApp from './components/PaperTradingApp';
import Squads from './components/Squads';
import UserProfile from './components/UserProfile';
import Rewards from './components/Rewards';
import Insights from './components/Insights';
import Personalization from './components/OnboardingPersonalization';

const VALID_APP_VIEWS = new Set(['home', 'dashboard', 'papertrading', 'squads', 'profile', 'rewards', 'insights', 'personalization']);

function getViewFromHash() {
  const hashValue = window.location.hash.replace(/^#/, '').trim().toLowerCase();
  return VALID_APP_VIEWS.has(hashValue) ? hashValue : null;
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileChecked, setProfileChecked] = useState(false);
  const [appView, setAppView] = useState('dashboard'); // 'home' | 'dashboard' | 'papertrading' | 'squads' | 'profile' | 'rewards' | 'insights'
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [rewards, setRewards] = useState([]);

  const handleLogout = async () => {
    try {
      if (auth.currentUser) {
        await auth.signOut();
      }
    } catch {
      // no-op for mock users
    } finally {
      setUser(null);
      setProfileChecked(false);
      setUserProfile(null);
      setAppView('dashboard');
    }
  };

  const handleMockLogin = () => {
    setUser({ email: 'guest@local' });
    setAppView('dashboard');
  };

  // This effect runs once when the app starts and listens for auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      // When the auth state changes, this function is called
      setUser(currentUser); // Sets the user to the logged-in user or null
      setLoading(false); // We're done loading
    });

    // Cleanup the listener when the component is no longer on the screen
    return () => unsubscribe();
  }, []); // The empty array [] ensures this effect only runs once

  useEffect(() => {
    const syncAppViewFromHash = () => {
      const hashView = getViewFromHash();
      if (hashView && user) {
        setAppView(hashView);
      }
    };

    window.addEventListener('hashchange', syncAppViewFromHash);
    syncAppViewFromHash();

    return () => window.removeEventListener('hashchange', syncAppViewFromHash);
  }, [user]);

  useEffect(() => {
    const nextHash = user ? appView : 'home';
    if (window.location.hash !== `#${nextHash}`) {
      window.location.hash = nextHash;
    }
  }, [appView, user]);

  useEffect(() => {
    const checkProfile = async () => {
      if (!user) {
        setProfileChecked(false);
        return;
      }

      const ownerKey = user.uid || user.email;
      if (!ownerKey) {
        setProfileChecked(true);
        return;
      }

      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('owner_key', ownerKey)
        .maybeSingle();

      if (error) {
        console.error('Profile lookup failed:', error.message);
        setUserProfile(null);
        setAppView('personalization');
      } else if (data?.id) {
        setUserProfile(data);
        setAppView((prev) => (prev === 'personalization' ? 'dashboard' : prev));
      } else {
        setUserProfile(null);
        setAppView('personalization');
      }

      setProfileChecked(true);
    };

    checkProfile();
  }, [user]);

  // While Firebase is checking the user's auth status, show a loading message
  if (loading || (user && !profileChecked)) {
    // You can replace this with a more stylish loading spinner component
    return (
        <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
            Loading...
        </div>
    );
  }

  return (
    <>
      {user && (
        <Navbar
          user={user}
          appView={appView}
          onChangeView={setAppView}
          onLogout={handleLogout}
        />
      )}

      {!user && <Home onMockLogin={handleMockLogin} />}

      {user && (
        appView === 'home' ? (
          <Home hideHeader={true} />
        ) : appView === 'dashboard' ? (
          <Dashboard user={user} />
        ) : appView === 'papertrading' ? (
          <PaperTradingApp />
        ) : appView === 'squads' ? (
          <Squads
            currentUser={user}
            onOpenProfile={(profile) => { setSelectedProfile(profile); setAppView('profile'); }}
            onGoToRewards={() => setAppView('rewards')}
          />
        ) : appView === 'profile' ? (
          <UserProfile
            profile={selectedProfile || userProfile}
            currentUser={user}
            onBack={() => {
              if (selectedProfile) {
                setSelectedProfile(null);
                setAppView('squads');
              } else {
                setAppView('dashboard');
              }
            }}
          />
        ) : appView === 'rewards' ? (
          <Rewards onBack={() => setAppView('squads')} rewards={rewards} />
        ) : appView === 'insights' ? (
          <Insights />
        ) : appView === 'personalization' ? (
          <Personalization
            user={user}
            onBack={() => setAppView('dashboard')}
            onComplete={(newRewards, savedProfile) => {
              setRewards((prev) => [...newRewards, ...prev]);
              setProfileChecked(true);
              if (savedProfile) {
                setUserProfile(savedProfile);
              }
              setAppView('dashboard');
            }}
          />
        ) : (
          <Dashboard user={user} />
        )
      )}

      <Chatbot />
    </>
  );
}

export default App;
