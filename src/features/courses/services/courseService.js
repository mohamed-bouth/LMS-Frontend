import api from "../../../services/api.js";

export async function getPublicCourses() {
  const response = await api.get("/api/courses");

  return response.data.data.courses || [];
}

export async function getCourseDetails(courseId) {
  const response = await api.get(`/api/courses/${courseId}`);

  return response.data.data.course;
}

export async function getManagedCourses() {
  const response = await api.get("/api/trainer/courses");
  return response.data.data.courses || [];
}

export async function findCourseForManage(courseId) {
  const response = await api.get(`/api/courses/manage/${courseId}`);
  return response.data.data.course || null;
}

export async function createCourse(course) {
  const response = await api.post("/api/courses", course,);

  return response.data;
}

export async function updateCourseStatus(courseId, action) {
  const response = await api.patch(`/api/courses/${courseId}/${action}`);

  return response.data;
}

export async function updateCourse(courseId, changes) {
  const response = await api.patch(`/api/courses/${courseId}`, changes);

  return response.data;
}

export async function archiveCourse(courseId) {
  const response = await api.patch(`/api/courses/${courseId}/archived`);

  return response.data;
}

export async function getPublicModulesOnCourse(courseId){
  const response = await api.get(`/api/courses/${courseId}/modules`);
  return response.data.data.modules || []
}

