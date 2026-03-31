import type { StudentCategory } from '../types';

export function categoryLabel(category: StudentCategory) {
  if (category === 'Weak') return 'Weak';
  if (category === 'Average') return 'Average';
  return 'Strong';
}

export function categoryColorClass(category: StudentCategory) {
  switch (category) {
    case 'Weak':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'Average':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Strong':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  }
}
