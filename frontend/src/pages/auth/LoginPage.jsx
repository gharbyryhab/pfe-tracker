import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginApi } from "../../api/auth";
import { useAuthStore } from "../../store/authStore";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await loginApi(form.email, form.password);
      setAuth(data.token, data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50 flex items-center justify-center p-4 font-sans antialiased tracking-wide"
      style={{ fontFamily: "'Montserrat', system-ui, sans-serif" }}
    >
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-primary-300/10 to-primary-200/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-primary-200/10 to-primary-300/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-5xl flex rounded-2xl overflow-hidden shadow-2xl bg-white border border-primary-100">
        {/* Left — Modern Illustration Section */}
        <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-primary-50 via-primary-100/40 to-primary-50 items-center justify-center p-12 relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-8 right-8 w-64 h-64 bg-gradient-to-br from-primary-200/20 to-primary-300/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-12 left-8 w-72 h-72 bg-gradient-to-br from-primary-300/15 to-primary-200/5 rounded-full blur-3xl"></div>

          <div className="text-center relative z-10">
            {/* Icon/Illustration */}
            <div className="w-48 h-48 mx-auto mb-8">
              <div className="relative w-full h-full">
                <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                  {/* Dashboard/Chart illustration */}
                  <rect x="30" y="50" width="140" height="100" rx="12" fill="white" opacity="0.95" filter="url(#shadow)"/>
                  <rect x="40" y="60" width="35" height="12" rx="3" fill="#6366F1" opacity="0.8"/>
                  <rect x="85" y="60" width="35" height="12" rx="3" fill="#6366F1" opacity="0.6"/>
                  <rect x="130" y="60" width="30" height="12" rx="3" fill="#6366F1" opacity="0.4"/>
                  
                  {/* Progress indicators */}
                  <circle cx="50" cy="95" r="12" fill="#818CF8" opacity="0.7"/>
                  <circle cx="100" cy="95" r="12" fill="#A5B4FC" opacity="0.6"/>
                  <circle cx="150" cy="95" r="12" fill="#6366F1" opacity="0.8"/>
                  
                  {/* Bottom bars */}
                  <rect x="40" y="120" width="25" height="20" rx="4" fill="#818CF8"/>
                  <rect x="75" y="120" width="25" height="30" rx="4" fill="#A5B4FC"/>
                  <rect x="110" y="120" width="25" height="25" rx="4" fill="#6366F1"/>
                  <rect x="145" y="120" width="15" height="35" rx="4" fill="#4F46E5"/>
                  
                  <defs>
                    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                      <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity="0.1"/>
                    </filter>
                  </defs>
                </svg>
              </div>
            </div>

            <h2 className="text-4xl font-bold text-gray-900 mb-3">PFE Tracker</h2>
            <p className="text-gray-600 text-base leading-relaxed max-w-xs">
              Track your graduation project efficiently. Stay organized, stay focused, achieve more.
            </p>

            {/* Feature badges */}
            <div className="flex flex-col gap-3 mt-8">
              <div className="flex items-center gap-2 justify-center text-sm text-gray-700">
                <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                <span>Real-time progress tracking</span>
              </div>
              <div className="flex items-center gap-2 justify-center text-sm text-gray-700">
                <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                <span>Team collaboration tools</span>
              </div>
              <div className="flex items-center gap-2 justify-center text-sm text-gray-700">
                <div className="w-2 h-2 bg-primary-400 rounded-full"></div>
                <span>Milestone management</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right — Login Form Section */}
        <div className="w-full lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center bg-white relative">
          {/* Decorative corner */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-bl-3xl opacity-50"></div>

          <div className="relative z-10">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">Welcome Back</h1>
              <p className="text-gray-500 text-base">Sign in to continue to your project</p>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <div className="w-5 h-5 bg-red-500 rounded-full flex-shrink-0 mt-0.5"></div>
                <div>
                  <p className="text-red-800 text-sm font-medium">{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-primary-600 transition" />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition text-gray-900 placeholder:text-gray-400"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-primary-600 transition" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition text-gray-900 placeholder:text-gray-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none transition"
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

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none group">
                  <input
                    type="checkbox"
                    className="w-5 h-5 border-2 border-gray-300 rounded-md checked:bg-primary-600 checked:border-primary-600 focus:ring-2 focus:ring-primary-200 cursor-pointer transition"
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-900 transition">Remember me</span>
                </label>
                <button
                  type="button"
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium transition"
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 disabled:from-gray-400 disabled:to-gray-400 text-white font-semibold rounded-lg transition duration-200 shadow-lg hover:shadow-xl disabled:shadow-none flex items-center justify-center gap-2"
              >
                {loading && (
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                {loading ? "Signing in..." : "Sign in"}
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 py-4">
                <div className="flex-1 h-px bg-gray-200"></div>
                <span className="text-xs text-gray-500 font-medium">or</span>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>

              {/* Sign Up Link */}
              <p className="text-center text-sm text-gray-600">
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/signup")}
                  className="text-primary-600 hover:text-primary-700 font-semibold transition"
                >
                  Create one
                </button>
              </p>
            </form>

            {/* Footer text */}
            <p className="text-center text-xs text-gray-500 mt-8">
              By signing in, you agree to our{" "}
              <a href="#" className="text-primary-600 hover:underline">
                Terms of Service
              </a>
              {" "}and{" "}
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
