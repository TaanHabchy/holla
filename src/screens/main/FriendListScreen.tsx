import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Linking,
  Platform,
  RefreshControl,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAvailableFriends, type Friend } from '../../hooks/useAvailableFriends';
import { useMyStatus } from '../../hooks/useMyStatus';
import { addFriendByEmail } from '../../lib/friends';
import { DismissKeyboardView } from '../../components/DismissKeyboardView';
import { Button } from '../../components/Button';
import { colors, gradients, radius, spacing } from '../../theme/theme';

function initialFor(friend: Friend): string {
  const source = friend.display_name || friend.email || '?';
  return source.charAt(0).toUpperCase();
}

export function FriendListScreen() {
  const { friends, loading, refresh } = useAvailableFriends();
  const { isAvailable, setAvailable, loading: statusLoading } = useMyStatus();
  const [refreshing, setRefreshing] = useState(false);
  const [friendEmail, setFriendEmail] = useState('');
  const [addingFriend, setAddingFriend] = useState(false);
  const [addFriendError, setAddFriendError] = useState<string | null>(null);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const handleAddFriend = async () => {
    if (!friendEmail.includes('@')) {
      setAddFriendError('Enter a valid email address.');
      return;
    }
    setAddFriendError(null);
    setAddingFriend(true);
    try {
      await addFriendByEmail(friendEmail.trim());
      setFriendEmail('');
      await refresh();
    } catch (e) {
      setAddFriendError(e instanceof Error ? e.message : 'Could not add friend.');
    } finally {
      setAddingFriend(false);
    }
  };

  const callFriend = (friend: Friend) => {
    // if (!friend.phone_number) return;
    if (Platform.OS === 'web') {
      // Browsers have no dialer to hand a tel: link to - show the number instead.
      Alert.alert(friend.display_name ?? 'Friend', friend.phone_number ?? 'No phone number on file');
      return;
    }
    Linking.openURL(`tel:${friend.phone_number}`);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isAvailable ? gradients.hero : [colors.surfaceElevated, colors.surface]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroCard}
      >
        <View>
          <Text style={styles.heroEyebrow}>{isAvailable ? 'Available' : 'Not available'}</Text>
        </View>
        <Switch
          value={isAvailable}
          onValueChange={setAvailable}
          disabled={statusLoading}
          trackColor={{ false: 'rgba(255,255,255,0.2)', true: 'rgba(255,255,255,0.4)' }}
          thumbColor="#fff"
        />
      </LinearGradient>

      <DismissKeyboardView style={styles.addFriendRow}>
        <TextInput
          style={styles.addFriendInput}
          placeholder="Add a friend by email"
          placeholderTextColor={colors.placeholder}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={handleAddFriend}
          value={friendEmail}
          onChangeText={setFriendEmail}
        />
        <Button title="Add" onPress={handleAddFriend} loading={addingFriend} />
      </DismissKeyboardView>
      {addFriendError ? <Text style={styles.error}>{addFriendError}</Text> : null}

      <FlatList
        data={friends}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={friends.length === 0 ? styles.emptyContainer : styles.listContent}
        ListEmptyComponent={
          !loading ? <Text style={styles.empty}>No friends yet — add one by email above.</Text> : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onPress={() => callFriend(item)}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initialFor(item)}</Text>
              <View style={[styles.dot, item.isAvailable ? styles.dotAvailable : styles.dotUnavailable]} />
            </View>
            <Text style={styles.name}>{item.display_name ?? item.email ?? 'Friend'}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.lg,
    padding: spacing.lg,
    margin: spacing.lg,
    marginBottom: spacing.md,
  },
  heroEyebrow: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
    marginBottom: spacing.xs,
  },
  heroTitle: { fontSize: 20, fontWeight: '700', color: '#fff' },
  addFriendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  addFriendInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: 15,
    color: colors.text,
  },
  error: { color: colors.danger, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 17, fontWeight: '700', color: colors.accent },
  dot: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  dotAvailable: { backgroundColor: colors.success },
  dotUnavailable: { backgroundColor: colors.textMuted },
  name: { fontSize: 16, color: colors.text },
  emptyContainer: { flex: 1, justifyContent: 'center' },
  empty: { textAlign: 'center', color: colors.textSecondary, paddingHorizontal: spacing.xxl },
});
