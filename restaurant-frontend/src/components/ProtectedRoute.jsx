import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { OwnerContext } from "../context/OwnerContext";

const ProtectedRoute = ({ children }) => {
  const { token, restaurant, loading } = useContext(OwnerContext);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (restaurant) {
    if (restaurant.status === "pending") {
      return <Navigate to="/pending" replace />;
    }
    if (restaurant.status === "rejected") {
      return <Navigate to="/rejected" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
