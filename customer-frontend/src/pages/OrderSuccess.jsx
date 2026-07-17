import React from "react";
import { useSearchParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { CheckCircle, Calendar, ShieldCheck, ArrowRight } from "lucide-react";

const OrderSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-grow flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-150 shadow-xl text-center">
          
          {/* Animated/Pulse Badge Icon */}
          <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-100 shadow-inner">
            <CheckCircle size={42} className="stroke-2" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-heading tracking-tight">
            Order Confirmed!
          </h1>
          
          <p className="mt-2.5 text-sm text-slate-body font-semibold px-4">
            Your payment was successfully verified and the restaurant has started preparing your food.
          </p>

          {/* Info Details */}
          <div className="my-8 bg-slate-50 border border-slate-100 rounded-2xl p-5 text-left space-y-3.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-body font-bold uppercase tracking-wider">Order ID</span>
              <span className="font-mono font-bold text-slate-heading truncate max-w-[200px]">
                {orderId || "N/A"}
              </span>
            </div>
            
            <div className="h-px bg-slate-200/60"></div>
            
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-body font-bold uppercase tracking-wider">Estimated Time</span>
              <span className="font-bold text-brand">30 - 45 Mins</span>
            </div>
            
            <div className="h-px bg-slate-200/60"></div>
            
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-body font-bold uppercase tracking-wider">Delivery Agent</span>
              <span className="font-bold text-slate-heading">Assigning soon...</span>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <Link
              to="/orders"
              className="w-full py-3.5 bg-brand hover:bg-brand-hover text-white font-bold rounded-full shadow-md hover:shadow-lg transition-all text-sm flex items-center justify-center gap-1.5"
            >
              <span>View Order History</span>
              <ArrowRight size={16} />
            </Link>
            
            <Link
              to="/"
              className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-heading font-extrabold text-xs rounded-full border border-slate-200 transition-all flex items-center justify-center"
            >
              Back to Home
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default OrderSuccess;
