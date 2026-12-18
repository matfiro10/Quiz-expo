import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TestSummary } from '../data/tests';
import type { HomeNavigation } from '../navigation/types';
import { useTests } from './TestsContext';
import { useIsOnline } from '../network/network';
import { FONTS } from '../constants/fonts';

export default function HomeScreen() {
  const navigation = useNavigation<HomeNavigation>();
  const insets = useSafeAreaInsets();
  const { tests, source, loading, error, refresh } = useTests();
  const isOnline = useIsOnline();

  const statusBannerText = !isOnline
    ? 'Tryb offline — dane z pamięci urządzenia'
    : source === 'cache'
      ? 'Dane z pamięci urządzenia'
      : source === 'network'
        ? 'Świeże dane z serwera'
        : null;

  const renderItem = ({ item: test }: { item: TestSummary }) => (
    <Pressable
      style={styles.card}
      onPress={() => navigation.navigate('Quiz', { testId: test.id })}
    >
      <Text style={styles.title}>{test.name}</Text>
      <Text style={styles.description}>{test.description}</Text>
      <Text style={styles.tasks}>Tasks: {test.numberOfTasks}</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      {loading && tests.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#111827" />
          <Text style={styles.statusText}>Ładowanie testów...</Text>
        </View>
      ) : error && tests.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => void refresh()}
          >
            <Text style={styles.retryButtonText}>Spróbuj ponownie</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={tests}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          style={styles.flatList}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={() => void refresh()}
              colors={['#111827']}
              tintColor="#111827"
            />
          }
          ListHeaderComponent={
            error || statusBannerText ? (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>
                  {error ?? statusBannerText}
                </Text>
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>Brak dostępnych testów.</Text>
          }
        />
      )}

      <View style={[styles.footer, { paddingBottom: 18 + insets.bottom }]}>
        <Pressable
          style={styles.footerButton}
          onPress={() => navigation.navigate('Results')}
        >
          <Text style={styles.footerButtonText}>Results</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  statusText: {
    fontSize: 15,
    fontFamily: FONTS.body,
    color: '#6b7280',
  },
  errorText: {
    fontSize: 15,
    fontFamily: FONTS.body,
    color: '#dc2626',
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#111827',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 15,
    fontFamily: FONTS.body,
  },
  banner: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 12,
  },
  bannerText: {
    color: '#dc2626',
    fontSize: 13,
    fontFamily: FONTS.body,
  },
  emptyText: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 15,
    fontFamily: FONTS.body,
    marginTop: 32,
  },
  flatList: {
    flex: 1,
  },
  list: {
    padding: 16,
    gap: 12,
    flexGrow: 1,
  },
  card: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    gap: 4,
  },
  title: {
    fontSize: 18,
    fontFamily: FONTS.heading,
  },
  description: {
    fontSize: 14,
    fontFamily: FONTS.body,
    color: '#555',
  },
  tasks: {
    fontSize: 12,
    fontFamily: FONTS.body,
    color: '#777',
    marginTop: 4,
  },
  footer: {
    paddingTop: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#fff',
  },
  footerButton: {
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#222',
    alignItems: 'center',
  },
  footerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: FONTS.heading,
  },
});
