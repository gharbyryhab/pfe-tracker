import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupApi } from "../../api/auth";
import { getRoleLabel } from "../../lib/utils";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Sparkles,
  UserPlus,
  CheckCircle2,
  GraduationCap,
  Users,
} from "lucide-react";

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
  const [showConfirm, setShowConfirm] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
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
      formData.append("name", form.name);
      formData.append("email", form.email);
      formData.append("password", form.password);
      formData.append("role", form.role);
      if (photo) formData.append("photo", photo);
      await signupApi(formData);
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition text-gray-900 placeholder:text-gray-400";

  const passwordInputClass =
    "w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition text-gray-900 placeholder:text-gray-400";

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50 flex items-center justify-center p-4 font-sans antialiased tracking-wide relative"
      style={{ fontFamily: "'Montserrat', system-ui, sans-serif" }}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-primary-300/10 to-primary-200/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-primary-200/10 to-primary-300/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-5xl flex rounded-2xl overflow-hidden shadow-2xl bg-white border border-primary-100 max-h-[calc(100vh-2rem)]">
        {/* Left — brand panel (match login) */}
        <div className="hidden lg:flex w-1/2 min-h-0 bg-gradient-to-br from-primary-50 via-primary-100/40 to-primary-50 items-center justify-center p-12 relative overflow-hidden flex-shrink-0">
          <div className="absolute top-8 right-8 w-64 h-64 bg-gradient-to-br from-primary-200/20 to-primary-300/10 rounded-full blur-3xl" />
          <div className="absolute bottom-12 left-8 w-72 h-72 bg-gradient-to-br from-primary-300/15 to-primary-200/5 rounded-full blur-3xl" />

          <div className="text-center relative z-10">
            <div className="w-48 h-48 mx-auto mb-8">
              <div className="relative w-full h-full">
                <svg
                  viewBox="0 0 200 200"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-full"
                >
                  <rect
                    x="30"
                    y="50"
                    width="140"
                    height="100"
                    rx="12"
                    fill="white"
                    opacity="0.95"
                    filter="url(#signup-shadow)"
                  />
                  <rect
                    x="40"
                    y="60"
                    width="35"
                    height="12"
                    rx="3"
                    fill="#6366F1"
                    opacity="0.8"
                  />
                  <rect
                    x="85"
                    y="60"
                    width="35"
                    height="12"
                    rx="3"
                    fill="#6366F1"
                    opacity="0.6"
                  />
                  <rect
                    x="130"
                    y="60"
                    width="30"
                    height="12"
                    rx="3"
                    fill="#6366F1"
                    opacity="0.4"
                  />
                  <circle cx="50" cy="95" r="12" fill="#818CF8" opacity="0.7" />
                  <circle cx="100" cy="95" r="12" fill="#A5B4FC" opacity="0.6" />
                  <circle cx="150" cy="95" r="12" fill="#6366F1" opacity="0.8" />
                  <rect x="40" y="120" width="25" height="20" rx="4" fill="#818CF8" />
                  <rect x="75" y="120" width="25" height="30" rx="4" fill="#A5B4FC" />
                  <rect x="110" y="120" width="25" height="25" rx="4" fill="#6366F1" />
                  <rect x="145" y="120" width="15" height="35" rx="4" fill="#4F46E5" />
                  <defs>
                    <filter
                      id="signup-shadow"
                      x="-50%"
                      y="-50%"
                      width="200%"
                      height="200%"
                    >
                      <feDropShadow
                        dx="0"
                        dy="2"
                        stdDeviation="4"
                        floodOpacity="0.1"
                      />
                    </filter>
                  </defs>
                </svg>
              </div>
            </div>

            <h2 className="text-4xl font-bold text-gray-900 mb-3">PFE Tracker</h2>
            <p className="text-gray-600 text-base leading-relaxed max-w-xs mx-auto">
              Create your account and start managing your graduation project in
              one place.
            </p>

            <div className="flex flex-col gap-3 mt-8 text-left max-w-xs mx-auto">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <div className="w-2 h-2 bg-primary-500 rounded-full shrink-0" />
                <span>Set up your profile &amp; optional photo</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <div className="w-2 h-2 bg-primary-600 rounded-full shrink-0" />
                <span>Student, academic, or company supervisor roles</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <div className="w-2 h-2 bg-primary-400 rounded-full shrink-0" />
                <span>Secure access to sprints, tasks &amp; reports</span>
              </div>
            </div>

            <div className="flex justify-center gap-6 mt-10 text-primary-600">
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-gray-600">Learn</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-gray-600">Collaborate</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-gray-600">Deliver</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right — form */}
        <div className="w-full lg:w-1/2 min-h-0 flex flex-col bg-white relative overflow-y-auto">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-bl-3xl opacity-50 pointer-events-none" />

          <div className="relative z-10 p-8 lg:p-12 flex flex-col justify-center flex-1 min-h-0">
            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 bg-primary-50 text-primary-600 text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                Get started
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                Create your account
              </h1>
              <p className="text-gray-500 text-base">
                Fill in your details to join PFE Tracker
              </p>
            </div>

            {error && (
              <div className="mb-5 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <div className="w-5 h-5 bg-red-500 rounded-full shrink-0 mt-0.5" />
                <p className="text-red-800 text-sm font-medium">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex justify-center mb-1">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary-400 cursor-pointer hover:opacity-90 hover:ring-4 hover:ring-primary-100 transition flex items-center justify-center bg-primary-50"
                >
                  {preview ? (
                    <img
                      src={preview}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserPlus className="h-8 w-8 text-primary-500" />
                  )}
                </button>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handlePhotoChange}
                />
              </div>
              <p className="text-center text-xs text-gray-400 -mt-2 mb-2">
                Profile photo (optional) · JPG, PNG or WebP
              </p>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Full name
                </label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-primary-600 transition" />
                  <input
                    type="text"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Email address
                </label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-primary-600 transition" />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Password
                </label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-primary-600 transition" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    required
                    className={passwordInputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none transition"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Confirm password
                </label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-primary-600 transition" />
                  <input
                    type={showConfirm ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.confirmPassword}
                    onChange={(e) =>
                      setForm({ ...form, confirmPassword: e.target.value })
                    }
                    required
                    className={passwordInputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none transition"
                    tabIndex={-1}
                  >
                    {showConfirm ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Role
                </label>
                <div className="relative">
                  <select
                    value={form.role}
                    onChange={(e) =>
                      setForm({ ...form, role: e.target.value })
                    }
                    className="w-full appearance-none pl-4 pr-10 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition text-gray-900 bg-white cursor-pointer"
                  >
                    {roleOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 disabled:from-gray-400 disabled:to-gray-400 text-white font-semibold rounded-lg transition duration-200 shadow-lg hover:shadow-xl disabled:shadow-none flex items-center justify-center gap-2"
              >
                {loading && (
                  <svg
                    className="animate-spin h-5 w-5 text-white shrink-0"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                )}
                {loading ? "Creating account..." : "Create account"}
              </button>

              <div className="flex items-center gap-3 py-2">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-gray-500 font-medium">or</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              <p className="text-center text-sm text-gray-600">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="text-primary-600 hover:text-primary-700 font-semibold transition"
                >
                  Sign in
                </Link>
              </p>
            </form>

            <p className="text-center text-xs text-gray-500 mt-6">
              By creating an account, you agree to our{" "}
              <a href="#" className="text-primary-600 hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="text-primary-600 hover:underline">
                Privacy Policy
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
