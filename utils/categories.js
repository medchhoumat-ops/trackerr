// Category definitions for expenses and income
export const EXPENSE_CATEGORIES = [
  { id: 'food', name: 'Food', icon: 'utensils', color: '#EF4444' },
  { id: 'transport', name: 'Transport', icon: 'car', color: '#F97316' },
  { id: 'shopping', name: 'Shopping', icon: 'shopping-bag', color: '#EC4899' },
  { id: 'bills', name: 'Bills', icon: 'receipt', color: '#8B5CF6' },
  { id: 'entertainment', name: 'Entertainment', icon: 'film', color: '#6366F1' },
  { id: 'health', name: 'Health', icon: 'heart-pulse', color: '#14B8A6' },
  { id: 'other', name: 'Other', icon: 'more-horizontal', color: '#6B7280' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary', icon: 'briefcase', color: '#10B981' },
  { id: 'freelance', name: 'Freelance', icon: 'laptop', color: '#059669' },
  { id: 'investment', name: 'Investment', icon: 'trending-up', color: '#34D399' },
  { id: 'gift', name: 'Gift', icon: 'gift', color: '#6EE7B7' },
  { id: 'other', name: 'Other', icon: 'more-horizontal', color: '#10B981' },
];

export const getCategoryById = (id, type) => {
  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  return categories.find(cat => cat.id === id) || categories[categories.length - 1];
};

export const getAllCategories = (type) => {
  return type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
};
