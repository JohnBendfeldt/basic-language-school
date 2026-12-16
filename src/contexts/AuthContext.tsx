import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, signOutUser, consumeGoogleIdTokenFromHash } from '../services/supabaseClient';
import { ProgressService } from '../services/progressService';

interface AuthContextValue {
  user: User | null;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const syncAfterAuth = (signedInUser: User | null) => {
      if (!active) return;
      setUser(signedInUser);
      if (signedInUser) {
        ProgressService.syncAllGuestDataToCloud();
      }
    };

    (typeof consumeGoogleIdTokenFromHash === 'function'
      ? consumeGoogleIdTokenFromHash()
      : Promise.resolve()
    )
      .catch(() => {})
      .finally(() => {
        supabase!
          .auth.getUser()
          .then(({ data: { user: fetchedUser } }) => {
            syncAfterAuth(fetchedUser ?? null);
          })
          .catch(() => {});
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user ?? null;
      if (!active) return;
      setUser(nextUser);
      if (nextUser && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
        ProgressService.syncAllGuestDataToCloud();
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    await signOutUser();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(() => ({ user, signOut }), [user, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue | null => useContext(AuthContext);
