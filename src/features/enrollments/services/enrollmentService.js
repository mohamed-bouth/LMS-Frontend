import api from "../../../services/api.js";

export async function getMyEnrollments() {

  const response = await api.get("/api/enrollments/me");

  return response.data.data.enrollments
}
