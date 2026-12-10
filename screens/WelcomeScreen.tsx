import { Text, View, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface WelcomeScreenProps {
  onAccept: () => void;
}

export default function WelcomeScreen({ onAccept }: WelcomeScreenProps) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Zanim zaczniemy</Text>
        <Text style={styles.body}>
          Aplikacja przechowuje wyniki quizów wyłącznie na tym urządzeniu. Wynik
          zawiera podany pseudonim, liczbę punktów i nazwę testu.
        </Text>
        <Text style={styles.body}>
          Ten ekran pojawia się tylko przy pierwszym uruchomieniu.
        </Text>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
        ]}
        onPress={onAccept}
        accessibilityRole="button"
      >
        <Text style={styles.submit}>Akceptuję</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 24,
    backgroundColor: '#f9fafb',
  },
  content: {
    marginTop: 32,
    gap: 16,
  },
  header: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4b5563',
  },
  button: {
    backgroundColor: '#111827',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  submit: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
