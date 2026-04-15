const express = require('express');
const router = express.Router();
const Exchange = require('../models/Exchange');
const Skill = require('../models/Skill');
const { protect } = require('../middleware/auth');

// @route   POST /api/exchanges
// @desc    Create exchange request
router.post('/', protect, async (req, res) => {
  try {
    const { skillOffered, skillRequested, message } = req.body;
    
    const offeredSkill = await Skill.findById(skillOffered);
    const requestedSkill = await Skill.findById(skillRequested);
    
    if (!offeredSkill || !requestedSkill) {
      return res.status(404).json({ message: 'Skill not found' });
    }
    
    if (offeredSkill.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to offer this skill' });
    }
    
    const exchange = await Exchange.create({
      skillOffered,
      skillRequested,
      requester: req.user._id,
      owner: requestedSkill.user,
      message
    });
    
    res.status(201).json(exchange);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/exchanges
// @desc    Get user's exchanges
router.get('/', protect, async (req, res) => {
  try {
    const exchanges = await Exchange.find({
      $or: [{ requester: req.user._id }, { owner: req.user._id }]
    })
      .populate('skillOffered', 'title description category')
      .populate('skillRequested', 'title description category')
      .populate('requester', 'name email')
      .populate('owner', 'name email')
      .sort('-createdAt');
    
    res.json(exchanges);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/exchanges/:id/status
// @desc    Update exchange status
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const exchange = await Exchange.findById(req.params.id);
    
    if (!exchange) {
      return res.status(404).json({ message: 'Exchange not found' });
    }
    
    if (exchange.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    exchange.status = status;
    if (status === 'completed') {
      exchange.completedAt = Date.now();
    }
    
    await exchange.save();
    res.json(exchange);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;