import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useRouter } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
const Identity = createContext<{ user: User | null; loading: boolean }>({ user: null, loading: true });
export const useIdentity = () => useContext(Identity);
export function IdentityProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null); const [loading, setLoading] = useState(true);
  const router = useRouter(); const client = useQueryClient();
  useEffect(() => {
    let alive = true;
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event)) return;
      setUser(session?.user ?? null); setLoading(false);
      void router.invalidate(); if (event !== 'SIGNED_OUT') void client.invalidateQueries();
    });
    void supabase.auth.getUser().then(({ data }) => { if (alive) { setUser(data.user); setLoading(false); } });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [router, client]);
  return <Identity.Provider value={{ user, loading }}>{children}</Identity.Provider>;
}