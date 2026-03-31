export type UserRole = 'teacher' | 'admin';

export type User = {
  id: string;
  email: string;
  role: UserRole;
  name: string;
};

export type ReadingLevel = 'Below' | 'At' | 'Above';
export type ArithmeticLevel = 'Cannot' | 'Basic' | 'Good';
export type StudentCategory = 'Weak' | 'Average' | 'Strong';

export type Student = {
  _id: string;
  name: string;
  className: string;
  rollNo?: number;
};

export type DashboardResponse = {
  totalStudents: number;
  readingAtLevelPct: number;
  subtractionPct: number;
  weakStudents: Array<{
    id: string;
    name: string;
    className: string;
    rollNo?: number;
    category: 'Weak' | 'Not Assessed';
  }>;
  bar: Array<{ label: string; value: number }>;
};

export type TrendsResponse = {
  points: Array<{ date: string; readingAtPct: number; subtractionPct: number }>;
};

export type GapsResponse = {
  totalStudents: number;
  groups: Record<StudentCategory, Array<{ id: string; name: string; className: string; rollNo?: number }>>;
  commonGaps: string[];
};

export type Recommendation = {
  category: StudentCategory;
  suggestedActivities: string[];
  practiceWorksheets: string[];
  dailyPlan: string[];
};

export type StudentRecommendationResponse = {
  student: { id: string; name: string; className: string; rollNo?: number };
  recommendation: Recommendation;
};
