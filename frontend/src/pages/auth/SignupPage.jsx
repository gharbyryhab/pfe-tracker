import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { signupApi } from "../../api/auth";
import { Input, Select } from "../../components/shared/Input";
import { Button } from "../../components/shared/Button";
import { getRoleLabel } from "../../lib/utils";
import { Eye, EyeOff, Mail, Lock, User } from "lucide-react";

const ROLES = ["student", "academic_supervisor", "company_supervisor"];
const roleOptions = ROLES.map((r) => ({ value: r, label: getRoleLabel(r) }));

export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm]   = useState(false);
  const [photo, setPhoto]               = useState(null);
  const [preview, setPreview]           = useState(null);
  const [error, setError]               = useState("");
  const [loading, setLoading]           = useState(false);
  const inputRef = useRef();

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name",     form.name);
      formData.append("email",    form.email);
      formData.append("password", form.password);
      formData.append("role",     form.role);
      if (photo) formData.append("photo", photo);
      await signupApi(formData);
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl flex rounded-3xl overflow-hidden shadow-2xl bg-white">

        {/* Left — illustration  */}
        <div className="hidden md:flex w-1/2 bg-gradient-to-br from-primary-100 to-primary-200 items-center justify-center p-10">
          <div className="text-center">
            <div className="w-64 h-64 mx-auto mb-6">
              <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                <rect x="60" y="40" width="280" height="180" rx="12" fill="white" opacity="0.8"/>
                <rect x="80" y="60" width="70" height="20" rx="4" fill="#818CF8"/>
                <rect x="165" y="60" width="70" height="20" rx="4" fill="#818CF8"/>
                <rect x="250" y="60" width="70" height="20" rx="4" fill="#818CF8"/>
                <rect x="80" y="90" width="70" height="50" rx="6" fill="#E0E7FF"/>
                <rect x="80" y="148" width="70" height="50" rx="6" fill="#E0E7FF"/>
                <rect x="165" y="90" width="70" height="50" rx="6" fill="#C7D2FE"/>
                <rect x="250" y="90" width="70" height="80" rx="6" fill="#E0E7FF"/>
                <circle cx="100" cy="260" r="18" fill="#6366F1"/>
                <rect x="82" y="278" width="36" height="30" rx="8" fill="#6366F1"/>
                <circle cx="160" cy="255" r="18" fill="#818CF8"/>
                <rect x="142" y="273" width="36" height="30" rx="8" fill="#818CF8"/>
                <circle cx="240" cy="258" r="18" fill="#4F46E5"/>
                <rect x="222" y="276" width="36" height="30" rx="8" fill="#4F46E5"/>
                <circle cx="300" cy="252" r="18" fill="#6366F1"/>
                <rect x="282" y="270" width="36" height="30" rx="8" fill="#6366F1"/>
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-primary-700 mb-2">PFE Tracker</h2>
            <p className="text-primary-500 text-sm">Create an account to get started</p>
          </div>
        </div>

        {/* Right — signup form */}
        <div className="w-full md:w-1/2 p-10 flex flex-col justify-center overflow-y-auto max-h-screen">
          <h1 className="text-3xl font-bold text-gray-800 mb-1">Sign Up</h1>
          <p className="text-gray-400 text-sm mb-6">Enter your details and signup</p>

          {/* Error message */}
          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-xl mb-4 border border-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">

            {/* Photo avatar picker */}
            <div className="flex justify-center mb-2">
              <div
                onClick={() => inputRef.current.click()}
                className="w-16 h-16 rounded-full overflow-hidden border-2 border-primary-400 cursor-pointer hover:opacity-80 transition flex items-center justify-center bg-primary-100"
              >
                {preview
                  ? <img src={preview} alt="preview" className="w-full h-full object-cover" />
                  : <User className="h-7 w-7 text-primary-400" />
                }
              </div>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handlePhotoChange}
              />
            </div>

            {/* Name — shared Input */}
            <Input
              label="Name"
              type="text"
              placeholder="Your full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              iconLeft={<User className="h-4 w-4" />}
            />

            {/* Email — shared Input */}
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              iconLeft={<Mail className="h-4 w-4" />}
            />

            {/* Password — shared Input avec toggle */}
            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              iconLeft={<Lock className="h-4 w-4" />}
              iconRight={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-600 transition pointer-events-auto"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />

            {/* Confirm Password — shared Input avec toggle */}
            <Input
              label="Confirm Password"
              type={showConfirm ? "text" : "password"}
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              required
              iconLeft={<Lock className="h-4 w-4" />}
              iconRight={
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="text-gray-400 hover:text-gray-600 transition pointer-events-auto"
                  tabIndex={-1}
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />

            {/* Role — shared Select + getRoleLabel */}
            <Select
              label="Role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              options={roleOptions}
            />

            {/* Submit — shared Button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
            >
              Sign Up
            </Button>

            {/* Switch to Login */}
            <p className="text-center text-sm text-gray-500">
              Switch to{" "}
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="text-primary-600 font-semibold hover:underline"
              >
                Login
              </button>
            </p>

          </form>
        </div>
      </div>
    </div>
  );
}