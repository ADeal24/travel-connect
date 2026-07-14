import { Pressable, StyleSheet, Text, View } from 'react-native';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Link } from 'expo-router';

import Colors from '@/constants/Colors';
import type { Event } from '@/lib/types';

type Props = {
  event: Event;
};

export function EventCard({ event }: Props) {
  const dateStr = format(new Date(event.starts_at), "EEE d MMM · HH:mm", { locale: fr });

  return (
    <Link href={`/(tabs)/events/${event.id}`} asChild>
      <Pressable style={styles.card}>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.date}>{dateStr}</Text>
        <Text style={styles.location} numberOfLines={1}>
          📍 {event.location_name}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.creator}>Par {event.creator?.username ?? 'Voyageur'}</Text>
          <Text style={styles.participants}>
            {event.participant_count ?? 0} participant{(event.participant_count ?? 0) !== 1 ? 's' : ''}
          </Text>
        </View>
        {event.is_joined && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Inscrit</Text>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    color: Colors.light.tint,
    fontWeight: '500',
    marginBottom: 4,
  },
  location: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  creator: {
    fontSize: 13,
    color: Colors.light.textSecondary,
  },
  participants: {
    fontSize: 13,
    color: Colors.light.success,
    fontWeight: '500',
  },
  badge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: Colors.light.success,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
});
