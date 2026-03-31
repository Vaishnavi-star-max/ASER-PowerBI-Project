import { http } from './http';
import type { DashboardResponse, GapsResponse, TrendsResponse, StudentRecommendationResponse } from '../types';

export async function fetchDashboard(className?: string) {
  const res = await http.get<DashboardResponse>('/api/analytics/dashboard', {
    params: className ? { class: className } : undefined,
  });
  return res.data;
}

export async function fetchTrends(className?: string) {
  const res = await http.get<TrendsResponse>('/api/analytics/trends', {
    params: className ? { class: className } : undefined,
  });
  return res.data;
}

export async function fetchGaps(className?: string) {
  const res = await http.get<GapsResponse>('/api/analytics/gaps', {
    params: className ? { class: className } : undefined,
  });
  return res.data;
}

export async function fetchStudentRecommendations(studentId: string) {
  const res = await http.get<StudentRecommendationResponse>(`/api/analytics/recommendations/student/${studentId}`);
  return res.data;
}
