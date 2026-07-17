import React from "react";
import { Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-100 py-8 mt-auto text-slate-body text-sm font-medium">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Branding */}
        <div className="text-lg font-bold text-slate-heading">
          Ziggy<span className="text-brand">.</span>
          <span className="text-xs font-normal text-slate-body ml-2">
            © {new Date().getFullYear()} All rights reserved.
          </span>
        </div>

        {/* Links */}
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-brand transition-colors">About Us</a>
          <a href="#" className="hover:text-brand transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-brand transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-brand transition-colors">Contact Support</a>
        </div>

        {/* Info */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span>Made with</span>
          <Heart size={12} className="text-brand fill-brand animate-pulse" />
          <span>using MERN + Razorpay</span>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
