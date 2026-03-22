import { BASE_URL } from "../constants";

export const loginApi = async (email, password) => {
  const res = await fetch(`${BASE_URL}/users/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Login failed");
  return data;
};

export const signupApi = async (formData) => {
  const res = await fetch(`${BASE_URL}/users/auth/signup`, {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Signup failed");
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