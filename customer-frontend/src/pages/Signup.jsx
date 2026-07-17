import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import API from "../utils/api";
import { User, Mail, Lock, AlertCircle } from "lucide-react";

const Signup = () => {
  const { login } = useContext(AppContext);
  const [name, setName] = useState("");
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
      const res = await API.post("/user/register", { name, email, password });
      
      if (res.data.success) {
        const { token, user } = res.data;
        login(token, user);
        navigate("/");
      }
    } catch (err) {
      console.error("Signup page error:", err);
      const message = err.response?.data?.message || "Registration failed. Please try again.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <h2 className="text-4xl font-extrabold tracking-tight text-brand">
            Ziggy<span className="text-slate-heading">.</span>
          </h2>
          <p className="mt-2 text-sm text-slate-body font-semibold">
            Create an account to start ordering delicious food
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 flex items-start gap-2 bg-red-50 text-red-600 text-xs font-semibold p-4 rounded-xl border border-red-100 animate-shake">
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-heading mb-2">
              Full Name
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand focus:bg-white transition-all"
              />
              <User className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-heading mb-2">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand focus:bg-white transition-all"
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
                placeholder="Minimum 6 characters"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand focus:bg-white transition-all"
              />
              <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-brand text-white font-bold rounded-full hover:bg-brand-hover transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            {submitting ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        {/* Login Link */}
        <div className="mt-8 text-center text-sm font-medium text-slate-body">
          Already have an account?{" "}
          <Link to="/login" className="text-brand hover:underline font-bold">
            Sign In
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Signup;
