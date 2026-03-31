import type { StudentCategory } from '../models/Assessment.js';

export type Recommendation = {
  category: StudentCategory;
  suggestedActivities: string[];
  practiceWorksheets: string[];
  dailyPlan: string[];
};

export function recommendationsFor(category: StudentCategory): Recommendation {
  if (category === 'Weak') {
    return {
      category,
      suggestedActivities: [
        'Letter and sound matching (10 minutes)',
        'Read 5 simple words with picture cards',
        'Number recognition 1–20 with objects',
      ],
      practiceWorksheets: [
        'Tracing letters worksheet',
        'Match words to pictures worksheet',
        'Count and circle worksheet (1–20)',
      ],
      dailyPlan: [
        'Warm-up: rhymes (5 min)',
        'Reading: simple words (10 min)',
        'Math: counting with objects (10 min)',
        'Quick recap (5 min)',
      ],
    };
  }

  if (category === 'Average') {
    return {
      category,
      suggestedActivities: [
        'Paragraph reading with finger tracking (10 minutes)',
        'Find 5 new words and say meaning',
        '2-digit subtraction with borrowing (guided)',
      ],
      practiceWorksheets: [
        'Paragraph reading worksheet',
        'Word meaning worksheet',
        'Subtraction practice (2-digit) worksheet',
      ],
      dailyPlan: [
        'Reading: 1 paragraph aloud (10 min)',
        'Vocabulary: 5 words (10 min)',
        'Math: 5 subtraction sums (10 min)',
        'Check understanding (5 min)',
      ],
    };
  }

  return {
    category,
    suggestedActivities: [
      'Story reading and retelling (10 minutes)',
      'Answer 3 questions from story',
      'Word problems (subtraction/addition) (10 minutes)',
    ],
    practiceWorksheets: [
      'Story comprehension worksheet',
      'Short answer worksheet',
      'Word problems worksheet',
    ],
    dailyPlan: [
      'Reading: story + retell (15 min)',
      'Comprehension: 3 questions (10 min)',
      'Math: 5 word problems (10 min)',
      'Peer help: support one weak student (5 min)',
    ],
  };
}
