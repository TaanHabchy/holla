import { useState } from 'react';
import { ActivityIndicator, Button, StyleSheet, Text, TextInput } from 'react-native';
import { signInWithEmail } from '../../lib/emailAuth';
import { DismissKeyboardView } from '../../components/DismissKeyboardView';

export function EmailEntryScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await signInWithEmail(email.trim());
      // On success, the auth listener in useSessionBootstrap takes over navigation.
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong signing in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DismissKeyboardView style={styles.container}>
      <Text style={styles.title}>What's your email?</Text>
      <TextInput
        style={styles.input}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
        autoFocus
        value={email}
        onChangeText={setEmail}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? <ActivityIndicator /> : <Button title="Continue" onPress={handleSubmit} />}
    </DismissKeyboardView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontSize: 22, fontWeight: '600', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, fontSize: 16 },
  error: { color: '#d33' },
});
