import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

export default function AccessIndexPlaceholder() {
  return (
    <View style={styles.container}>
      <ThemedText type="title">Tearoom Orders</ThemedText>
      <ThemedText style={styles.muted}>
        QR scan flow lands here in Phase 4.
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  muted: {
    opacity: 0.6,
    textAlign: 'center',
  },
});
