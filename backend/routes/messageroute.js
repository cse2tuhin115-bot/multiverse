const express = require('express');
const router = express.Router();
const Message = require('../models/messagemodel');
const auth = require('../middleware/auth');

// Get messages between two users
router.get('/:user1Id/:user2Id', auth, async (req, res) => {
  if (req.userId !== req.params.user1Id && req.userId !== req.params.user2Id) {
    return res.status(403).json({ message: 'You can only view your own messages' });
  }
  
  try {
    const messages = await Message.find({
      $or: [
        { senderId: req.params.user1Id, receiverId: req.params.user2Id },
        { senderId: req.params.user2Id, receiverId: req.params.user1Id }
      ]
    }).sort({ createdAt: 1 }); // Sort by time

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Send a message
router.post('/', auth, async (req, res) => {
  const message = new Message({
    senderId: req.userId,
    receiverId: req.body.receiverId,
    text: req.body.text
  });

  try {
    const newMessage = await message.save();
    res.status(201).json(newMessage);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
