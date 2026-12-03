import api from "../../../services/api.js";

export async function getPublicModulesOnCourse(courseId) {
  const response = await api.get(`/api/courses/${courseId}/modules`);
  return response.data.data.modules || [];
}

export async function createModule(courseId, module) {
  const response = await api.post(`/api/modules/courses/${courseId}`, module);
  return response.data.data.module;
}

export async function updateModule(moduleId, changes) {
  const response = await api.put(`/api/modules/${moduleId}`, changes);
  return response.data.data.module;
}

export async function getModuleDetails(moduleId) {
  const response = await api.get(`/api/modules/${moduleId}`);
  return response.data.data.module;
}

export async function publishModule(moduleId) {
  const response = await api.patch(`/api/modules/${moduleId}/publish`);
  return response.data.data.module;
}

export async function unpublishModule(moduleId) {
  const response = await api.patch(`/api/modules/${moduleId}/unpublish`);
  return response.data.data.module;
}

export async function deleteModule(moduleId) {
  const response = await api.delete(`/api/modules/${moduleId}`);
  return response.data;
}
