const { db } = require('../config/firebase');
const memoryStore = require('../models/memoryStore');

exports.getAnalytics = async (req, res) => {
    try {
        let transactions = [];

        // 1. Fetch Transactions
        try {
            const snapshot = await db.collection('transactions').get();
            if (!snapshot.empty) {
                transactions = snapshot.docs.map(doc => doc.data());
            } else {
                // Try memory store if DB empty (could be offline mode)
                // Note: If DB is empty, memory store might also be empty depending on init.
                // But if DB call SUCCESSFUL but empty, we assume empty.
                // If DB call FAILS, we use memory store.
            }
        } catch (e) {
            console.warn('Analytics: DB fetch failed, using memory store');
            transactions = memoryStore.get();
        }

        // If transactions is empty (and we are in hybrid mode where DB call succeeded but returned nothing),
        // we might still want to check memory store? 
        // For simplicity: If we have 0 transactions from DB, check memory store just in case it's disjoint.
        if (transactions.length === 0 && memoryStore.get().length > 0) {
            transactions = memoryStore.get();
        }

        // 2. Category Breakdown (Expenses)
        const categoryMap = {};
        transactions.filter(t => t.type === 'expense').forEach(t => {
            const cat = t.category || 'Other';
            categoryMap[cat] = (categoryMap[cat] || 0) + Number(t.amount);
        });

        const categoryData = Object.keys(categoryMap).map(key => ({
            name: key,
            population: categoryMap[key],
            color: getRandomColor(),
            legendFontColor: "#7F7F7F",
            legendFontSize: 12
        }));

        // 3. Spending Trend (Last 6 Months)
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const today = new Date();
        const trendLabels = [];
        const trendDataPoints = [];

        // Generate last 6 months labels
        for (let i = 5; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            trendLabels.push(months[d.getMonth()]);
            trendDataPoints.push(0); // Init
        }

        // Aggregate expense data
        transactions.filter(t => t.type === 'expense').forEach(t => {
            const date = new Date(t.date);
            const monthIndex = date.getMonth();
            const year = date.getFullYear();

            // Find if this transaction falls in our trend window
            // Simplistic check: matches month label
            // Better check: matches month AND year.

            // For this logic, let's map back to the index in trendLabels
            // We need to match precise month/year. 
            // Let's iterate our 6 windows.
            for (let i = 0; i < 6; i++) {
                // Reconstruct the window date
                const windowDate = new Date(today.getFullYear(), today.getMonth() - (5 - i), 1);
                if (windowDate.getMonth() === monthIndex && windowDate.getFullYear() === year) {
                    trendDataPoints[i] += Number(t.amount);
                }
            }
        });

        res.json({
            categoryData,
            trendData: {
                labels: trendLabels,
                datasets: [{ data: trendDataPoints }]
            }
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

function getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}
