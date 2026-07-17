import React, { useState, useEffect } from "react";
import API from "../utils/api";
import Sidebar from "../components/Sidebar";
import { Users, Store, TrendingUp, ShoppingBag, RefreshCw, Loader2 } from "lucide-react";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/stats");
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error("Error loading platform stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar />

      <div className="flex-grow p-6 sm:p-8 overflow-y-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-heading tracking-tight">
              Platform Overview
            </h1>
            <p className="text-xs text-slate-body font-semibold mt-1">
              Real-time telemetry and management controls for your food delivery ecosystem.
            </p>
          </div>

          <button
            onClick={fetchStats}
            disabled={loading}
            className="self-start sm:self-center flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-heading shadow-sm hover:border-slate-300 transition-all active:scale-95 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin text-brand" : ""} />
            <span>Sync Data</span>
          </button>
        </div>

        {loading && !stats ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-brand" size={32} />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Stats Cards Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Card 1: Restaurants */}
              <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-body uppercase tracking-wider">
                    Total Restaurants
                  </span>
                  <h3 className="text-2xl font-black text-slate-heading tracking-tight mt-1.5">
                    {stats?.totalRestaurants || 0}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-orange-50 text-brand rounded-2xl flex items-center justify-center border border-orange-100">
                  <Store size={22} />
                </div>
              </div>

              {/* Card 2: Orders */}
              <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-body uppercase tracking-wider">
                    Total Orders
                  </span>
                  <h3 className="text-2xl font-black text-slate-heading tracking-tight mt-1.5">
                    {stats?.totalOrders || 0}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-slate-50 text-slate-500 rounded-2xl flex items-center justify-center border border-slate-100">
                  <ShoppingBag size={22} />
                </div>
              </div>

              {/* Card 3: Revenue */}
              <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-body uppercase tracking-wider">
                    Platform Revenue
                  </span>
                  <h3 className="text-2xl font-black text-brand tracking-tight mt-1.5">
                    ₹{stats?.totalRevenue || 0}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center border border-emerald-100">
                  <TrendingUp size={22} />
                </div>
              </div>

              {/* Card 4: Customers */}
              <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-body uppercase tracking-wider">
                    Total Customers
                  </span>
                  <h3 className="text-2xl font-black text-slate-heading tracking-tight mt-1.5">
                    {stats?.totalCustomers || 0}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center border border-blue-100">
                  <Users size={22} />
                </div>
              </div>

            </div>

            {/* Visual Platform status block */}
            <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm">
              <h3 className="text-base font-black text-slate-heading mb-3">Admin Notes</h3>
              <p className="text-xs text-slate-body leading-relaxed font-medium">
                To manage applications or review partner document uploads, head to the <span className="font-extrabold text-slate-heading">Applications</span> tab. You can deactivate kitchens immediately from the <span className="font-extrabold text-slate-heading">Manage Kitchens</span> portal. All transactions are routed through Razorpay Order API pipelines and validated using HMAC SHA256 hashes on the server.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
