import { useState } from 'react';
import api from '../utils/api';

export default function Login({ setUser }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const calculateStrength = (pass) => {
    if (!pass) return 0;
    let strength = 0;
    if (pass.length > 5) strength += 1;
    if (pass.length > 8) strength += 1;
    if (/[A-Z]/.test(pass) && /[0-9]/.test(pass)) strength += 1;
    return strength; // 0, 1, 2, 3
  };

  const strength = calculateStrength(form.password);
  const strengthColors = ['bg-slate-700', 'bg-red-500', 'bg-yellow-500', 'bg-green-500'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!isLogin && form.username && !/^[a-zA-Z0-9._]+$/.test(form.username)) {
      setError('Username can only contain letters, numbers, dots (.) and underscores (_)');
      return;
    }

    setLoading(true);
    try {
      const endpoint = isLogin ? '/users/login' : '/users';
      const payload = isLogin ? { email: form.email, password: form.password } : form;
      
      const res = await api.post(endpoint, payload);
      
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex justify-center items-center relative p-4 h-full">
      {/* Animated Particles (CSS based) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="absolute rounded-full mix-blend-screen animate-float opacity-30" style={{
            width: Math.random() * 200 + 50 + 'px',
            height: Math.random() * 200 + 50 + 'px',
            background: `radial-gradient(circle, ${['#4f46e5', '#9333ea', '#06b6d4'][i%3]} 0%, transparent 70%)`,
            left: Math.random() * 100 + '%',
            top: Math.random() * 100 + '%',
            animationDelay: `-${Math.random() * 5}s`,
            animationDuration: `${Math.random() * 5 + 5}s`
          }}></div>
        ))}
      </div>

      <div className="glass-dark p-8 md:p-10 rounded-3xl w-full max-w-md relative z-10 neon-border animate-scaleIn">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-black gradient-text tracking-tighter mb-2 animate-pulse-glow">
            Multiverse
          </h1>
          <p className="text-slate-400 text-sm font-medium">Connect. Share. Explore.</p>
        </div>

        {/* Custom Tabs */}
        <div className="flex relative bg-slate-800/50 rounded-xl p-1 mb-8">
          <div 
            className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] bg-indigo-600 rounded-lg shadow-lg transition-transform duration-300 ease-out"
            style={{ transform: isLogin ? 'translateX(0)' : 'translateX(100%)' }}
          ></div>
          <button 
            type="button"
            onClick={() => { setIsLogin(true); setError(''); }}
            className={`flex-1 py-2 text-sm font-bold z-10 transition-colors ${isLogin ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Login
          </button>
          <button 
            type="button"
            onClick={() => { setIsLogin(false); setError(''); }}
            className={`flex-1 py-2 text-sm font-bold z-10 transition-colors ${!isLogin ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium animate-slideDown flex items-start gap-2">
            <span>⚠️</span>
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {!isLogin && (
            <div className="relative animate-fadeIn">
              <span className="absolute left-4 top-3.5 text-slate-500">👤</span>
              <input
                type="text"
                placeholder="Username"
                required
                className="input-field pl-11"
                onChange={(e) => setForm({ ...form, username: e.target.value })}
              />
              <p className="text-[10px] text-slate-500 mt-1.5 ml-2">Letters, numbers, dots and underscores only.</p>
            </div>
          )}
          
          <div className="relative animate-fadeIn">
            <span className="absolute left-4 top-3.5 text-slate-500">📧</span>
            <input
              type="email"
              placeholder="Email Address"
              required
              className="input-field pl-11"
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="relative animate-fadeIn">
            <span className="absolute left-4 top-3.5 text-slate-500">🔒</span>
            <input
              type="password"
              placeholder="Password"
              required
              className="input-field pl-11"
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            {!isLogin && form.password && (
              <div className="mt-2 flex gap-1 h-1.5 animate-fadeIn">
                {[1, 2, 3].map(i => (
                  <div key={i} className={`flex-1 rounded-full transition-colors duration-300 ${strength >= i ? strengthColors[strength] : 'bg-slate-700'}`}></div>
                ))}
              </div>
            )}
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className={`btn-primary mt-4 ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              isLogin ? 'Enter Multiverse 🚀' : 'Create Account ✨'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
