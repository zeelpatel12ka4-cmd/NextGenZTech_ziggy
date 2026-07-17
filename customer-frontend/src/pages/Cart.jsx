import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import API from "../utils/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from "lucide-react";

const Cart = () => {
  const { cart, cartRestaurant, updateCartItem, clearAllCart } = useContext(AppContext);
  const [cartItemsDetails, setCartItemsDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Load details of foods in the cart
  useEffect(() => {
    const fetchCartItemDetails = async () => {
      if (!cartRestaurant || Object.keys(cart).length === 0) {
        setCartItemsDetails([]);
        return;
      }

      setLoading(true);
      try {
        // Fetch all food items of the active restaurant
        const res = await API.get(`/food/restaurant/${cartRestaurant.id}`);
        if (res.data.success) {
          // Filter only items in the user's cart
          const items = res.data.menu.filter((item) => cart[item._id] !== undefined);
          setCartItemsDetails(items);
        }
      } catch (err) {
        console.error("Error loading cart item details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCartItemDetails();
  }, [cart, cartRestaurant]);

  // Calculate pricing
  const subtotal = cartItemsDetails.reduce((sum, item) => {
    const qty = cart[item._id] || 0;
    return sum + item.price * qty;
  }, 0);

  const deliveryFee = subtotal > 0 ? 40 : 0;
  const total = subtotal + deliveryFee;

  const handleClearCart = () => {
    if (window.confirm("Are you sure you want to clear your cart?")) {
      clearAllCart();
    }
  };

  const handleCheckout = () => {
    navigate("/checkout");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-heading tracking-tight mb-8">
          Your Cart
        </h1>

        {loading ? (
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm animate-pulse h-60"></div>
        ) : cartItemsDetails.length === 0 ? (
          /* Empty State */
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm max-w-md mx-auto">
            <div className="w-16 h-16 bg-brand/10 text-brand rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag size={28} />
            </div>
            <h3 className="text-lg font-black text-slate-heading">Your cart is empty</h3>
            <p className="text-sm text-slate-body font-semibold mt-1 px-8">
              Looks like you haven't added anything to your cart yet. Explore our restaurant listings to get started.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center justify-center px-6 py-2.5 bg-brand text-white font-bold text-sm rounded-full hover:bg-brand-hover shadow-md transition-all"
            >
              Browse Restaurants
            </Link>
          </div>
        ) : (
          /* Cart Content Layout */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Items List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm">
                
                {/* Cart Header details */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                  <div>
                    <span className="text-xs text-slate-body font-bold uppercase tracking-wider">Ordering from</span>
                    <h2 className="text-base font-black text-slate-heading">{cartRestaurant?.name}</h2>
                  </div>
                  <button
                    onClick={handleClearCart}
                    className="text-xs text-red-500 hover:text-red-700 font-bold transition-colors hover:underline"
                  >
                    Clear Cart
                  </button>
                </div>

                {/* Items */}
                <div className="divide-y divide-slate-100">
                  {cartItemsDetails.map((item) => {
                    const qty = cart[item._id] || 0;
                    return (
                      <div key={item._id} className="py-4 flex gap-4 items-center">
                        {/* Food Image */}
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex-shrink-0">
                          <img
                            src={`https://nextgenztech-ziggy-1.onrender.com/uploads/${item.image}`}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop";
                            }}
                          />
                        </div>

                        {/* Name & price */}
                        <div className="flex-grow min-w-0">
                          <h3 className="text-sm font-black text-slate-heading truncate">{item.name}</h3>
                          <p className="text-xs text-slate-body font-semibold mt-0.5">₹{item.price}</p>
                        </div>

                        {/* Controls */}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center border border-slate-200 rounded-full bg-slate-50 p-1">
                            <button
                              onClick={() => updateCartItem(item._id, qty - 1, cartRestaurant)}
                              className="p-1 rounded-full text-slate-500 hover:text-brand transition-colors hover:bg-white"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="text-xs font-bold px-2">{qty}</span>
                            <button
                              onClick={() => updateCartItem(item._id, qty + 1, cartRestaurant)}
                              className="p-1 rounded-full text-slate-500 hover:text-brand transition-colors hover:bg-white"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          
                          <button
                            onClick={() => updateCartItem(item._id, 0, cartRestaurant)}
                            className="p-2 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bill Details Summary Card */}
            <div className="space-y-4">
              <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm">
                <h3 className="text-lg font-black text-slate-heading mb-4">Summary</h3>
                
                <div className="space-y-3 text-sm font-semibold text-slate-body border-b border-slate-100 pb-4 mb-4">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-slate-heading">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span className="text-slate-heading">₹{deliveryFee}</span>
                  </div>
                </div>

                <div className="flex justify-between text-base font-extrabold text-slate-heading mb-6">
                  <span>Total Amount</span>
                  <span className="text-brand">₹{total}</span>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full py-3.5 bg-brand hover:bg-brand-hover text-white font-bold rounded-full shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5 text-sm"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Cart;
