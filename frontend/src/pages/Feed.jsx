import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function Feed({ user, onViewProfile }) {
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [form, setForm] = useState({ content: '', image: '' });
  
  const [comments, setComments] = useState({});
  const [commentText, setCommentText] = useState({});
  const [showComments, setShowComments] = useState({});
  const [openMenuId, setOpenMenuId] = useState(null);
  const [editingPostId, setEditingPostId] = useState(null);
  const [editContent, setEditContent] = useState('');
  
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      const res = await api.get('/posts');
      setPosts(res.data.reverse()); 
    } catch(err) { console.error(err); }
  };

  const fetchStories = async () => {
    try {
      const res = await api.get('/stories');
      setStories(res.data.reverse());
    } catch(err) { console.error(err); }
  };

  useEffect(() => { 
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchPosts(), fetchStories()]);
      setLoading(false);
    }
    load();
  }, []);

  const handleLike = async (postId) => {
    try {
      await api.put(`/posts/${postId}/like`);
      fetchPosts(); 
    } catch(err) { console.error(err); }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!form.content && !form.image) return;
    try {
      await api.post('/posts', form);
      setForm({ content: '', image: '' }); 
      fetchPosts();
    } catch (err) {
      alert("Transmission failed: " + (err.response?.data?.message || err.message));
    }
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        await api.delete(`/posts/${postId}`);
        fetchPosts();
      } catch (err) {
        alert("Failed to delete post.");
      }
    }
  };

  const handleUpdatePost = async (postId) => {
    if (!editContent.trim()) return;
    try {
      await api.put(`/posts/${postId}`, { content: editContent });
      setEditingPostId(null);
      fetchPosts();
    } catch (err) {
      alert("Failed to update post.");
    }
  };

  const handleAddStory = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          await api.post('/stories', { image: reader.result });
          fetchStories();
        } catch (err) {
          alert("Failed to add story.");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteStory = async (storyId) => {
    if (window.confirm("Delete this story?")) {
      try {
        await api.delete(`/stories/${storyId}`);
        fetchStories();
      } catch (err) {
        alert("Failed to delete story.");
      }
    }
  };

  const fetchComments = async (postId) => {
    try {
      const res = await api.get(`/comments/post/${postId}`);
      setComments(prev => ({ ...prev, [postId]: res.data }));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleComments = (postId) => {
    const isShowing = showComments[postId];
    setShowComments(prev => ({ ...prev, [postId]: !isShowing }));
    if (!isShowing) {
      fetchComments(postId);
    }
  };

  const handlePostComment = async (postId) => {
    const text = commentText[postId];
    if (!text) return;
    try {
      await api.post('/comments', { postId, content: text });
      setCommentText(prev => ({ ...prev, [postId]: '' }));
      fetchComments(postId);
    } catch (err) {
      alert("Failed to post comment");
    }
  };

  const handleDeleteComment = async (commentId, postId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      fetchComments(postId);
    } catch (err) {
      alert("Failed to delete comment");
    }
  };

  return (
    <div className="flex-1 w-full pb-12 animate-fadeIn">
      <div className="max-w-2xl mx-auto w-full space-y-6">
        
        {/* Stories Section */}
        <div className="glass p-4 rounded-3xl mb-8">
          <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar items-center">
            {/* Add Story Button */}
            <div className="flex flex-col items-center gap-2 min-w-[72px] shrink-0">
              <label className="w-16 h-16 rounded-full border-2 border-dashed border-indigo-500/50 hover:border-indigo-400 flex items-center justify-center cursor-pointer bg-slate-800/50 hover:bg-slate-700/50 transition-all group">
                <span className="text-2xl text-indigo-400 group-hover:scale-125 transition-transform">+</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleAddStory} />
              </label>
              <span className="text-xs text-slate-400 font-semibold">Add Story</span>
            </div>

            {/* Render Stories */}
            {stories.map(story => (
              <div key={story._id} className="flex flex-col items-center gap-2 min-w-[72px] shrink-0 relative group cursor-pointer" onClick={() => onViewProfile(story.userId?._id)}>
                <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 hover:scale-105 transition-transform duration-200 shadow-md">
                  <div className="w-full h-full rounded-full border-2 border-slate-900 overflow-hidden bg-slate-800">
                    <img src={story.image} className="w-full h-full object-cover" alt="Story" />
                  </div>
                </div>
                <span className="text-xs text-slate-300 truncate w-full text-center font-medium">{story.userId?.username || 'User'}</span>
                
                {story.userId?._id === user._id && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteStory(story._id);
                    }} 
                    className="absolute -top-1 -right-1 bg-slate-800 border border-slate-700 hover:bg-red-500 hover:border-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-all shadow-lg"
                  >
                    &times;
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Create Post Section */}
        <form onSubmit={handlePost} className="glass p-6 rounded-3xl flex flex-col gap-4 shadow-lg border border-slate-700/50 relative overflow-hidden">
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex shrink-0 items-center justify-center font-bold overflow-hidden shadow-md">
               {user?.profilePicture ? <img src={user.profilePicture} className="w-full h-full object-cover"/> : user?.username?.[0]?.toUpperCase()}
            </div>
            <textarea
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="What's happening in your universe?"
              className="flex-1 bg-transparent border-none outline-none resize-none h-20 text-white placeholder-slate-500 text-[15px] pt-2"
            />
          </div>
          
          {form.image && (
            <div className="relative rounded-2xl overflow-hidden border border-slate-700/50 mt-2 bg-slate-900/50 p-2 inline-block self-start">
              <img src={form.image} alt="Preview" className="h-32 object-contain rounded-xl" />
              <button 
                type="button" 
                onClick={() => setForm({...form, image: ''})}
                className="absolute top-4 right-4 bg-black/60 hover:bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center transition backdrop-blur-sm"
              >
                &times;
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 mt-2">
            <label className="cursor-pointer text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 px-4 py-2 rounded-xl transition flex items-center gap-2 font-semibold text-sm">
              <span className="text-xl">📷</span> Photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setForm({ ...form, image: reader.result });
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>
            
            <button 
              type="submit" 
              disabled={!form.content && !form.image}
              className={`px-8 py-2.5 rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)] ${
                form.content || form.image 
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white active:scale-95' 
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              Post
            </button>
          </div>
        </form>

        {/* Posts List Section */}
        <div className="flex flex-col gap-8">
          {loading ? (
            // Skeleton Loaders
            [1, 2, 3].map(i => (
              <div key={i} className="glass p-6 rounded-3xl flex flex-col gap-4 border border-slate-700/30">
                <div className="flex gap-3 items-center">
                  <div className="w-12 h-12 rounded-full bg-slate-800 animate-shimmer"></div>
                  <div className="flex flex-col gap-2">
                    <div className="w-32 h-4 rounded bg-slate-800 animate-shimmer"></div>
                    <div className="w-20 h-3 rounded bg-slate-800 animate-shimmer"></div>
                  </div>
                </div>
                <div className="w-full h-24 rounded-xl bg-slate-800 animate-shimmer"></div>
              </div>
            ))
          ) : posts.length === 0 ? (
            <div className="glass p-12 rounded-3xl text-center border-dashed border-2 border-slate-700/50 opacity-70">
              <span className="text-6xl mb-4 block">🌌</span>
              <h3 className="text-xl font-bold mb-2 text-white">The feed is empty</h3>
              <p className="text-slate-400">Be the first to share something with the multiverse!</p>
            </div>
          ) : (
            posts.map(post => (
              <div key={post._id} className="glass p-5 md:p-6 rounded-3xl flex flex-col relative card-hover border border-slate-700/40">
                
                {/* Post Options Menu */}
                {post.userId?._id === user._id && (
                  <div className="absolute top-5 right-5 z-20">
                    <button 
                      onClick={() => setOpenMenuId(openMenuId === post._id ? null : post._id)}
                      className="text-slate-400 hover:text-white w-8 h-8 flex items-center justify-center transition bg-slate-800/30 hover:bg-slate-700/80 rounded-full"
                    >
                      •••
                    </button>
                    {openMenuId === post._id && (
                      <div className="absolute right-0 mt-2 w-36 bg-slate-800/95 backdrop-blur-md border border-slate-700 rounded-2xl shadow-xl overflow-hidden animate-scaleIn origin-top-right">
                        <button 
                          onClick={() => {
                            setEditingPostId(post._id);
                            setEditContent(post.content);
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-4 py-3 text-sm text-white hover:bg-slate-700 transition font-semibold flex items-center gap-2"
                        >
                          <span>✏️</span> Edit
                        </button>
                        <div className="h-px bg-slate-700/50 w-full"></div>
                        <button 
                          onClick={() => {
                            setOpenMenuId(null);
                            handleDeletePost(post._id);
                          }}
                          className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 transition font-semibold flex items-center gap-2"
                        >
                          <span>🗑️</span> Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}
  
                {/* Post Header */}
                <div className="flex items-center gap-3 mb-4">
                  <div 
                    className="cursor-pointer flex items-center gap-3 group/author relative"
                    onClick={() => onViewProfile(post.userId?._id)}
                  >
                    <div className="relative">
                      {post.userId?.profilePicture ? (
                        <img src={post.userId.profilePicture} className="w-12 h-12 rounded-full object-cover ring-2 ring-transparent group-hover/author:ring-indigo-500 transition-all shadow-md" alt="User" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-lg text-white group-hover/author:shadow-[0_0_15px_rgba(79,70,229,0.5)] transition-all">
                          {post.userId?.username?.[0]?.toUpperCase() || '?'}
                        </div>
                      )}
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full"></div>
                    </div>
                    <div>
                      <p className="font-bold text-[15px] group-hover/author:text-indigo-300 transition-colors flex items-center gap-1">
                        {post.userId?.username}
                        <span className="text-indigo-400 text-xs">✨</span>
                      </p>
                      <p className="text-xs text-slate-500 font-medium">
                        {new Date(post.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Post Body */}
                {editingPostId === post._id ? (
                  <div className="mb-4 flex flex-col gap-3 relative z-10 bg-slate-900/50 p-4 rounded-2xl border border-indigo-500/30 animate-fadeIn">
                    <textarea 
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full bg-transparent border-none outline-none text-white resize-none min-h-[80px]"
                    />
                    <div className="flex gap-2 justify-end pt-2 border-t border-slate-800">
                      <button 
                        onClick={() => setEditingPostId(null)}
                        className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold transition"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={() => handleUpdatePost(post._id)}
                        className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-[0_0_10px_rgba(79,70,229,0.4)]"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mb-4 whitespace-pre-wrap text-[15px] leading-relaxed text-slate-200 px-1">{post.content}</p>
                )}
  
                {/* Post Image */}
                {post.image && (
                  <div 
                    className="rounded-2xl overflow-hidden mb-4 border border-slate-800/50 bg-slate-900/50 relative group/img cursor-pointer"
                    onDoubleClick={() => handleLike(post._id)}
                  >
                    <img src={post.image} className="w-full max-h-[500px] object-cover transition-transform duration-700 group-hover/img:scale-[1.02]" alt="Post" />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                      <span className="text-white bg-black/50 px-3 py-1 rounded-full text-xs backdrop-blur-md">Double tap to like</span>
                    </div>
                  </div>
                )}
                
                {/* Post Footer Actions */}
                <div className="pt-4 flex items-center justify-between text-sm border-t border-slate-800/80">
                  <div className="flex gap-6">
                    <button 
                      onClick={() => handleLike(post._id)}
                      className={`flex items-center gap-2 font-bold tracking-wide transition-all group/btn ${
                        post.likes?.includes(user._id) 
                          ? 'text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]' 
                          : 'text-slate-400 hover:text-rose-400'
                      }`}
                    >
                      <span className="text-xl group-active/btn:scale-150 transition-transform duration-300 inline-block">
                        {post.likes?.includes(user._id) ? '❤️' : '🤍'}
                      </span>
                      <span>{post.likes?.length || 0}</span>
                    </button>
  
                    <button 
                      onClick={() => toggleComments(post._id)}
                      className="flex items-center gap-2 font-bold text-slate-400 hover:text-indigo-400 transition-colors group/btn"
                    >
                      <span className="text-xl group-hover/btn:-translate-y-1 transition-transform">💬</span> 
                      <span>Comment</span>
                    </button>
                  </div>
                  
                  <button className="text-xl text-slate-400 hover:text-white transition-colors hover:scale-110">
                    ↗️
                  </button>
                </div>
  
                {/* Comments Section */}
                {showComments[post._id] && (
                  <div className="mt-5 pt-5 border-t border-slate-800/80 flex flex-col gap-4 animate-slideDown">
                    
                    {/* Add Comment Field */}
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-700 overflow-hidden shrink-0 mt-1 shadow-inner">
                        {user.profilePicture ? <img src={user.profilePicture} className="w-full h-full object-cover" /> : <span className="flex items-center justify-center h-full text-xs font-bold bg-indigo-600">{user.username[0].toUpperCase()}</span>}
                      </div>
                      <div className="flex-1 flex items-center bg-slate-900/60 border border-slate-700 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500/30 rounded-2xl p-1 pr-2 transition-all">
                        <input 
                          type="text" 
                          placeholder="Add a comment..."
                          value={commentText[post._id] || ''}
                          onChange={(e) => setCommentText(prev => ({ ...prev, [post._id]: e.target.value }))}
                          onKeyDown={(e) => e.key === 'Enter' && handlePostComment(post._id)}
                          className="flex-1 bg-transparent border-none px-3 py-2 text-sm outline-none text-white placeholder-slate-500"
                        />
                        <button 
                          onClick={() => handlePostComment(post._id)}
                          disabled={!commentText[post._id]}
                          className="text-indigo-400 hover:text-indigo-300 font-bold text-sm px-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          Post
                        </button>
                      </div>
                    </div>
  
                    {/* List Comments */}
                    <div className="flex flex-col gap-3 max-h-60 overflow-y-auto custom-scrollbar pr-2 mt-2">
                      {comments[post._id]?.length > 0 ? (
                        comments[post._id].map(comment => (
                          <div key={comment._id} className="group flex gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-700 overflow-hidden shrink-0 cursor-pointer shadow-sm" onClick={() => onViewProfile(comment.userId?._id)}>
                              {comment.userId?.profilePicture ? <img src={comment.userId.profilePicture} className="w-full h-full object-cover" /> : <span className="flex items-center justify-center h-full text-xs font-bold bg-slate-600">{comment.userId?.username?.[0]?.toUpperCase()}</span>}
                            </div>
                            <div className="flex-1 bg-slate-800/40 p-3 rounded-2xl rounded-tl-sm relative">
                              <span 
                                className="font-bold text-sm text-indigo-300 hover:text-indigo-200 cursor-pointer transition-colors block mb-0.5"
                                onClick={() => onViewProfile(comment.userId?._id)}
                              >
                                {comment.userId?.username}
                              </span>
                              <span className="text-sm text-slate-200 break-words leading-relaxed">{comment.content}</span>
                              
                              {(comment.userId?._id === user._id || post.userId?._id === user._id) && (
                                <button 
                                  onClick={() => handleDeleteComment(comment._id, post._id)}
                                  className="absolute right-2 top-2 text-red-500/50 text-xs opacity-0 group-hover:opacity-100 hover:text-red-400 p-1 transition-all hover:bg-red-500/10 rounded-full"
                                  title="Delete comment"
                                >
                                  🗑️
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-4 text-sm text-slate-500">
                          No comments yet. Start the conversation!
                        </div>
                      )}
                    </div>
                  </div>
                )}
  
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
