const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Exchange = require('../models/Exchange');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   POST /api/reviews
// @desc    Create review
router.post('/', protect, async (req, res) => {
  try {
    const { exchangeId, rating, comment } = req.body;
    
    const exchange = await Exchange.findById(exchangeId);
    
    if (!exchange) {
      return res.status(404).json({ message: 'Exchange not found' });
    }
    
    if (exchange.status !== 'completed') {
      return res.status(400).json({ message: 'Can only review completed exchanges' });
    }
    
    const existingReview = await Review.findOne({
      exchange: exchangeId,
      reviewer: req.user._id
    });
    
    if (existingReview) {
      return res.status(400).json({ message: 'Already reviewed this exchange' });
    }
    
    const reviewee = exchange.requester.toString() === req.user._id.toString()
      ? exchange.owner
      : exchange.requester;
    
    const review = await Review.create({
      exchange: exchangeId,
      reviewer: req.user._id,
      reviewee,
      rating,
      comment
    });
    
    // Update user's rating
    const reviews = await Review.find({ reviewee });
    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = totalRating / reviews.length;
    
    await User.findByIdAndUpdate(reviewee, {
      rating: averageRating,
      totalReviews: reviews.length
    });
    
    res.status(201).json(review);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/reviews/user/:userId
// @desc    Get user reviews
router.get('/user/:userId', async (req, res) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name avatar')
      .populate('exchange')
      .sort('-createdAt');
    
    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;