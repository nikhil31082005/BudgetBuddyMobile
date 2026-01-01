const express = require('express');
const router = express.Router();
const budgetController = require('../controllers/budgetController');

router.get('/', budgetController.getAllBudgets);
router.post('/', budgetController.addBudget);
router.delete('/:id', budgetController.deleteBudget);

module.exports = router;
