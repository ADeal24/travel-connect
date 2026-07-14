import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import Colors from '@/constants/Colors';
import { sharedStyles } from '@/constants/styles';
import { useAuth } from '@/hooks/useAuth';
import { fetchEventById, fetchEventParticipants, useEvents } from '@/hooks/useEvents';
import type { Event } from '@/lib/types';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, profile } = useAuth();
  const { joinEvent, leaveEvent } = useEvents(profile?.current_city_id, user?.id ?? null);
  const [event, setEvent] = useState<Event | null>(null);
  const [participants, setParticipants] = useState<
    { profile: { username: string } | null; user_id: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    const [ev, parts] = await Promise.all([
      fetchEventById(id, user?.id),
      fetchEventParticipants(id),
    ]);
    setEvent(ev);
    setParticipants(parts);
    setLoading(false);
  }, [id, user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleJoin = async () => {
    if (!event) return;
    setActionLoading(true);
    const err = event.is_joined ? await leaveEvent(event.id) : await joinEvent(event.id);
    setActionLoading(false);
    if (err) {
      Alert.alert('Erreur', err);
      return;
    }
    await load();
  };

  if (loading) {
    return <ActivityIndicator style={styles.loader} color={Colors.light.tint} />;
  }

  if (!event) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Événement introuvable.</Text>
      </View>
    );
  }

  const dateStr = format(new Date(event.starts_at), "EEEE d MMMM yyyy 'à' HH:mm", { locale: fr });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.date}>{dateStr}</Text>
      <Text style={styles.location}>📍 {event.location_name}</Text>
      <Text style={styles.creator}>Organisé par {event.creator?.username ?? 'Voyageur'}</Text>

      {event.description ? <Text style={styles.description}>{event.description}</Text> : null}

      <MapView
        style={styles.miniMap}
        scrollEnabled={false}
        initialRegion={{
          latitude: event.lat,
          longitude: event.lng,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}>
        <Marker coordinate={{ latitude: event.lat, longitude: event.lng }} pinColor={Colors.light.tint} />
      </MapView>

      <Text style={styles.sectionTitle}>
        Participants ({event.participant_count ?? 0})
      </Text>
      {participants.length === 0 ? (
        <Text style={styles.noParticipants}>Personne inscrit pour l'instant.</Text>
      ) : (
        participants.map((p, i) => (
          <Text key={i} style={styles.participant}>
            • {p.profile?.username ?? 'Voyageur'}
          </Text>
        ))
      )}

      <Pressable
        style={[sharedStyles.button, event.is_joined && styles.leaveBtn]}
        onPress={handleToggleJoin}
        disabled={actionLoading}>
        {actionLoading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={sharedStyles.buttonText}>
            {event.is_joined ? 'Quitter l\'événement' : 'Rejoindre l\'événement'}
          </Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  content: {
    padding: 20,
  },
  loader: {
    flex: 1,
    marginTop: 60,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: Colors.light.textSecondary,
    fontSize: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 8,
  },
  date: {
    fontSize: 16,
    color: Colors.light.tint,
    fontWeight: '500',
    marginBottom: 4,
  },
  location: {
    fontSize: 15,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  creator: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    color: Colors.light.text,
    lineHeight: 22,
    marginBottom: 16,
  },
  miniMap: {
    height: 160,
    borderRadius: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  noParticipants: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginBottom: 20,
  },
  participant: {
    fontSize: 14,
    color: Colors.light.text,
    marginBottom: 4,
  },
  leaveBtn: {
    backgroundColor: Colors.light.error,
  },
});
