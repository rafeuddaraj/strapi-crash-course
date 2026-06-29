import React, { createContext, useContext, useEffect, useState } from "react";
import { mockProducts } from "../mockData";

const StrapiContext = createContext(null);

export const StrapiProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  const [guestId] = useState(() => {
    let id = localStorage.getItem("pickhub_guest_id");
    if (!id) {
      id = `guest_${Math.random().toString(36).substring(2, 11)}`;
      localStorage.setItem("pickhub_guest_id", id);
    }
    return id;
  });

  // Load products and wishlist on start (only 1 useEffect)
  useEffect(() => {
    getProducts();
    getWishlist();
  }, []);

  // 1. Get all products catalog (mocked with network delay)
  const getProducts = async () => {
    setLoading(true);
    try {
      // Simulate network latency for catalog loading state
      await new Promise((resolve) => setTimeout(resolve, 600));
      setProducts(mockProducts);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. Fetch Wishlist Items for Guest User from localStorage
  const getWishlist = async () => {
    try {
      const localData = localStorage.getItem(`pickhub_wishlist_${guestId}`);
      const items = localData ? JSON.parse(localData) : [];
      setWishlist(items);
    } catch (error) {
      console.error("Error loading wishlist:", error);
    }
  };

  // 3. Add Item to Wishlist
  const addToWishlist = async (product) => {
    try {
      const currentWishlist = [...wishlist];
      if (!currentWishlist.some((item) => item.id === product.id)) {
        const updated = [...currentWishlist, product];
        setWishlist(updated);
        localStorage.setItem(`pickhub_wishlist_${guestId}`, JSON.stringify(updated));
      }
    } catch (error) {
      console.error("Error adding to wishlist:", error);
    }
  };

  // 4. Remove Item from Wishlist
  const removeFromWishlist = async (productId) => {
    try {
      const updated = wishlist.filter((item) => item.id !== productId);
      setWishlist(updated);
      localStorage.setItem(`pickhub_wishlist_${guestId}`, JSON.stringify(updated));
    } catch (error) {
      console.error("Error removing from wishlist:", error);
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => item.id === productId);
  };

  return (
    <StrapiContext.Provider
      value={{
        products,
        wishlist,
        guestId,
        loading,
        getProducts,
        getWishlist,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
      }}
    >
      {children}
    </StrapiContext.Provider>
  );
};

export const useStrapi = () => useContext(StrapiContext);
