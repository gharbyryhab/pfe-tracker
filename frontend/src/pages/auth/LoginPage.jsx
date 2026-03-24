import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginApi } from "../../api/auth";
import { useAuthStore } from "../../store/authStore";
import { Input } from "../../components/shared/Input";
import { Button } from "../../components/shared/Button";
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
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl flex rounded-3xl overflow-hidden shadow-2xl bg-white">

        {/* Left — illustration */}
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
            <p className="text-primary-500 text-sm">Follow your graduation project step by step</p>
          </div>
        </div>

        {/* Right — login form */}
        <div className="w-full md:w-1/2 p-10 flex flex-col justify-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-1">Login</h1>
          <p className="text-gray-400 text-sm mb-8">Log in with your email here</p>

          {/* Error message */}
          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-xl mb-4 border border-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Email — using shared Input */}
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              iconLeft={<Mail className="h-4 w-4" />}
            />

            {/* Password — using shared Input with toggle */}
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

            {/* Remember me + Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer select-none">
                <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-400" />
                Remember me
              </label>
              <button type="button" className="text-sm text-primary-500 hover:underline">
                Forgot password?
              </button>
            </div>

            {/* Submit — using shared Button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
            >
              Login
            </Button>

            {/* Switch to Sign Up */}
            <p className="text-center text-sm text-gray-500">
              Switch to{" "}
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className="text-primary-600 font-semibold hover:underline"
              >
                Sign Up
              </button>
            </p>

          </form>
        </div>
      </div>
    </div>
  );
}