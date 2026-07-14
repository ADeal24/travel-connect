import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';
import type { Event } from '@/lib/types';

export function useEvents(cityId: string | null | undefined, userId: string | null | undefined) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    if (!cityId) {
      setEvents([]);
      setLoading(false);
      return;
    }

    setError(null);
    const now = new Date().toISOString();

    const { data, error: fetchError } = await supabase
      .from('events')
      .select('*, creator:profiles(username, avatar_url), event_participants(user_id)')
      .eq('city_id', cityId)
      .gte('starts_at', now)
      .order('starts_at', { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    const mapped = (data ?? []).map((e) => {
      const participants = (e.event_participants as { user_id: string }[]) ?? [];
      return {
        ...e,
        participant_count: participants.length,
        is_joined: userId ? participants.some((p) => p.user_id === userId) : false,
        event_participants: undefined,
      } as Event;
    });

    setEvents(mapped);
    setLoading(false);
  }, [cityId, userId]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const createEvent = useCallback(
    async (event: Omit<Event, 'id' | 'created_at' | 'creator' | 'participant_count' | 'is_joined'>) => {
      const { error: insertError } = await supabase.from('events').insert(event);
      if (insertError) return insertError.message;
      await fetchEvents();
      return null;
    },
    [fetchEvents],
  );

  const joinEvent = useCallback(
    async (eventId: string) => {
      if (!userId) return 'Non connecté';
      const { error: joinError } = await supabase
        .from('event_participants')
        .insert({ event_id: eventId, user_id: userId });
      if (joinError) return joinError.message;
      await fetchEvents();
      return null;
    },
    [userId, fetchEvents],
  );

  const leaveEvent = useCallback(
    async (eventId: string) => {
      if (!userId) return 'Non connecté';
      const { error: leaveError } = await supabase
        .from('event_participants')
        .delete()
        .eq('event_id', eventId)
        .eq('user_id', userId);
      if (leaveError) return leaveError.message;
      await fetchEvents();
      return null;
    },
    [userId, fetchEvents],
  );

  return { events, loading, error, createEvent, joinEvent, leaveEvent, refresh: fetchEvents };
}

export async function fetchEventById(eventId: string, userId?: string): Promise<Event | null> {
  const { data, error } = await supabase
    .from('events')
    .select('*, creator:profiles(username, avatar_url), event_participants(user_id)')
    .eq('id', eventId)
    .single();

  if (error || !data) return null;

  const participants = (data.event_participants as { user_id: string }[]) ?? [];
  return {
    ...data,
    participant_count: participants.length,
    is_joined: userId ? participants.some((p) => p.user_id === userId) : false,
    event_participants: undefined,
  } as Event;
}

export async function fetchEventParticipants(eventId: string) {
  const { data } = await supabase
    .from('event_participants')
    .select('user_id, profile:profiles(username, avatar_url), joined_at')
    .eq('event_id', eventId);

  return (data ?? []).map((row) => ({
    user_id: row.user_id as string,
    joined_at: row.joined_at as string,
    profile: Array.isArray(row.profile) ? row.profile[0] : row.profile,
  }));
}
