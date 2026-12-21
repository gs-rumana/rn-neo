import { StyleSheet, View } from 'react-native';
import { Box, Pressable, Separator, Text } from 'rn-neo';

export default function SeparatorSection() {
  return (
    <View style={styles.section}>
      <Box backgroundColor="surface" border shadow padding="lg">
        <View style={styles.summary}>
          <Text>Subtotal</Text>
          <Text>$48.00</Text>
        </View>
        <View style={styles.summary}>
          <Text>Delivery</Text>
          <Text>$4.50</Text>
        </View>
        <Separator marginVertical="lg" />
        <View style={styles.summary}>
          <Text fontWeight="bold">Total</Text>
          <Text fontWeight="bold">$52.50</Text>
        </View>
      </Box>

      <View style={styles.meta}>
        <Text>4.8 stars</Text>
        <Separator orientation="vertical" />
        <Text>12 min</Text>
        <Separator orientation="vertical" />
        <Text>Free delivery</Text>
      </View>

      <Pressable>
        <Text align="center" color="onPrimary" fontWeight="bold">
          Continue with email
        </Text>
      </Pressable>
      <Separator label="or" />
      <Pressable backgroundColor="surface">
        <Text align="center" fontWeight="bold">
          Continue with Google
        </Text>
      </Pressable>

      <Separator size="thick" color="primary" />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 16,
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
