import React, { createContext, useState, useEffect } from "react";
import API from "../utils/api";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState({});
  const [cartRestaurant, setCartRestaurant] = useState(null); // { id, name }
  const [loading, setLoading] = useState(true);

  // Fetch user profile and cart on load or token change
  useEffect(() => {
    const initApp = async () => {
      if (token) {
        try {
          const res = await API.get("/user/profile");
          if (res.data.success) {
            setUser(res.data.user);
            
            // Sync cart from database
            const cartRes = await API.get("/user/cart");
            if (cartRes.data.success) {
              const dbCart = cartRes.data.cartData || {};
              setCart(dbCart);
              
              // Restore cart restaurant details if there are items
              const itemIds = Object.keys(dbCart);
              if (itemIds.length > 0) {
                const storedRestaurant = localStorage.getItem("cartRestaurant");
                if (storedRestaurant) {
                  setCartRestaurant(JSON.parse(storedRestaurant));
                }
              } else {
                setCartRestaurant(null);
                localStorage.removeItem("cartRestaurant");
              }
            }
          } else {
            logout();
          }
        } catch (error) {
          console.error("Initialization error:", error);
          logout();
        }
      } else {
        // Retrieve local storage cart for guests
        const localCart = localStorage.getItem("cart");
        const localRest = localStorage.getItem("cartRestaurant");
        if (localCart) setCart(JSON.parse(localCart));
        if (localRest) setCartRestaurant(JSON.parse(localRest));
      }
      setLoading(false);
    };

    initApp();
  }, [token]);

  // Persist cart to localStorage
  useEffect(() => {
    if (Object.keys(cart).length === 0) {
      localStorage.removeItem("cart");
      localStorage.removeItem("cartRestaurant");
    } else {
      localStorage.setItem("cart", JSON.stringify(cart));
      if (cartRestaurant) {
        localStorage.setItem("cartRestaurant", JSON.stringify(cartRestaurant));
      }
    }
  }, [cart, cartRestaurant]);

  const login = (jwtToken, userData) => {
    localStorage.setItem("token", jwtToken);
    setToken(jwtToken);
    setUser(userData);
    if (userData.cartData) {
      // Merge database cart
      setCart(userData.cartData);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("cart");
    localStorage.removeItem("cartRestaurant");
    setToken("");
    setUser(null);
    setCart({});
    setCartRestaurant(null);
  };

  // Add/edit cart items
  const updateCartItem = async (foodId, quantity, restaurantInfo) => {
    // Single restaurant check
    if (cartRestaurant && cartRestaurant.id !== restaurantInfo.id && quantity > 0) {
      const confirmClear = window.confirm(
        `Your cart contains items from "${cartRestaurant.name}". Would you like to clear your cart and start a new order with "${restaurantInfo.name}"?`
      );
      if (confirmClear) {
        // Clear database cart
        if (token) {
          try {
            await API.post("/user/cart/clear");
          } catch (err) {
            console.error("Error clearing DB cart:", err);
          }
        }
        
        // Start fresh cart
        const newCart = { [foodId]: quantity };
        setCart(newCart);
        setCartRestaurant(restaurantInfo);
        
        if (token) {
          try {
            await API.post("/user/cart/add", { foodId, quantity });
          } catch (err) {
            console.error("Error syncing cart item:", err);
          }
        }
      }
      return;
    }

    // Standard update
    const updatedCart = { ...cart };
    if (quantity <= 0) {
      delete updatedCart[foodId];
    } else {
      updatedCart[foodId] = quantity;
    }

    // Set restaurant details if it's the first item
    if (Object.keys(updatedCart).length === 0) {
      setCartRestaurant(null);
    } else if (Object.keys(cart).length === 0 && quantity > 0) {
      setCartRestaurant(restaurantInfo);
    }

    setCart(updatedCart);

    // Sync to database if logged in
    if (token) {
      try {
        await API.post("/user/cart/add", { foodId, quantity });
      } catch (err) {
        console.error("Error syncing cart item:", err);
      }
    }
  };

  const clearAllCart = async () => {
    setCart({});
    setCartRestaurant(null);
    if (token) {
      try {
        await API.post("/user/cart/clear");
      } catch (err) {
        console.error("Error clearing cart in DB:", err);
      }
    }
  };

  return (
    <AppContext.Provider
      value={{
        token,
        user,
        setUser,
        cart,
        cartRestaurant,
        loading,
        login,
        logout,
        updateCartItem,
        clearAllCart,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
