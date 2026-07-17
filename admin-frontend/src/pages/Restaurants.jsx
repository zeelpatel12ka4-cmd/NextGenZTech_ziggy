import React, { useState, useEffect } from "react";
import API from "../utils/api";
import Sidebar from "../components/Sidebar";
import { Search, ToggleLeft, ToggleRight, Store, AlertCircle, CheckCircle, RefreshCw } from "lucide-react";

const Restaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/restaurants");
      if (res.data.success) {
        setRestaurants(res.data.restaurants);
      }
    } catch (err) {
      console.error("Error loading all restaurants:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const handleToggleActive = async (id) => {
    try {
      const res = await API.put(`/admin/restaurants/${id}/toggle`);
      if (res.data.success) {
        // Update local state directly
        setRestaurants((prev) =>
          prev.map((r) => (r._id === id ? { ...r, isActive: !r.isActive } : r))
        );
      }
    } catch (err) {
      console.error("Error toggling active state:", err);
      alert(err.response?.data?.message || "Action failed");
    }
  };

  // Filter list
  const filteredRestaurants = restaurants.filter((r) => {
    const query = searchQuery.toLowerCase();
    return (
      r.name.toLowerCase().includes(query) ||
      r.cuisineType.toLowerCase().includes(query) ||
      (r.ownerId?.email || "").toLowerCase().includes(query)
    );
  });

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "approved":
        return "bg-emerald-50 text-emerald-600 border-emerald-100";
      case "pending":
        return "bg-amber-50 text-amber-600 border-amber-100";
      case "rejected":
        return "bg-red-50 text-red-650 border-red-100";
      default:
        return "bg-slate-50 text-slate-600 border-slate-105";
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
              Manage Kitchens
            </h1>
            <p className="text-xs text-slate-body font-semibold mt-1">
              Toggle operations, check registration status, and filter platform kitchen list.
            </p>
          </div>

          <button
            onClick={fetchRestaurants}
            disabled={loading}
            className="self-start sm:self-center flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-heading shadow-sm hover:border-slate-300 transition-all active:scale-95 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin text-brand" : ""} />
            <span>Sync Listings</span>
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="max-w-md mb-6 relative">
          <input
            type="text"
            placeholder="Search by kitchen name, cuisine, or owner email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 text-xs bg-white border border-slate-200 rounded-full focus:outline-none focus:border-brand shadow-sm text-slate-heading placeholder-slate-400"
          />
          <Search className="absolute left-3.5 top-3.5 text-slate-400" size={15} />
        </div>

        {/* Table Panel */}
        <div className="bg-white rounded-3xl border border-slate-150 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm font-semibold text-slate-body animate-pulse">
              Syncing kitchens registry...
            </div>
          ) : filteredRestaurants.length === 0 ? (
            <div className="p-12 text-center text-sm font-semibold text-slate-body">
              No kitchens match your filter queries.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50/60 border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-body">
                    <th className="py-4 px-6">Kitchen Details</th>
                    <th className="py-4 px-6">Owner Profile</th>
                    <th className="py-4 px-6 text-center">Status</th>
                    <th className="py-4 px-6 text-center">Operational status</th>
                    <th className="py-4 px-6 text-center">Toggle Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-heading">
                  {filteredRestaurants.map((restaurant) => (
                    <tr key={restaurant._id} className="hover:bg-slate-50/30 transition-colors">
                      
                      {/* Name / Cuisine */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-50 border border-slate-100 flex-shrink-0">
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
                          <div>
                            <h4 className="font-bold text-slate-heading">{restaurant.name}</h4>
                            <p className="text-[10px] text-brand font-extrabold uppercase mt-0.5">{restaurant.cuisineType}</p>
                          </div>
                        </div>
                      </td>

                      {/* Owner details */}
                      <td className="py-4 px-6 font-semibold">
                        <div>
                          <span>{restaurant.ownerId?.name || "No User linked"}</span>
                          <p className="text-xs text-slate-body mt-0.5">{restaurant.ownerId?.email}</p>
                        </div>
                      </td>

                      {/* Approval status Badge */}
                      <td className="py-4 px-6 text-center">
                        <span className={`text-[10px] font-extrabold border px-2.5 py-1 rounded-full uppercase tracking-wider ${getStatusBadgeStyle(restaurant.status)}`}>
                          {restaurant.status}
                        </span>
                      </td>

                      {/* Operations state label */}
                      <td className="py-4 px-6 text-center font-bold text-xs">
                        {restaurant.status === "approved" ? (
                          restaurant.isActive ? (
                            <span className="text-emerald-500 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md uppercase text-[9px]">Active</span>
                          ) : (
                            <span className="text-red-500 bg-red-50 border border-red-100 px-2 py-0.5 rounded-md uppercase text-[9px]">Suspended</span>
                          )
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      {/* Action toggle switch */}
                      <td className="py-4 px-6 text-center">
                        {restaurant.status === "approved" ? (
                          <button
                            onClick={() => handleToggleActive(restaurant._id)}
                            className="p-1 rounded-full hover:bg-slate-50 transition-all active:scale-95 text-slate-body"
                          >
                            {restaurant.isActive ? (
                              <ToggleRight size={28} className="text-brand" />
                            ) : (
                              <ToggleLeft size={28} className="text-slate-300" />
                            )}
                          </button>
                        ) : (
                          <span className="text-slate-400 text-xs">Not Approved</span>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Restaurants;
