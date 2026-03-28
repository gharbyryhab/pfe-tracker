import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import AppLayout from "../../components/shared/AppLayout";
import { Input } from "../../components/shared/Input";
import Button from "../../components/shared/Button";
import { useAuthStore } from "../../store/authStore";
import { updateProfileApi } from "../../api/auth";
import { BASE_SERVER_URL } from "../../constants";
import {
  User,
  Mail,
  Shield,
  Upload,
  LogOut,
  Clock,
  Info,
  PenLine,
} from "lucide-react";

const apiBase = String(
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const ROLE_LABELS = {
  student: "Student",
  academic_supervisor: "Academic Supervisor",
  company_supervisor: "Company Supervisor",
};

const ROLE_PILL_CLASS = {
  student: "bg-primary-100 text-primary-700",
  academic_supervisor: "bg-blue-100 text-blue-700",
  company_supervisor: "bg-amber-100 text-amber-700",
};

const ROLE_PILL_LABEL = {
  student: "Student",
  academic_supervisor: "Academic",
  company_supervisor: "Company",
};

const validateProfileForm = (f) => {
  const errors = {};
  const name = f.name?.trim() || "";
  const email = f.email?.trim() || "";
  if (!name) errors.name = "Name is required";
  else if (name.length < 3) errors.name = "Name must be at least 3 characters";
  else if (name.length > 100) errors.name = "Name must be at most 100 characters";
  if (!email) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email address";
  return errors;
};

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, token, updatePhoto, updateUser, logout } = useAuthStore();

  const [profileForm, setProfileForm] = useState({ name: "", email: "" });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileApiError, setProfileApiError] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [photoMsg, setPhotoMsg] = useState(null);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name ?? "",
        email: user.email ?? "",
      });
      setProfileErrors({});
      setProfileApiError("");
    }
  }, [user?.id]);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setPhotoMsg(null);
    try {
      const formData = new FormData();
      formData.append("photo", file);

      const res = await axios.put(
        `${apiBase}/users/profile/photo`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      updatePhoto(res.data.profilePhoto);
      setPhotoMsg({ text: "Photo updated!", type: "success" });
    } catch (err) {
      setPhotoMsg({
        text: err.response?.data?.message || "Upload failed.",
        type: "error",
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileApiError("");
    setProfileSuccess(false);
    const v = validateProfileForm(profileForm);
    if (Object.keys(v).length > 0) {
      setProfileErrors(v);
      return;
    }
    setProfileErrors({});
    setProfileSaving(true);
    try {
      const updated = await updateProfileApi(token, {
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
      });
      updateUser({
        name: updated.name,
        email: updated.email,
      });
      setProfileSuccess(true);
    } catch (err) {
      setProfileApiError(err.message || "Could not update profile");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const photoSrc = user?.profilePhoto
    ? `${BASE_SERVER_URL}/${user.profilePhoto}`
    : null;

  const roleKey = user?.role;
  const roleLabel = ROLE_LABELS[roleKey] || roleKey || "—";
  const rolePillClass = ROLE_PILL_CLASS[roleKey] || "bg-gray-100 text-gray-700";
  const rolePillLabel = ROLE_PILL_LABEL[roleKey] || roleLabel;

  return (
    <AppLayout title="Settings">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary-500 mb-1">
            Account Settings
          </p>
          <h1 className="text-2xl font-bold text-gray-900">Your Profile</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Manage your personal information
          </p>
        </div>

        <div className="flex flex-col gap-6">
          {/* Card 1 — Profile */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-400 mb-6">
              Profile Information
            </h2>

            <div className="flex items-center gap-6 mb-8">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-primary-100 flex items-center justify-center shrink-0">
                {photoSrc ? (
                  <img
                    src={photoSrc}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-primary-600">
                    {user?.name?.charAt(0).toUpperCase() || "?"}
                  </span>
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-700">
                  Profile Photo
                </p>
                <p className="text-xs text-gray-400 mt-0.5 mb-3">
                  JPG or PNG, max 2MB
                </p>
                <label
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white
                    hover:bg-gray-50 text-gray-600 text-sm cursor-pointer transition"
                >
                  <Upload className="w-4 h-4" />
                  <span>{uploading ? "Uploading..." : "Change photo"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handlePhotoChange}
                    disabled={uploading}
                  />
                </label>
                {photoMsg && (
                  <p
                    className={`text-xs mt-1 ${
                      photoMsg.type === "success"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {photoMsg.text}
                  </p>
                )}
              </div>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <Input
                label="Full name"
                value={profileForm.name}
                onChange={(e) => {
                  setProfileForm({ ...profileForm, name: e.target.value });
                  setProfileErrors({ ...profileErrors, name: "" });
                  setProfileApiError("");
                  setProfileSuccess(false);
                }}
                autoComplete="name"
                placeholder="Your name"
                error={profileErrors.name}
                required
                iconLeft={<User className="h-4 w-4" />}
              />
              <Input
                label="Email address"
                type="email"
                value={profileForm.email}
                onChange={(e) => {
                  setProfileForm({ ...profileForm, email: e.target.value });
                  setProfileErrors({ ...profileErrors, email: "" });
                  setProfileApiError("");
                  setProfileSuccess(false);
                }}
                placeholder="you@example.com"
                error={profileErrors.email}
                required
                iconLeft={<Mail className="h-4 w-4" />}
                autoComplete="email"
              />

              {profileApiError && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {profileApiError}
                </div>
              )}
              {profileSuccess && (
                <p className="text-sm text-green-600">Profile saved successfully.</p>
              )}

              <Button
                type="submit"
                variant="primary"
                loading={profileSaving}
                iconLeft={<PenLine className="h-4 w-4" />}
              >
                Save profile
              </Button>
            </form>

            <div className="border-t border-gray-100 my-6" />

            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">
                Role
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                <Shield className="w-4 h-4 text-gray-400 shrink-0" />
                <p className="text-sm font-semibold text-gray-800">
                  {roleLabel}
                </p>
                {roleKey && (
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${rolePillClass}`}
                  >
                    {rolePillLabel}
                  </span>
                )}
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl px-4 py-3 mt-4 flex gap-2">
              <Info className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
              <p className="text-xs text-gray-500">
                Your role is assigned by your administrator and cannot be changed
                here.
              </p>
            </div>
          </div>

          {/* Card 2 — Security */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-400 mb-6">
              Session &amp; Security
            </h2>

            <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3 mb-4">
              <div>
                <p className="text-sm font-semibold text-gray-700">
                  Active Session
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs text-green-600">Connected</span>
                </div>
              </div>
              <Shield className="w-5 h-5 text-green-500 shrink-0" />
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-400 mb-6">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Session expires in 24 hours from login</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl
                border border-red-200 bg-red-50 text-red-600 font-semibold text-sm
                hover:bg-red-100 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign out of PFE Tracker
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
