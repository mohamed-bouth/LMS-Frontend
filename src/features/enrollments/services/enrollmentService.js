import api from "../../../services/api.js";

export async function getMyEnrollments() {

  const response = await api.get("/api/enrollments/me");

  return response.data.data.enrollments
}

export async function enrollInCourse(courseId) {
  const response = await api.post(`/api/enrollments/courses/${courseId}/enroll`);

  return response.data.data.enrollment;
}

export async function cancelEnrollment(enrollmentId) {
  const response = await api.patch(`/api/enrollments/${enrollmentId}/cancel`);

  return response.data;
}
