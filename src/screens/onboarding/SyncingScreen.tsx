import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { syncContacts } from '../../lib/syncContacts';
import { refreshProfile } from '../../hooks/useSession';
import { colors, spacing } from '../../theme/theme';

export function SyncingScreen() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        await syncContacts();
        await refreshProfile();
      } catch {
        setError('Something went wrong syncing your contacts. Try again from your profile.');
      }
    })();
  }, []);

  return (
    <View style={styles.container}>
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.label}>Finding friends already on Holla…</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  label: { fontSize: 15, color: colors.textSecondary },
  error: { color: colors.danger, textAlign: 'center' },
});
