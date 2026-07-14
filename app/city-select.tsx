import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { CitySearchInput } from '@/components/CitySearchInput';
import Colors from '@/constants/Colors';
import { sharedStyles } from '@/constants/styles';
import { useAuth } from '@/hooks/useAuth';
import { reverseGeocode } from '@/lib/nominatim';
import type { NominatimResult } from '@/lib/types';

export default function CitySelectScreen() {
  const { setCurrentCity } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  const handleSelect = async (result: NominatimResult) => {
    setLoading(true);
    const err = await setCurrentCity(result);
    setLoading(false);

    if (err) {
      Alert.alert('Erreur', err);
      return;
    }
    router.replace('/(tabs)/chat');
  };

  const handleUseLocation = async () => {
    setGpsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission refusée', 'Autorisez la localisation pour détecter votre ville.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const result = await reverseGeocode(location.coords.latitude, location.coords.longitude);
      if (!result) {
        Alert.alert('Erreur', 'Impossible de déterminer votre ville.');
        return;
      }
      await handleSelect(result);
    } catch {
      Alert.alert('Erreur', 'Impossible d\'accéder à votre position.');
    } finally {
      setGpsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Où êtes-vous ?</Text>
      <Text style={styles.subheading}>
        Sélectionnez votre ville pour rejoindre le chat local et les événements.
      </Text>

      <Pressable style={styles.gpsButton} onPress={handleUseLocation} disabled={gpsLoading}>
        {gpsLoading ? (
          <ActivityIndicator color={Colors.light.tint} />
        ) : (
          <Text style={styles.gpsText}>📍 Utiliser ma position</Text>
        )}
      </Pressable>

      <Text style={styles.orText}>— ou rechercher —</Text>

      <CitySearchInput onSelect={handleSelect} />

      {loading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color={Colors.light.tint} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
    padding: 20,
  },
  heading: {
    ...sharedStyles.title,
    marginTop: 8,
  },
  subheading: {
    ...sharedStyles.subtitle,
    fontSize: 14,
  },
  gpsButton: {
    borderWidth: 1,
    borderColor: Colors.light.tint,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  gpsText: {
    color: Colors.light.tint,
    fontSize: 16,
    fontWeight: '600',
  },
  orText: {
    textAlign: 'center',
    color: Colors.light.textSecondary,
    marginBottom: 12,
    fontSize: 13,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
