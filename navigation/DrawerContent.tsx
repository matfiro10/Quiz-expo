import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  DrawerContentScrollView,
  DrawerItem,
  DrawerItemList,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { useTests } from '../screens/TestsContext';
import { FONTS } from '../constants/fonts';
import { pickOne } from '../utils/pickOne';

export default function DrawerContent(props: DrawerContentComponentProps) {
  const { tests, loading, error, refresh } = useTests();

  return (
    <DrawerContentScrollView {...props}>
      <DrawerItemList {...props} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>

        <DrawerItem
          label="Losowy Test"
          labelStyle={styles.drawerLabel}
          onPress={() => {
            const randomTest = pickOne(tests);
            if (!randomTest) return;

            props.navigation.navigate('Main', {
              screen: 'Quiz',
              params: { testId: randomTest.id },
            });
            props.navigation.closeDrawer();
          }}
        />
        <DrawerItem
          label="Pobierz najnowsze testy"
          labelStyle={styles.drawerLabel}
          onPress={() => {
            void refresh();
            void props.navigation.closeDrawer();
          }}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tests</Text>
        {loading && tests.length === 0 ? (
          <Text style={styles.statusText}>Ładowanie testów...</Text>
        ) : error && tests.length === 0 ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable style={styles.retryButton} onPress={() => void refresh()}>
              <Text style={styles.retryText}>Spróbuj ponownie</Text>
            </Pressable>
          </View>
        ) : (
          tests.map((test) => (
            <DrawerItem
              key={test.id}
              label={test.name}
              labelStyle={styles.drawerLabel}
              onPress={() => {
                props.navigation.navigate('Main', {
                  screen: 'Quiz',
                  params: { testId: test.id },
                });
                props.navigation.closeDrawer();
              }}
            />
          ))
        )}
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  sectionTitle: {
    marginLeft: 16,
    marginBottom: 4,
    fontSize: 12,
    fontFamily: FONTS.heading,
    textTransform: 'uppercase',
    color: '#777',
  },
  actionItem: {
    marginHorizontal: 10,
    marginVertical: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 4,
  },
  actionItemPressed: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  actionLabel: {
    fontSize: 14,
    fontFamily: FONTS.body,
    color: 'rgba(28, 28, 30, 0.68)',
  },
  drawerLabel: {
    fontFamily: FONTS.body,
  },
  statusText: {
    marginHorizontal: 16,
    marginVertical: 8,
    fontSize: 13,
    fontFamily: FONTS.body,
    color: '#6b7280',
  },
  errorBox: {
    marginHorizontal: 16,
    marginVertical: 8,
    gap: 8,
  },
  errorText: {
    fontSize: 13,
    fontFamily: FONTS.body,
    color: '#dc2626',
  },
  retryButton: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#111827',
  },
  retryText: {
    fontSize: 12,
    fontFamily: FONTS.body,
    color: '#ffffff',
  },
});
