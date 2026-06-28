import React, { createContext, useContext, useState, useEffect } from "react";
import { mockProducts } from "../mockData";

const StrapiContext = createContext(null);

export const StrapiProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [guestId, setGuestId] = useState("");
  const [loading, setLoading] = useState(false);

  // Initialize Guest Session ID
  useEffect(() => {
    let storedGuestId = localStorage.getItem("pickhub_guest_id");
    if (!storedGuestId) {
      storedGuestId = `guest_${Math.random().toString(36).substring(2, 11)}`;
      localStorage.setItem("pickhub_guest_id", storedGuestId);
    }
    setGuestId(storedGuestId);
  }, []);

  // Fetch Wishlist once guestId is loaded
  useEffect(() => {
    if (guestId) {
      getWishlist();
    }
  }, [guestId]);

  // Initial products fetch
  useEffect(() => {
    getProducts();
  }, []);

  // 1. Get all products catalog
  const getProducts = async () => {
    setLoading(true);
    try {
      // Simulate network latency for catalog loading state
      await new Promise((resolve) => setTimeout(resolve, 600));
      
      // 🔌 STRAPI CONNECT: Replace this mock function with a real Strapi API fetch/axios call to go live instantly!
      setProducts(mockProducts);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. Fetch Wishlist Items for Guest User
  const getWishlist = async () => {
    if (!guestId) return;
    try {
      // 🔌 STRAPI CONNECT: Replace this mock function with a real Strapi API fetch/axios call to go live instantly!
      const localData = localStorage.getItem(`pickhub_wishlist_${guestId}`);
      const items = localData ? JSON.parse(localData) : [];
      setWishlist(items);
    } catch (error) {
      console.error("Error loading wishlist:", error);
    }
  };

  // 3. Add Item to Wishlist
  const addToWishlist = async (product) => {
    if (!guestId) return;
    try {
      // 🔌 STRAPI CONNECT: Replace this mock function with a real Strapi API fetch/axios call to go live instantly!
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
    if (!guestId) return;
    try {
      // 🔌 STRAPI CONNECT: Replace this mock function with a real Strapi API fetch/axios call to go live instantly!
      const updated = wishlist.filter((item) => item.id !== productId);
      setWishlist(updated);
      localStorage.setItem(`pickhub_wishlist_${guestId}`, JSON.stringify(updated));
    } catch (error) {
      console.error("Error removing from wishlist:", error);
    }
  };

  // 5. Sync/Merge Wishlist (e.g. useful for post-login states or bulk updates)
  const syncWishlistWithBackend = async (newItems) => {
    if (!guestId) return;
    try {
      // 🔌 STRAPI CONNECT: Replace this mock function with a real Strapi API fetch/axios call to go live instantly!
      setWishlist(newItems);
      localStorage.setItem(`pickhub_wishlist_${guestId}`, JSON.stringify(newItems));
    } catch (error) {
      console.error("Error syncing wishlist:", error);
    }
  };

  // Helper function to check if item is wishlisted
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
        syncWishlistWithBackend,
        isInWishlist,
      }}
    >
      {children}
    </StrapiContext.Provider>
  );
};

export const useStrapi = () => {
  const context = useContext(StrapiContext);
  if (!context) {
    throw new Error("useStrapi must be used within a StrapiProvider");
  }
  return context;
};
