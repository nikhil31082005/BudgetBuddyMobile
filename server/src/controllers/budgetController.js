const { db } = require('../config/firebase');

exports.getAllBudgets = async (req, res) => {
    try {
        const userId = req.headers['user-id']; // Assuming user-id is passed in headers for now since no explicit auth middleware in transactionController
        // OR better, we use a global collection 'budgets' just like 'transactions' if that's the current simple setup
        // Looking at transactionController, it uses db.collection('transactions') -> Global for all users?
        // That seems to be the current state of this dev backend. I will follow that pattern for consistency.

        const snapshot = await db.collection('budgets').get();
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        return res.json(data);
    } catch (error) {
        console.error('Error fetching budgets:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.addBudget = async (req, res) => {
    try {
        const { name, amount, category, period, notify } = req.body;

        const newBudget = {
            name,
            amount,
            category,
            period,
            notify: notify || false,
            createdAt: new Date().toISOString()
        };

        const newDoc = await db.collection('budgets').add(newBudget);
        res.status(201).json({ id: newDoc.id, ...newBudget });
    } catch (error) {
        console.error('Error adding budget:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.deleteBudget = async (req, res) => {
    try {
        const { id } = req.params;
        await db.collection('budgets').doc(id).delete();
        res.status(200).json({ message: `Budget ${id} deleted` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
