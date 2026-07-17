import React, { useState, useEffect } from "react";
import API from "../utils/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ShoppingBag, Clock, MapPin, CheckCircle, Truck, Utensils } from "lucide-react";

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await API.get("/order/customer");
        if (res.data.success) {
          setOrders(res.data.orders);
        }
      } catch (err) {
        console.error("Error fetching customer orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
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

  const getStatusStepIndex = (status) => {
    switch (status) {
      case "Food Processing":
        return 1;
      case "Out for Delivery":
        return 2;
      case "Delivered":
        return 3;
      default:
        return 1;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-heading tracking-tight mb-8">
          Your Orders
        </h1>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm animate-pulse h-48"></div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm max-w-md mx-auto">
            <div className="w-16 h-16 bg-brand/10 text-brand rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag size={28} />
            </div>
            <h3 className="text-lg font-black text-slate-heading">No orders yet</h3>
            <p className="text-sm text-slate-body font-semibold mt-1 px-8">
              You haven't placed any orders on the platform yet. Place an order to see it here!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const stepIndex = getStatusStepIndex(order.orderStatus);
              return (
                <div
                  key={order._id}
                  className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm hover:shadow-md transition-all duration-200"
                >
                  {/* Order header details */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-50 border border-slate-100">
                        <img
                          src={`https://nextgenztech-ziggy-1.onrender.com/uploads/${order.restaurantId?.logoImage}`}
                          alt={order.restaurantId?.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop";
                          }}
                        />
                      </div>
                      <div>
                        <h3 className="text-base font-black text-slate-heading">
                          {order.restaurantId?.name || "Unknown Kitchen"}
                        </h3>
                        <p className="text-xs text-slate-body font-semibold flex items-center gap-1.5 mt-0.5">
                          <Clock size={12} />
                          <span>{new Date(order.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-body bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-full">
                        ₹{order.totalAmount}
                      </span>
                      <span className={`text-xs font-bold border px-3 py-1.5 rounded-full ${getStatusColor(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>

                  {/* Items summary */}
                  <div className="mb-6">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-body mb-2">Items</h4>
                    <ul className="space-y-1.5">
                      {order.items.map((item) => (
                        <li key={item._id} className="text-sm font-semibold text-slate-heading flex justify-between">
                          <div>
                            <span>{item.name}</span>
                            <span className="text-slate-body text-xs ml-1.5">x{item.quantity}</span>
                          </div>
                          <span>₹{item.price * item.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Timeline status tracker */}
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-body mb-4">Track Progress</h4>
                    <div className="relative flex items-center justify-between max-w-md mx-auto">
                      
                      {/* Tracker background connector lines */}
                      <div className="absolute left-0 right-0 h-1 bg-slate-200 -z-10 rounded-full top-[14px]"></div>
                      <div
                        className="absolute left-0 h-1 bg-brand -z-10 rounded-full top-[14px] transition-all duration-500"
                        style={{ width: stepIndex === 1 ? "0%" : stepIndex === 2 ? "50%" : "100%" }}
                      ></div>

                      {/* Step 1: Processing */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                            stepIndex >= 1
                              ? "bg-brand border-brand text-white"
                              : "bg-white border-slate-200 text-slate-400"
                          }`}
                        >
                          <Utensils size={14} />
                        </div>
                        <span className="text-[10px] font-bold text-slate-heading mt-1.5">Processing</span>
                      </div>

                      {/* Step 2: Transit */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                            stepIndex >= 2
                              ? "bg-brand border-brand text-white"
                              : "bg-white border-slate-200 text-slate-400"
                          }`}
                        >
                          <Truck size={14} />
                        </div>
                        <span className="text-[10px] font-bold text-slate-heading mt-1.5">Out for Delivery</span>
                      </div>

                      {/* Step 3: Delivered */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                            stepIndex >= 3
                              ? "bg-brand border-brand text-white"
                              : "bg-white border-slate-200 text-slate-400"
                          }`}
                        >
                          <CheckCircle size={14} />
                        </div>
                        <span className="text-[10px] font-bold text-slate-heading mt-1.5">Delivered</span>
                      </div>

                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default OrderHistory;
