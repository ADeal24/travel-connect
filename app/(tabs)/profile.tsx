import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import Colors from '@/constants/Colors';
import { sharedStyles } from '@/constants/styles';
import { useAuth } from '@/hooks/useAuth';

export default function ProfileScreen() {
  const { profile, updateProfile, signOut } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState(profile?.username ?? '');
  const [visibleOnMap, setVisibleOnMap] = useState(profile?.visible_on_map ?? false);
  const [saving, setSaving] = useState(false);

  const handleSaveUsername = async () => {
    if (!username.trim()) return;
    setSaving(true);
    const err = await updateProfile({ username: username.trim() });
    setSaving(false);
    if (err) Alert.alert('Erreur', err);
  };

  const handleToggleMap = async (value: boolean) => {
    setVisibleOnMap(value);
    const err = await updateProfile({ visible_on_map: value });
    if (err) {
      setVisibleOnMap(!value);
      Alert.alert('Erreur', err);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {(profile?.username ?? '?')[0].toUpperCase()}
        </Text>
      </View>

      <Text style={styles.label}>Pseudo</Text>
      <TextInput
        style={sharedStyles.input}
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />
      <Pressable style={styles.saveBtn} onPress={handleSaveUsername} disabled={saving}>
        <Text style={styles.saveBtnText}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Text>
      </Pressable>

      <View style={styles.cityCard}>
        <Text style={styles.cityLabel}>Ville actuelle</Text>
        <Text style={styles.cityName}>
          {profile?.city?.display_name ?? 'Non définie'}
        </Text>
        <Pressable style={styles.changeCityBtn} onPress={() => router.push('/city-select')}>
          <Text style={styles.changeCityText}>Changer de ville</Text>
        </Pressable>
      </View>

      <View style={styles.toggleRow}>
        <View style={styles.toggleInfo}>
          <Text style={styles.toggleLabel}>Visible sur la carte</Text>
          <Text style={styles.toggleHint}>
            Les autres voyageurs de votre ville pourront vous voir (position approximative).
          </Text>
        </View>
        <Switch
          value={visibleOnMap}
          onValueChange={handleToggleMap}
          trackColor={{ true: Colors.light.tint }}
        />
      </View>

      <Pressable style={styles.signOutBtn} onPress={handleSignOut}>
        <Text style={styles.signOutText}>Se déconnecter</Text>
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
    padding: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.light.tint,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 24,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 6,
  },
  saveBtn: {
    alignSelf: 'flex-start',
    marginBottom: 24,
  },
  saveBtnText: {
    color: Colors.light.tint,
    fontWeight: '600',
    fontSize: 15,
  },
  cityCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  cityLabel: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  cityName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 12,
  },
  changeCityBtn: {
    alignSelf: 'flex-start',
  },
  changeCityText: {
    color: Colors.light.tint,
    fontWeight: '600',
    fontSize: 15,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  toggleInfo: {
    flex: 1,
    marginRight: 12,
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  toggleHint: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    lineHeight: 18,
  },
  signOutBtn: {
    borderWidth: 1,
    borderColor: Colors.light.error,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  signOutText: {
    color: Colors.light.error,
    fontSize: 16,
    fontWeight: '600',
  },
});
