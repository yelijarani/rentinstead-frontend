const express = require('express');
const { setTrustedStatus } = require('../controllers/userController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.put('/:id/trusted', protect, setTrustedStatus);

module.exports = router;
