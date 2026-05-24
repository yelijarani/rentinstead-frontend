const express = require('express');
const { registerUser, loginUser, getCurrentUser, startSocialAuth, handleSocialAuthCallback, firebaseAuth } = require('../controllers/authController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/firebase', firebaseAuth);
router.get('/social/:provider', startSocialAuth);
router.get('/social/callback/:provider', handleSocialAuthCallback);
router.get('/me', protect, getCurrentUser);

module.exports = router;
