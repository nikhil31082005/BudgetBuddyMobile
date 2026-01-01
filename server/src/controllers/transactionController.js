const { db } = require('../config/firebase');

// In-memory fallback
let transactions = [
    { id: '1', type: 'expense', amount: 50, category: 'Food', date: new Date().toISOString(), notes: 'Lunch (Mock)' },
    { id: '2', type: 'income', amount: 2500, category: 'Salary', date: new Date().toISOString(), notes: 'Salary (Mock)' }
];

exports.getAllTransactions = async (req, res) => {
    try {
        // Check if we can connect to Firestore
        try {
            console.log('[API] GET /transactions called');
            const snapshot = await db.collection('transactions').get(); // Removed orderBy for debugging
            if (!snapshot.empty) {
                console.log(`[API] Found ${snapshot.size} transactions`);
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                // Manual sort if needed
                data.sort((a, b) => new Date(b.date) - new Date(a.date));
                return res.json(data);
            } else {
                // If DB is empty but connected, return empty array
                // But if we want to fallback to mock only if DB fails:
                console.log('No transactions in DB, returning empty list.');
                return res.json([]);
            }
        } catch (dbError) {
            console.warn('Firestore fetch failed (Env not setup?), falling back to mock data:', dbError.message);
            // Fallback to mock
            return res.json(transactions);
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Helper to calculate current balance
const calculateCurrentBalance = async () => {
    try {
        const snapshot = await db.collection('transactions').get();
        let income = 0;
        let expense = 0;
        let savings = 0;

        snapshot.forEach(doc => {
            const data = doc.data();
            const amt = parseFloat(data.amount);
            if (data.type === 'income') income += amt;
            else if (data.type === 'expense') expense += amt;
            else if (data.type === 'saving') savings += amt;
        });

        // Treat savings as expense for balance calculation
        return income - expense - savings;
    } catch (error) {
        console.error('Error calculating balance:', error);
        return 0; // Fail safe or throw? Let's return 0 to be safe/conservative if DB fails logic
    }
};

exports.addTransaction = async (req, res) => {
    try {
        const { amount, category, type, date, notes } = req.body;

        if (!amount || !type) {
            return res.status(400).json({ error: 'Amount and Type are required' });
        }

        const parsedAmount = parseFloat(amount);

        // Check Balance for Expenses
        if (type === 'expense') {
            const currentBalance = await calculateCurrentBalance();
            if (currentBalance < parsedAmount) {
                return res.status(400).json({ error: 'Insufficient balance', currentBalance });
            }
        }

        const newTransaction = {
            amount: parsedAmount,
            category: category || 'General',
            type,
            date: date || new Date().toISOString(),
            notes: notes || ''
        };

        try {
            // 1. Add Transaction
            const newDoc = await db.collection('transactions').add(newTransaction);
            console.log('Transaction added to Firestore:', newDoc.id);

            // 2. Check for Over-Budget (Only for expenses)
            let warning = false;
            let budgetName = null;

            if (type === 'expense' && category) {
                console.log(`[Budget Check] Checking budgets for category: ${category}`);
                // Fetch active budgets for this category
                const budgetsSnap = await db.collection('budgets')
                    .where('category', '==', category)
                    .where('notify', '==', true) // Only if notification enabled
                    .get();

                if (!budgetsSnap.empty) {
                    console.log(`[Budget Check] Found ${budgetsSnap.size} budgets for ${category}`);
                    // We found at least one budget for this category
                    // For simplicity, let's just check the first one or iterate
                    // Ideally check time period. For this demo, we assume Monthly and check current month.

                    const budgetDoc = budgetsSnap.docs[0];
                    const budget = budgetDoc.data();
                    const limit = parseFloat(budget.amount);
                    budgetName = budget.name;
                    console.log(`[Budget Check] Budget: ${budgetName}, Limit: ${limit}`);

                    // Calculate total spent in this category this month
                    const now = new Date();
                    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

                    const txSnap = await db.collection('transactions')
                        .where('category', '==', category)
                        .where('type', '==', 'expense')
                        .where('date', '>=', startOfMonth)
                        .get();

                    // Calculate total from DB
                    let totalSpent = txSnap.docs.reduce((sum, doc) => sum + parseFloat(doc.data().amount), 0);

                    // Safety check: Ensure the new transaction is included
                    const newTxIncluded = txSnap.docs.some(doc => doc.id === newDoc.id);
                    if (!newTxIncluded) {
                        console.log('[Budget Check] New transaction not found in query (eventual consistency), adding manually.');
                        totalSpent += parseFloat(amount);
                    }

                    console.log(`[Budget Check] Total Spent (Final): ${totalSpent}`);

                    if (totalSpent > limit) {
                        console.log('[Budget Check] OVER BUDGET!');
                        warning = true;
                    } else {
                        console.log('[Budget Check] Within budget.');
                    }
                } else {
                    console.log(`[Budget Check] No active budgets found for ${category}`);
                }
            }

            const responsePayload = {
                id: newDoc.id,
                message: 'Transaction added',
                ...newTransaction,
                warning,    // Frontend will alert if true
                budget: budgetName
            };
            console.log('[Budget Check] Response Payload:', JSON.stringify(responsePayload));

            res.status(201).json(responsePayload);

        } catch (dbError) {
            console.warn('Firestore write failed, saving to in-memory list:', dbError.message);
            const id = Date.now().toString();
            const saved = { id, ...newTransaction };
            transactions.unshift(saved);
            res.status(201).json({ message: 'Transaction added (Local)', data: saved });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        try {
            await db.collection('transactions').doc(id).delete();
            res.status(200).json({ message: `Transaction ${id} deleted` });
        } catch (dbError) {
            console.warn('Firestore delete failed, trying local:', dbError.message);
            transactions = transactions.filter(t => t.id !== id);
            res.status(200).json({ message: `Transaction ${id} deleted (Local)` });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
