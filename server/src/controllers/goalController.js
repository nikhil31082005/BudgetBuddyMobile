const { db } = require('../config/firebase');

// Mock fallback for errors or offline (optional, but good practice if we want to mimic transactionController)
// For now, let's go direct to DB as requested.

exports.getGoals = async (req, res) => {
    try {
        const snapshot = await db.collection('goals').get();
        if (snapshot.empty) {
            return res.json([]);
        }
        const goals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        res.json(goals);
    } catch (error) {
        console.error('Error fetching goals:', error);
        res.status(500).json({ error: 'Failed to fetch goals' });
    }
};

exports.createGoal = async (req, res) => {
    try {
        const { name, targetAmount, deadline } = req.body;
        if (!name || !targetAmount) {
            return res.status(400).json({ error: 'Name and target amount are required' });
        }

        const newGoal = {
            name,
            targetAmount: parseFloat(targetAmount),
            savedAmount: 0,
            deadline: deadline || null,
            createdAt: new Date().toISOString()
        };

        const docRef = await db.collection('goals').add(newGoal);
        res.status(201).json({ id: docRef.id, ...newGoal });
    } catch (error) {
        console.error('Error creating goal:', error);
        res.status(500).json({ error: 'Failed to create goal' });
    }
};

exports.addMoneyToGoal = async (req, res) => {
    try {
        const { id } = req.params;
        const { amount } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ error: 'Valid amount is required' });
        }

        const parsedAmount = parseFloat(amount);

        // --- Balance Check Start ---
        // Calculate current balance to ensure sufficiency
        // (Similar logic to transactionController)
        const snapshot = await db.collection('transactions').get();
        let balance = 0;
        snapshot.forEach(doc => {
            const data = doc.data();
            const amt = parseFloat(data.amount);
            if (data.type === 'income') balance += amt;
            else if (data.type === 'expense' || data.type === 'saving') balance -= amt;
        });

        if (balance < parsedAmount) {
            return res.status(400).json({ error: 'Insufficient balance to add to goal', currentBalance: balance });
        }
        // --- Balance Check End ---

        const goalRef = db.collection('goals').doc(id);

        // Use a transaction to ensure atomic update
        await db.runTransaction(async (t) => {
            const goalDoc = await t.get(goalRef);
            if (!goalDoc.exists) {
                throw new Error('Goal not found');
            }

            const goalData = goalDoc.data();
            const newSavedAmount = (goalData.savedAmount || 0) + parsedAmount;

            t.update(goalRef, { savedAmount: newSavedAmount });

            // Create a transaction record for this saving
            const transactionRef = db.collection('transactions').doc();
            const newTransaction = {
                type: 'saving',
                amount: parsedAmount,
                category: 'Goal',
                date: new Date().toISOString(),
                notes: `Added to goal: ${goalData.name}`,
                goalId: id
            };
            t.set(transactionRef, newTransaction);

            // We can return data here if needed, but we'll send response after transaction commits
        });

        // Fetch updated goal to return
        // Ideally we could return what we calculated, but let's be safe
        const updatedGoalDoc = await goalRef.get();
        res.json({ goal: { id: updatedGoalDoc.id, ...updatedGoalDoc.data() }, message: 'Money added successfully' });

    } catch (error) {
        console.error('Error adding money to goal:', error);
        if (error.message === 'Goal not found') {
            return res.status(404).json({ error: 'Goal not found' });
        }
        res.status(500).json({ error: 'Failed to add money to goal' });
    }
};

exports.deleteGoal = async (req, res) => {
    try {
        const { id } = req.params;
        await db.collection('goals').doc(id).delete();
        res.json({ message: 'Goal deleted successfully' });
    } catch (error) {
        console.error('Error deleting goal:', error);
        res.status(500).json({ error: 'Failed to delete goal' });
    }
};

exports.closeGoal = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, spentAmount } = req.body; // status: 'achieved' | 'abandoned'

        if (!['achieved', 'abandoned'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const goalRef = db.collection('goals').doc(id);

        await db.runTransaction(async (t) => {
            const goalDoc = await t.get(goalRef);
            if (!goalDoc.exists) {
                throw new Error('Goal not found');
            }

            const goalData = goalDoc.data();
            const savedAmount = goalData.savedAmount || 0;
            let refundAmount = 0;
            let transactionNote = '';

            if (status === 'achieved') {
                const spent = parseFloat(spentAmount || 0);
                if (spent > savedAmount) {
                    throw new Error('Spent amount cannot exceed saved amount');
                }
                refundAmount = savedAmount - spent;
                transactionNote = `Refund from achieved goal: ${goalData.name}`;
            } else {
                // Abandoned
                refundAmount = savedAmount;
                transactionNote = `Refund from abandoned goal: ${goalData.name}`;
            }

            // Update goal status
            t.update(goalRef, {
                status: status,
                closedAt: new Date().toISOString(),
                spentAmount: parseFloat(spentAmount || 0),
                finalSavedAmount: savedAmount
            });

            // If there's money to refund, create an income transaction
            if (refundAmount > 0) {
                const transactionRef = db.collection('transactions').doc();
                t.set(transactionRef, {
                    type: 'income',
                    amount: refundAmount,
                    category: 'Goal Refund',
                    date: new Date().toISOString(),
                    notes: transactionNote,
                    goalId: id
                });
            }
        });

        res.json({ message: 'Goal closed successfully' });

    } catch (error) {
        console.error('Error closing goal:', error);
        res.status(500).json({ error: error.message || 'Failed to close goal' });
    }
};
