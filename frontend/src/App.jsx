import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Feed from './pages/Feed';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import Navbar from './components/Navbar';
import UserProfileModal from './components/UserProfileModal';

export default function App() {
  const [user, setUser] = useState(null);
  const [viewingProfileId, setViewingProfileId] = useState(null);
  const [activeChatUser, setActiveChatUser] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  return (
    <div className="h-screen flex flex-col text-white relative overflow-hidden bg-slate-950 animate-fadeIn">
      {/* Premium Ambient Background */}
      <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-indigo-900/20 blur-[120px] mix-blend-screen animate-float pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-purple-900/20 blur-[150px] mix-blend-screen animate-float pointer-events-none" style={{ animationDelay: '-3s' }}></div>
      <div className="absolute top-[40%] left-[60%] w-[30vw] h-[30vw] rounded-full bg-cyan-900/10 blur-[100px] mix-blend-screen animate-float pointer-events-none" style={{ animationDelay: '-1.5s' }}></div>

      <div className="relative z-10 flex flex-col h-full flex-1 min-h-0">
        {user && <Navbar user={user} setUser={setUser} onViewProfile={setViewingProfileId} />}
        
        <main className="flex-1 flex flex-col min-h-0 overflow-y-auto custom-scrollbar">
          <Routes>
            <Route path="/" element={!user ? <Login setUser={setUser} /> : <Navigate to="/feed" />} />
            <Route path="/feed" element={user ? <Feed user={user} onViewProfile={setViewingProfileId} /> : <Navigate to="/" />} />
            <Route path="/messages" element={user ? <Messages user={user} activeChatUser={activeChatUser} setActiveChatUser={setActiveChatUser} /> : <Navigate to="/" />} />
            <Route path="/profile" element={user ? <Profile user={user} setUser={setUser} /> : <Navigate to="/" />} />
          </Routes>
        </main>
      </div>

      {viewingProfileId && (
        <UserProfileModal
          userId={viewingProfileId}
          onClose={() => setViewingProfileId(null)}
          currentUser={user}
          setCurrentUser={setUser}
          onStartChat={(targetUser) => {
            setActiveChatUser(targetUser);
            navigate('/messages');
          }}
        />
      )}
    </div>
  );
}
