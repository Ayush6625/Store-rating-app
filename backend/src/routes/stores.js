const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { getStores, submitRating, getOwnerDashboard } = require('../controllers/storeController');
const { ratingValidationRules, handleValidation } = require('../middleware/validate');

router.get('/', authenticate, authorize('user'), getStores);
router.post('/:store_id/rate', authenticate, authorize('user'), ratingValidationRules, handleValidation, submitRating);
router.get('/owner/dashboard', authenticate, authorize('store_owner'), getOwnerDashboard);

module.exports = router;
