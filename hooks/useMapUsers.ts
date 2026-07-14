import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';
import { getBlurredCoordinates } from '@/lib/geo';
import type { MapUser } from '@/lib/types';

export function useMapUsers(cityId: string | null | undefined, cityLat?: number, cityLng?: number) {
  const [users, setUsers] = useState<MapUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    if (!cityId || cityLat == null || cityLng == null) {
      setUsers([]);
      setLoading(false);
      return;
    }

    setError(null);
    const { data, error: fetchError } = await supabase
      .from('profiles')
      .select('id, username')
      .eq('current_city_id', cityId)
      .eq('visible_on_map', true);

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    const mapped = (data ?? []).map((u) => {
      const coords = getBlurredCoordinates(cityLat, cityLng, u.id);
      return { id: u.id, username: u.username, ...coords };
    });

    setUsers(mapped);
    setLoading(false);
  }, [cityId, cityLat, cityLng]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return { users, loading, error, refresh: fetchUsers };
}
