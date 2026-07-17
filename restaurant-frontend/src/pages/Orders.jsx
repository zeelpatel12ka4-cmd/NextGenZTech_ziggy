import React, { useState, useEffect } from "react";
import API from "../utils/api";
import Sidebar from "../components/Sidebar";
import { Clock, MapPin, ClipboardList, RefreshCw, AlertCircle, Mail } from "lucide-react";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("All");

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await API.get("/order/restaurant");
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (err) {
      console.error("Error loading restaurant orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await API.put("/order/status", {
        orderId,
        orderStatus: newStatus,
      });
      if (res.data.success) {
        // Update local state without full reload
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, orderStatus: newStatus } : o))
        );
      }
    } catch (err) {
      console.error("Error updating order status:", err);
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  // Filter list
  const filteredOrders = filterStatus === "All"
    ? orders
    : orders.filter((o) => o.orderStatus === filterStatus);

  const getBadgeStyle = (status) => {
    switch (status) {
      case "Food Processing":
        return "bg-amber-50 text-amber-600 border-amber-100";
      case "Out for Delivery":
        return "bg-blue-50 text-blue-600 border-blue-100";
      case "Delivered":
        return "bg-emerald-50 text-emerald-600 border-emerald-100";
      default:
        return "bg-slate-50 text-slate-600 border-slate-100";
    }
  };

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar />

      <div className="flex-grow p-6 sm:p-8 overflow-y-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-heading tracking-tight">
              Orders Queue
            </h1>
            <p className="text-xs text-slate-body font-semibold mt-1">
              Process active orders and advance delivery stages in real-time.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="self-start sm:self-center flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-heading shadow-sm hover:border-slate-300 transition-all active:scale-95 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin text-brand" : ""} />
            <span>Refresh Queue</span>
          </button>
        </div>

        {/* Filters Row */}
        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-none mb-6">
          {["All", "Food Processing", "Out for Delivery", "Delivered"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 text-xs font-extrabold tracking-tight whitespace-nowrap rounded-full transition-all border ${
                filterStatus === status
                  ? "bg-brand text-white border-brand shadow-sm shadow-brand/10"
                  : "bg-white text-slate-heading border-slate-200 hover:border-slate-300"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Listing */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm animate-pulse h-48"></div>
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-150 shadow-sm max-w-md mx-auto">
            <div className="w-16 h-16 bg-brand/10 text-brand rounded-full flex items-center justify-center mx-auto mb-4">
              <ClipboardList size={28} />
            </div>
            <h3 className="text-lg font-black text-slate-heading">No orders found</h3>
            <p className="text-sm text-slate-body font-semibold mt-1 px-8">
              There are no orders matching status "{filterStatus}" in your queue.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredOrders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm flex flex-col md:flex-row gap-6 justify-between"
              >
                {/* Left section: customer and items */}
                <div className="flex-grow space-y-4">
                  {/* Customer details */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                    <h3 className="text-base font-black text-slate-heading">
                      {order.customerId?.name || "Customer Account"}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-slate-body font-semibold">
                      <Mail size={12} className="text-slate-400" />
                      <span>{order.customerId?.email}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-body font-semibold">
                      <Clock size={12} className="text-slate-400" />
                      <span>{new Date(order.createdAt).toLocaleTimeString()}</span>
                    </div>
                  </div>

                  {/* Items Ordered */}
                  <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                    <ul className="space-y-1.5 text-xs font-semibold text-slate-heading">
                      {order.items.map((item) => (
                        <li key={item._id} className="flex justify-between">
                          <div>
                            <span>{item.name}</span>
                            <span className="text-slate-body font-bold ml-1.5">x{item.quantity}</span>
                          </div>
                          <span>₹{item.price * item.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Address */}
                  <div className="flex items-start gap-1.5 text-xs text-slate-body font-semibold">
                    <MapPin size={14} className="text-slate-400 flex-shrink-0 mt-0.5" />
                    <span>{order.deliveryAddress}</span>
                  </div>
                </div>

                {/* Right section: actions and updates */}
                <div className="md:w-64 flex flex-col justify-between items-end border-t md:border-t-0 border-slate-100 pt-4 md:pt-0">
                  <div className="text-right w-full sm:w-auto">
                    <span className="text-[10px] font-bold text-slate-body uppercase tracking-wider block">
                      Total Earnings
                    </span>
                    <span className="text-2xl font-black text-brand tracking-tight">
                      ₹{order.totalAmount}
                    </span>
                  </div>

                  <div className="mt-4 md:mt-0 w-full">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-body mb-1.5">
                      Advance Status
                    </label>
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl text-xs font-extrabold tracking-tight focus:outline-none ${getBadgeStyle(
                        order.orderStatus
                      )}`}
                    >
                      <option value="Food Processing">Food Processing</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
