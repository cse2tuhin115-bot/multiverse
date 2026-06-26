import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function UserProfileModal({ userId, onClose, currentUser, setCurrentUser, onStartChat }) {
  const [targetUser, setTargetUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('bio');

  const fetchTargetUser = async (id) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/users/${id}`);
      setTargetUser(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load user profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchTargetUser(userId);
      setActiveTab('bio');
    }
  }, [userId]);

  if (!userId) return null;

  const isSelf = currentUser?._id === targetUser?._id;
  const isFollowing = currentUser?.following?.some(
    (id) => (typeof id === 'object' ? id._id === targetUser?._id : id === targetUser?._id)
  );

  const handleFollowToggle = async () => {
    if (!targetUser) return;
    try {
      const endpoint = isFollowing ? 'unfollow' : 'follow';
      const res = await api.put(`/users/${targetUser._id}/${endpoint}`, {
        userId: currentUser._id,
      });
      const updatedUser = res.data.user;
      setCurrentUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      fetchTargetUser(targetUser._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm animate-fadeIn cursor-pointer"
        onClick={onClose}
      ></div>

      {/* Modal Card */}
      <div className="relative w-full max-w-lg glass-dark rounded-3xl overflow-hidden animate-scaleIn z-10 shadow-2xl border border-indigo-500/20">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white bg-black/40 hover:bg-black/60 rounded-full w-8 h-8 flex items-center justify-center font-bold transition-all text-lg z-20 backdrop-blur-md border border-slate-700/50"
        >
          &times;
        </button>

        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-indigo-400 font-medium animate-pulse">Scanning multiverse...</p>
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <p className="text-rose-400 font-medium mb-6 bg-rose-500/10 p-4 rounded-xl border border-rose-500/20">{error}</p>
            <button onClick={onClose} className="btn-secondary">Close Portal</button>
          </div>
        ) : (
          <div>
            {/* Top Banner / Header Decor */}
            <div className="h-32 bg-gradient-to-br from-indigo-900/80 via-purple-900/80 to-slate-900 relative overflow-hidden">
              <div className="absolute inset-0 opacity-30 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')]"></div>
              <div className="absolute -bottom-16 left-8 z-10">
                <div className="w-28 h-28 rounded-full border-4 border-slate-950 overflow-hidden bg-slate-800 flex justify-center items-center shadow-[0_0_20px_rgba(79,70,229,0.4)] ring-2 ring-indigo-500/50 relative group">
                  {targetUser.profilePicture ? (
                    <img src={targetUser.profilePicture} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="Profile" />
                  ) : (
                    <span className="text-4xl font-black gradient-text">{targetUser.username[0].toUpperCase()}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Profile Content */}
            <div className="pt-20 px-8 pb-8">
              <div className="flex justify-between items-start gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-black text-white flex items-center gap-2 tracking-tight">
                    {targetUser.username}
                    <span className="text-indigo-400 text-lg" title="Verified Explorer">✨</span>
                  </h2>
                  <p className="text-sm text-slate-400 font-medium">@{targetUser.username.toLowerCase()}</p>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  {!isSelf ? (
                    <>
                      <button
                        onClick={handleFollowToggle}
                        className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg active:scale-95 flex items-center gap-2 ${
                          isFollowing
                            ? 'bg-slate-800/80 border border-slate-700 text-slate-300 hover:bg-rose-500/10 hover:border-rose-500/30 hover:text-rose-400'
                            : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-[0_0_15px_rgba(79,70,229,0.3)]'
                        }`}
                      >
                        {isFollowing ? 'Following ✓' : 'Follow +'}
                      </button>
                      <button
                        onClick={() => {
                          onStartChat(targetUser);
                          onClose();
                        }}
                        className="px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-indigo-500/20 text-indigo-300 border border-slate-700 hover:border-indigo-500/50 font-bold text-sm transition-all shadow-lg active:scale-95"
                      >
                        💬
                      </button>
                    </>
                  ) : (
                    <span className="px-4 py-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-sm font-bold rounded-xl flex items-center gap-2">
                      👤 You
                    </span>
                  )}
                </div>
              </div>

              {/* Stats Overview */}
              <div className="flex gap-6 mb-6 p-4 rounded-2xl bg-slate-800/30 border border-slate-700/50">
                <div className="flex flex-col">
                  <span className="text-2xl font-black text-white">{targetUser.followers?.length || 0}</span>
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Followers</span>
                </div>
                <div className="w-px bg-slate-700/50"></div>
                <div className="flex flex-col">
                  <span className="text-2xl font-black text-white">{targetUser.following?.length || 0}</span>
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Following</span>
                </div>
              </div>

              {/* Tabs navigation */}
              <div className="flex border-b border-slate-700/50 mb-4">
                {['bio', 'followers', 'following'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 pb-3 text-sm font-bold capitalize transition-all relative ${
                      activeTab === tab ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {tab}
                    {activeTab === tab && (
                      <span className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-500 rounded-t-full shadow-[0_0_10px_rgba(99,102,241,0.5)] animate-fadeIn"></span>
                    )}
                  </button>
                ))}
              </div>

              {/* Tab Panel Content */}
              <div className="min-h-[150px] max-h-[250px] overflow-y-auto custom-scrollbar pr-2">
                {activeTab === 'bio' && (
                  <div className="p-2 text-slate-300 whitespace-pre-wrap text-sm leading-relaxed font-medium animate-fadeIn">
                    {targetUser.bio ? (
                      <p>{targetUser.bio}</p>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-slate-500 gap-2 opacity-50">
                        <span className="text-3xl">📝</span>
                        <p className="italic">No bio written yet.</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'followers' && (
                  <div className="space-y-2 animate-fadeIn">
                    {targetUser.followers?.length > 0 ? (
                      targetUser.followers.map((f) => (
                        <div
                          key={f._id}
                          onClick={() => fetchTargetUser(f._id)}
                          className="flex items-center gap-4 p-3 rounded-xl bg-slate-800/40 hover:bg-slate-700/60 cursor-pointer border border-transparent hover:border-slate-600 transition-all card-hover"
                        >
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-indigo-600 to-purple-600 flex justify-center items-center text-sm font-bold shadow-md">
                            {f.profilePicture ? (
                              <img src={f.profilePicture} className="w-full h-full object-cover" alt="Profile" />
                            ) : (
                              <span className="text-white">{f.username?.[0]?.toUpperCase()}</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-white truncate">{f.username}</p>
                            {f.bio && <p className="text-xs text-slate-400 truncate">{f.bio}</p>}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-slate-500 py-8 italic opacity-50 flex flex-col items-center gap-2">
                        <span className="text-3xl">👻</span>
                        <p>No followers yet.</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'following' && (
                  <div className="space-y-2 animate-fadeIn">
                    {targetUser.following?.length > 0 ? (
                      targetUser.following.map((f) => (
                        <div
                          key={f._id}
                          onClick={() => fetchTargetUser(f._id)}
                          className="flex items-center gap-4 p-3 rounded-xl bg-slate-800/40 hover:bg-slate-700/60 cursor-pointer border border-transparent hover:border-slate-600 transition-all card-hover"
                        >
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-indigo-600 to-purple-600 flex justify-center items-center text-sm font-bold shadow-md">
                            {f.profilePicture ? (
                              <img src={f.profilePicture} className="w-full h-full object-cover" alt="Profile" />
                            ) : (
                              <span className="text-white">{f.username?.[0]?.toUpperCase()}</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-white truncate">{f.username}</p>
                            {f.bio && <p className="text-xs text-slate-400 truncate">{f.bio}</p>}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-slate-500 py-8 italic opacity-50 flex flex-col items-center gap-2">
                        <span className="text-3xl">🔭</span>
                        <p>Not exploring anyone yet.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
