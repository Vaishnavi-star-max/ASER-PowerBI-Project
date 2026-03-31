import type {
  ArithmeticLevel,
  ReadingLevel,
  StudentCategory,
} from '../models/Assessment.js';

export function classify(readingLevel: ReadingLevel, arithmeticLevel: ArithmeticLevel): StudentCategory {
  const weak = readingLevel === 'Below' || arithmeticLevel === 'Cannot';
  if (weak) return 'Weak';

  const strong = readingLevel === 'Above' && arithmeticLevel === 'Good';
  if (strong) return 'Strong';

  return 'Average';
}

export function canDoSubtraction(arithmeticLevel: ArithmeticLevel): boolean {
  return arithmeticLevel === 'Basic' || arithmeticLevel === 'Good';
}
