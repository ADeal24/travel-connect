import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import Colors from '@/constants/Colors';
import { sharedStyles } from '@/constants/styles';
import { useAuth } from '@/hooks/useAuth';
import { useEvents } from '@/hooks/useEvents';

export default function CreateEventScreen() {
  const { profile, user } = useAuth();
  const { createEvent } = useEvents(profile?.current_city_id, user?.id ?? null);
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [timeStr, setTimeStr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!title.trim() || !locationName.trim() || !dateStr.trim() || !timeStr.trim()) {
      Alert.alert('Erreur', 'Remplissez tous les champs obligatoires.');
      return;
    }

    const startsAt = new Date(`${dateStr}T${timeStr}:00`);
    if (isNaN(startsAt.getTime()) || startsAt <= new Date()) {
      Alert.alert('Erreur', 'La date doit être valide et dans le futur.');
      return;
    }

    if (!profile?.current_city_id || !user) return;

    setLoading(true);
    const err = await createEvent({
      city_id: profile.current_city_id,
      creator_id: user.id,
      title: title.trim(),
      description: description.trim(),
      location_name: locationName.trim(),
      lat: profile.city?.lat ?? 0,
      lng: profile.city?.lng ?? 0,
      starts_at: startsAt.toISOString(),
    });
    setLoading(false);

    if (err) {
      Alert.alert('Erreur', err);
      return;
    }

    router.back();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Titre *</Text>
      <TextInput style={sharedStyles.input} value={title} onChangeText={setTitle} placeholder="Apéro voyageurs" maxLength={100} />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[sharedStyles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        placeholder="Décrivez votre événement..."
        multiline
        numberOfLines={4}
      />

      <Text style={styles.label}>Lieu *</Text>
      <TextInput style={sharedStyles.input} value={locationName} onChangeText={setLocationName} placeholder="Café central, Place de la République..." />

      <Text style={styles.label}>Date * (AAAA-MM-JJ)</Text>
      <TextInput style={sharedStyles.input} value={dateStr} onChangeText={setDateStr} placeholder="2026-07-20" />

      <Text style={styles.label}>Heure * (HH:MM)</Text>
      <TextInput style={sharedStyles.input} value={timeStr} onChangeText={setTimeStr} placeholder="19:00" />

      <Pressable style={sharedStyles.button} onPress={handleCreate} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={sharedStyles.buttonText}>Publier l'événement</Text>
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 6,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
});
