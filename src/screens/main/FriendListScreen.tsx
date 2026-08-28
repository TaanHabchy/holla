import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  FlatList,
  Linking,
  RefreshControl,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAvailableFriends, type Friend } from '../../hooks/useAvailableFriends';
import { useMyStatus } from '../../hooks/useMyStatus';
import { addFriendByEmail } from '../../lib/friends';
import { DismissKeyboardView } from '../../components/DismissKeyboardView';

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
    if (!friend.phone_number) return;
    Linking.openURL(`tel:${friend.phone_number}`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>I'm free to talk</Text>
        <Switch value={isAvailable} onValueChange={setAvailable} disabled={statusLoading} />
      </View>
      <DismissKeyboardView style={styles.addFriendRow}>
        <TextInput
          style={styles.addFriendInput}
          placeholder="Add a friend by email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={handleAddFriend}
          value={friendEmail}
          onChangeText={setFriendEmail}
        />
        {addingFriend ? <ActivityIndicator /> : <Button title="Add" onPress={handleAddFriend} />}
      </DismissKeyboardView>
      {addFriendError ? <Text style={styles.error}>{addFriendError}</Text> : null}
      <FlatList
        data={friends}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={friends.length === 0 ? styles.emptyContainer : undefined}
        ListEmptyComponent={
          !loading ? <Text style={styles.empty}>No friends yet — add one by email above.</Text> : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onPress={() => callFriend(item)}>
            <View style={[styles.dot, item.isAvailable ? styles.dotAvailable : styles.dotUnavailable]} />
            <Text style={styles.name}>{item.display_name ?? item.email ?? 'Friend'}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ddd',
  },
  toggleLabel: { fontSize: 16, fontWeight: '600' },
  addFriendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ddd',
  },
  addFriendInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
  },
  error: { color: '#d33', paddingHorizontal: 16, paddingBottom: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#eee',
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotAvailable: { backgroundColor: '#2ecc71' },
  dotUnavailable: { backgroundColor: '#ccc' },
  name: { fontSize: 16 },
  emptyContainer: { flex: 1, justifyContent: 'center' },
  empty: { textAlign: 'center', color: '#666', paddingHorizontal: 32 },
});
