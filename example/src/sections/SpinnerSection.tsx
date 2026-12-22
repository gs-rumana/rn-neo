import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Pressable, Spinner, Text } from 'rn-neo';

export default function SpinnerSection() {
  const [saving, setSaving] = useState(true);

  return (
    <>
      <View style={styles.row}>
        <Spinner size="sm" />
        <Spinner />
        <Spinner size="lg" />
        <Spinner size={48} color="secondary" />
        <Spinner color="surface" />
        <Spinner color="error" />
        <Spinner animated={false} accessibilityLabel="Paused" />
      </View>

      <Card style={styles.row}>
        <Spinner accessibilityLabel="Loading your orders" />
        <Text color="onSurface">Loading your orders…</Text>
      </Card>

      <View style={styles.row}>
        <Pressable
          accessibilityLabel={saving ? 'Saving' : 'Save'}
          onPress={() => setSaving((current) => !current)}
          style={styles.button}
        >
          {saving ? <Spinner size="sm" color="surface" /> : null}
          <Text color="onPrimary" fontWeight="bold">
            {saving ? 'Saving…' : 'Save'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Refresh"
          backgroundColor="surface"
          onPress={() => {}}
          style={styles.button}
        >
          <Spinner size={20} />
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 44,
    minWidth: 44,
  },
});
