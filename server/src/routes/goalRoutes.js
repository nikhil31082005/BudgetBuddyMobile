const express = require('express');
const router = express.Router();
const goalController = require('../controllers/goalController');

router.get('/', goalController.getGoals);
router.post('/', goalController.createGoal);
router.post('/:id/add-money', goalController.addMoneyToGoal);
router.post('/:id/close', goalController.closeGoal);
router.delete('/:id', goalController.deleteGoal);

module.exports = router;
