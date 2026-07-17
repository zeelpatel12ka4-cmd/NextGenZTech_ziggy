import React, { useState, useContext } from "react";
import { OwnerContext } from "../context/OwnerContext";
import API from "../utils/api";
import { Mail, Lock, AlertCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const Login = () => {
  const { login } = useContext(OwnerContext);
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
        
        // Block non-owners
        if (user.role !== "restaurant_owner") {
          setError(`This dashboard is for restaurant owners. You are registered as a ${user.role}.`);
          setSubmitting(false);
          return;
        }

        await login(token, user);
        navigate("/dashboard");
      }
    } catch (err) {
      console.error("Owner login error:", err);
      const status = err.response?.data?.status;
      const message = err.response?.data?.message || "Invalid credentials";

      if (status === "pending") {
        // Redirect to pending approval page
        navigate("/pending");
      } else if (status === "rejected") {
        // Redirect to rejected page with reason
        navigate("/rejected", { state: { reason: err.response?.data?.rejectionReason || "Criteria not met" } });
      } else {
        setError(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold tracking-tight text-brand">
            Partner Portal<span className="text-slate-heading">.</span>
          </h2>
          <p className="mt-2 text-sm text-slate-body font-semibold">
            Manage your kitchen, menu, and customer orders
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
              Owner Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="partner@kitchen.com"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand focus:bg-white transition-all text-slate-heading"
              />
              <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-heading mb-2">
              Password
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
            {submitting ? "Authenticating..." : "Partner Login"}
          </button>
        </form>

        <div className="mt-8 text-center text-sm font-medium text-slate-body">
          Want to register your kitchen?{" "}
          <Link to="/signup" className="text-brand hover:underline font-bold">
            Apply Now
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Login;
