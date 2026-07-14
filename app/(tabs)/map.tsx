import { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Callout, Marker, PROVIDER_DEFAULT } from 'react-native-maps';

import Colors from '@/constants/Colors';
import { useAuth } from '@/hooks/useAuth';
import { useMapUsers } from '@/hooks/useMapUsers';

export default function MapScreen() {
  const { profile } = useAuth();
  const city = profile?.city;
  const { users, loading, error, refresh } = useMapUsers(city?.id, city?.lat, city?.lng);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  if (!city) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Sélectionnez une ville pour voir la carte.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator style={styles.loader} color={Colors.light.tint} />
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={refresh}>
            <Text style={styles.retry}>Réessayer</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <MapView
            style={styles.map}
            provider={Platform.OS === 'android' ? PROVIDER_DEFAULT : undefined}
            initialRegion={{
              latitude: city.lat,
              longitude: city.lng,
              latitudeDelta: 0.08,
              longitudeDelta: 0.08,
            }}>
            {users.map((u) => (
              <Marker
                key={u.id}
                coordinate={{ latitude: u.lat, longitude: u.lng }}
                pinColor={Colors.light.tint}>
                <Callout>
                  <View style={styles.callout}>
                    <Text style={styles.calloutName}>{u.username}</Text>
                    <Text style={styles.calloutHint}>Voyageur à {city.name}</Text>
                  </View>
                </Callout>
              </Marker>
            ))}
          </MapView>

          <ScrollView
            style={styles.bottomPanel}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
            <Text style={styles.panelTitle}>
              {users.length} voyageur{users.length !== 1 ? 's' : ''} visible{users.length !== 1 ? 's' : ''}
            </Text>
            {users.length === 0 ? (
              <Text style={styles.panelEmpty}>
                Personne n'est visible sur la carte pour l'instant. Activez la visibilité dans votre profil !
              </Text>
            ) : (
              users.map((u) => (
                <Text key={u.id} style={styles.userItem}>
                  • {u.username}
                </Text>
              ))
            )}
            <Text style={styles.privacyNote}>
              Les positions sont approximatives pour protéger votre vie privée.
            </Text>
          </ScrollView>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  map: {
    flex: 1,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.light.textSecondary,
    textAlign: 'center',
  },
  errorText: {
    color: Colors.light.error,
    fontSize: 15,
    marginBottom: 12,
  },
  retry: {
    color: Colors.light.tint,
    fontWeight: '600',
  },
  bottomPanel: {
    maxHeight: 140,
    backgroundColor: Colors.light.card,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  panelTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  panelEmpty: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    lineHeight: 20,
  },
  userItem: {
    fontSize: 14,
    color: Colors.light.text,
    marginVertical: 2,
  },
  privacyNote: {
    fontSize: 11,
    color: Colors.light.textSecondary,
    marginTop: 8,
    fontStyle: 'italic',
  },
  callout: {
    padding: 4,
    minWidth: 120,
  },
  calloutName: {
    fontWeight: '700',
    fontSize: 14,
  },
  calloutHint: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
});
