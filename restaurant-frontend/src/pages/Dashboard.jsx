import React, { useState, useEffect, useContext } from "react";
import API from "../utils/api";
import { OwnerContext } from "../context/OwnerContext";
import Sidebar from "../components/Sidebar";
import { DollarSign, ShoppingCart, Loader2, RefreshCw } from "lucide-react";

const Dashboard = () => {
  const { restaurant } = useContext(OwnerContext);
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch stats
      const statsRes = await API.get("/restaurant/stats");
      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }

      // Fetch incoming orders queue
      const ordersRes = await API.get("/order/restaurant");
      if (ordersRes.data.success) {
        setRecentOrders(ordersRes.data.orders.slice(0, 5)); // top 5 recent
      }
    } catch (err) {
      console.error("Error fetching owner dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar />

      <div className="flex-grow p-6 sm:p-8 overflow-y-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-heading tracking-tight">
              Dashboard
            </h1>
            <p className="text-xs text-slate-body font-semibold mt-1">
              Welcome back! Here is how your kitchen is performing today.
            </p>
          </div>
          
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="self-start sm:self-center flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-heading shadow-sm hover:border-slate-300 transition-all active:scale-95 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin text-brand" : ""} />
            <span>Reload Stats</span>
          </button>
        </div>

        {loading && !stats ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-brand" size={32} />
          </div>
        ) : (
          <>
            {/* Stats Cards Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
              {/* Card 1: Revenue */}
              <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-body uppercase tracking-wider">
                    Total Revenue
                  </span>
                  <h3 className="text-2xl font-black text-brand tracking-tight mt-1.5">
                    ₹{stats?.totalRevenue || 0}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-orange-50 text-brand rounded-2xl flex items-center justify-center border border-orange-100">
                  <DollarSign size={22} />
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
                  <ShoppingCart size={22} />
                </div>
              </div>

              {/* Card 3: Processing */}
              <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-body uppercase tracking-wider">
                    Pending Processing
                  </span>
                  <h3 className="text-2xl font-black text-amber-500 tracking-tight mt-1.5">
                    {stats?.pendingOrders || 0}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center border border-amber-100">
                  <Loader2 size={22} className="animate-pulse" />
                </div>
              </div>
            </div>

            {/* Recent Orders Table Panel */}
            <div className="bg-white rounded-3xl border border-slate-150 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <h3 className="text-base font-black text-slate-heading">Recent Orders</h3>
              </div>

              {recentOrders.length === 0 ? (
                <div className="p-12 text-center text-sm font-semibold text-slate-body">
                  No orders have been received yet. Keep checking!
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50/60 border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-body">
                        <th className="py-4 px-6">Customer</th>
                        <th className="py-4 px-6">Address</th>
                        <th className="py-4 px-6">Items Count</th>
                        <th className="py-4 px-6">Total Value</th>
                        <th className="py-4 px-6">Delivery Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-heading">
                      {recentOrders.map((order) => (
                        <tr key={order._id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6 font-bold">{order.customerId?.name || "N/A"}</td>
                          <td className="py-4 px-6 font-semibold max-w-[200px] truncate">
                            {order.deliveryAddress}
                          </td>
                          <td className="py-4 px-6 font-semibold text-slate-body">
                            {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                          </td>
                          <td className="py-4 px-6 font-extrabold text-brand">₹{order.totalAmount}</td>
                          <td className="py-4 px-6">
                            <span
                              className={`text-[10px] font-extrabold border px-2.5 py-1 rounded-full uppercase tracking-wider ${
                                order.orderStatus === "Food Processing"
                                  ? "bg-amber-50 text-amber-600 border-amber-100"
                                  : order.orderStatus === "Out for Delivery"
                                  ? "bg-blue-50 text-blue-600 border-blue-100"
                                  : "bg-emerald-50 text-emerald-600 border-emerald-100"
                              }`}
                            >
                              {order.orderStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
