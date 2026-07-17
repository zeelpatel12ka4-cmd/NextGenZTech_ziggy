import React, { useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AdminContext } from "../context/AdminContext";
import { LayoutDashboard, FileCheck2, ShieldCheck, LogOut, ToggleRight } from "lucide-react";

const Sidebar = () => {
  const { logout } = useContext(AdminContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    {
      name: "Platform Stats",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Applications",
      path: "/applications",
      icon: FileCheck2,
    },
    {
      name: "Manage Kitchens",
      path: "/restaurants",
      icon: ToggleRight,
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-100 min-h-screen flex flex-col flex-shrink-0">
      {/* Admin Branding Header */}
      <div className="p-6 border-b border-slate-100 flex items-center gap-3">
        <div className="w-10 h-10 bg-brand-light text-brand rounded-xl flex items-center justify-center border border-brand/10">
          <ShieldCheck size={22} className="stroke-[2.5]" />
        </div>
        <div>
          <h2 className="text-sm font-black text-slate-heading">
            Admin Panel
          </h2>
          <span className="text-[10px] bg-brand-light text-brand font-bold border border-brand/15 px-2 py-0.5 rounded-full uppercase tracking-wider mt-0.5 inline-block">
            Super User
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

      {/* Logout */}
      <div className="p-4 border-t border-slate-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-2xl text-sm font-bold text-slate-heading hover:bg-red-50 hover:text-red-650 transition-colors"
        >
          <LogOut size={18} />
          <span>Admin Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
