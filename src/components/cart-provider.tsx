"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import "@/lib/cabinet-view"; // listens for the back button

/** How long her box takes to leave the light, in milliseconds. Matches the lift in shop.css. */
export const LIFT = 480;
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export type CartItem = {
  id: string;
  deploymentId: string;
  name: string;
  price: string;
  quantity: number;
};

type CartContextType = {
  cart: CartItem[];
  /** False until the saved cart has been read */
  loaded: boolean;
  /** True for a moment after someone is added, so the count in the header can react */
  justAdded: boolean;
  /** Adds one, or leaves the cart as it is when she is already there */
  takeHome: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  updatePrice: (id: string, price: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const initialized = React.useRef(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("v6_cart");
    if (savedCart) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- what was saved can only be read in the browser
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to load cart", e);
      }
    }
    setLoaded(true);
  }, []);

  // Persist cart — skip the very first invocation (fires with empty [] before load completes)
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      return;
    }
    localStorage.setItem("v6_cart", JSON.stringify(cart));
  }, [cart]);

  const takeHome = (item: Omit<CartItem, "quantity">) => {
    if (!cart.some((i) => i.id === item.id)) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), LIFT);
    }
    setCart((prev) => (prev.some((i) => i.id === item.id) ? prev : [...prev, { ...item, quantity: 1 }]));
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  /** The shopper agreed to what it costs now */
  const updatePrice = (id: string, price: string) => setCart((prev) => prev.map((item) => (item.id === id ? { ...item, price } : item)));

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  // Stable and idempotent, so the payment return page can call it from an effect.
  // Storage is cleared too, or the saved cart would load again straight after.
  const clearCart = useCallback(() => {
    localStorage.removeItem("v6_cart");
    setCart((prev) => (prev.length === 0 ? prev : []));
  }, []);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  const totalPrice = cart.reduce((sum, item) => {
    const price = parseFloat(item.price.replace(/[^0-9.]/g, ""));
    return sum + (isNaN(price) ? 0 : price * item.quantity);
  }, 0);

  return (
    <CartContext.Provider value={{ cart, loaded, justAdded, takeHome, removeFromCart, updateQuantity, updatePrice, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
