const express = require('express');
const router = express.Router();
const User = require('../models/usermodel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const validator = require('validator');
const auth = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
});

// Get all users
router.get('/', auth, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Search users by username (must be before /:id)
router.get('/search', auth, async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res.json([]);
    }
    const users = await User.find({
      username: { $regex: query, $options: 'i' }
    }).select('username profilePicture bio followers following').limit(20);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get a specific user by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('followers', 'username profilePicture bio')
      .populate('following', 'username profilePicture bio');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a new user
router.post('/', authLimiter, async (req, res) => {
  const { username, email, password, profilePicture, bio } = req.body;
  
  if (username && !/^[a-zA-Z0-9._]+$/.test(username)) {
    return res.status(400).json({ message: 'Username can only contain alphanumeric characters, dots (.) and underscores (_)' });
  }

  if (email && !validator.isEmail(email)) {
    return res.status(400).json({ message: 'Invalid email format' });
  }

  try {
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      username,
      email,
      password: hashedPassword,
      profilePicture,
      bio
    });

    const newUser = await user.save();
    const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
    
    const userToReturn = newUser.toObject();
    delete userToReturn.password;

    res.status(201).json({ user: userToReturn, token });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Login a user
router.post('/login', authLimiter, async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(req.body.password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
    
    const userToReturn = user.toObject();
    delete userToReturn.password;

    res.json({ user: userToReturn, token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update a user
router.put('/:id', auth, async (req, res) => {
  if (req.userId !== req.params.id) {
    return res.status(403).json({ message: 'You can only update your own profile' });
  }

  const { username, password, email, ...rest } = req.body;
  
  if (username && !/^[a-zA-Z0-9._]+$/.test(username)) {
    return res.status(400).json({ message: 'Username can only contain alphanumeric characters, dots (.) and underscores (_)' });
  }

  const updateData = { username, email, ...rest };
  
  if (password) {
    const salt = await bcrypt.genSalt(12);
    updateData.password = await bcrypt.hash(password, salt);
  }

  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');
    if (!updatedUser) return res.status(404).json({ message: 'User not found' });
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Follow a user
router.put('/:id/follow', auth, async (req, res) => {
  if (req.userId === req.params.id) {
    return res.status(400).json({ message: 'You cannot follow yourself' });
  }
  try {
    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.userId);
    
    if (!userToFollow || !currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if already following
    if (userToFollow.followers.includes(req.userId)) {
      return res.status(400).json({ message: 'You already follow this user' });
    }
    
    // Add follower/following
    userToFollow.followers.push(req.userId);
    currentUser.following.push(req.params.id);
    
    await userToFollow.save();
    await currentUser.save();
    
    const returnUser = currentUser.toObject();
    delete returnUser.password;
    res.json({ message: 'Successfully followed user', user: returnUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Unfollow a user
router.put('/:id/unfollow', auth, async (req, res) => {
  if (req.userId === req.params.id) {
    return res.status(400).json({ message: 'You cannot unfollow yourself' });
  }
  try {
    const userToUnfollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.userId);
    
    if (!userToUnfollow || !currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if following
    if (!userToUnfollow.followers.includes(req.userId)) {
      return res.status(400).json({ message: 'You are not following this user' });
    }
    
    // Remove follower/following
    userToUnfollow.followers = userToUnfollow.followers.filter(id => id.toString() !== req.userId);
    currentUser.following = currentUser.following.filter(id => id.toString() !== req.params.id);
    
    await userToUnfollow.save();
    await currentUser.save();
    
    const returnUser = currentUser.toObject();
    delete returnUser.password;
    res.json({ message: 'Successfully unfollowed user', user: returnUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete a user
router.delete('/:id', auth, async (req, res) => {
  if (req.userId !== req.params.id) {
    return res.status(403).json({ message: 'You can only delete your own profile' });
  }
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
