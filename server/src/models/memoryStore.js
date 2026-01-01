// Simple in-memory storage module to share state between controllers in Mock Mode
let transactions = [
    { id: '1', type: 'expense', amount: 50, category: 'Food', date: new Date().toISOString(), notes: 'Lunch (Mock)' },
    { id: '2', type: 'income', amount: 2500, category: 'Salary', date: new Date().toISOString(), notes: 'Salary (Mock)' }
];

module.exports = {
    get: () => transactions,
    add: (t) => transactions.unshift(t),
    delete: (id) => { transactions = transactions.filter(t => t.id !== id); },
    set: (newArgs) => { transactions = newArgs; },

    // Goals
    getGoals: () => goals,
    addGoal: (g) => goals.push(g),
    updateGoal: (id, updates) => {
        const index = goals.findIndex(g => g.id === id);
        if (index !== -1) {
            goals[index] = { ...goals[index], ...updates };
            return goals[index];
        }
        return null;
    },
    deleteGoal: (id) => { goals = goals.filter(g => g.id !== id); }
};

let goals = [];
