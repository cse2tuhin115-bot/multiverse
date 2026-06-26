import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function Navbar({ user, setUser, onViewProfile }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const location = useLocation();

  // Debounced search logic
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const delayDebounce = setTimeout(async () => {
      try {
        setIsSearching(true);
        const res = await api.get(`/users/search?q=${searchQuery}`);
        setSearchResults(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
  };

  const navLinks = [
    { path: '/feed', icon: '🏠', label: 'Feed' },
    { path: '/messages', icon: '💬', label: 'Messages' },
    { path: '/profile', icon: '👤', label: 'Profile' },
  ];

  return (
    <nav className="glass sticky top-0 z-50 flex justify-between px-6 py-3 items-center gap-4 animate-slideDown">
      <div className="flex gap-8 items-center flex-shrink-0">
        <h1 className="text-2xl font-black gradient-text tracking-tighter cursor-pointer hover:opacity-80 transition-opacity">
          Multiverse
        </h1>
        
        {/* Navigation Links */}
        <div className="hidden md:flex gap-2">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link 
                key={link.path}
                to={link.path} 
                className={`relative px-4 py-2 rounded-xl flex items-center gap-2 font-semibold transition-all duration-300 ${
                  isActive ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
                {isActive && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]"></span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative flex-1 max-w-md mx-4">
        <div className="flex items-center bg-slate-900/60 border border-slate-700 rounded-2xl px-4 py-2.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all duration-300 group">
          <span className="text-slate-500 group-focus-within:text-indigo-400 transition-colors mr-3 text-lg">🔍</span>
          <input
            type="text"
            placeholder="Search the multiverse..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-white text-sm w-full placeholder-slate-500"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')} 
              className="text-slate-500 hover:text-slate-300 transition-colors ml-2 font-bold"
            >
              &times;
            </button>
          )}
        </div>
        
        {/* Search Results Dropdown */}
        {searchQuery.trim() && (
          <div className="absolute top-full left-0 right-0 mt-3 glass-dark rounded-2xl overflow-hidden shadow-2xl border border-indigo-500/30 max-h-80 overflow-y-auto custom-scrollbar z-50 animate-scaleIn origin-top">
            {isSearching ? (
              <div className="p-6 text-center text-sm text-slate-400 flex items-center justify-center gap-3">
                <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                Searching...
              </div>
            ) : searchResults.length > 0 ? (
              <div className="p-2">
                {searchResults.map(u => (
                  <div
                    key={u._id}
                    onClick={() => {
                      onViewProfile(u._id);
                      setSearchQuery('');
                    }}
                    className="flex items-center gap-4 px-4 py-3 hover:bg-slate-800/80 rounded-xl cursor-pointer transition-all border border-transparent hover:border-slate-700/50"
                  >
                    {u.profilePicture ? (
                      <img src={u.profilePicture} className="w-10 h-10 rounded-full object-cover shadow-md" alt="User" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-md">
                        {u.username[0].toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-200 truncate">{u.username}</p>
                      {u.bio && <p className="text-xs text-slate-400 truncate mt-0.5">{u.bio}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-sm text-slate-500">No explorers found</div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-6 flex-shrink-0">
        {/* Notifications Placeholder */}
        <button className="relative text-slate-400 hover:text-indigo-400 transition-colors text-xl">
          🔔
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-slate-900"></span>
        </button>

        {/* User Avatar */}
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => onViewProfile(user._id)}
        >
          <div className="relative">
            {user?.profilePicture ? (
              <img src={user.profilePicture} className="w-10 h-10 rounded-full object-cover ring-2 ring-transparent group-hover:ring-indigo-500 transition-all shadow-lg" alt="User" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-white group-hover:shadow-[0_0_15px_rgba(79,70,229,0.5)] transition-all">
                {user?.username?.[0]?.toUpperCase()}
              </div>
            )}
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full"></div>
          </div>
        </div>
        
        {/* Logout Button */}
        <button onClick={logout} className="p-2 rounded-xl bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-slate-700 hover:border-red-500/30 transition-all text-xl" title="Logout">
          🚪
        </button>
      </div>
    </nav>
  );
}
