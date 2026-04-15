const express = require('express');
const router = express.Router();
const Skill = require('../models/Skill');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   GET /api/skills
// @desc    Get all skills
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = { status: 'available' };
    
    if (category) {
      query.category = category;
    }
    
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }
    
    const skills = await Skill.find(query)
      .populate('user', 'name email rating avatar')
      .sort('-createdAt');
    
    res.json(skills);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/skills/user
// @desc    Get user's skills
router.get('/user', protect, async (req, res) => {
  try {
    const skills = await Skill.find({ user: req.user._id })
      .populate('user', 'name email rating')
      .sort('-createdAt');
    res.json(skills);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/skills/:id
// @desc    Get single skill
router.get('/:id', async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id).populate('user', 'name email bio rating avatar location');
    
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }
    
    res.json(skill);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/skills
// @desc    Create a skill
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, category, experienceLevel } = req.body;
    
    const skill = await Skill.create({
      title,
      description,
      category,
      experienceLevel,
      user: req.user._id
    });
    
    // Add skill to user's skills array
    await User.findByIdAndUpdate(req.user._id, {
      $push: { skills: skill._id }
    });
    
    res.status(201).json(skill);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/skills/:id
// @desc    Update skill
router.put('/:id', protect, async (req, res) => {
  try {
    let skill = await Skill.findById(req.params.id);
    
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }
    
    if (skill.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    skill = await Skill.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    
    res.json(skill);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/skills/:id
// @desc    Delete skill
router.delete('/:id', protect, async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);
    
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }
    
    if (skill.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await skill.deleteOne();
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { skills: req.params.id }
    });
    
    res.json({ message: 'Skill removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;