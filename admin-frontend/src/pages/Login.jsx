import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AdminContext } from "../context/AdminContext";
import API from "../utils/api";
import { Mail, Lock, AlertCircle, ShieldAlert } from "lucide-react";

const Login = () => {
  const { login } = useContext(AdminContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await API.post("/user/login", { email, password });
      
      if (res.data.success) {
        const { token, user } = res.data;
        
        // Block non-admins
        if (user.role !== "super_admin") {
          setError("Access Denied: This dashboard is reserved for Super Admin accounts only.");
          setSubmitting(false);
          return;
        }

        login(token, user);
        navigate("/dashboard");
      }
    } catch (err) {
      console.error("Admin login error:", err);
      setError(err.response?.data?.message || "Invalid credentials");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
        
        {/* Header Logo */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="w-12 h-12 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-4 border border-brand/20">
            <ShieldAlert size={24} />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-brand">
            Super Admin Portal<span className="text-slate-heading">.</span>
          </h2>
          <p className="mt-2 text-sm text-slate-body font-semibold">
            System administration and partner onboarding panel
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 flex items-start gap-2 bg-red-50 text-red-600 text-xs font-semibold p-4 rounded-xl border border-red-100">
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-heading mb-2">
              System Admin Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ziggy.com"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand focus:bg-white transition-all text-slate-heading"
              />
              <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-heading mb-2">
              Master Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand focus:bg-white transition-all text-slate-heading"
              />
              <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-brand text-white font-bold rounded-full hover:bg-brand-hover transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            {submitting ? "Verifying Credentials..." : "Authenticate Admin"}
          </button>
        </form>

      </div>
    </div>
  );
};

export default Login;
