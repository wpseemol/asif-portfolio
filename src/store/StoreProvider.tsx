"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Provider } from "react-redux";
import { makeStore, type AppStore } from "./index";

const StoreReadyContext = createContext(false);

/** True after the Redux store exists (post-mount). */
export function useStoreReady() {
  return useContext(StoreReadyContext);
}

/**
 * Defer `configureStore` until after mount.
 * RTK calls `nanoid()` → `Math.random()` inside configureStore, which Next.js 16
 * blocks during Client Component prerender.
 */
export default function StoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<AppStore | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- must defer RTK nanoid/Math.random off the prerender path
    setStore(makeStore());
  }, []);

  if (!store) {
    return (
      <StoreReadyContext.Provider value={false}>
        {children}
      </StoreReadyContext.Provider>
    );
  }

  return (
    <StoreReadyContext.Provider value={true}>
      <Provider store={store}>{children}</Provider>
    </StoreReadyContext.Provider>
  );
}
