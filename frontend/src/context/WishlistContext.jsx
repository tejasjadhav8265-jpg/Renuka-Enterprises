import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext.jsx";
import {
  fetchWishlistRequest,
  addToWishlistRequest,
  removeFromWishlistRequest,
} from "../services/wishlistApi.js";

const WishlistContext = createContext(null);

/**
 * Backend-persisted (unlike the cart) because a wishlist is meant to follow
 * you across devices/sessions — it needs an account to belong to. Empty and
 * read-only (from this app's point of view) when logged out; refetches
 * whenever the logged-in user changes.
 */
export function WishlistProvider({ children }) {
  const { user, token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!token) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const { wishlist } = await fetchWishlistRequest(token);
      setItems(wishlist);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function addToWishlist(productId) {
    if (!token) throw new Error("Log in to save items to your wishlist.");
    const { wishlist } = await addToWishlistRequest(productId, token);
    setItems(wishlist);
  }

  async function removeFromWishlist(productId) {
    if (!token) return;
    const { wishlist } = await removeFromWishlistRequest(productId, token);
    setItems(wishlist);
  }

  function isWishlisted(productId) {
    return items.some((item) => item._id === productId);
  }

  return (
    <WishlistContext.Provider
      value={{ items, loading, addToWishlist, removeFromWishlist, isWishlisted, loggedIn: Boolean(user) }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
