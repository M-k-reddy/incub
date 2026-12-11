import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useAuth } from '../auth/AuthContext';
import { createApiClient } from './client';
import { createEndpoints, type Endpoints } from './endpoints';

const ApiContext = createContext<Endpoints | null>(null);

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

/**
 * Provides the endpoints to the tree. Pages depend on this interface, not on
 * fetch, so tests inject fakes and the real client is chosen in one place.
 */
export function ApiProvider({ children, endpoints }: { children: ReactNode; endpoints?: Endpoints }) {
  const { token, signOut } = useAuth();
  const value = useMemo(
    () => endpoints ?? createEndpoints(createApiClient({ baseUrl: BASE_URL, getToken: () => token, onUnauthorized: signOut })),
    [endpoints, token, signOut],
  );
  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>;
}

export function useApi(): Endpoints {
  const ctx = useContext(ApiContext);
  if (!ctx) throw new Error('useApi must be used inside <ApiProvider>');
  return ctx;
}
