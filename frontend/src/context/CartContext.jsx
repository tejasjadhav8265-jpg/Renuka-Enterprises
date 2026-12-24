import { createContext, useCallback, useContext, useEffect, useState } from "react";

const CART_STORAGE_KEY = "renuka_cart";

function loadStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const CartContext = createContext(null);

/**
 * Deliberately browser-local (localStorage), not backend-persisted, and
 * deliberately usable without logging in — unlike the wishlist. This is the
 * standard e-commerce pattern: let people add things to a cart while
 * browsing, only ask them to log in once they actually try to check out
 * (Phase 8). The price stored per line item is a *snapshot* at add-time;
 * Phase 8's checkout re-fetches each product's current sellingPrice from
 * the backend rather than trusting what's sitting in this browser (never
 * trust a frontend-submitted price for anything that touches money).
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState(loadStoredCart);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = useCallback((product, quantity = 1) => {
    if (typeof product.sellingPrice !== "number") {
      throw new Error("This product doesn't have a price set yet — it can't be added to cart.");
    }
    setItems((current) => {
      const existing = current.find((item) => item.productId === product._id);
      if (existing) {
        return current.map((item) =>
          item.productId === product._id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...current,
        {
          productId: product._id,
          title: product.title,
          brand: product.brand,
          sellingPrice: product.sellingPrice,
          quantity,
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity < 1) return;
    setItems((current) =>
      current.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.sellingPrice * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, itemCount, subtotal }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
