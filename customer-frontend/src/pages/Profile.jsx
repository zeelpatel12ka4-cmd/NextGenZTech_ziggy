import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import API from "../utils/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { User, MapPin, Mail, AlertCircle, Save, LogOut } from "lucide-react";

const Profile = () => {
  const { user, setUser, logout } = useContext(AppContext);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setAddress(user.address || "");
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const res = await API.put("/user/profile", { name, address });
      if (res.data.success) {
        setUser(res.data.user);
        setSuccess("Profile updated successfully!");
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-heading tracking-tight mb-8">
          Your Profile
        </h1>

        {error && (
          <div className="mb-6 flex items-start gap-2 bg-red-50 text-red-600 text-xs font-semibold p-4 rounded-xl border border-red-100 animate-shake">
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-2 bg-emerald-50 text-emerald-600 text-xs font-semibold p-4 rounded-xl border border-emerald-100">
            <span>{success}</span>
          </div>
        )}

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-150 shadow-sm space-y-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Email (Read-only) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-heading mb-2">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  disabled
                  value={user?.email || ""}
                  className="w-full pl-10 pr-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-450 cursor-not-allowed"
                />
                <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
              </div>
              <p className="text-[10px] text-slate-400 mt-1 font-semibold">
                Your email is used for credentials and cannot be modified.
              </p>
            </div>

            {/* Name */}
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
                  placeholder="Your Name"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand focus:bg-white transition-all text-slate-heading"
                />
                <User className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-heading mb-2">
                Default Delivery Address
              </label>
              <div className="relative">
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your complete home address..."
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand focus:bg-white transition-all text-slate-heading placeholder-slate-450"
                ></textarea>
                <MapPin className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
              </div>
            </div>

            {/* Save Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100">
              <button
                type="submit"
                disabled={saving}
                className="flex-grow py-3 bg-brand text-white font-bold rounded-full hover:bg-brand-hover transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-sm disabled:opacity-50"
              >
                <Save size={16} />
                <span>{saving ? "Saving changes..." : "Save Profile"}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="py-3 px-6 bg-slate-100 hover:bg-slate-200 text-slate-heading font-extrabold text-sm rounded-full border border-slate-200 transition-all flex items-center justify-center gap-2"
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>

          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
