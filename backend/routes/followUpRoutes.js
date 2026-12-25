
const express = require('express');
const router = express.Router();

const {
  createFollowUp,
  getFollowUps,
  getFollowUp,
  updateFollowUp,
  deleteFollowUp,
} = require('../controllers/followUpController');

const { protect } = require('../middleware/authMiddleware');

// Protect all follow-up routes
router.use(protect);

// GET all follow-ups
router.get('/', getFollowUps);

// CREATE follow-up
router.post('/', createFollowUp);

// GET single follow-up
router.get('/:id', getFollowUp);

// UPDATE follow-up
router.put('/:id', updateFollowUp);

// DELETE follow-up
router.delete('/:id', deleteFollowUp);

module.exports = router;
