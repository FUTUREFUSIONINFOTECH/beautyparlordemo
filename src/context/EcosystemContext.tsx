import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import {apiUrl, readApiResponse} from '../utils/api';
import type {
  EcosystemState,
  OrderStatus,
  PaymentMethod,
  PortalRole,
} from '../types';

export interface CartItem {
  productId: string;
  quantity: number;
}

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface EcosystemContextValue {
  state: EcosystemState | null;
  loading: boolean;
  error: string | null;
  activeCustomerId: string;
  setActiveCustomerId: (id: string) => void;
  activeSellerId: string;
  setActiveSellerId: (id: string) => void;
  activePartnerId: string;
  setActivePartnerId: (id: string) => void;
  cart: CartItem[];
  addToCart: (productId: string, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  recentlyViewed: string[];
  recordViewed: (productId: string) => void;
  toasts: ToastMessage[];
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  refreshState: () => Promise<void>;
  resetDemo: () => Promise<void>;
  apiPost: <T = unknown>(url: string, body?: unknown) => Promise<T | null>;
  apiPatch: <T = unknown>(url: string, body?: unknown) => Promise<T | null>;
  placeOrder: (payload: {
    customerId: string;
    addressId: string;
    items: CartItem[];
    paymentMethod: PaymentMethod;
    couponCode?: string;
  }) => Promise<boolean>;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    actor: string,
    role: PortalRole,
    extra?: {otp?: string; proofNote?: string},
  ) => Promise<boolean>;
}

const EcosystemContext = createContext<EcosystemContextValue | null>(null);

export function EcosystemProvider({children}: {children: React.ReactNode}) {
  const [state, setState] = useState<EcosystemState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeCustomerId, setActiveCustomerId] = useState('cus-1');
  const [activeSellerId, setActiveSellerId] = useState('sel-1');
  const [activePartnerId, setActivePartnerId] = useState('del-1');

  const [cart, setCart] = useState<CartItem[]>([
    {productId: 'prd-101', quantity: 1},
  ]);
  const [wishlist, setWishlist] = useState<string[]>(['prd-102', 'prd-105']);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(['prd-101', 'prd-102', 'prd-104']);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), {id, text, tone}]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const refreshState = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/state'), {
        headers: {Accept: 'application/json'},
      });
      const data = await readApiResponse<EcosystemState>(res);
      setState(data);
      setError(null);
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Connection error';
      setError(
        `${detail}. Check VITE_API_BASE_URL and confirm that the backend is deployed and its /api/state route is reachable.`,
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  const apiPost = useCallback(
    async <T = unknown,>(url: string, body?: unknown): Promise<T | null> => {
      try {
        const res = await fetch(apiUrl(url), {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: body ? JSON.stringify(body) : undefined,
        });
        const data = await readApiResponse<T & {state?: EcosystemState}>(res);
        if (data.state) setState(data.state);
        return data as T;
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Network error while updating server', 'error');
        return null;
      }
    },
    [notify],
  );

  const apiPatch = useCallback(
    async <T = unknown,>(url: string, body?: unknown): Promise<T | null> => {
      try {
        const res = await fetch(apiUrl(url), {
          method: 'PATCH',
          headers: {'Content-Type': 'application/json'},
          body: body ? JSON.stringify(body) : undefined,
        });
        const data = await readApiResponse<T & {state?: EcosystemState}>(res);
        if (data.state) setState(data.state);
        return data as T;
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Network error while updating server', 'error');
        return null;
      }
    },
    [notify],
  );

  const resetDemo = useCallback(async () => {
    const res = await fetch(apiUrl('/api/reset'), {method: 'POST'});
    const fresh = await readApiResponse<EcosystemState>(res);
    if (fresh) {
      setState(fresh);
      setCart([{productId: 'prd-101', quantity: 1}]);
      setActiveCustomerId('cus-1');
      setActiveSellerId('sel-1');
      setActivePartnerId('del-1');
      notify('Demo ecosystem restored to initial state', 'success');
    }
  }, [notify]);

  const addToCart = useCallback(
    (productId: string, qty = 1) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          return prev.map((i) =>
            i.productId === productId ? {...i, quantity: i.quantity + qty} : i,
          );
        }
        return [...prev, {productId, quantity: qty}];
      });
      notify('Added to shopping bag', 'success');
    },
    [notify],
  );

  const updateCartQty = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? {...i, quantity: qty} : i)),
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        notify(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [notify],
  );

  const recordViewed = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  }, []);

  const placeOrder = useCallback(
    async (payload: {
      customerId: string;
      addressId: string;
      items: CartItem[];
      paymentMethod: PaymentMethod;
      couponCode?: string;
    }) => {
      const result = await apiPost<{order: {id: string}}>('/api/orders', payload);
      if (result) {
        clearCart();
        notify(`Order ${result.order.id} placed successfully`, 'success');
        return true;
      }
      return false;
    },
    [apiPost, clearCart, notify],
  );

  const updateOrderStatus = useCallback(
    async (
      orderId: string,
      status: OrderStatus,
      actor: string,
      role: PortalRole,
      extra?: {otp?: string; proofNote?: string},
    ) => {
      const result = await apiPatch(`/api/orders/${orderId}/status`, {
        status,
        actor,
        role,
        ...extra,
      });
      if (result) {
        notify(`${orderId} updated to ${status}`, 'success');
        return true;
      }
      return false;
    },
    [apiPatch, notify],
  );

  return (
    <EcosystemContext.Provider
      value={{
        state,
        loading,
        error,
        activeCustomerId,
        setActiveCustomerId,
        activeSellerId,
        setActiveSellerId,
        activePartnerId,
        setActivePartnerId,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        recentlyViewed,
        recordViewed,
        toasts,
        notify,
        refreshState,
        resetDemo,
        apiPost,
        apiPatch,
        placeOrder,
        updateOrderStatus,
      }}
    >
      {children}
    </EcosystemContext.Provider>
  );
}

export function useEcosystem() {
  const ctx = useContext(EcosystemContext);
  if (!ctx) throw new Error('useEcosystem must be used inside EcosystemProvider');
  return ctx;
}
