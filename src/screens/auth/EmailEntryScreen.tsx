import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import { signInWithEmail } from '../../lib/emailAuth';
import { DismissKeyboardView } from '../../components/DismissKeyboardView';
import { Button } from '../../components/Button';
import { colors, radius, spacing, typography } from '../../theme/theme';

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
        placeholderTextColor={colors.placeholder}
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
      <Button title="Continue" onPress={handleSubmit} loading={loading} />
    </DismissKeyboardView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  title: { ...typography.title, marginBottom: spacing.sm, color: colors.text },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
  error: { color: colors.danger },
});
