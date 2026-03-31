import type { StudentCategory } from '../types';
import { categoryColorClass } from '../lib/levels';

type Props = {
  category: StudentCategory;
};

export function Pill({ category }: Props) {
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${categoryColorClass(category)}`}>
      {category}
    </span>
  );
}
