import { BASE_URL } from "../constants";

function extractErrorMessage(data) {
  if (!data) return null;

  // Our backend returns: { error: { message, details: [...] } }
  const backendError = data.error || data;

  const msg =
    data.message ||
    backendError.message ||
    backendError?.error?.message ||
    null;

  // Prefer more specific details when available (e.g. duplicate email issue)
  const details = backendError.details;
  if (Array.isArray(details) && details.length > 0) {
    const issues = details.map((d) => d?.issue).filter(Boolean);
    if (issues.length > 0) return issues.join(", ");
  }

  return msg;
}

export const loginApi = async (email, password) => {
  const res = await fetch(`${BASE_URL}/users/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(extractErrorMessage(data) || "Login failed");
  return data;
};

export const signupApi = async (formData) => {
  const res = await fetch(`${BASE_URL}/users/auth/signup`, {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(extractErrorMessage(data) || "Signup failed");
  return data;
};

export const uploadProfilePhotoApi = async (token, file) => {
  const formData = new FormData();
  formData.append("photo", file);
  const res = await fetch(`${BASE_URL}/users/profile/photo`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Upload failed");
  return data;
};