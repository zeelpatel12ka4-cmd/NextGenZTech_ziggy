import React, { useState, useEffect, useContext } from "react";
import { AppContext } from "../context/AppContext";
import API from "../utils/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { CreditCard, MapPin, AlertCircle, ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const Checkout = () => {
  const { cart, cartRestaurant, user, clearAllCart } = useContext(AppContext);
  const [address, setAddress] = useState("");
  const [cartItemsDetails, setCartItemsDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Load cart item details for final summary
  useEffect(() => {
    const fetchItemDetails = async () => {
      if (!cartRestaurant || Object.keys(cart).length === 0) {
        return;
      }
      try {
        const res = await API.get(`/food/restaurant/${cartRestaurant.id}`);
        if (res.data.success) {
          const items = res.data.menu.filter((item) => cart[item._id] !== undefined);
          setCartItemsDetails(items);
        }
      } catch (err) {
        console.error("Error loading checkout item details:", err);
      }
    };

    fetchItemDetails();
  }, [cart, cartRestaurant]);

  // Prefill address from user profile
  useEffect(() => {
    if (user && user.address) {
      setAddress(user.address);
    }
  }, [user]);

  // Calculate pricing
  const subtotal = cartItemsDetails.reduce((sum, item) => {
    const qty = cart[item._id] || 0;
    return sum + item.price * qty;
  }, 0);

  const deliveryFee = subtotal > 0 ? 40 : 0;
  const total = subtotal + deliveryFee;

  // Load Razorpay Script dynamically
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (isMock = false) => {
    if (!address.trim()) {
      setError("Please provide a delivery address");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      // 1. Create order on backend
      const cartItems = Object.entries(cart).map(([foodId, qty]) => ({
        foodId,
        quantity: qty,
      }));

      const res = await API.post("/order/place", {
        items: cartItems,
        deliveryAddress: address,
        paymentMethod,
      });

      if (!res.data.success) {
        setError("Failed to create order");
        setSubmitting(false);
        return;
      }

      if (res.data.isCod) {
        await clearAllCart();
        navigate(`/order-success?orderId=${res.data.orderId}`);
        return;
      }

      const { orderId, razorpayOrder, razorpayKeyId } = res.data;

      // 2. Perform checkout
      if (isMock || razorpayKeyId === "rzp_test_placeholder") {
        // Mock Checkout bypass for local development testing
        const mockVerifyRes = await API.post("/order/verify", {
          razorpay_order_id: razorpayOrder.id,
          razorpay_payment_id: `pay_mock_${Math.round(Math.random() * 1e9)}`,
          razorpay_signature: "mock_signature",
        });

        if (mockVerifyRes.data.success) {
          await clearAllCart();
          navigate(`/order-success?orderId=${orderId}`);
        } else {
          setError("Mock payment verification failed");
        }
      } else {
        // Real Razorpay Checkout flow
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          setError("Failed to load Razorpay payment SDK. Check your internet connection.");
          setSubmitting(false);
          return;
        }

        const options = {
          key: razorpayKeyId,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          name: "Ziggy Food Delivery",
          description: `Order from ${cartRestaurant.name}`,
          order_id: razorpayOrder.id,
          handler: async (response) => {
            setSubmitting(true);
            try {
              const verifyRes = await API.post("/order/verify", {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });

              if (verifyRes.data.success) {
                await clearAllCart();
                navigate(`/order-success?orderId=${orderId}`);
              }
            } catch (vErr) {
              console.error("Signature verification error:", vErr);
              setError("Payment verification failed. Invalid transaction signature.");
            } finally {
              setSubmitting(false);
            }
          },
          prefill: {
            name: user?.name || "",
            email: user?.email || "",
          },
          theme: {
            color: "#FF523B",
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on("payment.failed", function (response) {
          setError(`Payment failed: ${response.error.description}`);
        });
        rzp.open();
      }
    } catch (err) {
      console.error("Order error:", err);
      setError(err.response?.data?.message || "Order placement failed. Check backend console.");
    } finally {
      setSubmitting(false);
    }
  };

  if (Object.keys(cart).length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="text-center py-12 bg-white rounded-3xl border border-slate-100 shadow-sm max-w-sm w-full">
            <ShoppingBag className="mx-auto text-brand mb-4" size={48} />
            <h3 className="text-lg font-black text-slate-heading">No items to checkout</h3>
            <p className="text-sm text-slate-body font-semibold mt-1 px-4">
              Your cart is empty. Add some food items first!
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center justify-center px-6 py-2 bg-brand text-white font-bold text-xs rounded-full shadow-md hover:bg-brand-hover transition-all"
            >
              Browse menu
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-heading tracking-tight mb-8">
          Checkout
        </h1>

        {error && (
          <div className="mb-6 flex items-start gap-2 bg-red-50 text-red-600 text-xs font-semibold p-4 rounded-xl border border-red-100">
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form details */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Delivery address details */}
            <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm">
              <h2 className="text-base font-black text-slate-heading mb-4 flex items-center gap-2">
                <MapPin size={18} className="text-brand" />
                Delivery Address
              </h2>
              
              <textarea
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter complete delivery address with landmark..."
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand focus:bg-white transition-all text-slate-heading placeholder-slate-450"
              ></textarea>
              
              <p className="text-[11px] text-slate-body font-semibold mt-2">
                We'll deliver the items directly to this address. Ensure details are correct.
              </p>
            </div>

            {/* Payment method info */}
            <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm">
              <h2 className="text-base font-black text-slate-heading mb-4 flex items-center gap-2">
                <CreditCard size={18} className="text-brand" />
                Payment Method
              </h2>
              
              <div className="space-y-3">
                {/* Online Payment Option */}
                <div 
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === "online" 
                      ? "border-brand bg-orange-50/30" 
                      : "border-slate-200 bg-slate-50 hover:bg-slate-100/50"
                  }`}
                  onClick={() => setPaymentMethod("online")}
                >
                  <div className="flex items-center gap-3">
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="online" 
                      checked={paymentMethod === "online"}
                      onChange={() => setPaymentMethod("online")}
                      className="accent-brand h-4 w-4"
                    />
                    <div>
                      <span className="text-sm font-black text-slate-heading">Razorpay Secure Online Payment</span>
                      <p className="text-xs text-slate-body font-semibold mt-0.5">UPI, Cards, Netbanking, Wallets</p>
                    </div>
                  </div>
                  <div className="bg-brand-light text-brand text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider">
                    Instant
                  </div>
                </div>

                {/* Cash on Delivery Option */}
                <div 
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === "cod" 
                      ? "border-brand bg-orange-50/30" 
                      : "border-slate-200 bg-slate-50 hover:bg-slate-100/50"
                  }`}
                  onClick={() => setPaymentMethod("cod")}
                >
                  <div className="flex items-center gap-3">
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="cod" 
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="accent-brand h-4 w-4"
                    />
                    <div>
                      <span className="text-sm font-black text-slate-heading">Cash on Delivery (COD)</span>
                      <p className="text-xs text-slate-body font-semibold mt-0.5">Pay in cash or UPI when your food arrives</p>
                    </div>
                  </div>
                  <div className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider">
                    COD
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Cart summary side column */}
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm">
              <h3 className="text-base font-black text-slate-heading mb-4 border-b border-slate-100 pb-2">
                Order Summary
              </h3>
              
              {/* Simple listing */}
              <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto mb-4 scrollbar-none pr-1">
                {cartItemsDetails.map((item) => {
                  const qty = cart[item._id] || 0;
                  return (
                    <div key={item._id} className="py-2 flex justify-between text-xs font-semibold text-slate-heading">
                      <div>
                        <span>{item.name}</span>
                        <span className="text-slate-body ml-1">x{qty}</span>
                      </div>
                      <span className="font-bold">₹{item.price * qty}</span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 text-xs font-semibold text-slate-body border-b border-slate-100 pb-3 mb-3">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-slate-heading">₹{subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery fee</span>
                  <span className="text-slate-heading">₹{deliveryFee}</span>
                </div>
              </div>

              <div className="flex justify-between text-sm font-extrabold text-slate-heading mb-6">
                <span>Total Amount</span>
                <span className="text-brand">₹{total}</span>
              </div>

               <button
                onClick={() => handlePayment(false)}
                disabled={submitting}
                className="w-full py-3.5 bg-brand hover:bg-brand-hover text-white font-bold rounded-full shadow-md hover:shadow-lg transition-all text-sm mb-2.5 disabled:opacity-50"
              >
                {submitting ? "Placing Order..." : paymentMethod === "cod" ? "Place Order (COD)" : "Pay Now"}
              </button>

              {/* Developer Bypass checkout option */}
              <button
                type="button"
                onClick={() => handlePayment(true)}
                disabled={submitting}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-heading font-extrabold text-xs rounded-full border border-slate-200 transition-all disabled:opacity-50"
              >
                Demo Checkout (Mock Payment)
              </button>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Checkout;
