const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const Exchange = require('../models/Exchange');
const { protect } = require('../middleware/auth');

// @route   GET /api/messages/conversations
// @desc    Get all conversations for current user
router.get('/conversations', protect, async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id
    })
      .populate('participants', 'name email avatar')
      .populate('exchange', 'skillOffered skillRequested status')
      .sort('-updatedAt');
    
    // Populate skill details
    for (let conv of conversations) {
      if (conv.exchange) {
        await conv.populate('exchange.skillOffered', 'title');
        await conv.populate('exchange.skillRequested', 'title');
      }
    }
    
    res.json(conversations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/messages/:exchangeId
// @desc    Get messages for an exchange
router.get('/:exchangeId', protect, async (req, res) => {
  try {
    const exchange = await Exchange.findById(req.params.exchangeId);
    
    if (!exchange) {
      return res.status(404).json({ message: 'Exchange not found' });
    }
    
    // Check if user is part of the exchange
    if (exchange.requester.toString() !== req.user._id.toString() && 
        exchange.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    const messages = await Message.find({ exchange: req.params.exchangeId })
      .populate('sender', 'name email avatar')
      .sort('createdAt');
    
    // Mark messages as read
    await Message.updateMany(
      {
        exchange: req.params.exchangeId,
        receiver: req.user._id,
        read: false
      },
      {
        read: true,
        readAt: Date.now()
      }
    );
    
    // Update conversation unread count
    await Conversation.findOneAndUpdate(
      { exchange: req.params.exchangeId },
      {
        $set: { [`unreadCount.${req.user._id}`]: 0 }
      }
    );
    
    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/messages
// @desc    Send a message
router.post('/', protect, async (req, res) => {
  try {
    const { exchangeId, content } = req.body;
    
    const exchange = await Exchange.findById(exchangeId);
    
    if (!exchange) {
      return res.status(404).json({ message: 'Exchange not found' });
    }
    
    // Determine receiver
    const receiver = exchange.requester.toString() === req.user._id.toString()
      ? exchange.owner
      : exchange.requester;
    
    const message = await Message.create({
      exchange: exchangeId,
      sender: req.user._id,
      receiver,
      content
    });
    
    // Update or create conversation
    let conversation = await Conversation.findOne({ exchange: exchangeId });
    
    if (!conversation) {
      conversation = await Conversation.create({
        exchange: exchangeId,
        participants: [exchange.requester, exchange.owner],
        lastMessage: content,
        lastMessageAt: Date.now(),
        unreadCount: {
          [exchange.requester.toString()]: 0,
          [exchange.owner.toString()]: 0
        }
      });
    }
    
    // Update conversation
    conversation.lastMessage = content;
    conversation.lastMessageAt = Date.now();
    conversation.updatedAt = Date.now();
    
    // Increment unread count for receiver
    const currentUnread = conversation.unreadCount.get(receiver.toString()) || 0;
    conversation.unreadCount.set(receiver.toString(), currentUnread + 1);
    
    await conversation.save();
    
    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name email avatar');
    
    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/messages/read/:exchangeId
// @desc    Mark all messages as read for an exchange
router.put('/read/:exchangeId', protect, async (req, res) => {
  try {
    await Message.updateMany(
      {
        exchange: req.params.exchangeId,
        receiver: req.user._id,
        read: false
      },
      {
        read: true,
        readAt: Date.now()
      }
    );
    
    await Conversation.findOneAndUpdate(
      { exchange: req.params.exchangeId },
      {
        $set: { [`unreadCount.${req.user._id}`]: 0 }
      }
    );
    
    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/messages/unread/count
// @desc    Get total unread messages count
router.get('/unread/count', protect, async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.user._id,
      read: false
    });
    
    res.json({ count });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});


// In the GET /api/messages/conversations route, modify the response
router.get('/conversations', protect, async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id
    })
      .populate('participants', 'name email avatar')
      .populate('exchange', 'skillOffered skillRequested status')
      .sort('-updatedAt');
    
    // Populate skill details
    for (let conv of conversations) {
      if (conv.exchange) {
        await conv.populate('exchange.skillOffered', 'title');
        await conv.populate('exchange.skillRequested', 'title');
      }
    }
    
    // Convert conversations to plain objects and transform unreadCount
    const transformedConversations = conversations.map(conv => {
      const convObj = conv.toObject();
      // Convert Map to plain object if it exists
      if (convObj.unreadCount) {
        // If it's a Map, convert to object
        if (convObj.unreadCount instanceof Map) {
          const unreadObj = {};
          convObj.unreadCount.forEach((value, key) => {
            unreadObj[key] = value;
          });
          convObj.unreadCount = unreadObj;
        }
      } else {
        convObj.unreadCount = {};
      }
      return convObj;
    });
    
    res.json(transformedConversations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;