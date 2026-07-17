import React, { useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { OwnerContext } from "../context/OwnerContext";
import { LayoutDashboard, UtensilsCrossed, ClipboardList, LogOut, Store } from "lucide-react";

const Sidebar = () => {
  const { restaurant, logout } = useContext(OwnerContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Menu Management",
      path: "/menu",
      icon: UtensilsCrossed,
    },
    {
      name: "Orders Queue",
      path: "/orders",
      icon: ClipboardList,
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-100 min-h-screen flex flex-col flex-shrink-0">
      {/* Restaurant Header branding */}
      <div className="p-6 border-b border-slate-100 flex items-center gap-3">
        <div className="w-10 h-10 bg-brand-light rounded-xl flex items-center justify-center text-brand flex-shrink-0 border border-brand/10">
          <Store size={20} />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-black text-slate-heading truncate">
            {restaurant?.name || "My Kitchen"}
          </h2>
          <span className="text-[10px] bg-emerald-50 text-emerald-600 font-bold border border-emerald-100 px-2 py-0.5 rounded-full uppercase tracking-wider mt-0.5 inline-block">
            Approved
          </span>
        </div>
      </div>

      {/* Navigation menu */}
      <nav className="flex-1 p-4 space-y-1.5">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold tracking-tight transition-all ${
                isActive
                  ? "bg-brand text-white shadow-md shadow-brand/10"
                  : "text-slate-heading hover:bg-slate-50 hover:text-brand"
              }`}
            >
              <Icon size={18} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer / Logout */}
      <div className="p-4 border-t border-slate-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-2xl text-sm font-bold text-slate-heading hover:bg-red-50 hover:text-red-650 transition-colors"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
