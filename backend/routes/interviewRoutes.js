
const express = require('express');
const router = express.Router();

const {
  createInterview,
  getInterviews,
  getInterview,
  updateInterview,
  deleteInterview,
} = require('../controllers/interviewController');

const { protect } = require('../middleware/authMiddleware');

// All interview routes require authentication
router.use(protect);

// Get all interviews
router.get('/', getInterviews);

// Create an interview
router.post('/', createInterview);

// Get a single interview
router.get('/:id', getInterview);

// Update an interview
router.put('/:id', updateInterview);

// Delete an interview
router.delete('/:id', deleteInterview);

module.exports = router;
