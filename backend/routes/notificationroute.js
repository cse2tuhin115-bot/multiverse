const express = require('express');
const router = express.Router();
const Notification = require('../models/notificationmodel');
const auth = require('../middleware/auth');

// Get all notifications for a specific user
router.get('/:userId', auth, async (req, res) => {
  if (req.userId !== req.params.userId) {
    return res.status(403).json({ message: 'You can only view your own notifications' });
  }

  try {
    const notifications = await Notification.find({ receiverId: req.params.userId })
      .populate('senderId', 'username profilePicture')
      .sort({ createdAt: -1 }); // Newest first

    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a notification
router.post('/', auth, async (req, res) => {
  const notification = new Notification({
    receiverId: req.body.receiverId,
    senderId: req.userId,
    type: req.body.type,
    postId: req.body.postId
  });

  try {
    const newNotification = await notification.save();
    res.status(201).json(newNotification);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Mark notification as read
router.put('/:id/read', auth, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    
    if (notification.receiverId.toString() !== req.userId) {
      return res.status(403).json({ message: 'You can only update your own notifications' });
    }

    notification.isRead = true;
    await notification.save();

    res.json(notification);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
