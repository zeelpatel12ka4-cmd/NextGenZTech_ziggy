import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { OwnerContext } from "../context/OwnerContext";
import { Clock, LogOut, PhoneCall } from "lucide-react";

const Pending = () => {
  const { logout, user } = useContext(OwnerContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-slate-150 text-center">
        
        {/* Animated review clock icon */}
        <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-100 animate-pulse">
          <Clock size={40} />
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-slate-heading tracking-tight">
          Application Pending
        </h1>
        
        <p className="mt-3 text-sm text-slate-body font-semibold leading-relaxed px-2">
          Hi <span className="text-slate-heading font-black">{user?.name || "Partner"}</span>, your application is currently under review by our administration team.
        </p>

        <div className="my-6 p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-body text-left space-y-2.5">
          <p>• We'll verify your cuisine specialties and logo banner.</p>
          <p>• Approval notifications are normally processed within 24 hours.</p>
          <p>• Please check back shortly or log in again later.</p>
        </div>

        {/* Contact/Support */}
        <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-body mb-8 hover:text-brand transition-colors cursor-pointer">
          <PhoneCall size={14} />
          <span>Need help? Contact partner-support@ziggy.com</span>
        </div>

        {/* Action Button */}
        <button
          onClick={handleLogout}
          className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-heading font-extrabold text-sm rounded-full border border-slate-200 transition-all flex items-center justify-center gap-2"
        >
          <LogOut size={16} />
          <span>Return to Sign In</span>
        </button>

      </div>
    </div>
  );
};

export default Pending;
