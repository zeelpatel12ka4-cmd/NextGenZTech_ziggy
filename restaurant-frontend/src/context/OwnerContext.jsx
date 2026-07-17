import React, { createContext, useState, useEffect } from "react";
import API from "../utils/api";

export const OwnerContext = createContext();

export const OwnerProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("owner_token") || "");
  const [user, setUser] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initOwner = async () => {
      if (token) {
        try {
          // Verify user profile
          const userRes = await API.get("/user/profile");
          if (userRes.data.success && userRes.data.user.role === "restaurant_owner") {
            setUser(userRes.data.user);

            // Fetch restaurant details
            const restRes = await API.get("/restaurant/my-restaurant");
            if (restRes.data.success) {
              setRestaurant(restRes.data.restaurant);
            }
          } else {
            logout();
          }
        } catch (error) {
          console.error("Owner initialization error:", error);
          logout();
        }
      }
      setLoading(false);
    };

    initOwner();
  }, [token]);

  const login = async (jwtToken, userData) => {
    localStorage.setItem("owner_token", jwtToken);
    setToken(jwtToken);
    setUser(userData);
    try {
      const restRes = await API.get("/restaurant/my-restaurant");
      if (restRes.data.success) {
        setRestaurant(restRes.data.restaurant);
      }
    } catch (err) {
      console.error("Error fetching restaurant profile on login:", err);
    }
  };

  const logout = () => {
    localStorage.removeItem("owner_token");
    setToken("");
    setUser(null);
    setRestaurant(null);
  };

  return (
    <OwnerContext.Provider
      value={{
        token,
        user,
        restaurant,
        setRestaurant,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </OwnerContext.Provider>
  );
};
