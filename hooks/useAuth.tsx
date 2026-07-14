import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';
import type { City, NominatimResult, Profile } from '@/lib/types';
import { getCityName, getOsmId } from '@/lib/nominatim';

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string, username: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<Profile, 'username' | 'visible_on_map'>>) => Promise<string | null>;
  setCurrentCity: (result: NominatimResult) => Promise<string | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*, city:cities(*)')
    .eq('id', userId)
    .single();

  if (error) return null;
  return data as Profile;
}

async function upsertCity(result: NominatimResult): Promise<City> {
  const osmId = getOsmId(result);
  const cityData = {
    name: getCityName(result),
    country: result.address?.country ?? 'Inconnu',
    display_name: result.display_name,
    lat: parseFloat(result.lat),
    lng: parseFloat(result.lon),
    osm_id: osmId,
  };

  const { data: existing } = await supabase
    .from('cities')
    .select('*')
    .eq('osm_id', osmId)
    .maybeSingle();

  if (existing) return existing as City;

  const { data, error } = await supabase
    .from('cities')
    .insert(cityData)
    .select()
    .single();

  if (error) throw error;
  return data as City;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    if (!session?.user) {
      setProfile(null);
      return;
    }
    const p = await fetchProfile(session.user.id);
    setProfile(p);
  }, [session?.user]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session?.user) {
      refreshProfile();
    } else {
      setProfile(null);
    }
  }, [session?.user, refreshProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error?.message ?? null;
  }, []);

  const signUp = useCallback(async (email: string, password: string, username: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });
    return error?.message ?? null;
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const updateProfile = useCallback(
    async (updates: Partial<Pick<Profile, 'username' | 'visible_on_map'>>) => {
      if (!session?.user) return 'Non connecté';

      const { error } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', session.user.id);

      if (error) return error.message;
      await refreshProfile();
      return null;
    },
    [session?.user, refreshProfile],
  );

  const setCurrentCity = useCallback(
    async (result: NominatimResult) => {
      if (!session?.user) return 'Non connecté';

      try {
        const city = await upsertCity(result);
        const { error } = await supabase
          .from('profiles')
          .update({ current_city_id: city.id, updated_at: new Date().toISOString() })
          .eq('id', session.user.id);

        if (error) return error.message;
        await refreshProfile();
        return null;
      } catch (e) {
        return e instanceof Error ? e.message : 'Erreur lors de la sélection de la ville';
      }
    },
    [session?.user, refreshProfile],
  );

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      loading,
      signIn,
      signUp,
      signOut,
      refreshProfile,
      updateProfile,
      setCurrentCity,
    }),
    [session, profile, loading, signIn, signUp, signOut, refreshProfile, updateProfile, setCurrentCity],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider');
  return ctx;
}
