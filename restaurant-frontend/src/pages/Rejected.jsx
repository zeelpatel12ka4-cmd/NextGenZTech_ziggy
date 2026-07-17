import React, { useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { OwnerContext } from "../context/OwnerContext";
import { AlertTriangle, LogOut, MailQuestion } from "lucide-react";

const Rejected = () => {
  const { logout, restaurant } = useContext(OwnerContext);
  const location = useLocation();
  const navigate = useNavigate();

  const rejectionReason = location.state?.reason || restaurant?.rejectionReason || "Your application did not satisfy our platform guidelines.";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-red-155 text-center">
        
        {/* Red warning warning icon */}
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-100 animate-bounce">
          <AlertTriangle size={40} />
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-slate-heading tracking-tight">
          Application Declined
        </h1>
        
        <p className="mt-3 text-sm text-slate-body font-semibold leading-relaxed px-2">
          Your kitchen registration application was rejected by our quality assurance team.
        </p>

        {/* Rejection Reason box */}
        <div className="my-6 p-5 bg-red-50/50 border border-red-100 rounded-2xl text-left">
          <span className="text-[10px] font-bold text-red-650 uppercase tracking-wider block mb-1">
            Reason Specified
          </span>
          <p className="text-sm font-bold text-slate-heading leading-relaxed italic">
            "{rejectionReason}"
          </p>
        </div>

        {/* Support instructions */}
        <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-body mb-8 hover:text-brand transition-colors cursor-pointer">
          <MailQuestion size={14} />
          <span>Need details? Reach out to support@ziggy.com</span>
        </div>

        {/* Sign Out Button */}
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

export default Rejected;
