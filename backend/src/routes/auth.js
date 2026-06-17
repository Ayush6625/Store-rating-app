const router = require('express').Router();
const { login, register, updatePassword } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { userValidationRules, passwordUpdateRules, handleValidation } = require('../middleware/validate');

router.post('/login', login);
router.post('/register', userValidationRules, handleValidation, register);
router.put('/password', authenticate, passwordUpdateRules, handleValidation, updatePassword);

module.exports = router;
