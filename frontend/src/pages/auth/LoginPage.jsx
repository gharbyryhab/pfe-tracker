import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginApi } from "../../api/auth";
import { useAuthStore } from "../../store/authStore";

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
                {/* Board */}
                <rect x="60" y="40" width="280" height="180" rx="12" fill="white" opacity="0.8"/>
                <rect x="80" y="60" width="70" height="20" rx="4" fill="#818CF8"/>
                <rect x="165" y="60" width="70" height="20" rx="4" fill="#818CF8"/>
                <rect x="250" y="60" width="70" height="20" rx="4" fill="#818CF8"/>
                <rect x="80" y="90" width="70" height="50" rx="6" fill="#E0E7FF"/>
                <rect x="80" y="148" width="70" height="50" rx="6" fill="#E0E7FF"/>
                <rect x="165" y="90" width="70" height="50" rx="6" fill="#C7D2FE"/>
                <rect x="250" y="90" width="70" height="80" rx="6" fill="#E0E7FF"/>
                {/* People */}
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

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-xl mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="flex items-center gap-3 border border-gray-200 rounded-2xl px-4 py-3 bg-gray-50 focus-within:ring-2 focus-within:ring-primary-400 transition">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email"
                required
                className="flex-1 bg-transparent text-sm outline-none text-gray-700 placeholder-gray-400"
              />
            </div>

            {/* Password */}
            <div className="flex items-center gap-3 border border-gray-200 rounded-2xl px-4 py-3 bg-gray-50 focus-within:ring-2 focus-within:ring-primary-400 transition">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <input
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Password"
                required
                className="flex-1 bg-transparent text-sm outline-none text-gray-700 placeholder-gray-400"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-gray-400 hover:text-gray-600">
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>

            {/* Remember me */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer">
                <input type="checkbox" className="rounded" />
                Remember me
              </label>
              <button type="button" className="text-sm text-primary-500 hover:underline">
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 text-white py-3 rounded-2xl font-semibold hover:bg-primary-700 transition disabled:opacity-50 text-sm"
            >
              {loading ? "Connexion..." : "Login"}
            </button>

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