import { useState, useEffect, useRef } from 'react';
import api from '../utils/api';

export default function Messages({ user, activeChatUser, setActiveChatUser }) {
  const [users, setUsers] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const chatContainerRef = useRef(null);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    api.get('/users').then(res => {
      const filteredUsers = res.data.filter(u => u._id !== user._id);
      setUsers(filteredUsers);
    }).catch(console.error);
  }, [user._id]);

  useEffect(() => {
    if (activeChatUser) {
      setActiveUser(activeChatUser);
      setActiveChatUser(null); 
    }
  }, [activeChatUser, setActiveChatUser]);

  useEffect(() => {
    if (!activeUser) return;
    const fetchMsgs = async () => {
      try {
        const res = await api.get(`/messages/${user._id}/${activeUser._id}`);
        setMessages(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchMsgs();
    const intId = setInterval(fetchMsgs, 3000);
    return () => clearInterval(intId);
  }, [activeUser, user._id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMsg = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeUser) return;
    try {
      const res = await api.post('/messages', { receiverId: activeUser._id, text });
      setMessages([...messages, res.data]);
      setText('');
    } catch (err) {
      console.error(err);
    }
  };

  const filteredUsers = users.filter(u => u.username.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col md:flex-row gap-4 min-h-0 animate-fadeIn p-2 md:p-0">
      {/* Sidebar: Users List */}
      <div className={`w-full md:w-80 glass flex flex-col overflow-hidden rounded-3xl ${activeUser ? 'hidden md:flex' : 'flex'} border border-slate-700/50 shadow-2xl`}>
        <div className="p-4 bg-slate-800/80 backdrop-blur-md border-b border-slate-700/50 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h2 className="font-black text-xl gradient-text tracking-tight">Messages</h2>
            <button className="w-8 h-8 rounded-full bg-slate-700/50 hover:bg-slate-600 flex items-center justify-center transition-colors">
              <span className="text-slate-300">📝</span>
            </button>
          </div>
          
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-slate-500 text-sm">🔍</span>
            <input 
              type="text" 
              placeholder="Search contacts..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-700/80 rounded-xl py-2 pl-9 pr-3 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all text-sm text-white placeholder-slate-500"
            />
          </div>
        </div>
        
        <div className="overflow-y-auto flex-1 custom-scrollbar">
          {filteredUsers.length > 0 ? (
            filteredUsers.map(u => {
              const isActive = activeUser?._id === u._id;
              return (
                <div 
                  key={u._id} 
                  onClick={() => setActiveUser(u)}
                  className={`flex items-center gap-3 p-4 cursor-pointer transition-all border-b border-slate-800/50 last:border-b-0 ${
                    isActive 
                      ? 'bg-indigo-600/20 border-l-4 border-l-indigo-500' 
                      : 'hover:bg-slate-800/60 border-l-4 border-l-transparent'
                  }`}
                >
                  <div className="relative">
                    {u.profilePicture ? (
                      <img src={u.profilePicture} className="w-12 h-12 rounded-full object-cover shadow-md" alt="User" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex justify-center items-center font-bold text-lg shadow-md">
                        {u.username[0].toUpperCase()}
                      </div>
                    )}
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full"></div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-bold truncate ${isActive ? 'text-indigo-300' : 'text-slate-200'}`}>{u.username}</h3>
                    <p className="text-xs text-slate-500 truncate">Tap to open chat</p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-slate-500 text-sm">No contacts found.</div>
          )}
        </div>
      </div>

      {/* Main Area: Chat Window */}
      <div className={`flex-1 glass flex flex-col overflow-hidden rounded-3xl ${!activeUser ? 'hidden md:flex' : 'flex'} border border-slate-700/50 shadow-2xl relative`}>
        {activeUser ? (
          <>
            {/* Chat Header */}
            <div className="p-4 bg-slate-800/80 backdrop-blur-md border-b border-slate-700/50 flex items-center gap-4 z-10 shadow-sm">
              <button 
                onClick={() => setActiveUser(null)}
                className="md:hidden w-10 h-10 rounded-full bg-slate-700/50 hover:bg-slate-600 flex items-center justify-center transition-colors"
              >
                <span>⬅️</span>
              </button>
              
              <div className="relative">
                {activeUser.profilePicture ? (
                  <img src={activeUser.profilePicture} className="w-10 h-10 rounded-full object-cover" alt="User" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex justify-center items-center font-bold">
                    {activeUser.username[0].toUpperCase()}
                  </div>
                )}
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-slate-800 rounded-full"></div>
              </div>
              
              <div className="flex-1 min-w-0">
                <h2 className="font-bold text-white truncate">{activeUser.username}</h2>
                <p className="text-xs text-green-400 font-medium">Online</p>
              </div>
              
              <div className="flex gap-2">
                <button className="w-10 h-10 rounded-full bg-slate-700/30 hover:bg-slate-600/50 flex items-center justify-center transition-colors text-slate-300">📞</button>
                <button className="w-10 h-10 rounded-full bg-slate-700/30 hover:bg-slate-600/50 flex items-center justify-center transition-colors text-slate-300">📹</button>
              </div>
            </div>
            
            {/* Messages Area */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none z-0"></div>
            
            <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 custom-scrollbar relative z-10">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-4 opacity-50">
                  <span className="text-5xl">👋</span>
                  <p>Say hi to {activeUser.username}!</p>
                </div>
              ) : (
                messages.map(msg => {
                  const isMe = msg.senderId === user._id;
                  return (
                    <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-slideUp`}>
                      <div className={`
                        relative px-5 py-3 max-w-[80%] md:max-w-[70%] shadow-md group
                        ${isMe 
                          ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-2xl rounded-br-sm' 
                          : 'bg-slate-800 border border-slate-700 text-slate-200 rounded-2xl rounded-bl-sm'}
                      `}>
                        <p className="text-[15px] leading-relaxed break-words">{msg.text}</p>
                        
                        <div className={`flex items-center gap-1 mt-1 text-[10px] ${isMe ? 'text-indigo-200 justify-end' : 'text-slate-400'}`}>
                          <span>{new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          {isMe && <span className="text-cyan-300 ml-1">✓✓</span>}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input Form */}
            <form onSubmit={sendMsg} className="p-3 md:p-4 bg-slate-800/80 backdrop-blur-md border-t border-slate-700/50 flex items-end gap-2 z-10">
              <button type="button" className="p-3 rounded-full hover:bg-slate-700 text-slate-400 transition-colors hidden sm:block">
                📎
              </button>
              <div className="flex-1 bg-slate-900/60 border border-slate-700 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500/50 rounded-2xl flex items-center transition-all">
                <button type="button" className="p-3 text-slate-400 hover:text-slate-200 transition-colors">
                  😊
                </button>
                <input
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder="Message..."
                  className="flex-1 bg-transparent border-none py-3 px-1 outline-none text-white text-[15px]"
                  autoComplete="off"
                />
              </div>
              <button 
                type="submit" 
                disabled={!text.trim()}
                className={`p-3.5 rounded-full flex items-center justify-center transition-all ${
                  text.trim() 
                    ? 'bg-indigo-600 hover:bg-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.4)] text-white' 
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span className={text.trim() ? 'animate-pulse' : ''}>🚀</span>
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col justify-center items-center text-slate-400 gap-4">
            <div className="w-24 h-24 rounded-full bg-slate-800/50 flex items-center justify-center text-4xl mb-4 border border-slate-700/50 shadow-lg">
              💬
            </div>
            <h3 className="text-xl font-bold text-white">Your Messages</h3>
            <p className="text-sm">Select a conversation or start a new one.</p>
            <button className="mt-4 btn-primary rounded-full px-8 py-2.5 text-sm">
              New Message
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
