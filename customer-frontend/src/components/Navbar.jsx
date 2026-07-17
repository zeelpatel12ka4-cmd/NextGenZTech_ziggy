import React, { useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { ShoppingBag, User, LogOut, Search, MapPin } from "lucide-react";

const Navbar = ({ setSearchQuery }) => {
  const { token, user, logout, cart } = useContext(AppContext);
  const navigate = useNavigate();
  const location = useLocation();

  // Calculate total items in cart
  const cartItemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-brand">
            Ziggy<span className="text-slate-heading">.</span>
          </span>
        </Link>

        {/* Address Indicator (Desktop) */}
        {user && user.address && (
          <div className="hidden md:flex items-center gap-1.5 text-xs font-medium text-slate-body max-w-xs truncate bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
            <MapPin size={14} className="text-brand flex-shrink-0" />
            <span className="truncate">{user.address}</span>
          </div>
        )}

        {/* Search Bar - only visible on Home page */}
        {location.pathname === "/" && setSearchQuery && (
          <div className="flex-1 max-w-md relative hidden sm:block">
            <input
              type="text"
              placeholder="Search approved restaurants..."
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:border-brand focus:bg-white transition-all text-slate-heading placeholder-slate-400 shadow-inner"
            />
            <Search className="absolute left-3.5 top-2.5 text-slate-400" size={16} />
          </div>
        )}

        {/* Right Nav Options */}
        <div className="flex items-center gap-3 sm:gap-6 flex-shrink-0">
          
          {/* Cart Icon */}
          <Link
            to="/cart"
            className="relative p-2 rounded-full text-slate-heading hover:bg-slate-50 hover:text-brand transition-colors"
          >
            <ShoppingBag size={22} />
            {cartItemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white animate-pulse">
                {cartItemCount}
              </span>
            )}
          </Link>

          {/* User Account Controls */}
          {token ? (
            <div className="flex items-center gap-2 sm:gap-4">
              <Link
                to="/profile"
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-heading hover:text-brand transition-colors p-2 rounded-full sm:rounded-lg sm:px-3 sm:py-1.5 hover:bg-slate-50"
              >
                <User size={18} />
                <span className="hidden sm:inline">{user?.name || "Profile"}</span>
              </Link>
              
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-heading hover:text-red-500 transition-colors p-2 rounded-full sm:rounded-lg sm:px-3 sm:py-1.5 hover:bg-slate-50"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/login"
                className="text-sm font-semibold text-slate-heading hover:text-brand transition-colors px-3 py-2 rounded-lg hover:bg-slate-50"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="bg-brand text-white text-sm font-semibold px-4 py-2 rounded-full hover:bg-brand-hover shadow-md hover:shadow-lg transition-all"
              >
                Sign Up
              </Link>
            </div>
          )}

        </div>
      </div>
    </header>
  );
};

export default Navbar;
