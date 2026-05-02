import { COURSES, type Course } from "../data/courses";

/**
 * Mock API service to simulate backend course data retrieval.
 */
export const fetchCourses = async (): Promise<Course[]> => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 300));
  return COURSES;
};

export const fetchCourseBySlug = async (slug: string): Promise<Course | undefined> => {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return COURSES.find((c) => c.slug === slug);
};
