import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../utils/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Search, MapPin, Star } from "lucide-react";

const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("");
  const [loading, setLoading] = useState(true);

  const cuisines = ["All", "Indian", "Chinese", "Pizza", "Burger", "Desserts", "Italian", "Bakery"];

  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoading(true);
      try {
        let url = "/restaurant/all";
        const params = {};
        if (searchQuery) params.search = searchQuery;
        if (selectedCuisine && selectedCuisine !== "All") params.cuisine = selectedCuisine;

        const res = await API.get(url, { params });
        if (res.data.success) {
          setRestaurants(res.data.restaurants);
        }
      } catch (error) {
        console.error("Error loading restaurants:", error);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounce = setTimeout(() => {
      fetchRestaurants();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, selectedCuisine]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar setSearchQuery={setSearchQuery} />

      {/* Hero Banner Section */}
      <section className="bg-white border-b border-slate-100 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-heading leading-tight">
              Hungry? You're in <br />
              <span className="text-brand">the right place.</span>
            </h1>
            <p className="mt-3 text-base text-slate-body font-semibold max-w-md">
              Order food from the best restaurants and track it straight to your doorstep.
            </p>
          </div>
          {/* Accent Graphic Block */}
          <div className="hidden lg:block w-72 h-44 bg-brand/10 border border-brand/20 rounded-3xl relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-brand rounded-full opacity-20"></div>
            <div className="absolute right-6 top-6 text-brand font-black text-2xl rotate-12">
              Fresh & Fast!
            </div>
            <div className="absolute left-6 bottom-6 text-slate-heading font-extrabold text-sm">
              Approved Kitchens Only
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Mobile Search Bar */}
        <div className="block sm:hidden mb-6 relative">
          <input
            type="text"
            placeholder="Search approved restaurants..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-slate-200 rounded-full focus:outline-none focus:border-brand shadow-sm text-slate-heading placeholder-slate-400"
          />
          <Search className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
        </div>

        {/* Cuisine Filter Chips */}
        <div className="mb-8">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-body mb-3">
            What's on your mind?
          </h3>
          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
            {cuisines.map((cuisine) => {
              const isActive = selectedCuisine === cuisine || (cuisine === "All" && !selectedCuisine);
              return (
                <button
                  key={cuisine}
                  onClick={() => setSelectedCuisine(cuisine === "All" ? "" : cuisine)}
                  className={`px-5 py-2 rounded-full text-sm font-bold tracking-tight whitespace-nowrap transition-all border shadow-sm ${
                    isActive
                      ? "bg-brand text-white border-brand shadow-brand/20"
                      : "bg-white text-slate-heading border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {cuisine}
                </button>
              );
            })}
          </div>
        </div>

        {/* Restaurants Grid Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-black text-slate-heading tracking-tight">
            Popular Restaurants
          </h2>
          <span className="text-xs font-bold text-slate-body bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-sm">
            {restaurants.length} kitchens active
          </span>
        </div>

        {/* Loading Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-3 border border-slate-100 shadow-sm animate-pulse">
                <div className="aspect-video w-full bg-slate-200 rounded-2xl mb-4"></div>
                <div className="h-5 bg-slate-200 rounded-md w-3/4 mb-2"></div>
                <div className="h-4 bg-slate-200 rounded-md w-1/2"></div>
              </div>
            ))}
          </div>
        ) : restaurants.length === 0 ? (
          /* Empty State */
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm max-w-md mx-auto mt-6">
            <div className="w-16 h-16 bg-brand/10 text-brand rounded-full flex items-center justify-center mx-auto mb-4">
              <Search size={28} />
            </div>
            <h3 className="text-lg font-black text-slate-heading">No kitchens found</h3>
            <p className="text-sm text-slate-body font-semibold mt-1 px-6">
              Try adjusting your filters or search keywords. We only display approved and active restaurants.
            </p>
          </div>
        ) : (
          /* Restaurants Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {restaurants.map((restaurant) => (
              <Link
                key={restaurant._id}
                to={`/restaurant/${restaurant._id}`}
                className="group bg-white rounded-3xl p-3 border border-slate-150 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                {/* Logo Image */}
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 relative mb-4">
                  <img
                    src={`https://nextgenztech-ziggy-1.onrender.com/uploads/${restaurant.logoImage}`}
                    alt={restaurant.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop";
                    }}
                  />
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-bold text-slate-heading flex items-center gap-1 shadow-sm border border-slate-100">
                    <Star size={12} className="text-amber-500 fill-amber-500" />
                    <span>4.2</span>
                  </div>
                </div>

                {/* Info */}
                <div className="px-1.5 pb-2">
                  <h3 className="text-base font-black text-slate-heading group-hover:text-brand transition-colors line-clamp-1">
                    {restaurant.name}
                  </h3>
                  <p className="text-xs font-semibold text-slate-body mt-1 uppercase tracking-wide">
                    {restaurant.cuisineType}
                  </p>
                  <div className="flex items-center gap-1 mt-3 text-xs text-slate-body">
                    <MapPin size={12} className="text-slate-400" />
                    <span className="truncate">{restaurant.address}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

      </main>
      <Footer />
    </div>
  );
};

export default Home;
