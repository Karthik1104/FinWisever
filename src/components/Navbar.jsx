import React, { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

const Navbar = ({ user, appView, onChangeView, onLogout }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = async () => {
    try {
      if (onLogout) {
        await onLogout();
      } else {
        await signOut(auth);
      }
      setIsDropdownOpen(false);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  return (
    <nav className="sticky top-0 z-50 bg-gray-950/80 backdrop-blur-md border-b border-gray-800/75">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-6 h-16">
          {/* Left: Logo */}
          <div className="flex justify-start">
            <button
              id="navbar-logo-home-button"
              onClick={() => onChangeView && onChangeView('home')}
              className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-500 bg-clip-text text-transparent"
              title="Go to Home"
            >
              FinWise
            </button>
          </div>
          
          {/* Center: Links */}
          <div className="hidden md:flex min-w-0 items-center justify-center space-x-6">
            <button
              id="navbar-home-button"
              type="button"
              onClick={() => onChangeView && onChangeView('home')}
              className={`cursor-pointer transition-colors ${appView === 'home' ? 'text-white font-medium' : 'text-gray-300 hover:text-white'}`}
            >
              Home
            </button>
            <button
              id="navbar-dashboard-button"
              type="button"
              onClick={() => onChangeView && onChangeView('dashboard')}
              className={`cursor-pointer transition-colors ${appView === 'dashboard' ? 'text-white font-medium' : 'text-gray-300 hover:text-white'}`}
            >
              Dashboard
            </button>
            <button id="navbar-transactions-button" type="button" className="cursor-pointer text-gray-300 hover:text-white transition-colors">Transactions</button>
            <button
              id="navbar-social-button"
              type="button"
              onClick={() => onChangeView && onChangeView('squads')}
              className={`cursor-pointer transition-colors ${appView === 'squads' ? 'text-white font-medium' : 'text-gray-300 hover:text-white'}`}
            >
              Social
            </button>
            <button
              id="navbar-insights-button"
              type="button"
              onClick={() => onChangeView && onChangeView('insights')}
              className={`cursor-pointer transition-colors ${appView === 'insights' ? 'text-white font-medium' : 'text-gray-300 hover:text-white'}`}
            >
              Insights
            </button>
            <button
              id="navbar-papertrading-button"
              type="button"
              onClick={() => onChangeView && onChangeView('papertrading')}
              className={`cursor-pointer transition-colors ${appView === 'papertrading' ? 'text-white font-medium' : 'text-gray-300 hover:text-white'}`}
            >
              PaperTrading
            </button>
            <button
              id="navbar-rewards-button"
              type="button"
              onClick={() => onChangeView && onChangeView('rewards')}
              className={`cursor-pointer transition-colors ${appView === 'rewards' ? 'text-white font-medium' : 'text-gray-300 hover:text-white'}`}
            >
              Rewards
            </button>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center justify-end space-x-4">
            <button id="navbar-notifications-button" className="p-2 rounded-full hover:bg-gray-800 transition-colors">
              <Bell className="w-5 h-5 text-gray-400"/>
            </button>
            
            {user ? (
              <>
              <button
                id="navbar-logout-button"
                onClick={handleLogout}
                className="hidden md:inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium text-gray-200 hover:text-white hover:bg-gray-800 border border-gray-700"
                title="Logout"
              >
                Logout
              </button>
              <div className="relative" ref={dropdownRef}>
                {/* Profile Icon Button */}
                <button
                  id="navbar-profile-menu-button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-9 h-9 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-white"
                  aria-haspopup="true"
                  aria-expanded={isDropdownOpen}
                >
                  {user.email?.charAt(0).toUpperCase() || 'U'}
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 origin-top-right bg-gray-800 rounded-md shadow-lg z-50 border border-gray-700"
                    role="menu"
                    aria-orientation="vertical"
                  >
                    <div className="py-1" role="none">
                      <div className="px-4 py-3 border-b border-gray-700">
                        <p className="text-sm text-gray-400">Signed in as</p>
                        <p className="text-sm font-medium text-white truncate">{user.email}</p>
                      </div>
                      
                      {/* --- ADDED PROFILE LINK --- */}
                      <button
                        id="navbar-profile-button"
                        onClick={() => {
                          setIsDropdownOpen(false);
                          onChangeView && onChangeView('profile');
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700/50 hover:text-white"
                        role="menuitem"
                      >
                        Profile
                      </button>
                      
                      <button
                        id="navbar-dropdown-logout-button"
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300"
                        role="menuitem"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
