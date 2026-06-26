const express = require('express');
const router = express.Router();
const Comment = require('../models/commentmodel');
const Post = require('../models/postmodel');
const auth = require('../middleware/auth');

// Get all comments for a post
router.get('/post/:postId', auth, async (req, res) => {
  try {
    const comments = await Comment.find({ postId: req.params.postId }).populate('userId', 'username profilePicture');
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a comment
router.post('/', auth, async (req, res) => {
  const comment = new Comment({
    postId: req.body.postId,
    userId: req.userId,
    content: req.body.content
  });

  try {
    const newComment = await comment.save();
    res.status(201).json(newComment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete a comment
router.delete('/:id', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    
    // Allow comment owner or post owner to delete
    const post = await Post.findById(comment.postId);
    if (comment.userId.toString() !== req.userId && post?.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'You can only delete your own comment' });
    }

    await Comment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
