import React, { createContext, useState, useEffect } from "react";
import API from "../utils/api";

export const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("admin_token") || "");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAdmin = async () => {
      if (token) {
        try {
          const res = await API.get("/user/profile");
          if (res.data.success && res.data.user.role === "super_admin") {
            setUser(res.data.user);
          } else {
            logout();
          }
        } catch (error) {
          console.error("Admin initialization error:", error);
          logout();
        }
      }
      setLoading(false);
    };

    initAdmin();
  }, [token]);

  const login = (jwtToken, userData) => {
    localStorage.setItem("admin_token", jwtToken);
    setToken(jwtToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("admin_token");
    setToken("");
    setUser(null);
  };

  return (
    <AdminContext.Provider
      value={{
        token,
        user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};
