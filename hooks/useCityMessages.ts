import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';
import type { CityMessage } from '@/lib/types';

export function useCityMessages(cityId: string | null | undefined) {
  const [messages, setMessages] = useState<CityMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = useCallback(async () => {
    if (!cityId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    setError(null);
    const { data, error: fetchError } = await supabase
      .from('city_messages')
      .select('*, profile:profiles(username, avatar_url)')
      .eq('city_id', cityId)
      .order('created_at', { ascending: true })
      .limit(100);

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setMessages((data ?? []) as CityMessage[]);
    }
    setLoading(false);
  }, [cityId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    if (!cityId) return;

    const channel = supabase
      .channel(`city_messages:${cityId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'city_messages', filter: `city_id=eq.${cityId}` },
        async (payload) => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('username, avatar_url')
            .eq('id', payload.new.user_id)
            .single();

          const newMessage: CityMessage = {
            ...(payload.new as CityMessage),
            profile: profile ?? undefined,
          };

          setMessages((prev) => {
            if (prev.some((m) => m.id === newMessage.id)) return prev;
            return [...prev, newMessage];
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [cityId]);

  const sendMessage = useCallback(
    async (content: string, userId: string) => {
      if (!cityId || !content.trim()) return 'Message vide';

      const { error: insertError } = await supabase.from('city_messages').insert({
        city_id: cityId,
        user_id: userId,
        content: content.trim(),
      });

      return insertError?.message ?? null;
    },
    [cityId],
  );

  return { messages, loading, error, sendMessage, refresh: fetchMessages };
}
