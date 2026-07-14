import { Link } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import Colors from '@/constants/Colors';
import { sharedStyles } from '@/constants/styles';
import { useAuth } from '@/hooks/useAuth';

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setError(null);
    if (!username.trim()) {
      setError('Choisissez un pseudo');
      return;
    }
    setLoading(true);
    const err = await signUp(email.trim(), password, username.trim());
    if (err) {
      setError(err);
    } else {
      setSuccess(true);
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.inner}>
        <Text style={sharedStyles.title}>Créer un compte</Text>
        <Text style={sharedStyles.subtitle}>Rejoignez la communauté des voyageurs</Text>

        {error && <Text style={sharedStyles.errorText}>{error}</Text>}
        {success && (
          <Text style={styles.success}>
            Compte créé ! Vérifiez votre email si nécessaire, puis connectez-vous.
          </Text>
        )}

        <TextInput
          style={sharedStyles.input}
          placeholder="Pseudo"
          placeholderTextColor={Colors.light.textSecondary}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
        <TextInput
          style={sharedStyles.input}
          placeholder="Email"
          placeholderTextColor={Colors.light.textSecondary}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={sharedStyles.input}
          placeholder="Mot de passe (6 caractères min.)"
          placeholderTextColor={Colors.light.textSecondary}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Pressable style={sharedStyles.button} onPress={handleRegister} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={sharedStyles.buttonText}>S'inscrire</Text>
          )}
        </Pressable>

        <Link href="/(auth)/login" asChild>
          <Pressable style={styles.link}>
            <Text style={styles.linkText}>Déjà un compte ? Se connecter</Text>
          </Pressable>
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  success: {
    color: Colors.light.success,
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  link: {
    marginTop: 20,
    alignItems: 'center',
  },
  linkText: {
    color: Colors.light.tint,
    fontSize: 15,
  },
});
