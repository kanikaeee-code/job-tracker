
const express = require('express');
const router = express.Router();

const {
  getJobActivities,
} = require('../controllers/activityController');

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/:jobId', getJobActivities);

module.exports = router;
