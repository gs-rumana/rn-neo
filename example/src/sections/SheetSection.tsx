import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Badge, Input, Pressable, Sheet, Text } from 'rn-neo';

const ORDER = [
  { name: 'Desk lamp', price: 49 },
  { name: 'Notebook, dotted', price: 12 },
  { name: 'Fountain pen', price: 34 },
  { name: 'Ink, blue black', price: 9 },
  { name: 'Pen case', price: 18 },
  { name: 'Cork board', price: 27 },
  { name: 'Brass pins', price: 6 },
  { name: 'Paper tray', price: 22 },
  { name: 'Monitor stand', price: 64 },
  { name: 'Cable clips', price: 8 },
  { name: 'Desk mat', price: 31 },
  { name: 'Waste paper bin', price: 24 },
];

type Name = 'order' | 'address' | 'terms' | 'share';

export default function SheetSection() {
  const [open, setOpen] = useState<Name | null>(null);
  const [street, setStreet] = useState('12 Canal Street');
  const [city, setCity] = useState('Utrecht');
  const [note, setNote] = useState('');

  const close = () => setOpen(null);

  return (
    <View style={styles.row}>
      <Opener label="Order summary" onPress={() => setOpen('order')} />
      <Opener label="Edit address" onPress={() => setOpen('address')} />
      <Opener label="Terms" onPress={() => setOpen('terms')} />
      <Opener label="Share" onPress={() => setOpen('share')} />

      <Sheet
        visible={open === 'order'}
        onClose={close}
        title="Your order"
        description="12 items, arrives on Thursday."
        footer={
          <Pressable onPress={close}>
            <Text color="onPrimary" fontWeight="bold" align="center">
              Pay €304
            </Text>
          </Pressable>
        }
      >
        <View style={styles.list}>
          {ORDER.map(({ name, price }) => (
            <View key={name} style={styles.line}>
              <Text>{name}</Text>
              <Text fontWeight="bold">€{price}</Text>
            </View>
          ))}
        </View>
      </Sheet>

      <Sheet
        visible={open === 'address'}
        onClose={close}
        title="Delivery address"
        footer={
          <Pressable onPress={close}>
            <Text color="onPrimary" fontWeight="bold" align="center">
              Save address
            </Text>
          </Pressable>
        }
      >
        <View style={styles.form}>
          <Input
            accessibilityLabel="Street"
            value={street}
            onChangeText={setStreet}
          />
          <Input
            accessibilityLabel="City"
            value={city}
            onChangeText={setCity}
          />
          <Input
            accessibilityLabel="Note for the driver"
            placeholder="Note for the driver"
            value={note}
            onChangeText={setNote}
          />
        </View>
      </Sheet>

      <Sheet
        visible={open === 'terms'}
        onClose={close}
        dismissable={false}
        title="New terms"
        description="Accept them to keep using your account."
        backgroundColor="secondary"
        footer={
          <Pressable backgroundColor="surface" onPress={close}>
            <Text fontWeight="bold" align="center">
              Accept
            </Text>
          </Pressable>
        }
      />

      <Sheet
        visible={open === 'share'}
        onClose={close}
        accessibilityLabel="Share this order"
      >
        <View style={styles.row}>
          <Badge backgroundColor="primary">Copy link</Badge>
          <Badge backgroundColor="secondary">Messages</Badge>
          <Badge backgroundColor="surface">Mail</Badge>
        </View>
      </Sheet>
    </View>
  );
}

function Opener({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable backgroundColor="surface" onPress={onPress}>
      <Text fontWeight="bold">{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  list: {
    gap: 14,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  form: {
    gap: 12,
  },
});
