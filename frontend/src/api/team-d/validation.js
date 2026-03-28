import apiClient from "../client";

/**
 * GET /validations/student/:studentId
 */
export async function fetchStudentValidations(studentId) {
  try {
    const { data } = await apiClient.get(
      `/validations/student/${studentId}`
    );

    return data?.model || [];
  } catch (error) {
    console.error("fetchStudentValidations error:", error);
    throw error;
  }
}

/**
 * =========================
 * VALIDATE TASKS
 * =========================
 */

/**
 * POST /validations (academic supervisor)
 */
export async function validateTaskAcademic(payload) {
  try {
    const { data } = await apiClient.post(
      "/validations",
      payload
    );

    return data;
  } catch (error) {
    console.error("validateTaskAcademic error:", error);
    throw error;
  }
}

/**
 * POST /validations/company (company supervisor)
 */
export async function validateTaskCompany(payload) {
  try {
    const { data } = await apiClient.post(
      "/validations/company",
      payload
    );

    return data;
  } catch (error) {
    console.error("validateTaskCompany error:", error);
    throw error;
  }
}

export async function validateMeeting(payload) {

  const { data } = await apiClient.post("/validations", payload);

  return data;
}