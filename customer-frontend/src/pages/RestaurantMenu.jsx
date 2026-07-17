import React, { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../utils/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AppContext } from "../context/AppContext";
import { Plus, Minus, ArrowLeft, Star, MapPin } from "lucide-react";

const RestaurantMenu = () => {
  const { id } = useParams();
  const { cart, updateCartItem } = useContext(AppContext);
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRestaurantData = async () => {
      setLoading(true);
      setError("");
      try {
        // Fetch restaurant details
        const rRes = await API.get(`/restaurant/${id}`);
        if (rRes.data.success) {
          setRestaurant(rRes.data.restaurant);
        } else {
          setError("Restaurant not found");
          return;
        }

        // Fetch menu items
        const mRes = await API.get(`/food/restaurant/${id}`);
        if (mRes.data.success) {
          setMenu(mRes.data.menu);
        }
      } catch (err) {
        console.error("Error loading restaurant menu:", err);
        setError("Error loading restaurant details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurantData();
  }, [id]);

  // Group menu by category
  const categories = menu.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        {/* Back Link */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-body hover:text-brand transition-colors mb-6"
        >
          <ArrowLeft size={16} />
          <span>Back to Restaurants</span>
        </Link>

        {loading ? (
          /* Loading State */
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm animate-pulse h-40"></div>
            <div className="h-6 bg-slate-200 rounded-md w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <div key={i} className="bg-white rounded-2xl p-4 border border-slate-100 h-28 animate-pulse"></div>
              ))}
            </div>
          </div>
        ) : error ? (
          /* Error State */
          <div className="text-center py-12 bg-white rounded-3xl border border-slate-100 shadow-sm max-w-md mx-auto">
            <h3 className="text-lg font-black text-slate-heading">Something went wrong</h3>
            <p className="text-sm text-slate-body font-semibold mt-1">{error}</p>
          </div>
        ) : (
          <>
            {/* Restaurant Banner Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-150 shadow-sm mb-8 flex flex-col sm:flex-row gap-6 items-center sm:items-start text-center sm:text-left">
              {/* Logo */}
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 shadow-inner flex-shrink-0">
                <img
                  src={`https://nextgenztech-ziggy-1.onrender.com/uploads/${restaurant.logoImage}`}
                  alt={restaurant.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop";
                  }}
                />
              </div>

              {/* Description Info */}
              <div className="flex-grow">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-heading tracking-tight">
                    {restaurant.name}
                  </h1>
                  <span className="self-center sm:self-start bg-brand-light text-brand px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                    {restaurant.cuisineType}
                  </span>
                </div>
                <div className="flex flex-wrap justify-center sm:justify-start gap-4 items-center mt-3 text-sm text-slate-body font-semibold">
                  <div className="flex items-center gap-1">
                    <Star size={16} className="text-amber-500 fill-amber-500" />
                    <span className="text-slate-heading">4.2 Rating</span>
                  </div>
                  <div className="h-1.5 w-1.5 bg-slate-300 rounded-full hidden sm:block"></div>
                  <div className="flex items-center gap-1 text-slate-body">
                    <MapPin size={16} className="text-slate-400" />
                    <span>{restaurant.address}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Menu Items List Grouped by Category */}
            {menu.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="text-lg font-black text-slate-heading">Menu is empty</h3>
                <p className="text-sm text-slate-body font-semibold mt-1">
                  This kitchen hasn't added any menu items yet. Check back soon!
                </p>
              </div>
            ) : (
              <div className="space-y-10">
                {Object.keys(categories).map((categoryName) => (
                  <div key={categoryName} className="space-y-4">
                    <h2 className="text-lg sm:text-xl font-black text-slate-heading tracking-tight border-b border-slate-200 pb-2">
                      {categoryName}
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {categories[categoryName].map((food) => {
                        const quantity = cart[food._id] || 0;
                        return (
                          <div
                            key={food._id}
                            className="bg-white rounded-2xl p-4 border border-slate-150 shadow-sm flex gap-4 hover:shadow-md transition-all duration-200"
                          >
                            {/* Food Details */}
                            <div className="flex-grow">
                              <h3 className="text-base font-black text-slate-heading">{food.name}</h3>
                              <p className="text-xs text-slate-body font-medium mt-1 line-clamp-2 leading-relaxed">
                                {food.description}
                              </p>
                              <div className="text-base font-extrabold text-brand mt-2">
                                ₹{food.price}
                              </div>
                            </div>

                            {/* Image and Add controls */}
                            <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-50 flex-shrink-0 relative border border-slate-100">
                              <img
                                src={`https://nextgenztech-ziggy-1.onrender.com/uploads/${food.image}`}
                                alt={food.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop";
                                }}
                              />
                              
                              {/* Quantity Stepper or Add button overlays bottom */}
                              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-[85%] bg-white/95 backdrop-blur-sm rounded-full shadow-md border border-slate-100 flex items-center justify-center p-0.5">
                                {quantity > 0 ? (
                                  <div className="flex items-center justify-between w-full text-slate-heading px-1">
                                    <button
                                      onClick={() =>
                                        updateCartItem(food._id, quantity - 1, {
                                          id: restaurant._id,
                                          name: restaurant.name,
                                        })
                                      }
                                      className="p-1 text-slate-500 hover:text-brand transition-colors rounded-full hover:bg-slate-50"
                                    >
                                      <Minus size={12} />
                                    </button>
                                    <span className="text-xs font-bold">{quantity}</span>
                                    <button
                                      onClick={() =>
                                        updateCartItem(food._id, quantity + 1, {
                                          id: restaurant._id,
                                          name: restaurant.name,
                                        })
                                      }
                                      className="p-1 text-slate-500 hover:text-brand transition-colors rounded-full hover:bg-slate-50"
                                    >
                                      <Plus size={12} />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() =>
                                      updateCartItem(food._id, 1, {
                                        id: restaurant._id,
                                        name: restaurant.name,
                                      })
                                    }
                                    className="w-full py-1 text-[10px] font-extrabold text-brand hover:text-white hover:bg-brand rounded-full transition-all text-center flex items-center justify-center gap-0.5"
                                  >
                                    <Plus size={10} /> ADD
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default RestaurantMenu;
