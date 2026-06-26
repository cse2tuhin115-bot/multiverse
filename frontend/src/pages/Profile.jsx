import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function Profile({ user, setUser }) {
  const [form, setForm] = useState({ profilePicture: user.profilePicture || '', bio: user.bio || '' });
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('posts');

  useEffect(() => {
    api.get(`/users/${user._id}`)
      .then(res => {
        setUser(res.data);
        setForm({ profilePicture: res.data.profilePicture || '', bio: res.data.bio || '' });
      })
      .catch(err => console.error(err));
  }, [user._id, setUser]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ text: '', type: '' });
    try {
      const res = await api.put(`/users/${user._id}`, form);
      setUser(res.data);
      localStorage.setItem('user', JSON.stringify(res.data));
      setMsg({ text: 'Profile updated successfully! ✨', type: 'success' });
      setTimeout(() => setMsg({ text: '', type: '' }), 3000);
    } catch (err) {
      setMsg({ text: 'Update failed: ' + (err.response?.data?.message || err.message), type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full py-8 px-4 animate-fadeIn flex flex-col gap-6">
      {/* Profile Header Card */}
      <div className="glass rounded-3xl overflow-hidden relative group">
        {/* Banner */}
        <div className="h-48 bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 relative">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30"></div>
          <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 md:left-12 md:translate-x-0">
            <div className="relative group/avatar cursor-pointer">
              <div className="w-32 h-32 rounded-full border-4 border-slate-900 overflow-hidden bg-slate-800 flex justify-center items-center shadow-2xl relative z-10 neon-border">
                {form.profilePicture || user.profilePicture ? (
                  <img src={form.profilePicture || user.profilePicture} className="w-full h-full object-cover transition-transform duration-500 group-hover/avatar:scale-110" alt="Profile" />
                ) : (
                  <span className="text-5xl font-black gradient-text">{user.username[0].toUpperCase()}</span>
                )}
              </div>
              <label className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity z-20 cursor-pointer flex-col gap-1 backdrop-blur-sm">
                <span className="text-2xl">📷</span>
                <span className="text-xs font-bold text-white uppercase tracking-wider">Change</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => setForm({ ...form, profilePicture: reader.result });
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Profile Info */}
        <div className="pt-20 pb-8 px-8 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
          <div className="text-center md:text-left w-full md:w-auto">
            <h2 className="text-3xl font-black text-white flex items-center justify-center md:justify-start gap-2 tracking-tight">
              {user.username}
              <span className="text-indigo-400 text-xl" title="Verified Explorer">✨</span>
            </h2>
            <p className="text-slate-400 font-medium mt-1">@{user.username.toLowerCase()}</p>
          </div>

          {/* Stats */}
          <div className="flex gap-4 w-full md:w-auto justify-center">
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl px-6 py-3 text-center shadow-lg hover:border-indigo-500/30 transition-colors">
              <p className="text-2xl font-black text-white">{user.followers?.length || 0}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mt-1">Followers</p>
            </div>
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl px-6 py-3 text-center shadow-lg hover:border-indigo-500/30 transition-colors">
              <p className="text-2xl font-black text-white">{user.following?.length || 0}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mt-1">Following</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Edit Form Sidebar */}
        <div className="md:col-span-1 flex flex-col gap-4">
          <div className="glass p-6 rounded-3xl">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span className="text-indigo-400">⚙️</span> Settings
            </h3>
            
            {msg.text && (
              <div className={`mb-4 p-3 rounded-xl border text-sm font-bold flex items-start gap-2 animate-slideDown ${
                msg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
              }`}>
                <span>{msg.type === 'success' ? '✓' : '⚠️'}</span>
                <p>{msg.text}</p>
              </div>
            )}

            <form onSubmit={handleUpdate} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Bio</label>
                <textarea
                  placeholder="Tell the multiverse about yourself..."
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="input-field resize-none h-32"
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className={`btn-primary w-full ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
              >
                {loading ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>
        </div>

        {/* Content Area */}
        <div className="md:col-span-2 flex flex-col gap-4">
          <div className="glass p-2 rounded-2xl flex gap-2">
            {['posts', 'activity'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 rounded-xl font-bold capitalize transition-all ${
                  activeTab === tab ? 'bg-indigo-600 shadow-lg text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="glass flex-1 rounded-3xl p-8 flex flex-col items-center justify-center text-center border-dashed border-2 border-slate-700/50">
            {activeTab === 'posts' ? (
              <div className="opacity-50 animate-fadeIn">
                <span className="text-6xl mb-4 block">📸</span>
                <h3 className="text-xl font-bold mb-2 text-slate-300">No posts yet</h3>
                <p className="text-slate-500 max-w-sm mx-auto">When you share photos and thoughts, they will appear on your profile.</p>
              </div>
            ) : (
              <div className="opacity-50 animate-fadeIn">
                <span className="text-6xl mb-4 block">📈</span>
                <h3 className="text-xl font-bold mb-2 text-slate-300">No activity yet</h3>
                <p className="text-slate-500 max-w-sm mx-auto">Your recent interactions, likes, and comments will be shown here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
