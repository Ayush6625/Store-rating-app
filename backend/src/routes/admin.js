const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  getDashboardStats, getUsers, getUserById,
  createUser, getStores, createStore
} = require('../controllers/adminController');
const { userValidationRules, storeValidationRules, handleValidation } = require('../middleware/validate');

router.use(authenticate, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.post('/users', userValidationRules, handleValidation, createUser);
router.get('/stores', getStores);
router.post('/stores', storeValidationRules, handleValidation, createStore);

module.exports = router;
